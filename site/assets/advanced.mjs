import { it } from './i18n.mjs';
import { cleanImages, MAX_NOTEBOOK_IMAGES } from './workspace.mjs';
import {
  RMD_EXT,
  MAX_RMD_CELL,
  MAX_RMD_CELLS,
  MAX_RMD_RAW,
  MAX_RMD_TOTAL,
  validHead,
  chunkInfo,
  yamlTitle,
} from './rmd.mjs';
// Pure helpers for the scientific workbench. Untrusted text never becomes executable HTML.
import { scriptName, rQuote, ROOT, MAX_FILE, MAX_PROJECT } from './core.mjs';
import {
  checkScript,
  checkedState,
  checkLocalFiles,
  validPackage,
  checkedPackages,
  userPath,
  checkedTree,
} from './security.mjs';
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
export const PACKAGE_PROFILES = {
  Statistica: ['MASS', 'boot', 'car', 'lmtest', 'broom'],
  DataScience: ['ggplot2', 'dplyr', 'tidyr', 'readxl', 'writexl'],
  Geostatistica: ['gstat', 'sf', 'sp', 'terra'],
  MachineLearning: ['randomForest', 'rpart', 'e1071', 'caret'],
  Spaziale: ['sf', 'terra', 'stars', 'sp'],
};
export const COMPLETIONS = [
  'library',
  'install.packages',
  'mean',
  'median',
  'sd',
  'var',
  'summary',
  'head',
  'str',
  'data.frame',
  'read.csv',
  'read.csv2',
  'read.table',
  'write.csv',
  'saveRDS',
  'readRDS',
  'plot',
  'hist',
  'boxplot',
  'ggplot',
  'aes',
  'geom_point',
  'geom_smooth',
  'lm',
  'glm',
  'predict',
  'anova',
  't.test',
  'cor',
  'prcomp',
  'set.seed',
  'rnorm',
  'runif',
  'sample',
  'seq',
  'rep',
  'length',
  'nrow',
  'ncol',
  'names',
  'subset',
  'aggregate',
  'lapply',
  'sapply',
  'apply',
  'ifelse',
  'is.na',
  'na.omit',
  'sessionInfo',
  'print',
  'help',
  'source',
  'list.files',
  'getwd',
  'setwd',
  'dir.create',
  'pdf',
  'png',
  'svg',
  'dev.off',
];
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
export function catalogRows(a) {
  if (!Array.isArray(a) || a.length % 4 || a.length > 120000) throw Error(it`Catalogo non valido.`);
  const seen = new Set();
  const out = [];
  for (let i = 0; i < a.length; i += 4) {
    if (!validPackage(a[i]) || seen.has(a[i])) continue;
    seen.add(a[i]);
    out.push({
      name: a[i],
      version: String(a[i + 1] ?? '').slice(0, 100),
      deps: String(a[i + 2] ?? '').slice(0, 1000),
      imports: String(a[i + 3] ?? '').slice(0, 1000),
    });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
export function csvCell(s) {
  s = String(s ?? '');
  if (/^[=+@\-\t\r]/.test(s) && !/^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}
export function csvExport(rows) {
  return rows.map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
export function importExpression(path, sep, decimal, header, encoding, na) {
  if (
    !userPath(path) ||
    ![',', ';', '\t', ' '].includes(sep) ||
    !['.', ','].includes(decimal) ||
    !['UTF-8', 'latin1', ''].includes(encoding)
  )
    throw Error(it`Parametri di importazione non validi.`);
  return it`dati <- utils::read.table(${rQuote(ROOT + '/' + path)}, header=${header ? 'TRUE' : 'FALSE'}, sep=${rQuote(sep)}, dec=${rQuote(decimal)}, fileEncoding=${rQuote(encoding)}, na.strings=c("NA", "", ${rQuote(String(na).slice(0, 100))}), quote="\\\"", comment.char="", check.names=TRUE)\nutils::head(dati)\n`;
}
export function escapeHTML(s) {
  return String(s).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
}
export function notebookHTML(title, cells) {
  const e = escapeHTML;
  const heading = yamlTitle(cells) ?? title;
  return (
    it`<!doctype html><html lang="it"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>` +
    e(heading) +
    '</title><style>body{font:16px/1.65 system-ui;max-width:900px;margin:40px auto;padding:0 20px;color:#102537}h1,h2{color:#13384e}pre{white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid #bbcbd5;padding:12px;background:#f4f7f9}section{break-inside:avoid}img{max-width:100%;height:auto}table{border-collapse:collapse}th,td{border:1px solid #bbcbd5;padding:4px 10px}blockquote{margin:0;padding-left:14px;border-left:3px solid #bbcbd5}.stale{color:#8a5200}</style><h1>' +
    e(heading) +
    it`</h1><p>Ars Programmandi · Notebook di R · Output salvati, non ricalcolati</p>` +
    cells
      .map((c, i) => {
        if (c.type === 'text' && c.yaml) return '';
        const info = c.type === 'r' ? chunkInfo(c) : null;
        if (info && !info.include) return '';
        return (
          '<section><h2>' +
          String(i + 1).padStart(2, '0') +
          ' / ' +
          (c.type === 'r'
            ? it`Codice R` + (info.label ? ' · ' + e(info.label) : '')
            : it`Testo / Markdown e LaTeX`) +
          '</h2>' +
          (c.type === 'r'
            ? (info.echo ? '<pre>' + e(c.source) + '</pre>' : '') +
              (c.stale
                ? it`<p class="stale">Risultati da aggiornare: codice o celle precedenti modificati.</p>`
                : '') +
              '<pre>' +
              e(c.output || (c.ran ? it`Eseguita senza output testuale.` : it`Non eseguita`)) +
              '</pre>' +
              cleanImages(c.images)
                .map(
                  (src, j) =>
                    '<figure><img src="' +
                    e(src) +
                    '" alt="' +
                    it`Figura ${j + 1} della cella ${i + 1}` +
                    '"><figcaption>' +
                    it`Figura ${`${i + 1}.${j + 1}`}` +
                    '</figcaption></figure>',
                )
                .join('')
            : markdownMarkup(c.source)) +
          '</section>'
        );
      })
      .join('') +
    '</html>'
  );
}
export async function hashBytes(data) {
  if (!globalThis.crypto?.subtle) throw Error(it`SHA-256 richiede HTTPS o localhost.`);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))]
    .map(x => x.toString(16).padStart(2, '0'))
    .join('');
}
export function cleanVersions(rows) {
  return rows
    .filter(p => validPackage(p.name))
    .slice(0, 500)
    .map(p => ({
      name: p.name,
      version: String(p.version).slice(0, 100),
      state: p.state === 'caricato' ? 'caricato' : 'installato',
    }));
}
// Restricted Markdown + mathematical notation. Escaping comes before markup; raw HTML and links are inert.
const GREEK = {
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  theta: 'θ',
  lambda: 'λ',
  mu: 'μ',
  sigma: 'σ',
  rho: 'ρ',
  pi: 'π',
  phi: 'φ',
  omega: 'ω',
  Delta: 'Δ',
  Sigma: 'Σ',
  sum: '∑',
  prod: '∏',
  int: '∫',
  infty: '∞',
  times: '×',
  cdot: '·',
  pm: '±',
  leq: '≤',
  geq: '≥',
  neq: '≠',
  approx: '≈',
  bar: '¯',
  zeta: 'ζ',
  eta: 'η',
  iota: 'ι',
  kappa: 'κ',
  nu: 'ν',
  xi: 'ξ',
  tau: 'τ',
  upsilon: 'υ',
  chi: 'χ',
  psi: 'ψ',
  varepsilon: 'ε',
  vartheta: 'ϑ',
  varphi: 'ϕ',
  Gamma: 'Γ',
  Theta: 'Θ',
  Lambda: 'Λ',
  Xi: 'Ξ',
  Pi: 'Π',
  Phi: 'Φ',
  Psi: 'Ψ',
  Omega: 'Ω',
  le: '≤',
  ge: '≥',
  ne: '≠',
  sim: '∼',
  equiv: '≡',
  propto: '∝',
  ll: '≪',
  gg: '≫',
  to: '→',
  rightarrow: '→',
  leftarrow: '←',
  Rightarrow: '⇒',
  Leftrightarrow: '⇔',
  mapsto: '↦',
  in: '∈',
  notin: '∉',
  subset: '⊂',
  subseteq: '⊆',
  cup: '∪',
  cap: '∩',
  emptyset: '∅',
  forall: '∀',
  exists: '∃',
  mid: '∣',
  perp: '⊥',
  partial: '∂',
  nabla: '∇',
  mp: '∓',
  div: '÷',
  ast: '∗',
  circ: '∘',
  ldots: '…',
  dots: '…',
  cdots: '⋯',
  ell: 'ℓ',
  prime: '′',
  lfloor: '⌊',
  rfloor: '⌋',
  lceil: '⌈',
  rceil: '⌉',
  langle: '⟨',
  rangle: '⟩',
};
const NAMED = new Set('log ln exp sin cos tan max min lim det Pr arg sup inf'.split(' '));
export function mathMarkup(tex) {
  if (typeof tex !== 'string' || tex.length > 1000) return '<code>' + escapeHTML(tex) + '</code>';
  let i = 0;
  let steps = 0;
  function group(depth) {
    if (depth > 14 || ++steps > 3000) throw Error(it`Formula troppo complessa`);
    if (tex[i] === '{') {
      i++;
      const s = sequence('}', depth + 1);
      if (tex[i] !== '}') throw Error(it`Gruppo incompleto`);
      i++;
      return '<mrow>' + s + '</mrow>';
    }
    return atom(depth + 1);
  }
  function atom(depth) {
    if (depth > 14 || ++steps > 3000) throw Error(it`Formula troppo complessa`);
    let c = tex[i++];
    if (c === undefined) throw Error(it`Formula incompleta`);
    if (c === '{') {
      i--;
      return group(depth + 1);
    }
    if (c === '\\') {
      const m = tex.slice(i).match(/^[A-Za-z]+/);
      if (!m) {
        const s = tex[i++] ?? '';
        return s === ' ' ? '<mspace width="0.2em"/>' : '<mo>' + escapeHTML(s) + '</mo>';
      }
      i += m[0].length;
      const cmd = m[0];
      if (cmd === 'quad' || cmd === 'qquad')
        return '<mtext>' + (cmd === 'quad' ? '\u2003' : '\u2003\u2003') + '</mtext>';
      if (cmd === 'text' || cmd === 'mathrm') {
        const label = /^\s*\{([^{}]*)\}/.exec(tex.slice(i));
        if (label) {
          i += label[0].length;
          return '<mtext>' + escapeHTML(label[1]) + '</mtext>';
        }
      }
      if (cmd === 'frac') return '<mfrac>' + group(depth + 1) + group(depth + 1) + '</mfrac>';
      if (cmd === 'sqrt') return '<msqrt>' + group(depth + 1) + '</msqrt>';
      if (['bar', 'hat', 'tilde', 'overline', 'widehat', 'vec'].includes(cmd))
        return (
          '<mover>' +
          group(depth + 1) +
          '<mo>' +
          ({ hat: '^', widehat: '^', tilde: '~', vec: '→' }[cmd] ?? '¯') +
          '</mo></mover>'
        );
      if (NAMED.has(cmd)) return '<mtext>' + cmd + '</mtext>';
      if (
        [
          'mathcal',
          'mathbf',
          'mathbb',
          'mathit',
          'boldsymbol',
          'mathsf',
          'displaystyle',
          'textstyle',
        ].includes(cmd)
      )
        return cmd.endsWith('style') ? '<mspace width="0"/>' : group(depth + 1);
      if (Object.hasOwn(GREEK, cmd)) return '<mo>' + GREEK[cmd] + '</mo>';
      if (cmd === 'left' || cmd === 'right') return atom(depth + 1);
      return '<mtext>' + escapeHTML('\\' + cmd) + '</mtext>';
    }
    if (/\d/.test(c)) {
      while (/\d|\./.test(tex[i] ?? '')) c += tex[i++];
      return '<mn>' + escapeHTML(c) + '</mn>';
    }
    if (/[A-Za-z]/.test(c)) return '<mi>' + c + '</mi>';
    if (/\s/.test(c)) return '<mspace width="0.2em"/>';
    return '<mo>' + escapeHTML(c) + '</mo>';
  }
  function sequence(stop, depth) {
    let s = '';
    while (i < tex.length && tex[i] !== stop) {
      let a = atom(depth);
      let sub = null;
      let sup = null;
      while (tex[i] === '_' || tex[i] === '^') {
        const t = tex[i++];
        const v = group(depth + 1);
        if (t === '_') sub = v;
        else sup = v;
      }
      if (sub && sup) a = '<msubsup>' + a + sub + sup + '</msubsup>';
      else if (sub) a = '<msub>' + a + sub + '</msub>';
      else if (sup) a = '<msup>' + a + sup + '</msup>';
      s += a;
    }
    return s;
  }
  try {
    return '<math xmlns="http://www.w3.org/1998/Math/MathML"><mrow>' + sequence(null, 0) + '</mrow></math>';
  } catch {
    return '<code>' + escapeHTML(tex) + '</code>';
  }
}
// Inline markup: escapes, formulas, strong, code and emphasis. Links and images stay inert text.
const INLINE =
  /\\([\\`*_{}[\]()#+.!$|~-])|\$([^$\n]{1,1000})\$|\*\*([^*\n]{1,1000})\*\*|`([^`\n]{1,1000})`|(!?)\[([^\]\n]{0,500})\]\(([^()\s]{1,2000})(?:[ \t]+"[^"\n]{0,200}")?\)|<(https?:\/\/[^\s<>]{1,2000})>|\*([^\s*](?:[^*\n]{0,998}[^\s*])?)\*|(^|[^A-Za-z0-9_])_([^\s_](?:[^_\n]{0,998}[^\s_])?)_(?![A-Za-z0-9_])/g;
function inlineMarkup(line) {
  return inlineFragment(line, 0);
}
function inlineFragment(line, depth) {
  if (depth > 4) return escapeHTML(line);
  let out = '';
  let last = 0;
  for (const m of line.matchAll(INLINE)) {
    out += escapeHTML(line.slice(last, m.index));
    if (m[1] !== undefined) out += escapeHTML(m[1]);
    else if (m[2] !== undefined) out += mathMarkup(m[2]);
    else if (m[3] !== undefined) out += '<strong>' + inlineFragment(m[3], depth + 1) + '</strong>';
    else if (m[4] !== undefined) out += '<code>' + escapeHTML(m[4]) + '</code>';
    else if (m[7] !== undefined)
      out += escapeHTML(
        m[5] ? it`[immagine: ` + m[6] + ']' : m[6] && m[6] !== m[7] ? m[6] + ' (' + m[7] + ')' : m[7],
      );
    else if (m[8] !== undefined) out += escapeHTML(m[8]);
    else if (m[9] !== undefined) out += '<em>' + inlineFragment(m[9], depth + 1) + '</em>';
    else out += escapeHTML(m[10]) + '<em>' + inlineFragment(m[11], depth + 1) + '</em>';
    last = m.index + m[0].length;
  }
  return out + escapeHTML(line.slice(last));
}
const MD_FENCE = /^[ \t]*(`{3,}|~{3,})(.*)$/;
const MD_ITEM = /^( *)([-*+]|\d{1,9}[.)])[ \t]+(.*)$/;
const MD_QUOTE = /^ {0,3}>/;
const MD_HEAD = /^ {0,3}(#{1,6})[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/;
const MD_RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const MD_DIVIDER = /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/;
const MD_BREAK = /(?: {2,}|\\)$/;
// TeX delimiters can share a line with their formula or stand on their own.
// Bound the search and leave malformed source visible, including later headings.
function displayMath(rows, i) {
  const first = rows[i].trim();
  if (!first.startsWith('$$') && !first.startsWith('\\[')) return null;
  const close = first.startsWith('$$') ? '$$' : '\\]';
  let tex = first.slice(2);
  let j = i + 1;
  while (!tex.endsWith(close)) {
    if (
      j >= rows.length ||
      tex.length > 1000 ||
      !rows[j].trim() ||
      MD_FENCE.test(rows[j]) ||
      MD_HEAD.test(rows[j])
    )
      return null;
    tex += ' ' + rows[j++].trimEnd();
  }
  return { tex: tex.slice(0, -2).trim(), end: j };
}
function tableCells(row) {
  const cells = [];
  let cell = '';
  const text = row.trim().replace(/^\|/, '');
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\\' && text[i + 1] === '|') {
      cell += '|';
      i++;
    } else if (text[i] === '|') {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += text[i];
    }
  }
  if (cell.trim() !== '' || !cells.length) cells.push(cell.trim());
  return cells;
}
function listMarkup(items) {
  const base = items[0].indent;
  let out = '';
  let i = 0;
  while (i < items.length) {
    const ordered = items[i].ordered;
    out += ordered ? '<ol>' : '<ul>';
    while (i < items.length && items[i].ordered === ordered) {
      const item = items[i++];
      let j = i;
      while (j < items.length && items[j].indent > base + 1) j++;
      out +=
        '<li>' +
        item.text.map(inlineMarkup).join('\n') +
        (j > i ? listMarkup(items.slice(i, j)) : '') +
        '</li>';
      i = j;
    }
    out += ordered ? '</ol>' : '</ul>';
  }
  return out;
}
function blockStart(row) {
  return (
    MD_FENCE.test(row) ||
    MD_ITEM.test(row) ||
    MD_QUOTE.test(row) ||
    MD_HEAD.test(row) ||
    MD_RULE.test(row) ||
    /^ {0,3}(?::{3,}|\$\$)/.test(row)
  );
}
function blocksMarkup(rows, depth) {
  const out = [];
  let para = [];
  let i = 0;
  const flush = () => {
    if (para.length)
      out.push(
        '<p>' +
          para
            .map(
              (line, k) =>
                inlineMarkup(line.replace(MD_BREAK, '')) +
                (k < para.length - 1 && MD_BREAK.test(line) ? '<br/>' : ''),
            )
            .join('\n') +
          '</p>',
      );
    para = [];
  };
  while (i < rows.length) {
    const row = rows[i];
    let m;
    if (row.trim() === '') {
      flush();
      i++;
    } else if ((m = MD_FENCE.exec(row)) && !(m[1][0] === '`' && m[2].includes('`'))) {
      flush();
      const close = new RegExp('^[ \\t>]*' + m[1][0] + '{' + m[1].length + ',}[ \\t]*$');
      const indent = /^[ \t]*/.exec(row)[0];
      let j = i + 1;
      while (j < rows.length && !close.test(rows[j])) j++;
      out.push(
        '<pre><code>' +
          escapeHTML(
            rows
              .slice(i + 1, j)
              .map(line => (line.startsWith(indent) ? line.slice(indent.length) : line))
              .join('\n'),
          ) +
          '</code></pre>',
      );
      i = j + 1;
    } else if ((m = displayMath(rows, i))) {
      flush();
      out.push('<p class="formula">' + mathMarkup(m.tex) + '</p>');
      i = m.end;
    } else if ((m = MD_HEAD.exec(row))) {
      flush();
      const level = Math.min(m[1].length + 1, 6);
      out.push('<h' + level + '>' + inlineMarkup(m[2]) + '</h' + level + '>');
      i++;
    } else if (para.length && /^ {0,3}(?:=+|-+)[ \t]*$/.test(row)) {
      const level = row.includes('=') ? 2 : 3;
      out.push('<h' + level + '>' + para.map(inlineMarkup).join(' ') + '</h' + level + '>');
      para = [];
      i++;
    } else if (MD_RULE.test(row)) {
      flush();
      out.push('<hr/>');
      i++;
    } else if (/^ {0,3}:{3,}/.test(row) || /^\s*<!--.*-->\s*$/.test(row)) {
      flush();
      i++;
    } // Quarto div markers and comments are not shown.
    else if (MD_QUOTE.test(row) && depth < 6) {
      flush();
      let j = i;
      while (j < rows.length && MD_QUOTE.test(rows[j])) j++;
      out.push(
        '<blockquote>' +
          blocksMarkup(
            rows.slice(i, j).map(line => line.replace(/^ {0,3}> ?/, '')),
            depth + 1,
          ) +
          '</blockquote>',
      );
      i = j;
    } else if (MD_ITEM.test(row)) {
      flush();
      const items = [];
      while (i < rows.length) {
        const item = MD_ITEM.exec(rows[i]);
        if (item) {
          items.push({ indent: item[1].length, ordered: /\d/.test(item[2]), text: [item[3]] });
          i++;
        } else if (rows[i].trim() === '') {
          let k = i + 1;
          while (k < rows.length && rows[k].trim() === '') k++;
          if (
            k < rows.length &&
            !MD_FENCE.test(rows[k]) &&
            (MD_ITEM.test(rows[k]) || /^ {2,}\S/.test(rows[k]))
          )
            i = k;
          else break;
        } else if (!blockStart(rows[i])) {
          items.at(-1).text.push(rows[i].trim());
          i++;
        } else {
          break;
        }
      }
      out.push(listMarkup(items));
    } else if (
      row.includes('|') &&
      i + 1 < rows.length &&
      rows[i + 1].includes('-') &&
      MD_DIVIDER.test(rows[i + 1]) &&
      tableCells(row).length === tableCells(rows[i + 1]).length
    ) {
      flush();
      const head = tableCells(row);
      let j = i + 2;
      const body = [];
      while (j < rows.length && rows[j].trim() !== '' && rows[j].includes('|')) {
        body.push(tableCells(rows[j]));
        j++;
      }
      out.push(
        '<table><thead><tr>' +
          head.map(cell => '<th>' + inlineMarkup(cell) + '</th>').join('') +
          '</tr></thead><tbody>' +
          body
            .map(
              cells =>
                '<tr>' +
                head.map((_, k) => '<td>' + inlineMarkup(cells[k] ?? '') + '</td>').join('') +
                '</tr>',
            )
            .join('') +
          '</tbody></table>',
      );
      i = j;
    } else {
      para.push(row);
      i++;
    }
  }
  flush();
  return out.join('');
}
// Markdown subset for notebooks: headings, paragraphs, lists, quotes, code blocks, tables, rules and formulas.
export function markdownMarkup(text) {
  return blocksMarkup(String(text).split('\n'), 0);
}
