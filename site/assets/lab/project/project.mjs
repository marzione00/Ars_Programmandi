// The files of a laboratory and the part of them that a program can see. No DOM here.
import { it } from '../../common/i18n.mjs';
import { MAX_FILE, MAX_PROJECT } from '../../common/limits.mjs';
import { checkLocalFiles, checkedTree, validPath } from '../../common/paths.mjs';

export const MAX_TEXT = 200000;
const encoder = new TextEncoder();
export const encode = text => encoder.encode(text);
// The text of a file, or null when it is not text.
export function decode(bytes) {
  if (bytes.length > MAX_TEXT * 4) return null;
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return text.includes('\0') || text.length > MAX_TEXT ? null : text;
  } catch {
    return null;
  }
}

// What the editor says of a file it cannot change: the reason and, when there is one, the text.
export function preview(bytes) {
  const size = (bytes.length / 1024).toFixed(0) + ' KiB';
  if (bytes.length > MAX_TEXT)
    try {
      new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      return it`File di testo troppo grande per l’editor (${size}). I programmi possono leggerlo.`;
    } catch {
      /* not UTF-8 */
    }
  // Spreadsheets often save in the encoding of the system. The file stays as it is: here it is only shown.
  if (bytes.length <= MAX_TEXT && !bytes.some(byte => byte < 9 || (byte > 13 && byte < 32)))
    return (
      it`File di testo in codifica Windows-1252, mostrato in sola lettura. In un programma va indicata la codifica, oppure va salvato in UTF-8.\n\n` +
      new TextDecoder('windows-1252').decode(bytes)
    );
  return it`File non testuale (${size}).`;
}

// Lessons and exercises live each in a folder of their own, lezioni/NAME/, esempi/NAME/ and esercizi/NAME/ or, in the
// English pages, lessons/NAME/, examples/NAME/ and exercises/NAME/, so that two
// programs with a class called Main never meet. Every other file belongs to the free project.
const UNIT = /^(?:lezioni|esercizi|esempi|lessons|exercises|examples)\/[^/]+\//;
export const unitOf = path => UNIT.exec(path)?.[0] ?? '';
export function unitFiles(files, path) {
  const unit = unitOf(path);
  return [...files]
    .filter(([name]) => unitOf(name) === unit)
    .map(([name, bytes]) => [name.slice(unit.length), bytes]);
}

export class Project {
  constructor(value = {}) {
    this.files = checkLocalFiles(
      (value.files ?? []).map(([path, bytes]) => [
        path,
        bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes),
      ]),
    );
    this.open = (Array.isArray(value.open) ? value.open : [])
      .filter((path, i, all) => this.files.has(path) && all.indexOf(path) === i)
      .slice(0, 20);
    this.active = this.open.includes(value.active) ? value.active : (this.open[0] ?? '');
    // The values prepared for a program belong to its folder: those of an example never reach another one.
    const inputs = Array.isArray(value.inputs)
      ? value.inputs
      : typeof value.input === 'string'
        ? [[unitOf(this.active), value.input]]
        : [];
    this.inputs = new Map(
      inputs
        .filter(([unit, text]) => typeof unit === 'string' && typeof text === 'string' && text)
        .map(([unit, text]) => [unit, text.slice(0, 100000)]),
    );
  }
  get input() {
    return this.inputs.get(unitOf(this.active)) ?? '';
  }
  set input(text) {
    if (text) this.inputs.set(unitOf(this.active), text.slice(0, 100000));
    else this.inputs.delete(unitOf(this.active));
  }
  saved() {
    return { files: [...this.files], open: this.open, active: this.active, inputs: [...this.inputs] };
  }
  // The name a path is stored with: two ways to write it are the same file.
  static name(path) {
    const name = String(path)
      .normalize('NFC')
      .trim()
      .replace(/^(?:\.\/+)+/, '');
    if (!validPath(name)) throw Error(it`Nome del file non valido: ` + String(path).slice(0, 100) + '.');
    return name;
  }
  // A new empty file. One that exists is never replaced.
  create(path) {
    const name = Project.name(path);
    if (this.files.has(name)) throw Error(it`Esiste già un file con questo nome.`);
    return this.write(name, new Uint8Array(0));
  }
  // Adds or replaces a file. The whole tree stays valid: no path is both a file and a folder.
  write(path, bytes) {
    const name = Project.name(path);
    if (bytes.length > MAX_FILE) throw Error(it`Il file ` + name + it` supera 32 MiB.`);
    const others = [...this.files].filter(([p]) => p !== name);
    if (others.reduce((n, [, b]) => n + b.length, bytes.length) > MAX_PROJECT)
      throw Error(it`I file del progetto superano 96 MiB.`);
    if (others.some(([p]) => p.toLowerCase() === name.toLowerCase()))
      throw Error(it`Esiste già un file con questo nome, scritto con altre maiuscole.`);
    checkedTree([...others.map(([p]) => p), name]);
    this.files.set(name, bytes);
    return name;
  }
  remove(path) {
    const unit = unitOf(path);
    this.files.delete(path);
    this.close(path);
    if (unit && ![...this.files.keys()].some(name => unitOf(name) === unit)) this.inputs.delete(unit);
  }
  show(path) {
    if (!this.files.has(path)) throw Error(it`File non trovato: ` + path);
    if (!this.open.includes(path)) {
      this.open.push(path);
      if (this.open.length > 20) this.open.shift();
    }
    this.active = path;
  }
  close(path) {
    const i = this.open.indexOf(path);
    if (i < 0) return;
    this.open.splice(i, 1);
    if (this.active === path) this.active = this.open[Math.min(i, this.open.length - 1)] ?? '';
  }
  rename(from, to) {
    const bytes = this.files.get(from);
    if (!bytes) throw Error(it`File non trovato: ` + from);
    to = Project.name(to);
    if (to === from) return to;
    if (this.files.has(to)) throw Error(it`Esiste già un file con questo nome.`);
    this.files.delete(from);
    try {
      to = this.write(to, bytes);
    } catch (error) {
      this.files.set(from, bytes);
      throw error;
    }
    this.open = this.open.map(p => (p === from ? to : p));
    if (this.active === from) this.active = to;
    return to;
  }
  // Files a program wrote or deleted, seen from its folder.
  apply(unit, changed, removed) {
    const refused = [];
    for (const [path, bytes] of changed)
      try {
        this.write(unit + path, bytes);
      } catch (error) {
        refused.push(error.message);
      }
    for (const path of removed) this.remove(unit + path);
    return refused;
  }
}
