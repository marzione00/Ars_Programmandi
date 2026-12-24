// The operands and the machine code of the instructions of vector.mjs.
import { it } from '../../common/i18n.mjs';
import { FIRST } from './vector.mjs';

// ---- Operands
const letters = {
  v: o => o.vector,
  w: o => o.vector || o.kind === 'mem',
  m: o => o.kind === 'mem',
  r: o => o.kind === 'reg' && !o.vector && o.size >= 4 && !o.high,
  x: o => o.kind === 'mem' || (o.kind === 'reg' && !o.vector && o.size >= 4 && !o.high),
  i: o => o.kind === 'imm',
};
export function check(known, ops, fail) {
  const shape = known.shape
    .split(' ')
    .find(form => form.length === ops.length && [...form].every((letter, k) => letters[letter](ops[k])));
  if (!shape) {
    if (ops.some(o => o.kind === 'imm') && !known.shape.includes('i'))
      fail(
        it`${known.name} non accetta un numero scritto nell’istruzione: mettilo nella sezione .data, per esempio x dq 1.5, e poi ${known.name} ${ops[0]?.name ?? 'xmm0'}, [x].`,
      );
    if (ops.filter(o => o.kind === 'mem').length > 1)
      fail(it`Due operandi in memoria nella stessa istruzione non sono ammessi: passa da un registro.`);
    fail(
      it`${known.name} si usa con i registri xmm. Per passare da un registro ordinario a uno xmm servono movq, movd o cvtsi2sd.`,
    );
  }
  const whole = ops.find(o => o.kind === 'reg' && !o.vector);
  const place = ops.find(o => o.kind === 'mem');
  // The size of the ordinary register, or the one written in front of the address.
  const size =
    known.name === 'movd'
      ? whole?.size === 8
        ? 8
        : 4
      : known.name === 'movq'
        ? 8
        : known.from === 'int'
          ? (whole?.size ?? place?.size ?? 0)
          : known.size;
  if (!size) fail(it`Dimensione ambigua: scrivi dword o qword davanti all’indirizzo.`);
  if (place) {
    if (place.size && place.size !== size && !(known.size === 16))
      fail(it`${known.name} legge o scrive ${size} byte in memoria, non ${place.size}.`);
    place.size = size;
  }
  return { size, shape };
}

// ---- Machine code. write: see encoder.mjs.
export function encode(i, write, little) {
  const {
    known,
    ops: [a, b, c],
    shape,
    size,
  } = i;
  const before = known.prefix === null ? [] : [known.prefix];
  const R = o => (o.vector ? { ...o, reg: o.reg - FIRST } : o);
  const go = (code, x, reg, wide, first = before) =>
    write(code, {
      x: R(x),
      reg: R(reg).reg,
      size: wide ? 8 : 4,
      before: first,
      value: c ? little(c.value, 1) : [],
    });
  if (known.name === 'movq') {
    if (shape === 'vr') return go([0x0f, 0x6e], b, a, true);
    if (shape === 'rv') return go([0x0f, 0x7e], a, b, true);
    return shape === 'vw' ? go([0x0f, 0x7e], b, a, false, [0xf3]) : go([0x0f, 0xd6], a, b, false);
  }
  if (known.name === 'movd')
    return shape === 'vx' ? go([0x0f, 0x6e], b, a, size === 8) : go([0x0f, 0x7e], a, b, size === 8);
  if (shape === 'mv') return go([0x0f, known.back], a, b, false);
  return go(known.code, b, a, known.from === 'int' ? size === 8 : known.to === 'int' && a.size === 8);
}
