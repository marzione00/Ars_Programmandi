// The part of Linux that a program in assembly meets: keyboard, screen, the files of the project, memory on
// request, the clock. A service answers as the kernel does, with a negative number when it refuses. Nothing here
// touches the page, the network or the files of the user: the files are copies, given back at the end.
import { it } from '../../common/i18n.mjs';
import { HEAP, hex } from './computer.mjs';

// What each service is for, as the page says it, and the device it works with.
export const SERVICES = {
  read: [it`leggere`, 'tastiera'],
  write: [it`scrivere`, 'schermo'],
  exit: [it`terminare il programma`, 'processi'],
  exit_group: [it`terminare il programma`, 'processi'],
  getpid: [it`il numero del processo`, 'processi'],
  open: [it`aprire un file`, 'disco'],
  openat: [it`aprire un file`, 'disco'],
  creat: [it`creare un file`, 'disco'],
  close: [it`chiudere un file`, 'disco'],
  lseek: [it`spostarsi in un file`, 'disco'],
  unlink: [it`cancellare un file`, 'disco'],
  unlinkat: [it`cancellare un file`, 'disco'],
  brk: [it`spostare la fine dello heap`, 'memoria'],
  mmap: [it`chiedere pagine di memoria`, 'memoria'],
  munmap: [it`restituire pagine di memoria`, 'memoria'],
  nanosleep: [it`aspettare`, 'processi'],
  clock_nanosleep: [it`aspettare`, 'processi'],
  time: [it`l’ora`, 'processi'],
  gettimeofday: [it`l’ora`, 'processi'],
  clock_gettime: [it`l’ora`, 'processi'],
  getrandom: [it`byte casuali`, 'processi'],
  ioctl: [it`regolare un dispositivo`, 'processi'],
};
export const REFUSED = {
  '-2': it`ENOENT, il file non esiste`,
  '-9': it`EBADF, il descrittore non è aperto`,
  '-12': it`ENOMEM, la memoria chiesta è troppa`,
  '-14': it`EFAULT, l’indirizzo non appartiene al programma`,
  '-19': it`ENODEV, il simulatore concede soltanto memoria anonima`,
  '-22': it`EINVAL, un argomento non è valido`,
  '-25': it`ENOTTY, non è un terminale`,
  '-38': it`ENOSYS, il servizio non esiste`,
};
const MOST = 1n << 20n;
const ALIAS = {
  exit_group: 'exit',
  creat: 'open',
  openat: 'open',
  unlinkat: 'unlink',
  clock_nanosleep: 'nanosleep',
};
const TRUNC = 0x200n;
const CREATE = 0x40n;
const APPEND = 0x400n;

// machine: a Computer; way: {services: {number: name}, call: [number, arguments…, answer], width: bytes of a
// register, names, offered, said}. Returns the answer, or null when the program ends or waits for the keyboard.
export function serve(machine, way) {
  const { services, call, names, width = 8 } = way;
  const mask = width === 8 ? 0xffffffffffffffffn : 0xffffffffn;
  const given = call.slice(1, -1).map(r => machine.regs[r] & mask);
  const number = Number(machine.regs[call[0]] & mask);
  const name = services[number];
  const kind = ALIAS[name] ?? name;
  const notice = text => machine.notice(`${way.said}: ${text}`);
  const service = (machine.service = {
    number,
    name,
    kind,
    device: SERVICES[name]?.[1],
    bytes: null,
    answer: null,
    arguments: given,
    way,
  });
  if (kind === 'exit') {
    machine.finish(Number(given[0] & 0xffn));
    return null;
  }
  let answer;
  if (!kind) {
    notice(it`il servizio numero ${number} non è disponibile nel simulatore. Sono previsti ${way.offered}.`);
    answer = -38n;
  } else if (kind === 'read' && given[0] === 0n) {
    answer = keyboard();
  } else {
    answer = KINDS[kind](machine, given, { service, notice, names, name });
  }
  if (answer === null) return null;
  service.answer = answer;
  machine.regs[call.at(-1)] = BigInt.asUintN(width * 8, answer);
  return answer;

  function keyboard() {
    const [, buffer, size] = given;
    const count = size > MOST ? Number.MAX_SAFE_INTEGER : Number(size);
    if (!machine.reaches(buffer, count)) {
      notice(
        it`i ${size} byte a partire da ${hex(buffer)} non sono tutti accessibili. In ${names[2]} va l’indirizzo, in ${names[3]} il numero di byte.`,
      );
      return -14n;
    }
    const left = machine.input.length - machine.inputAt;
    if (!left && !machine.inputClosed && count) {
      machine.status = 'ingresso';
      return null;
    }
    let n = 0;
    while (n < count && n < left) {
      const byte = machine.input[machine.inputAt + n];
      machine.store(buffer + BigInt(n), 1, BigInt(byte));
      n++;
      if (byte === 10) break;
    }
    service.bytes = machine.input.slice(machine.inputAt, machine.inputAt + n);
    machine.show(service.bytes);
    machine.inputAt += n;
    return BigInt(n);
  }
}
const KINDS = {
  read(machine, [file, buffer, size], { service, notice, names }) {
    const open = machine.open.get(Number(file));
    if (!open) {
      notice(it`il descrittore ${file} non è aperto. Per leggere dalla tastiera ${names[1]} vale 0.`);
      return -9n;
    }
    const count = size > MOST ? Number.MAX_SAFE_INTEGER : Number(size);
    if (!machine.reaches(buffer, count)) return -14n;
    const bytes = (machine.files.get(open.path) ?? new Uint8Array(0)).slice(open.at, open.at + count);
    bytes.forEach((byte, k) => machine.store(buffer + BigInt(k), 1, BigInt(byte)));
    machine.undo({ at: [open, open.at] });
    open.at += bytes.length;
    Object.assign(service, { bytes, device: 'disco', path: open.path });
    return BigInt(bytes.length);
  },
  write(machine, [file, buffer, size], { service, notice, names }) {
    const screen = file === 1n || file === 2n;
    const open = machine.open.get(Number(file));
    const count = size > MOST ? Number.MAX_SAFE_INTEGER : Number(size);
    if (!screen && !open) {
      notice(it`il descrittore ${file} non è aperto. Per scrivere sul terminale ${names[1]} vale 1.`);
      return -9n;
    }
    if (!machine.reaches(buffer, count)) {
      notice(
        it`i ${size} byte a partire da ${hex(buffer)} non sono tutti accessibili. In ${names[2]} va l’indirizzo, in ${names[3]} il numero di byte.`,
      );
      return -14n;
    }
    service.bytes = machine.bytes(buffer, count);
    if (screen) {
      machine.print(Number(file), service.bytes);
    } else {
      const old = machine.files.get(open.path) ?? new Uint8Array(0);
      const from = open.append ? old.length : open.at;
      const made = new Uint8Array(Math.max(old.length, from + count));
      made.set(old);
      made.set(service.bytes, from);
      machine.undo({ file: [open.path, old], at: [open, open.at] });
      machine.files.set(open.path, made);
      open.at = from + count;
      Object.assign(service, { device: 'disco', path: open.path });
    }
    return BigInt(count);
  },
  open(machine, given, { service, name }) {
    const [path, flags] =
      name === 'openat' ? given.slice(1) : name === 'creat' ? [given[0], CREATE | TRUNC | 1n] : given;
    const called = machine.text(path);
    if (called === null) return -14n;
    const key = called.replace(/^(?:\.\/)+/, '');
    const there = machine.files.has(key);
    service.path = key;
    if (!there && !(flags & CREATE)) return -2n;
    let descriptor = 3;
    while (machine.open.has(descriptor)) descriptor++;
    const old = machine.files.get(key);
    machine.undo({ file: [key, old], close: descriptor });
    if (!there || (flags & TRUNC && flags & 3n)) machine.files.set(key, new Uint8Array(0));
    machine.open.set(descriptor, { path: key, at: 0, append: Boolean(flags & APPEND) });
    return BigInt(descriptor);
  },
  close(machine, [file], { service }) {
    const key = Number(file);
    const open = machine.open.get(key);
    if (!open) return file < 3n ? 0n : -9n;
    service.path = open.path;
    machine.undo({ reopen: [key, open] });
    machine.open.delete(key);
    return 0n;
  },
  lseek(machine, [file, shift, from]) {
    const open = machine.open.get(Number(file));
    if (!open) return file < 3n ? -29n : -9n;
    const at =
      BigInt.asIntN(64, shift) +
      (from === 0n ? 0n : from === 1n ? BigInt(open.at) : BigInt(machine.files.get(open.path)?.length ?? 0));
    if (at < 0n || from > 2n) return -22n;
    machine.undo({ at: [open, open.at] });
    open.at = Number(at);
    return at;
  },
  unlink(machine, given, { service, name }) {
    const key = machine.text(given[name === 'unlinkat' ? 1 : 0])?.replace(/^(?:\.\/)+/, '');
    if (key == null) return -14n;
    service.path = key;
    if (!machine.files.has(key)) return -2n;
    machine.undo({ file: [key, machine.files.get(key)] });
    machine.files.delete(key);
    return 0n;
  },
  brk(machine, [wanted]) {
    const now = HEAP + BigInt(machine.heapSize);
    return wanted < HEAP ? now : machine.resize(Number(wanted - HEAP)) ? wanted : now;
  },
  mmap(machine, [, length, , flags]) {
    if (!(flags & 0x20n)) return -19n;
    if (!length) return -22n;
    const from = machine.heapSize + ((4096 - (machine.heapSize % 4096)) % 4096);
    return length <= MOST * 64n && machine.resize(from + Number((length + 4095n) & ~4095n))
      ? HEAP + BigInt(from)
      : -12n;
  },
  munmap: () => 0n,
  ioctl: () => -25n,
  getpid: () => 1000n,
  nanosleep: () => 0n,
  time(machine, [where]) {
    const now = BigInt(Math.floor(machine.once(() => Date.now()) / 1000));
    if (where) {
      if (!machine.reaches(where, 8)) return -14n;
      machine.store(where, 8, now);
    }
    return now;
  },
  gettimeofday(machine, [where]) {
    const now = machine.once(() => Date.now());
    if (where) {
      if (!machine.reaches(where, 16)) return -14n;
      machine.store(where, 8, BigInt(Math.floor(now / 1000)));
      machine.store(where + 8n, 8, BigInt(Math.floor((now % 1000) * 1000)));
    }
    return 0n;
  },
  clock_gettime(machine, [clock, where]) {
    const now = machine.once(() => (clock === 0n ? Date.now() : performance.now()));
    if (!machine.reaches(where, 16)) return -14n;
    machine.store(where, 8, BigInt(Math.floor(now / 1000)));
    machine.store(where + 8n, 8, BigInt(Math.floor((now % 1000) * 1e6)));
    return 0n;
  },
  getrandom(machine, [where, size]) {
    const count = Math.min(Number(size > MOST ? MOST : size), 256);
    if (!machine.reaches(where, count)) return -14n;
    machine
      .once(() => crypto.getRandomValues(new Uint8Array(count)))
      .forEach((byte, k) => machine.store(where + BigInt(k), 1, BigInt(byte)));
    return BigInt(count);
  },
};
