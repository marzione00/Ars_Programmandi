// Names of files and folders: what is accepted in a project, wherever it comes from.
import { it } from './i18n.mjs';
import { MAX_ENTRIES, MAX_FILE, MAX_PROJECT } from './limits.mjs';

export function validPath(path) {
  return (
    typeof path === 'string' &&
    path.length > 0 &&
    path.length <= 512 &&
    !path.includes('\\') &&
    !/[\x00-\x1f\x7f-\x9f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/.test(path) &&
    !path.includes(':') &&
    path
      .split('/')
      .every(
        p =>
          p &&
          p !== '.' &&
          p !== '..' &&
          p.length <= 200 &&
          p === p.normalize('NFC') &&
          !/[. ]$/.test(p) &&
          !/[<>"|?*]/.test(p) &&
          !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(p),
      )
  );
}
export function safeFilename(name) {
  return (
    validPath(name) &&
    !name.includes('/') &&
    !['.lab-r-manifest.json', '.lab-r-workspace.rdata'].includes(name.toLowerCase())
  );
}
export function scriptName(value) {
  const name = String(value).trim();
  const path = /\.r$/i.test(name) ? name : name + '.R';
  if (!validPath(name) || !name.split('/').every(safeFilename) || !validPath(path))
    throw Error(it`Percorso script non valido.`);
  return path;
}
export const MANIFEST = '.lab-r-manifest.json';
export const WORKSPACE = '.lab-r-workspace.RData';
export function reservedPath(path) {
  return path
    .split('/')
    .some(s => s.toLowerCase() === MANIFEST.toLowerCase() || s.toLowerCase() === WORKSPACE.toLowerCase());
}
export function userPath(path) {
  return validPath(path) && !reservedPath(path);
}
export function checkedSize(size, max = MAX_FILE) {
  if (!Number.isSafeInteger(size) || size < 0 || size > max)
    throw new Error(it`Dimensione file non valida o oltre il limite.`);
  return size;
}
export function checkedTree(paths) {
  if (paths.length > MAX_ENTRIES) throw new Error(it`Troppi file.`);
  const seen = new Set();
  const dirs = new Set();
  for (const path of paths) {
    if (!validPath(path)) throw new Error(it`Percorso non valido.`);
    const key = path.normalize('NFC').toLowerCase();
    if (seen.has(key) || dirs.has(key)) throw new Error(it`Percorsi duplicati o in conflitto.`);
    const parts = key.split('/');
    for (let i = 1; i < parts.length; i++) {
      const p = parts.slice(0, i).join('/');
      if (seen.has(p)) throw new Error(it`Conflitto tra file e cartella.`);
      dirs.add(p);
    }
    seen.add(key);
  }
}
export function checkLocalFiles(entries) {
  if (!Array.isArray(entries) || entries.length > MAX_ENTRIES)
    throw new Error(it`Archivio locale non valido.`);
  let total = 0;
  const files = new Map();
  const paths = [];
  for (const entry of entries) {
    if (!Array.isArray(entry) || entry.length !== 2) throw new Error(it`Voce locale non valida.`);
    const [path, bytes] = entry;
    if (!userPath(path) || !(bytes instanceof Uint8Array)) throw new Error(it`File locale non valido.`);
    total += checkedSize(bytes.byteLength);
    if (total > MAX_PROJECT) throw new Error(it`Archivio locale troppo grande.`);
    paths.push(path);
    files.set(path, bytes);
  }
  checkedTree(paths);
  return files;
}
