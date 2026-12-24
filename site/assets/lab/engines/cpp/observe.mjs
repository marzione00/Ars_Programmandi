// Prepares a C++ program so that it tells what it does while it runs. The compiler describes the program as a
// tree with the position of every part; here each statement receives a call that announces it, and the values
// that are read or computed pass through a function that notes them (observe.h). Everything is written between
// the original characters and no line is added, so that the line of a message stays the one of the source.
import { followDeclaration } from './observe/declarations.mjs';
import { locate } from './observe/tree.mjs';
import { Walker } from './observe/walker.mjs';

const encoder = new TextEncoder();
const binary = text =>
  /^[\x00-\x7f]*$/.test(text)
    ? text
    : Array.from(encoder.encode(text), byte => String.fromCharCode(byte)).join('');

// sources: Map of path and bytes. trees: [path, tree] of each file that is compiled. whole: for the places of some
// functions, 1 if only their statements are followed, 2 if they run without telling anything (`left` has their
// names); `bodies` says where each function is, for those who have to find the one that the compiler refuses.
export function instrument(sources, trees, { expressions = true, whole = new Map() } = {}) {
  const out = {
    main: -1,
    bodies: [],
    left: [],
    whole,
    statements: [],
    nodes: [],
    changes: [],
    enums: {},
    writes: [],
    files: new Map(),
    edits: new Map(),
  };
  const texts = new Map();
  const starts = new Map();
  const done = new Set();
  for (const [path, bytes] of sources)
    texts.set(path, Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
  const decoder = new TextDecoder();
  // The line and the column, in characters, of a position in bytes.
  const place = (path, offset) => {
    if (!starts.has(path)) {
      const list = [0];
      const text = texts.get(path);
      for (let at = text.indexOf('\n'); at >= 0; at = text.indexOf('\n', at + 1)) list.push(at + 1);
      starts.set(path, list);
    }
    const list = starts.get(path);
    let low = 0;
    let high = list.length - 1;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (list[middle] <= offset) low = middle;
      else high = middle - 1;
    }
    return [low + 1, [...decoder.decode(sources.get(path).subarray(list[low], offset))].length];
  };
  for (const [entry, tree] of trees) {
    locate(tree, entry);
    const walker = new Walker(out, texts, place, done, expressions);
    for (const node of tree.inner ?? []) followDeclaration(walker, node);
    walker.finish();
  }
  for (const [path, text] of texts) {
    const edits = (out.edits.get(path) ?? []).sort(
      (a, b) =>
        a.at - b.at ||
        (a.open ? 1 : 0) - (b.open ? 1 : 0) ||
        (a.open ? a.depth - b.depth : b.depth - a.depth) ||
        a.order - b.order,
    );
    let made = '';
    let from = 0;
    const moved = [];
    for (const { at, text: plain } of edits) {
      const added = binary(plain);
      made += text.slice(from, at) + added;
      from = at;
      moved.push([at, added.length]);
    }
    made += text.slice(from);
    out.files.set(
      path,
      Uint8Array.from(made, char => char.charCodeAt(0)),
    );
    out.edits.set(path, moved);
  }
  // The column of the source for a column of the prepared text, which a message of the program may name.
  out.column = (path, line, column) => {
    const text = texts.get(path);
    if (text === undefined) return column;
    if (!starts.has(path)) place(path, 0);
    const start = starts.get(path)[line - 1] ?? 0;
    let shift = 0;
    for (const [at, length] of out.edits.get(path)) {
      if (at < start) continue;
      if (at - start + shift >= column - 1) break;
      shift += length;
      if (at - start + shift > column - 1) {
        shift = column - 1 - (at - start);
        break;
      }
    }
    return Math.max(1, column - shift);
  };
  return out;
}
