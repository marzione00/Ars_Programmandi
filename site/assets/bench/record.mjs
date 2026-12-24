// The working environment of a project, saved in the browser and in its archive: scripts, notebooks, preferences,
// earlier copies. Whatever is read is checked field by field.
import { it } from '../common/i18n.mjs';
import { MAX_FILE } from '../common/limits.mjs';
import { checkLocalFiles, scriptName, userPath } from '../common/paths.mjs';
import { checkScript, checkedState } from './checks.mjs';
import { MAX_NOTEBOOK_IMAGES, cleanImages } from './images.mjs';
import { MAX_RMD_CELL, MAX_RMD_CELLS, MAX_RMD_RAW, MAX_RMD_TOTAL, RMD_EXT, validHead } from './rmd.mjs';

export const IDE_FILE = 'lab-r-notebook.json';
// Auxiliary files live only in the export and never replace a user's file or directory.
export function availableArchiveName(files, name) {
  const entries = new Set([...files.keys()].map(path => path.split('/')[0].toLowerCase()));
  const dot = name.lastIndexOf('.');
  let candidate = name;
  for (let suffix = 2; entries.has(candidate.toLowerCase()); suffix++) {
    candidate = name.slice(0, dot) + '-' + suffix + name.slice(dot);
  }
  return candidate;
}
export function draftArchive(files, tabs, approve) {
  const result = new Map(files);
  const encoder = new TextEncoder();
  for (const tab of tabs) {
    const bytes = encoder.encode(tab.code);
    const previous = files.get(tab.name);
    if (
      previous &&
      (previous.length !== bytes.length || previous.some((x, i) => x !== bytes[i])) &&
      !approve(tab.name)
    ) {
      throw Error(it`Salvataggio annullato.`);
    }
    result.set(tab.name, bytes);
  }
  return checkLocalFiles([...result]);
}
export const PROFILES = Object.freeze({
  lite: { file: 16 * 1048576, plots: 5, width: 640, pixels: 3000000 },
  standard: { file: 32 * 1048576, plots: 10, width: 1024, pixels: 8000000 },
  advanced: { file: MAX_FILE, plots: 20, width: 1600, pixels: 12000000 },
});
export function validTitle(s) {
  s = String(s).trim();
  if (!s || s.length > 80 || /[\x00-\x1f\x7f]/.test(s))
    throw Error(it`Nome progetto non valido (1–80 caratteri).`);
  return s;
}
// An active notebook and its inactive drafts share the metadata entry of
// the project ZIP. Keep its byte limit in sync with importedIde/projectSnapshot.
const MAX_NOTEBOOK_TABS = 24;
const MAX_IDE_BYTES = 9 * 1048576;
const OUTPUT_NOTICE = it`\n[Output abbreviato]`;
const draftFull = () =>
  Error(
    it`Le schede e i risultati superano i 9 MiB del progetto. Salva e chiudi una scheda del notebook oppure rimuovi alcune figure.`,
  );
const notebookKey = path => path?.normalize('NFC').toLowerCase() ?? null;
function cleanDocument(doc, strict) {
  if (doc == null) return null;
  if (
    typeof doc === 'object' &&
    !Array.isArray(doc) &&
    typeof doc.name === 'string' &&
    userPath(doc.name) &&
    RMD_EXT.test(doc.name)
  ) {
    if (strict && doc.eol !== undefined && doc.eol !== '\n' && doc.eol !== '\r\n')
      throw Error(it`Fine riga del notebook non valida.`);
    return { name: doc.name, eol: doc.eol === '\r\n' ? '\r\n' : '\n' };
  }
  if (strict) throw Error(it`Percorso del notebook non valido.`);
  return null;
}

// This is deliberately not a recursive call to cleanIde. Drafts are flat and
// cannot contain other drafts, project preferences or executable metadata.
function cleanNotebook(value, strict) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !Array.isArray(value.cells))
    throw Error(it`Bozza del notebook non valida.`);
  const doc = cleanDocument(value.doc, strict);
  const cells = [];
  let total = 0;
  let rawTotal = 0;
  let imageBytes = 0;
  for (const c of value.cells) {
    if (
      !c ||
      cells.length >= MAX_RMD_CELLS ||
      !['text', 'r'].includes(c.type) ||
      typeof c.source !== 'string' ||
      c.source.length > MAX_RMD_CELL
    ) {
      throw Error(it`Cella notebook non valida.`);
    }
    total += c.source.length;
    if (total > MAX_RMD_TOTAL) throw Error(it`Notebook troppo grande.`);
    // Keep legacy output sanitization when reading pre-draft projects. A
    // switch must never silently discard the contents of the preceding tab.
    // boundedText appends a visible marker after the 12,000-character limit.
    const marked =
      typeof c.output === 'string' &&
      c.output.length === 12000 + OUTPUT_NOTICE.length &&
      c.output.endsWith(OUTPUT_NOTICE);
    if (
      strict &&
      c.output !== undefined &&
      (typeof c.output !== 'string' || (c.output.length > 12000 && !marked))
    ) {
      throw Error(it`Output della cella non valido o oltre 12.000 caratteri.`);
    }
    const output = marked ? c.output : typeof c.output === 'string' ? c.output.slice(0, 12000) : '';
    const cell = {
      type: c.type,
      source: checkScript(c.source),
      output,
      images: cleanImages(c.images),
      stale: c.stale === true,
    };
    imageBytes += cell.images.reduce((n, src) => n + src.length, 0);
    if (imageBytes > MAX_NOTEBOOK_IMAGES)
      throw Error(it`Figure del notebook oltre 6 MiB. Esporta o rimuovi alcune figure.`);
    if (c.type === 'text' && c.yaml === true) cell.yaml = true;
    if (c.type === 'r' && c.ran === true) cell.ran = true;
    if (typeof c.raw === 'string' && c.raw.length <= MAX_RMD_RAW && !c.raw.includes('\0')) {
      rawTotal += c.raw.length;
      if (rawTotal > MAX_RMD_TOTAL) throw Error(it`Notebook troppo grande.`);
      cell.raw = c.raw;
    } else if (strict && c.raw !== undefined) {
      throw Error(it`Testo originale della cella non valido.`);
    }
    if (c.type === 'r' && validHead(c.head)) cell.head = c.head;
    else if (strict && c.head !== undefined) throw Error(it`Intestazione del chunk non valida.`);
    cells.push(cell);
  }
  return { ...(doc ? { doc } : {}), cells };
}

export function cleanIde(v = {}) {
  return checkedIde(v, false);
}
function checkedIde(v, strict) {
  if (!v || typeof v !== 'object') throw Error(it`Metadati IDE non validi.`);
  const tabs = [];
  const seen = new Set();
  let length = 0;
  for (const t of Array.isArray(v.tabs) ? v.tabs : []) {
    if (tabs.length >= 24) throw Error(it`Massimo 24 script aperti.`);
    const n = scriptName(t.name);
    const c = checkScript(t.code);
    length += c.length;
    if (length > 1500000 || seen.has(n.toLowerCase())) throw Error(it`Schede duplicate o troppo grandi.`);
    seen.add(n.toLowerCase());
    tabs.push({ name: n, code: c });
  }
  const inactive = v.drafts === undefined ? [] : v.drafts;
  if (!Array.isArray(inactive)) throw Error(it`Elenco delle bozze non valido.`);
  if (inactive.length >= MAX_NOTEBOOK_TABS)
    throw Error(it`Massimo 24 notebook aperti. Salva e chiudi una scheda prima di aprirne un’altra.`);
  const active = cleanNotebook(
    { doc: v.doc, cells: v.cells === undefined ? [] : v.cells },
    strict || inactive.length > 0,
  );
  const result = {
    title: validTitle(v.title ?? it`Progetto iniziale`),
    tabs,
    ...active,
    split: Number.isInteger(v.split) && v.split >= 30 && v.split <= 70 ? v.split : 57,
    history: (Array.isArray(v.history) ? v.history : [])
      .slice(-8)
      .filter(h => h && typeof h.code === 'string' && h.code.length <= 200000 && typeof h.name === 'string')
      .map(h => ({
        name: scriptName(h.name),
        code: checkScript(h.code),
        time: String(h.time ?? '').slice(0, 40),
      })),
    layout: ['auto', 'desktop', 'tablet'].includes(v.layout) ? v.layout : 'auto',
    profile: Object.hasOwn(PROFILES, v.profile) ? v.profile : 'standard',
    font: [14, 16, 18, 20, 22].includes(v.font) ? v.font : 16,
    width: ['balanced', 'editor', 'results'].includes(v.width) ? v.width : 'balanced',
  };
  if (!inactive.length) {
    if (strict && new TextEncoder().encode(JSON.stringify(result)).length > MAX_IDE_BYTES) throw draftFull();
    return result;
  }
  const paths = new Set([notebookKey(active.doc?.name)]);
  result.drafts = [];
  // Measure only validated objects. UTF-8 bytes include escaped raw text,
  // outputs, figures, scripts, history and the JSON syntax of the array.
  const encoder = new TextEncoder();
  let size = encoder.encode(JSON.stringify(result)).length;
  for (const draft of inactive) {
    if (!draft || typeof draft !== 'object' || Object.hasOwn(draft, 'drafts'))
      throw Error(it`Bozza del notebook non valida.`);
    const item = cleanNotebook(draft, true);
    const key = notebookKey(item.doc?.name);
    if (paths.has(key)) throw Error(it`Esiste già una scheda per questo notebook.`);
    paths.add(key);
    size += encoder.encode(JSON.stringify(item)).length + (result.drafts.length ? 1 : 0);
    if (size > MAX_IDE_BYTES) throw draftFull();
    result.drafts.push(item);
  }
  return result;
}

// Passing an incoming document is an explicit load/reload. Selecting a tab
// without incoming data restores its editing state and outputs, never a file.
export function switchNotebook(ide, path, incoming = null) {
  if (path !== null) cleanDocument({ name: path }, true);
  const current = checkedIde(ide, true);
  const active = current.doc?.name ?? null;
  if (incoming === null && active === path) return current;
  const drafts = [...(current.drafts ?? [])];
  const index = drafts.findIndex(d => (d.doc?.name ?? null) === path);
  let next;
  if (incoming !== null) {
    next = cleanNotebook(
      { doc: path === null ? null : { name: path, eol: incoming.eol }, cells: incoming.cells },
      true,
    );
  } else if (index >= 0) {
    next = drafts[index];
  } else if (path === null) {
    next = { cells: [] };
  } else {
    throw Error(it`Bozza non disponibile. Apri il documento dai file del progetto.`);
  }
  if (index >= 0) drafts.splice(index, 1);
  if (active !== path && (current.doc || current.cells.length))
    drafts.push({ doc: current.doc, cells: current.cells });
  return checkedIde({ ...current, doc: next.doc, cells: next.cells, drafts }, true);
}
export function cleanRegistry(v) {
  if (v === undefined) return [{ id: 'initial', title: it`Progetto iniziale` }];
  if (!Array.isArray(v) || v.length < 1 || v.length > 20) throw Error(it`Registro progetti non valido.`);
  const seen = new Set();
  return v.map(p => {
    if (!p || typeof p.id !== 'string' || !/^(initial|[a-f0-9]{32})$/.test(p.id) || seen.has(p.id))
      throw Error(it`Identificatore progetto non valido.`);
    seen.add(p.id);
    return { id: p.id, title: validTitle(p.title) };
  });
}
export function cleanArchive(a) {
  if (!a || typeof a !== 'object') throw Error(it`Progetto non disponibile.`);
  return { state: checkedState(a.state), files: [...checkLocalFiles(a.files)], ide: cleanIde(a.ide) };
}
