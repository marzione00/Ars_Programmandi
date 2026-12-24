// The files of the project, for the classes of java.io inside a program.
import { it } from '../../../common/i18n.mjs';
import { signed } from './compiler.mjs';
import { decoder, encoder } from './source.mjs';

// Files of the program, in the form its library asks for: a first byte that says whether it went well.
export function fileImports(files) {
  const good = bytes => {
    const out = new Uint8Array(bytes.length + 1);
    out.set(bytes, 1);
    return signed(out);
  };
  const bad = message => {
    const text = encoder.encode(message);
    const out = new Uint8Array(text.length + 1);
    out[0] = 1;
    out.set(text, 1);
    return signed(out);
  };
  const bytes = value =>
    value == null
      ? new Uint8Array(0)
      : new Uint8Array(value.buffer ?? value, value.byteOffset ?? 0, value.byteLength).slice();
  const path = value => decoder.decode(bytes(value)).replace(/^(?:\.\/|\/)+/, '');
  const held = new Map();
  const folders = new Set();
  let next = 0;
  const parent = name => name.split('/').slice(0, -1).join('/');
  const keep = name => {
    for (let at = parent(name); at; at = parent(at)) folders.add(at);
  };
  for (const name of files.keys()) keep(name);
  // The questions of LabFile, asked by opening a file that no project can contain.
  const answers = {
    lista: () =>
      [...folders]
        .map(name => '0 ' + name + '/')
        .concat([...files].map(([name, data]) => data.length + ' ' + name))
        .join('\n'),
    togli: name =>
      files.delete(name) ||
      (folders.has(name) &&
        ![...files.keys(), ...folders].some(other => other.startsWith(name + '/')) &&
        folders.delete(name))
        ? 'si'
        : 'no',
    crea: name =>
      !files.has(name) && (!parent(name) || folders.has(parent(name))) && folders.add(name) ? 'si' : 'no',
  };
  const hold = value => {
    held.set(++next, value);
    return next;
  };
  const open = (name, mode) => {
    const at = path(name);
    const how = decoder.decode(bytes(mode)) || 'read';
    const asked = /^\u0007(\w+) ?(.*)$/.exec(at);
    if (asked) return good(encoder.encode(answers[asked[1]]?.(asked[2].replaceAll('\u0001', '/')) ?? ''));
    return files.has(at)
      ? good(files.get(at))
      : how === 'read'
        ? bad('File not found: ' + at)
        : good(new Uint8Array(0));
  };
  const save = (name, data) => {
    keep(path(name));
    files.set(path(name), bytes(data));
    return good(new Uint8Array(0));
  };
  return {
    loadFileSystem: () => null,
    saveFileSystem() {},
    setActiveProgram() {},
    errorResult: bad,
    storeOperationBytes: value => hold(signed(bytes(value))),
    operationBytes: value => (typeof value === 'number' ? held.get(value) : signed(bytes(value))),
    operationByteLength: id => held.get(id)?.length ?? 0,
    operationByteAt: (id, i) => held.get(id)?.[i] ?? 0,
    releaseOperationBytes: id => {
      held.delete(id);
    },
    open,
    openAsyncStart: (id, name, mode) => {
      fileImports.complete?.(id, hold(open(name, mode)));
    },
    write: save,
    writeSync: (name, data) => hold(save(name, data)),
    close: (name, mode, data) => (data == null ? good(new Uint8Array(0)) : save(name, data)),
    closeSync: (name, mode, data) => hold(data == null ? good(new Uint8Array(0)) : save(name, data)),
    loadImageAsyncStart: id => fileImports.complete?.(id, hold(bad(it`non disponibile`))),
    loadFontAsyncStart: id => fileImports.complete?.(id, hold(bad(it`non disponibile`))),
  };
}
