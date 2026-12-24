// The values of a simulated processor as a reader finds them: an address with the name of the place where it
// points, any other number in decimal. Every text about the processor writes them in this way.
import { both, it } from '../../common/i18n.mjs';
import { EXIT, HEAP, STACK_TOP } from './computer.mjs';
import { functionAt, toDouble, toSingle } from './library.mjs';
import { DATA, TEXT } from './text.mjs';

const STACK_LOW = STACK_TOP - (1n << 20n);
export const hex = value => '0x' + BigInt.asUintN(64, value).toString(16);
// A number with the point, from its bits: 4 or 8 bytes; 16 when a register holds more than one.
export const real = (bits, size) =>
  size === 16
    ? '0x' + bits.toString(16)
    : String(size === 4 ? Number(toSingle(bits).toPrecision(8)) : toDouble(bits))
        .replace('-', '−')
        .replace('Infinity', '∞');
export const list = items =>
  items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + both(' e ', ' and ') + items.at(-1);
export const bytesText = n => (n === 1 ? it`un byte` : n + it` byte`);
// The last digits are enough to tell apart two addresses of the stack.
export const brief = value => '…' + BigInt.asUintN(64, value).toString(16).slice(-4);

// Where an address points: the part of the memory and the closest label of the program.
export function place(program, address) {
  if (address === EXIT) return { area: 'istruzioni', name: it`fine del programma` };
  if (address >= STACK_LOW && address < STACK_TOP) return { area: 'stack', name: 'stack' };
  if (address >= HEAP && address < HEAP + (1n << 26n)) return { area: 'heap', name: 'heap' };
  const outside = functionAt(address);
  if (outside) return { area: 'istruzioni', name: outside + it`, nella libreria C` };
  // One position beyond the last value is where a pointer stops at the end of a loop.
  if (address >= DATA && address <= DATA + BigInt(program.data.length)) {
    let name = '';
    let at = -1n;
    for (const [label, where] of program.symbols)
      if (where >= DATA && where <= address && where > at) {
        name = label.replace(/^.+(?=\.)/, '');
        at = where;
      }
    return { area: 'dati', name: at < 0n ? it`dati` : at === address ? name : `${name} + ${address - at}` };
  }
  const instruction = program.at.get(address);
  if (instruction) {
    const label = [...program.symbols].find(([, where]) => where === address)?.[0].replace(/^.+(?=\.)/, '');
    const { line } = instruction;
    return { area: 'istruzioni', name: label ? it`${label}, riga ${line}` : it`riga ${line}` };
  }
  // The constants that the assembler of ARM keeps after the instructions, and the data written among them.
  if (
    program.pool?.length &&
    address >= program.poolAt &&
    address < program.poolAt + BigInt(program.pool.length)
  )
    return { area: 'istruzioni', name: it`costanti dopo le istruzioni` };
  if (address >= TEXT && address < program.end) {
    let name = '';
    let at = -1n;
    for (const [label, where] of program.symbols)
      if (where >= TEXT && where <= address && where > at) {
        name = label.replace(/^.+(?=\.)/, '');
        at = where;
      }
    return {
      area: 'istruzioni',
      name: at < 0n ? it`fra le istruzioni` : at === address ? name : `${name} + ${address - at}`,
    };
  }
  return null;
}
// The sixteen places of the drawing for a program that uses more registers than those: the ones it names, in
// order; when they are too many the last place stands for all the rest. first: the first register with the point.
export function chosen(program, { names, first, always, implied = {} }) {
  const used = new Set();
  for (const { name, ops } of program.instructions) {
    for (const o of ops)
      for (const r of o.kind === 'mem'
        ? [o.base?.reg ?? o.base, o.index?.reg ?? o.index]
        : [o.kind === 'reg' && !o.zero ? o.reg : -1])
        if (typeof r === 'number' && r >= 0) used.add(r);
    for (const r of implied[name] ?? []) used.add(r);
  }
  for (const r of always) used.delete(r);
  const places = 16 - always.length;
  const kept = [...used];
  for (let r = 0; kept.length < places; r++) if (!used.has(r) && !always.includes(r)) kept.push(r);
  // When there is no room for everything both kinds are represented.
  kept.sort((a, b) => a - b);
  const points = kept.filter(r => r >= first);
  const whole = kept.filter(r => r < first);
  const room = places - (kept.length > places ? 1 : 0);
  const most = Math.min(points.length, Math.max(6, room - whole.length));
  const shown = kept.length > places ? [...whole.slice(0, room - most), ...points.slice(0, most)] : kept;
  const rest = kept.filter(r => !shown.includes(r));
  return [
    ...shown.map(r => [names[r], [r]]),
    ...(rest.length ? [['…', rest]] : []),
    ...always.map(r => [names[r], [r]]),
  ];
}
// A number for a reader: an address in hexadecimal, anything else in decimal with its sign.
export function short(program, value, size = 8) {
  if (size === 8 && place(program, value)) return hex(value);
  const number = BigInt.asIntN(size * 8, value);
  return number > -(10n ** 12n) && number < 10n ** 12n ? number.toString().replace('-', '−') : hex(value);
}
export function long(program, value, size = 8) {
  const where = size === 8 ? place(program, value) : null;
  return where ? `${hex(value)} (${where.name})` : short(program, value, size);
}
