// The instructions of the Java virtual machine for each line of a program, read from the class files that
// javac has just made and before the laboratory adds its own checks.
import { it } from '../../../common/i18n.mjs';
import { Pool, Reader, decode } from './classfile.mjs';
import { naming } from './names.mjs';

const NAMES = (
  'nop aconst_null iconst_m1 iconst_0 iconst_1 iconst_2 iconst_3 iconst_4 iconst_5 lconst_0 lconst_1 fconst_0 fconst_1 fconst_2 dconst_0 dconst_1 bipush sipush ldc ldc_w ldc2_w ' +
  'iload lload fload dload aload ' +
  ['i', 'l', 'f', 'd', 'a'].flatMap(t => [0, 1, 2, 3].map(n => `${t}load_${n}`)).join(' ') +
  ' iaload laload faload daload aaload baload caload saload ' +
  'istore lstore fstore dstore astore ' +
  ['i', 'l', 'f', 'd', 'a'].flatMap(t => [0, 1, 2, 3].map(n => `${t}store_${n}`)).join(' ') +
  ' iastore lastore fastore dastore aastore bastore castore sastore ' +
  'pop pop2 dup dup_x1 dup_x2 dup2 dup2_x1 dup2_x2 swap ' +
  ['add', 'sub', 'mul', 'div', 'rem', 'neg'].flatMap(o => ['i', 'l', 'f', 'd'].map(t => t + o)).join(' ') +
  ' ' +
  ['shl', 'shr', 'ushr', 'and', 'or', 'xor'].flatMap(o => ['i', 'l'].map(t => t + o)).join(' ') +
  ' iinc i2l i2f i2d l2i l2f l2d f2i f2l f2d d2i d2l d2f i2b i2c i2s lcmp fcmpl fcmpg dcmpl dcmpg ifeq ifne iflt ifge ifgt ifle if_icmpeq if_icmpne if_icmplt if_icmpge if_icmpgt if_icmple if_acmpeq if_acmpne goto jsr ret ' +
  'tableswitch lookupswitch ireturn lreturn freturn dreturn areturn return getstatic putstatic getfield putfield invokevirtual invokespecial invokestatic invokeinterface invokedynamic new newarray anewarray arraylength athrow checkcast instanceof monitorenter monitorexit wide multianewarray ifnull ifnonnull goto_w jsr_w'
).split(' ');
const ARRAYS = {
  4: 'boolean',
  5: 'char',
  6: 'float',
  7: 'double',
  8: 'byte',
  9: 'short',
  10: 'int',
  11: 'long',
};
const last = name => name.replace(/^.*[/$]/, '');

// A constant of the class as the reader would write it.
function constant(pool, index) {
  const entry = pool.entries[index];
  if (!entry) return '';
  const { tag, data } = entry;
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const at = k => view.getUint16(k);
  const type = text => (/^\[*L/.test(text) || text.startsWith('[') ? named(text) : last(text));
  if (tag === 3) return String(view.getInt32(0));
  if (tag === 5) return String(view.getBigInt64(0));
  if (tag === 4 || tag === 6) {
    const value = tag === 4 ? view.getFloat32(0) : view.getFloat64(0);
    return Number.isInteger(value) ? value.toFixed(1) : String(value);
  }
  if (tag === 7) return type(pool.text(at(0)));
  if (tag === 8) return JSON.stringify(pool.text(at(0)));
  if ([9, 10, 11].includes(tag)) {
    const owner = last(
      pool.text(
        new DataView(pool.entries[at(0)].data.buffer, pool.entries[at(0)].data.byteOffset).getUint16(0),
      ),
    );
    const name = pair(pool, at(2));
    return name === '<init>' ? it`costruttore di ` + owner : owner + '.' + name;
  }
  if (tag === 18) return pair(pool, at(2));
  return '';
}
const pair = (pool, index) => {
  const { data } = pool.entries[index];
  return pool.text((data[0] << 8) | data[1]);
};
function named(type) {
  const depth = /^\[*/.exec(type)[0].length;
  const inner = type.slice(depth);
  return (
    ({ I: 'int', J: 'long', D: 'double', F: 'float', Z: 'boolean', C: 'char', B: 'byte', S: 'short' }[
      inner
    ] ?? last(inner.replace(/^L|;$/g, ''))) + '[]'.repeat(depth)
  );
}

// The blocks of code of a class: title, and instructions as [line, 0, name, argument]. find(name): the path and
// the text of a source.
export function instructions(bytes, find) {
  const reader = new Reader(bytes);
  reader.take(8);
  const pool = new Pool(reader);
  reader.u2();
  const self = last(constant(pool, reader.u2()));
  reader.u2();
  for (let n = reader.u2(); n > 0; n--) reader.u2();
  const found = [];
  let source = null;
  const attributes = read => {
    for (let n = reader.u2(); n > 0; n--) {
      const label = pool.text(reader.u2());
      read(label, reader.take(reader.u4()));
    }
  };
  for (const isMethod of [false, true]) {
    for (let count = reader.u2(); count > 0; count--) {
      const access = reader.u2();
      const name = pool.text(reader.u2());
      const type = pool.text(reader.u2());
      const anonymous = name.startsWith('lambda$');
      const title =
        name === '<init>'
          ? 'new ' + self
          : name === '<clinit>'
            ? it`inizio di ` + self
            : self + '.' + name.replace(/^lambda\$(.*)\$\d+$/, it`$1, funzione anonima`);
      attributes((label, data) => {
        if (isMethod && label === 'Code' && (!(access & 0x1000) || anonymous))
          found.push([
            name,
            method(pool, data),
            (access & 8) !== 0,
            [...type.slice(1, type.indexOf(')')).matchAll(/\[*(?:L[^;]*;|[BCDFIJSZ])/g)].map(([item]) =>
              /^[JD]$/.test(item) ? 2 : 1,
            ),
            title,
          ]);
      });
    }
  }
  attributes((label, data) => {
    if (label === 'SourceFile') source = find(pool.text((data[0] << 8) | data[1]));
  });
  if (!source) return null;
  const names = naming(source.text, found);
  found.forEach(([, rows], m) => {
    for (const row of rows)
      if (typeof row[3] === 'number')
        row[3] = (names[m](row[3], row[0]) || it`variabile ${row[3]}`) + (row[4] ?? '');
  });
  return {
    path: source.path,
    methods: found
      .map(([, rows, , , title]) => [title, rows.map(row => row.slice(0, 4))])
      .filter(([, rows]) => rows.length),
  };
}
// Where an instruction names a variable, its argument is still the number of the place.
function method(pool, bytes) {
  const reader = new Reader(bytes);
  reader.take(4);
  const code = reader.take(reader.u4());
  const lines = [];
  reader.take(reader.u2() * 8);
  for (let n = reader.u2(); n > 0; n--) {
    const label = pool.text(reader.u2());
    const body = new Reader(reader.take(reader.u4()));
    if (label === 'LineNumberTable') for (let k = body.u2(); k > 0; k--) lines.push([body.u2(), body.u2()]);
  }
  lines.sort((a, b) => a[0] - b[0]);
  const lineAt = at => lines.findLast(([from]) => from <= at)?.[1] ?? 0;
  return decode(code)
    .map(({ at, op, raw = [], target, wide }) => {
      const name = NAMES[op === 196 ? wide : op];
      const row = (...argument) => [lineAt(at), 0, name, ...argument];
      const index = (raw[0] << 8) | raw[1];
      const big = (index << 16) >> 16;
      const short = /^[ilfda](?:load|store)_(\d)$/.exec(name);
      if (short) return row(Number(short[1]));
      if (op === 132) return row(raw[0], `, ${(raw[1] << 24) >> 24}`);
      if (op === 196)
        return wide === 132 ? row(index, `, ${(((raw[2] << 8) | raw[3]) << 16) >> 16}`) : row(index);
      if ((op >= 21 && op <= 25) || (op >= 54 && op <= 58) || op === 169) return row(raw[0]);
      if (op === 16) return row(String((raw[0] << 24) >> 24));
      if (op === 17) return row(String(big));
      if (op === 18) return row(constant(pool, raw[0]));
      if (target !== undefined) return row(it`riga ` + lineAt(target));
      if (op === 188) return row(ARRAYS[raw[0]] ?? '');
      if ([19, 20, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 189, 192, 193, 197].includes(op))
        return row(constant(pool, index) + (op === 189 ? '[]' : ''));
      return row('');
    })
    .filter(([line]) => line);
}
