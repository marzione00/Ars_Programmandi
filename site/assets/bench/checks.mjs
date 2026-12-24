// What the bench accepts from the browser, from an archive or from R: scripts, packages, plots, saved projects.
import { it } from '../common/i18n.mjs';
import { MAX_MANIFEST, MAX_PACKAGES, MAX_PIXELS, MAX_SCRIPT } from '../common/limits.mjs';
import { MANIFEST, WORKSPACE, checkLocalFiles, userPath } from '../common/paths.mjs';

export function packageNames(s) {
  const list = [
    ...new Set(
      String(s)
        .split(/[,\s]+/)
        .filter(Boolean),
    ),
  ];
  if (
    !list.length ||
    list.length > 50 ||
    list.some(p => !/^[A-Za-z][A-Za-z0-9.]*$/.test(p) || p.length > 100)
  )
    throw new Error(it`Inserisci nomi validi di pacchetti R, separati da virgola.`);
  return list;
}
const decoder = new TextDecoder('utf-8', { fatal: true });
export function checkScript(s) {
  if (typeof s !== 'string' || s.length > MAX_SCRIPT || s.includes('\0'))
    throw new Error(it`Script non valido o oltre 200.000 caratteri.`);
  return s;
}
export function decodeScript(bytes) {
  if (bytes.length > MAX_SCRIPT * 4) throw new Error(it`Script troppo grande.`);
  return checkScript(decoder.decode(bytes));
}
export function validPackage(p) {
  return typeof p === 'string' && p.length <= 100 && /^[A-Za-z][A-Za-z0-9.]*$/.test(p);
}
export function checkedPackages(list) {
  if (!Array.isArray(list) || list.length > MAX_PACKAGES || list.some(p => !validPackage(p)))
    throw new Error(it`Elenco pacchetti non valido.`);
  return [...new Set(list)];
}
export function checkedState(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state) || !userPath(state.name))
    throw new Error(it`Stato locale non valido.`);
  return { name: state.name, code: checkScript(state.code), packages: checkedPackages(state.packages ?? []) };
}
export function checkProject(entries) {
  const raw = entries.get(MANIFEST);
  if (!(raw instanceof Uint8Array) || raw.length > MAX_MANIFEST)
    throw new Error(it`Manifesto assente o troppo grande.`);
  let m;
  try {
    m = JSON.parse(decoder.decode(raw));
  } catch {
    throw new Error(it`Manifesto non valido.`);
  }
  if (
    !m ||
    typeof m !== 'object' ||
    m.format !== 'Lab_R' ||
    m.version !== 1 ||
    !userPath(m.activeScript) ||
    !/\.r$/i.test(m.activeScript) ||
    !entries.has(m.activeScript)
  )
    throw new Error(it`Manifesto progetto non valido.`);
  const packages = checkedPackages(m.packages);
  const code = decodeScript(entries.get(m.activeScript));
  const files = checkLocalFiles([...entries].filter(([p]) => p !== MANIFEST && p !== WORKSPACE));
  let metadata;
  if (Object.hasOwn(m, 'ideFile')) {
    if (
      !userPath(m.ideFile) ||
      !/^lab-r-notebook(?:-[1-9][0-9]*)?\.json$/.test(m.ideFile) ||
      !files.has(m.ideFile)
    )
      throw Error(it`Metadati IDE mancanti o non validi.`);
    metadata = files.get(m.ideFile);
    files.delete(m.ideFile);
  }
  return { activeScript: m.activeScript, code, packages, files, metadata, workspace: entries.get(WORKSPACE) };
}
export function plotAllowed(w, h) {
  return Number.isSafeInteger(w) && Number.isSafeInteger(h) && w > 0 && h > 0 && w * h <= MAX_PIXELS;
}
