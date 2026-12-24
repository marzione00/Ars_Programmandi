// Lossless R Markdown / Quarto reader and writer for the notebook.
// Pure helpers: no DOM, no imports, no evaluation of document content.
//
// A document is cut into segments that keep their original text (`raw`).
// A cell that was not edited is written back from `raw`, byte for byte;
// only edited or new cells are regenerated.
import { it } from '../common/i18n.mjs';

export const RMD_EXT = /\.(?:rmd|qmd)$/i;
export const MAX_RMD_CELL = 50_000;
export const MAX_RMD_RAW = 60_000;
export const MAX_RMD_CELLS = 200;
export const MAX_RMD_TOTAL = 500_000;

const splitLines = text => text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
const bare = line => line.replace(/\r?\n$/, '');
const lf = text => text.replace(/\r\n/g, '\n');
const isBlank = line => /^[ \t]*\r?\n?$/.test(line);
// Editable text of a prose segment: trailing blank lines stay in `raw` only.
const shown = raw => lf(raw).replace(/(?:\n[ \t]*)+$/, '');

// knitr accepts a fence after any run of spaces, tabs and quote marks.
function fenceOpen(content) {
  const m = /^([ \t>]*)(`{3,}|~{3,})(.*)$/.exec(content);
  if (!m || (m[2][0] === '`' && m[3].includes('`'))) return null;
  return { prefix: m[1], fence: m[2], info: m[3] };
}
function fenceClose(content, fence) {
  const m = /^[ \t>]*(`{3,}|~{3,})[ \t]*$/.exec(content);
  return Boolean(m) && m[1][0] === fence[0] && m[1].length >= fence.length;
}
// `{r}`, `{r label, echo=FALSE}`, `{r, eval=FALSE}`; `{{r}}` and `{.r}` are not chunks.
const CHUNK = /^\s*\{([A-Za-z0-9_]+)( *[ ,].*)?\}\s*$/;
function chunkMatch(open) {
  return open && open.fence[0] === '`' ? CHUNK.exec(open.info) : null;
}

// Segments: {type:'yaml'|'text'|'chunk', raw}. Their `raw` strings concatenate to the input.
export function parseRmd(text) {
  if (typeof text !== 'string') throw Error(it`Documento non valido.`);
  const all = splitLines(text);
  const segments = [];
  let i = 0;
  let textStart = 0;
  const pushText = end => {
    if (end > textStart) segments.push({ type: 'text', raw: all.slice(textStart, end).join('') });
  };
  if (all.length && /^---[ \t]*$/.test(bare(all[0]).replace(/^\uFEFF/, ''))) {
    let j = 1;
    while (j < all.length && !/^(?:---|\.\.\.)[ \t]*$/.test(bare(all[j]))) j++;
    if (j < all.length) {
      j++;
      while (j < all.length && isBlank(all[j])) j++;
      segments.push({ type: 'yaml', raw: all.slice(0, j).join('') });
      i = textStart = j;
    }
  }
  while (i < all.length) {
    const open = fenceOpen(bare(all[i]));
    if (!open) {
      i++;
      continue;
    }
    let j = i + 1;
    while (j < all.length && !fenceClose(bare(all[j]), open.fence)) j++;
    if (j >= all.length) break; // An unterminated fence is kept as prose.
    const m = chunkMatch(open);
    if (m && /^r$/i.test(m[1])) {
      pushText(i);
      let k = j + 1;
      while (k < all.length && isBlank(all[k])) k++;
      segments.push({ type: 'chunk', raw: all.slice(i, k).join('') });
      i = textStart = k;
    } else {
      i = j + 1;
    } // Other engines and plain code blocks are part of the prose.
  }
  pushText(all.length);
  return segments;
}

// Parts of one chunk segment; `body` has no indentation prefix and no final newline.
export function chunkParts(raw) {
  const all = splitLines(String(raw ?? ''));
  const head = bare(all[0] ?? '');
  const open = fenceOpen(head);
  if (!chunkMatch(open)) return null;
  let j = 1;
  while (j < all.length && !fenceClose(bare(all[j]), open.fence)) j++;
  if (j >= all.length) return null;
  const strip = line => (open.prefix && line.startsWith(open.prefix) ? line.slice(open.prefix.length) : line);
  return {
    head,
    prefix: open.prefix,
    fence: open.fence,
    body: all
      .slice(1, j)
      .map(line => strip(bare(line)))
      .join('\n'),
    tail: bare(all[j]),
    gap: all.slice(j + 1).join(''),
  };
}

export function validHead(head) {
  return (
    typeof head === 'string' &&
    head.length <= 1000 &&
    !/[\r\n\0]/.test(head) &&
    Boolean(chunkMatch(fenceOpen(head)))
  );
}
// Header line of an R cell: an edited header, the one read from the file, or the default.
export function cellHead(cell) {
  if (validHead(cell.head)) return cell.head;
  return (cell.raw === undefined ? null : chunkParts(cell.raw))?.head ?? '```{r}';
}
export function headInner(head) {
  const m = /\{(.*)\}\s*$/.exec(head ?? '');
  return m ? m[1].trim() : 'r';
}
// Build a header from the text typed between the braces, keeping indentation and fence.
export function chunkHead(inner, previous) {
  const text = String(inner).trim();
  if (text.length > 500 || !/^[rR](?:$|[ ,])/.test(text) || /[`{}\r\n\0]/.test(text)) {
    throw Error(it`Opzioni del chunk non valide: iniziano con «r» e non contengono graffe né accenti gravi.`);
  }
  const open = fenceOpen(previous ?? '');
  return (open?.prefix ?? '') + (open?.fence[0] === '`' ? open.fence : '```') + '{' + text + '}';
}

function splitTop(text) {
  const parts = [];
  let depth = 0;
  let quote = '';
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = '';
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if ('([{'.includes(c)) {
      depth++;
    } else if (')]}'.includes(c)) {
      depth = Math.max(0, depth - 1);
    } else if (c === ',' && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map(part => part.trim()).filter(Boolean);
}
const unquote = value => value.replace(/^(["'])(.*)\1$/, '$2');
const isFalse = value => /^(?:FALSE|F|false|no)$/.test(String(value ?? '').trim());

// Label and options of an R cell. Only literal values are read; R expressions are never evaluated.
export function chunkInfo(cell) {
  const m = chunkMatch(fenceOpen(cellHead(cell)));
  const options = Object.create(null); // names come from the document: no inherited members
  let label = '';
  for (const part of splitTop(m?.[2] ?? '')) {
    const eq = part.search(/=(?!=)/);
    if (eq > 0 && /^[A-Za-z0-9_.]+\s*$/.test(part.slice(0, eq)))
      options[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
    else if (!label) label = part;
  }
  for (const line of String(cell.source ?? '').split('\n')) {
    const h = /^#\|\s*([A-Za-z0-9_.-]+)\s*:\s*(.*?)\s*$/.exec(line);
    if (!h) break;
    options[h[1].replace(/-/g, '.')] = h[2];
  }
  if (options.label !== undefined) label = options.label;
  return {
    label: unquote(label).slice(0, 200),
    options,
    eval: !isFalse(options.eval),
    echo: !isFalse(options.echo),
    include: !isFalse(options.include),
  };
}

// Long prose is cut at blank lines outside code blocks so that each cell stays within its limit.
function splitProse(raw) {
  if (raw.length <= MAX_RMD_CELL) return [raw];
  const all = splitLines(raw);
  const pieces = [];
  let start = 0;
  let cut = -1;
  let size = 0;
  let fence = null;
  for (let i = 0; i < all.length; i++) {
    const content = bare(all[i]);
    if (fence) {
      if (fenceClose(content, fence)) fence = null;
    } else {
      const open = fenceOpen(content);
      if (open) fence = open.fence;
      else if (isBlank(all[i])) cut = i + 1;
    }
    size += all[i].length;
    if (size > MAX_RMD_CELL) {
      if (cut <= start) throw Error(it`Un blocco di testo supera 50.000 caratteri senza righe vuote.`);
      pieces.push(all.slice(start, cut).join(''));
      size = all.slice(cut, i + 1).reduce((n, line) => n + line.length, 0);
      start = cut;
    }
  }
  pieces.push(all.slice(start).join(''));
  return pieces;
}

// Notebook cells for a document. Outputs are never stored in the file.
export function cellsFromRmd(text) {
  if (typeof text !== 'string' || text.includes('\0')) throw Error(it`Documento non valido.`);
  if (text.length > MAX_RMD_TOTAL) throw Error(it`Documento oltre 500.000 caratteri.`);
  const crlf = (text.match(/\r\n/g) ?? []).length;
  const breaks = (text.match(/\n/g) ?? []).length;
  const cells = [];
  for (const segment of parseRmd(text)) {
    if (segment.type === 'chunk') {
      const parts = chunkParts(segment.raw);
      if (parts.body.length > MAX_RMD_CELL || segment.raw.length > MAX_RMD_RAW)
        throw Error(it`Un chunk supera 50.000 caratteri.`);
      cells.push({ type: 'r', source: parts.body, raw: segment.raw, output: '' });
    } else if (segment.type === 'yaml') {
      if (segment.raw.length > MAX_RMD_CELL) throw Error(it`Intestazione YAML oltre 50.000 caratteri.`);
      cells.push({ type: 'text', yaml: true, source: shown(segment.raw), raw: segment.raw });
    } else {
      for (const raw of splitProse(segment.raw)) cells.push({ type: 'text', source: shown(raw), raw });
    }
  }
  if (cells.length > MAX_RMD_CELLS)
    throw Error(
      it`Il documento ha ${cells.length} sezioni: il notebook ne gestisce al massimo ${MAX_RMD_CELLS}.`,
    );
  return { cells, eol: crlf * 2 > breaks ? '\r\n' : '\n' };
}

// Header for a notebook that becomes a document: an R Notebook, or an HTML page for Quarto.
export function defaultYaml(title, quarto = false) {
  const safe = String(title)
    .replace(/[\x00-\x1f\x7f]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"');
  return `---\ntitle: "${safe}"\n${quarto ? 'format: html' : 'output: html_notebook'}\n---`;
}

function chunkText(cell, eol) {
  const parts = cell.raw === undefined ? null : chunkParts(cell.raw);
  const head = cellHead(cell);
  if (parts && cell.source === parts.body && head === parts.head) return { text: cell.raw, exact: true };
  const open = fenceOpen(head);
  // A cell read from a file keeps its lines as they are; a cell typed in the notebook drops its final newline.
  const source = parts ? String(cell.source) : String(cell.source).replace(/\n$/, '');
  // A line of backticks in the code must not close the chunk early.
  const longest = source
    .split('\n')
    .reduce((n, line) => Math.max(n, /^[ \t>]*(`{3,})[ \t]*$/.exec(line)?.[1].length ?? 0), 0);
  const fence = longest >= open.fence.length ? '`'.repeat(longest + 1) : open.fence;
  const first = longest >= open.fence.length ? open.prefix + fence + open.info : head;
  const last = parts && fence === open.fence ? parts.tail : open.prefix + fence;
  const body =
    source === ''
      ? ''
      : source
          .split('\n')
          .map(line => open.prefix + line)
          .join(eol) + eol;
  const gap = parts ? lf(parts.gap).replace(/\n/g, eol) : eol;
  return { text: first + eol + body + last + eol + gap, exact: false };
}
function proseText(cell, eol) {
  if (cell.raw !== undefined && cell.source === shown(cell.raw)) return { text: cell.raw, exact: true };
  return { text: String(cell.source).replace(/\n/g, eol) + eol + eol, exact: false };
}

// Text of the document for the cells.
export function rmdFromCells(cells, { eol = '\n' } = {}) {
  if (eol !== '\r\n') eol = '\n';
  let out = '';
  let exact = true;
  cells.forEach((cell, i) => {
    const piece = cell.type === 'r' ? chunkText(cell, eol) : proseText(cell, eol);
    const previous = cells[i - 1];
    if (out && !out.endsWith('\n')) out += eol;
    // Two prose cells that end up next to each other stay separate paragraphs.
    // A parsed document never has them adjacent without a blank line, except after the header.
    if (
      previous &&
      previous.type === 'text' &&
      !previous.yaml &&
      cell.type === 'text' &&
      !/\n[ \t]*\r?\n$/.test(out)
    )
      out += eol;
    out += piece.text;
    exact = piece.exact;
  });
  // Regenerated text closes with one newline; untouched text keeps its own ending.
  return exact ? out : out.replace(/(?:\r?\n[ \t]*)+$/, '') + eol;
}

export function rmdName(value) {
  const name = String(value ?? '').trim();
  if (!RMD_EXT.test(name)) throw Error(it`Il nome del notebook termina con .Rmd o .qmd.`);
  return name;
}

// Title declared in the YAML header, if it is a plain scalar.
// The forms a title takes in YAML: plain, quoted (with the escapes of double quotes and the doubled
// single quote) or a block over the following indented lines (| and >), read as one line.
const YAML_ESCAPES = { n: ' ', t: ' ', '"': '"', '\\': '\\', '/': '/' };
export function yamlTitle(cells) {
  const header = cells.find(cell => cell.type === 'text' && cell.yaml);
  const lines = header ? String(header.source).split(/\r?\n/) : [];
  const at = lines.findIndex(line => /^title:/.test(line));
  if (at < 0) return undefined;
  const value = lines[at].replace(/^title:[ \t]*/, '').replace(/[ \t]+$/, '');
  let title = unquote(value);
  if (/^[|>][+-]?$/.test(value)) {
    const block = [];
    for (const line of lines.slice(at + 1)) {
      if (line.trim() && !/^[ \t]/.test(line)) break;
      block.push(line.trim());
    }
    title = block.filter(Boolean).join(' ');
  } else if (/^".*"$/.test(value)) {
    title = value
      .slice(1, -1)
      .replace(/\\(u[0-9a-fA-F]{4}|.)/g, (all, code) =>
        code.length === 5 ? String.fromCharCode(parseInt(code.slice(1), 16)) : (YAML_ESCAPES[code] ?? all),
      );
  } else if (/^'.*'$/.test(value)) {
    title = value.slice(1, -1).replaceAll("''", "'");
  }
  return title ? title.slice(0, 200) : undefined;
}
