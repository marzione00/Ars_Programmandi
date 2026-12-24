// The files that a program has open. In its text a file is known by the variable that leads to it: the
// statements that name the variable tell what the library asks of the kernel. The library keeps a block of the
// file in the memory of the program, so most readings and writings ask nothing.
import { it } from '../../common/i18n.mjs';

const WORD = /^[\w.]+$/;
const quoted = text => /^\s*r?(["'])(.*?)\1/.exec(text ?? '')?.[2] ?? '';
const writes = mode => (/a/.test(mode) ? 'a' : /[wx]/.test(mode));
const stream = (kind, mode) =>
  (kind === 'o' || (!kind && /\bout\b|\bapp\b/.test(mode))) && (/\bapp\b/.test(mode) ? 'a' : true);
const JAVA_FILE =
  /\bnew\s+File(?:Reader|Writer|InputStream|OutputStream)?\b|\bFiles\s*\.|\bPath\s*\.|\bPrintWriter\s*\(\s*"/;

// What a statement opens: {name, file, writing}; writing is 'a' when what the file contains stays. now: the
// file is opened, used and closed at once. text: the program up to there, where the types are declared.
export function opened(language, source, text = '') {
  if (language === 'python') {
    return [
      ...source.matchAll(
        /(?:\b(\w+)\s*=\s*)?(\.\s*)?\bopen\s*\(((?:[^()]|\([^()]*\))*)\)(?:\s*as\s+(\w+)|(\s*\.))?/g,
      ),
    ].map(([, left, dot, given, as, more]) => {
      const path = dot && !/["'][^"']*\.\w+["']/.test(given);
      const mode = path
        ? quoted(given.replace(/^\s*mode\s*=/, ''))
        : (/,\s*(?:mode\s*=\s*)?["']([^"']*)["']/.exec(given)?.[1] ?? '');
      return {
        name: as ?? left ?? '',
        file: path ? '' : quoted(given),
        writing: writes(mode),
        now: Boolean(more) || !(as ?? left),
      };
    });
  }
  if (language === 'cpp') {
    const [, kind, name, given] = /\b([io]?)fstream\s+(\w+)\s*[({]([^)}]*)/.exec(source) ?? [];
    if (name) return [{ name, file: quoted(given), writing: stream(kind, given) }];
    const [, later, path] = /\b(\w+)\s*\.\s*open\s*\(([^)]*)/.exec(source) ?? [];
    const type = later && [...text.matchAll(new RegExp(`\\b([io]?)fstream\\s+${later}\\b`, 'g'))].at(-1);
    return type ? [{ name: later, file: quoted(path), writing: stream(type[1], path) }] : [];
  }
  if (language === 'java') {
    const [, name, made] =
      /\b(\w+)\s*=\s*((?:new\s+\w*(?:Scanner|Reader|Writer|Stream)|Files\s*\.\s*newBuffered(?:Reader|Writer))\s*\([\s\S]*)/.exec(
        source,
      ) ?? [];
    if (!name || /System\s*\.\s*in\b/.test(made)) return [];
    const variable = /\(\s*(\w+)\s*[,)]/.exec(made)?.[1];
    const known =
      JAVA_FILE.test(made) || (variable && new RegExp(`\\b(?:File|Path)\\s+${variable}\\b`).test(text));
    return known
      ? [
          {
            name,
            file: /"([^"]*)"/.exec(made)?.[1] ?? '',
            writing: /Writer|OutputStream/.test(made) && (/,\s*true\s*\)|\bAPPEND\b/.test(made) ? 'a' : true),
            direct: /^new\s+FileOutputStream/.test(made),
            kept: !/\btry\s*\(/.test(source),
          },
        ]
      : [];
  }
  const [, name, file, mode] =
    /(?<![\w.])([\w.]+)\s*(?:<-|=)\s*(?:gz)?file\s*\(\s*["']([^"']*)["']\s*(?:,\s*(?:open\s*=\s*)?["']([^"']*)["'])?/.exec(
      source,
    ) ?? [];
  return name && file !== 'stdin'
    ? [{ name, file, writing: writes(mode ?? ''), kept: true, closed: !mode }]
    : [];
}

// Along the steps of a program: what each one asks for its files, as {name, file, writing, number, before,
// late}, where name is the request to the kernel, before the reason of a file that closes by itself, and late
// says that it closes after the rest of the line. waits: the text stays with the library; known: what is read
// is already there. files: the names of the files that exist from the beginning.
export class OpenFiles {
  constructor(language, files = []) {
    this.language = language;
    this.list = [];
    this.there = new Set(files);
  }
  named(source) {
    return this.list.filter(({ pattern }) => pattern.test(source));
  }
  #number() {
    let n = 3;
    while (this.list.some(({ number }) => number === n)) n++;
    return n;
  }
  #open(item, frame, statement) {
    const file = {
      ...item,
      number: item.closed ? 0 : this.#number(),
      frame: frame?.id,
      block: statement.kind === 'With' ? statement : null,
      seen: false,
      waiting: false,
      read: false,
    };
    file.pattern = new RegExp(
      `(?<![\\w.])${WORD.test(item.name) ? item.name.replaceAll('.', '\\.') : '$^'}(?![\\w])`,
    );
    return file;
  }
  // The statement that has just run, and the state after it. next: the one that follows.
  step({ statement, source, text, after, next, runs }) {
    const { language } = this;
    const asks = [];
    const ask = (name, file, more) =>
      asks.push({ name, file: file.file, writing: file.writing, number: file.number, ...more });
    if (runs) {
      const fresh = opened(language, source, text);
      const used = this.named(source).filter(({ name }) => !fresh.some(item => item.name === name));
      for (const file of used) {
        const closes =
          language === 'r'
            ? new RegExp(`\\bclose\\s*\\(\\s*${file.name}\\b`).test(source)
            : new RegExp(`\\b${file.name}\\s*\\.\\s*close\\s*\\(`).test(source);
        // A connection of R that nobody has opened is opened by each function that uses it.
        if (file.closed) {
          if (!closes) {
            const writing = /\b(?:write\w*|cat)\s*\(/.test(source);
            file.number = this.#number();
            for (const name of ['openat', writing ? 'write' : 'read', 'close'])
              ask(name, { ...file, writing });
            file.number = 0;
          }
          continue;
        }
        if (closes) {
          this.#close(file, ask);
          continue;
        }
        if (!file.writing) {
          if (file.read) {
            asks.known = true;
          } else {
            ask('read', file);
            file.read = true;
          }
        } else if (file.direct || /\bflush\b|\bendl\b/.test(source)) {
          ask('write', file);
          file.waiting = false;
        } else {
          file.waiting = true;
          asks.waits = true;
        }
      }
      for (const item of fresh) {
        const file = this.#open(item, after.stack.at(-1), statement);
        const path = item.file.replace(/^\.\//, '');
        if (item.writing) {
          this.there.add(path);
        }
        // C++ goes on without a file that does not exist: the variable remembers it.
        else if (language === 'cpp' && path && !this.there.has(path)) {
          ask('openat', file, { missing: true });
          continue;
        }
        if (!item.closed) ask('openat', file);
        if (item.now) {
          ask(item.writing ? 'write' : 'read', file);
          ask('close', file);
        } else {
          this.list = this.list.filter(({ name, frame }) => name !== file.name || frame !== file.frame);
          this.list.push(file);
        }
      }
    }
    // The last one opened is the first one to close.
    for (const file of this.list.toReversed()) {
      const { why, late } = this.#over(file, after, next) ?? {};
      if (why) this.#close(file, (name, item, more) => ask(name, item, { ...more, late }), why);
    }
    return asks;
  }
  // Python closes at the end what the program has left open; the others leave it to the kernel, and what waits
  // in the buffer is lost.
  end() {
    const asks = [];
    asks.lost = this.language !== 'python' && this.list.some(({ waiting }) => waiting);
    if (this.language === 'python')
      for (const file of this.list.toReversed())
        this.#close(
          file,
          (name, item, more) =>
            asks.push({ name, file: item.file, writing: item.writing, number: item.number, ...more }),
          it`Il programma è finito e il file era ancora aperto.`,
        );
    return asks;
  }
  #close(file, ask, why = '') {
    this.list = this.list.filter(item => item !== file);
    if (file.closed) return;
    if (file.writing && file.waiting)
      ask('write', file, { before: why && why + it` La libreria consegna ciò che restava nel buffer.` });
    ask('close', file, file.writing && file.waiting ? {} : { before: why });
  }
  // Why a file is closed by itself after a step: the end of its block, of its variable or of its function.
  #over(file, after, next) {
    const frame = after.stack.find(({ id }) => id === file.frame);
    if (file.kept) return null;
    if (!frame)
      return after.hidden ? null : { why: it`La funzione è terminata e il file si chiude con lei.` };
    if (file.block) {
      const { path, line, endLine } = file.block;
      if (after.stack.at(-1) !== frame) return null;
      return next?.path === path &&
        next.line >= line &&
        next.line <= endLine &&
        !(next.kind === 'With' && next.line === line)
        ? null
        : { why: it`Il blocco with è finito e il file si chiude.`, late: true };
    }
    if (this.language === 'python') return null;
    const there = frame.vars.some(({ label }) => label === file.name);
    file.seen ||= there;
    return file.seen && !there && !frame.rest
      ? {
          why:
            this.language === 'java'
              ? it`Il blocco try è finito e il file si chiude.`
              : it`La variabile non esiste più e il file si chiude.`,
          late: true,
        }
      : null;
  }
}
