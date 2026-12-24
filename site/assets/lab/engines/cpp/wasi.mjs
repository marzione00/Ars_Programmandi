// The system calls of WASI preview 1, over files in memory: what a compiled C++ program can see.
const OK = 0;
const BADF = 8;
const EXIST = 20;
const INVAL = 28;
const ISDIR = 31;
const NOENT = 44;
const NOTDIR = 54;
const NOTEMPTY = 55;
const SPIPE = 70;
const DIRECTORY = 3;
const REGULAR = 4;
const CHARACTER = 2;
const RIGHTS = 0xffffffffffffffffn;
const MAX_FILE = 32 << 20;
import { both } from '../../../common/i18n.mjs';
import { trap } from '../trap.mjs';

class Exit extends Error {
  constructor(code) {
    super('exit ' + code);
    this.code = code;
  }
}
const encoder = new TextEncoder();
const decoder = new TextDecoder();

export class Wasi {
  // files: Map path → bytes, changed in place. read(max) gives the bytes of standard input (empty at the
  // end) and can throw to stop the program; write(stream, bytes); tape gives time and random numbers.
  constructor({
    files = new Map(),
    args = [both('programma', 'program')],
    read = () => new Uint8Array(0),
    write = () => {},
    tape,
  }) {
    this.files = files;
    this.args = args;
    this.read = read;
    this.write = write;
    this.tape = tape;
    this.directories = new Set(['']);
    this.slept = 0n;
    for (const path of files.keys())
      path
        .split('/')
        .slice(0, -1)
        .reduce((parent, name) => {
          const full = parent ? parent + '/' + name : name;
          this.directories.add(full);
          return full;
        }, '');
    this.open = new Map([
      [0, { type: CHARACTER }],
      [1, { type: CHARACTER, stream: 'out' }],
      [2, { type: CHARACTER, stream: 'err' }],
      [3, { type: DIRECTORY, path: '' }],
    ]);
    this.next = 4;
    this.over = null;
  }
  get view() {
    return new DataView(this.memory.buffer);
  }
  bytes(at, length) {
    return new Uint8Array(this.memory.buffer, at, length);
  }
  text(at, length) {
    return decoder.decode(this.bytes(at, length));
  }
  u32(at, value) {
    this.view.setUint32(at, value, true);
  }
  u64(at, value) {
    this.view.setBigUint64(at, BigInt(value), true);
  }
  path(fd, at, length) {
    const base = this.open.get(fd);
    if (base?.type !== DIRECTORY) return null;
    const out = base.path ? base.path.split('/') : [];
    for (const part of this.text(at, length).split('/')) {
      if (!part || part === '.') continue;
      if (part === '..') {
        if (!out.length) return null;
        out.pop();
      } else {
        out.push(part);
      }
    }
    return out.join('/');
  }
  strings(list, pointers, buffer) {
    for (const item of list) {
      const bytes = encoder.encode(item + '\0');
      this.u32(pointers, buffer);
      this.bytes(buffer, bytes.length).set(bytes);
      pointers += 4;
      buffer += bytes.length;
    }
    return OK;
  }
  sizes(list, count, size) {
    this.u32(count, list.length);
    this.u32(
      size,
      list.reduce((n, item) => n + encoder.encode(item).length + 1, 0),
    );
    return OK;
  }
  vectors(at, count) {
    return Array.from({ length: count }, (_, i) =>
      this.bytes(this.view.getUint32(at + 8 * i, true), this.view.getUint32(at + 8 * i + 4, true)),
    );
  }
  grow(file, size) {
    if (size > MAX_FILE) return false;
    const old = this.files.get(file.path) ?? new Uint8Array(0);
    if (size > old.length) {
      const bytes = new Uint8Array(size);
      bytes.set(old);
      this.files.set(file.path, bytes);
    }
    return true;
  }
  readFile(file, at, vectors) {
    const data = this.files.get(file.path) ?? new Uint8Array(0);
    let done = 0;
    for (const target of vectors) {
      const part = data.subarray(at + done, at + done + target.length);
      target.set(part);
      done += part.length;
      if (part.length < target.length) break;
    }
    return done;
  }
  writeFile(file, at, vectors) {
    const size = vectors.reduce((n, v) => n + v.length, 0);
    if (!this.grow(file, at + size)) return -1;
    const data = this.files.get(file.path);
    for (const part of vectors) {
      data.set(part, at);
      at += part.length;
    }
    return size;
  }
  stat(at, type, size) {
    this.bytes(at, 64).fill(0);
    this.view.setUint8(at + 16, type);
    this.u64(at + 24, 1);
    this.u64(at + 32, size);
    return OK;
  }
  // Seconds asked with sleep are added to the clock instead of being waited for.
  time() {
    return BigInt(Math.round(this.tape.now() * 1e6)) + this.slept;
  }
  imports() {
    const calls = {
      args_get: (a, b) => this.strings(this.args, a, b),
      args_sizes_get: (a, b) => this.sizes(this.args, a, b),
      environ_get: (a, b) => this.strings([], a, b),
      environ_sizes_get: (a, b) => this.sizes([], a, b),
      clock_res_get: (id, at) => {
        this.u64(at, 1000n);
        return OK;
      },
      clock_time_get: (id, precision, at) => {
        this.u64(at, this.time());
        return OK;
      },
      random_get: (at, length) => {
        this.tape.fill(this.bytes(at, length));
        return OK;
      },
      proc_exit: code => {
        throw new Exit(code);
      },
      proc_raise: () => {
        throw new Exit(134);
      },
      sched_yield: () => OK,
      poll_oneoff: (subscriptions, events, count, out) => {
        for (let i = 0; i < count; i++) {
          const at = subscriptions + 48 * i;
          const event = events + 32 * i;
          const type = this.view.getUint8(at + 8);
          this.bytes(event, 32).fill(0);
          this.view.setBigUint64(event, this.view.getBigUint64(at, true), true);
          this.view.setUint8(event + 10, type);
          if (type === 0) {
            const wait = this.view.getBigUint64(at + 24, true);
            const absolute = this.view.getUint16(at + 40, true) & 1;
            const now = this.time();
            if (!absolute) this.slept += wait;
            else if (wait > now) this.slept += wait - now;
          }
        }
        this.u32(out, count);
        return OK;
      },
      fd_advise: () => OK,
      fd_allocate: () => OK,
      fd_datasync: () => OK,
      fd_sync: () => OK,
      fd_fdstat_set_flags: () => OK,
      fd_fdstat_set_rights: () => OK,
      fd_filestat_set_times: () => OK,
      fd_close: fd => (this.open.delete(fd) ? OK : BADF),
      fd_fdstat_get: (fd, at) => {
        const file = this.open.get(fd);
        if (!file) return BADF;
        this.bytes(at, 24).fill(0);
        this.view.setUint8(at, file.type);
        this.view.setUint16(at + 2, file.append ? 1 : 0, true);
        this.u64(at + 8, file.type === CHARACTER ? RIGHTS & ~0x24n : RIGHTS);
        this.u64(at + 16, RIGHTS);
        return OK;
      },
      fd_filestat_get: (fd, at) => {
        const file = this.open.get(fd);
        return file ? this.stat(at, file.type, this.files.get(file.path)?.length ?? 0) : BADF;
      },
      fd_filestat_set_size: (fd, size) => {
        const file = this.open.get(fd);
        if (file?.type !== REGULAR) return BADF;
        size = Number(size);
        if (!this.grow(file, size)) return INVAL;
        this.files.set(file.path, this.files.get(file.path).slice(0, size));
        return OK;
      },
      fd_prestat_get: (fd, at) => {
        if (fd !== 3) return BADF;
        this.u32(at, 0);
        this.u32(at + 4, 1);
        return OK;
      },
      fd_prestat_dir_name: (fd, at, length) => {
        if (fd !== 3) return BADF;
        this.bytes(at, length).set(encoder.encode('.').subarray(0, length));
        return OK;
      },
      fd_read: (fd, at, count, out) => {
        const file = this.open.get(fd);
        if (!file) return BADF;
        if (file.type === DIRECTORY) return ISDIR;
        // Text still held by the program must be on the screen before it waits for the keyboard.
        if (file.type === CHARACTER) this.flush?.();
        const vectors = this.vectors(at, count);
        let done = 0;
        if (file.type === CHARACTER) {
          for (const target of vectors) {
            if (!target.length) continue;
            const part = this.read(target.length);
            target.set(part);
            done += part.length;
            break;
          }
        } else {
          done = this.readFile(file, file.at, vectors);
          file.at += done;
        }
        this.u32(out, done);
        return OK;
      },
      fd_pread: (fd, at, count, offset, out) => {
        const file = this.open.get(fd);
        if (file?.type !== REGULAR) return BADF;
        this.u32(out, this.readFile(file, Number(offset), this.vectors(at, count)));
        return OK;
      },
      fd_write: (fd, at, count, out) => {
        const file = this.open.get(fd);
        if (!file) return BADF;
        const vectors = this.vectors(at, count);
        let done = 0;
        if (file.type === CHARACTER) {
          if (!file.stream) return BADF;
          for (const part of vectors) {
            this.write(file.stream, part.slice());
            done += part.length;
          }
        } else if (file.type === REGULAR) {
          if (file.append) file.at = this.files.get(file.path)?.length ?? 0;
          done = this.writeFile(file, file.at, vectors);
          if (done < 0) return INVAL;
          file.at += done;
        } else {
          return ISDIR;
        }
        this.u32(out, done);
        return OK;
      },
      fd_pwrite: (fd, at, count, offset, out) => {
        const file = this.open.get(fd);
        if (file?.type !== REGULAR) return BADF;
        const done = this.writeFile(file, Number(offset), this.vectors(at, count));
        if (done < 0) return INVAL;
        this.u32(out, done);
        return OK;
      },
      fd_seek: (fd, offset, whence, out) => {
        const file = this.open.get(fd);
        if (!file) return BADF;
        if (file.type !== REGULAR) return SPIPE;
        const at =
          Number(offset) +
          (whence === 0 ? 0 : whence === 1 ? file.at : (this.files.get(file.path)?.length ?? 0));
        if (at < 0) return INVAL;
        file.at = at;
        this.u64(out, at);
        return OK;
      },
      fd_tell: (fd, out) => {
        const file = this.open.get(fd);
        if (!file) return BADF;
        if (file.type !== REGULAR) return SPIPE;
        this.u64(out, file.at);
        return OK;
      },
      fd_renumber: (from, to) => {
        const file = this.open.get(from);
        if (!file) return BADF;
        this.open.set(to, file);
        this.open.delete(from);
        return OK;
      },
      fd_readdir: (fd, at, length, cookie, out) => {
        const base = this.open.get(fd);
        if (base?.type !== DIRECTORY) return BADF;
        const prefix = base.path ? base.path + '/' : '';
        const names = new Map([
          ['.', DIRECTORY],
          ['..', DIRECTORY],
        ]);
        for (const [path, type] of [
          ...[...this.directories].map(p => [p, DIRECTORY]),
          ...[...this.files.keys()].map(p => [p, REGULAR]),
        ])
          if (path && path.startsWith(prefix) && !path.slice(prefix.length).includes('/'))
            names.set(path.slice(prefix.length), type);
        let used = 0;
        for (const [i, [name, type]] of [...names].entries()) {
          if (i < Number(cookie)) continue;
          const label = encoder.encode(name);
          const entry = new Uint8Array(24 + label.length);
          const view = new DataView(entry.buffer);
          view.setBigUint64(0, BigInt(i + 1), true);
          view.setBigUint64(8, BigInt(i + 1), true);
          view.setUint32(16, label.length, true);
          view.setUint8(20, type);
          entry.set(label, 24);
          const part = entry.subarray(0, length - used);
          this.bytes(at + used, part.length).set(part);
          used += part.length;
          if (used >= length) break;
        }
        this.u32(out, used);
        return OK;
      },
      path_open: (fd, follow, at, length, flags, rights, inheriting, mode, out) => {
        const path = this.path(fd, at, length);
        if (path === null) return NOENT;
        const CREATE = 1;
        const DIR = 2;
        const EXCLUSIVE = 4;
        const TRUNCATE = 8;
        if (this.directories.has(path)) {
          this.open.set(this.next, { type: DIRECTORY, path });
        } else {
          if (flags & DIR) return this.files.has(path) ? NOTDIR : NOENT;
          if (this.files.has(path)) {
            if (flags & CREATE && flags & EXCLUSIVE) return EXIST;
            if (flags & TRUNCATE) this.files.set(path, new Uint8Array(0));
          } else {
            if (!(flags & CREATE) || !this.directories.has(path.split('/').slice(0, -1).join('/')))
              return NOENT;
            this.files.set(path, new Uint8Array(0));
          }
          this.open.set(this.next, { type: REGULAR, path, at: 0, append: Boolean(mode & 1) });
        }
        this.u32(out, this.next++);
        return OK;
      },
      path_filestat_get: (fd, follow, at, length, out) => {
        const path = this.path(fd, at, length);
        if (path === null) return NOENT;
        if (this.directories.has(path)) return this.stat(out, DIRECTORY, 0);
        return this.files.has(path) ? this.stat(out, REGULAR, this.files.get(path).length) : NOENT;
      },
      path_filestat_set_times: () => OK,
      path_create_directory: (fd, at, length) => {
        const path = this.path(fd, at, length);
        if (path === null || !this.directories.has(path.split('/').slice(0, -1).join('/'))) return NOENT;
        if (this.directories.has(path) || this.files.has(path)) return EXIST;
        this.directories.add(path);
        return OK;
      },
      path_unlink_file: (fd, at, length) => {
        const path = this.path(fd, at, length);
        return path !== null && this.files.delete(path) ? OK : NOENT;
      },
      path_remove_directory: (fd, at, length) => {
        const path = this.path(fd, at, length);
        if (!path || !this.directories.has(path)) return NOENT;
        if ([...this.files.keys(), ...this.directories].some(p => p.startsWith(path + '/'))) return NOTEMPTY;
        this.directories.delete(path);
        return OK;
      },
      path_rename: (fd, at, length, toFd, to, toLength) => {
        const path = this.path(fd, at, length);
        const target = this.path(toFd, to, toLength);
        if (path === null || target === null || !this.files.has(path)) return NOENT;
        this.files.set(target, this.files.get(path));
        if (target !== path) this.files.delete(path);
        return OK;
      },
      path_link: () => INVAL,
      path_symlink: () => INVAL,
      path_readlink: () => INVAL,
      sock_accept: () => BADF,
      sock_recv: () => BADF,
      sock_send: () => BADF,
      sock_shutdown: () => BADF,
    };
    // read, write and exit stop the program from here. What follows the stop, if anything, has no effect.
    const guarded = Object.entries(calls).map(([name, call]) => [
      name,
      (...values) => {
        if (!this.over)
          try {
            return call(...values);
          } catch (error) {
            this.over = error;
          }
        return trap();
      },
    ]);
    return { wasi_snapshot_preview1: Object.fromEntries(guarded) };
  }
  // Runs the program and returns its exit code. Traps and stops of read and write pass through. more: other
  // functions it may call, and who offers them.
  async run(module, more = {}, watcher) {
    const instance = await WebAssembly.instantiate(module, { ...this.imports(), ...more });
    if (watcher) watcher.instance = instance;
    this.memory = instance.exports.memory;
    this.flush = instance.exports.lab_flush;
    try {
      instance.exports._start();
      return 0;
    } catch (error) {
      const cause = this.over ?? error;
      if (cause instanceof Exit) return cause.code;
      throw cause;
    }
  }
}
