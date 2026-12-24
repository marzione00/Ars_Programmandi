// The instructions of vector.mjs told phase by phase.
import { both, it } from '../../common/i18n.mjs';
import { read } from './vector-run.mjs';

// ---- The story. tale: see asm/tale.mjs.
const SIGN = { add: '+', sub: '−', mul: '×', div: '/', min: 'min', max: 'max' };
export function tell(tale, machine, i) {
  const {
    known,
    ops: [a, b],
    size,
    shape,
  } = i;
  const { unit, name } = known;
  const { regs, after, flags, before, reads, writes, S, L, reg, storeData, fetchData, writeBack, compute } =
    tale;
  const was = before ?? machine;
  const text = (bits, n = unit) => {
    const value = read(bits, n);
    return String(n === 4 ? Number(value.toPrecision(8)) : value).replace('-', '−');
  };
  const held = o =>
    o.vector
      ? text(regs[o.reg] & ((1n << BigInt(8 * unit)) - 1n))
      : o.kind === 'reg'
        ? S(regs[o.reg], o.size)
        : '';
  const got = () =>
    reads[0] &&
    (unit && known.from !== 'int' && size <= 8
      ? text(reads[0].value, size)
      : S(reads[0].value, reads[0].size));
  const value = o => (o.kind === 'mem' ? got() : held(o));
  const from = o => (o.kind === 'mem' ? 'porta' : reg(o.reg));
  void flags;
  void was;
  if (reads.length)
    fetchData(
      reads[0],
      size === 16
        ? it`La RAM riceve l’indirizzo ${L(reads[0].address)} e risponde con 16 byte.`
        : it`La RAM riceve l’indirizzo ${L(reads[0].address)} e risponde con ${size} byte: ${got()}.`,
    );
  if (shape === 'mv' || (known.bits && a.kind === 'mem')) {
    storeData(
      writes[0],
      reg(b.reg),
      size === 16
        ? it`Scrive 16 byte nella RAM a partire da ${L(writes[0].address)}.`
        : it`Scrive ${held(b)} nella RAM all’indirizzo ${L(writes[0].address)}, ${size} byte.`,
    );
    return;
  }
  const done = () =>
    writeBack([
      { r: a.reg, from: known.copies || known.bits || known.half !== undefined ? from(b) : 'alu.r' },
    ]);
  if (known.copies || known.bits || known.half !== undefined) {
    done();
    return;
  }
  if (known.compares) {
    compute(
      it`${held(a)} con ${value(b)}`,
      [
        { from: reg(a.reg), tag: held(a) },
        { from: from(b), tag: value(b) },
      ],
      it`L’unità per i numeri con la virgola confronta ${held(a)} e ${value(b)} e scrive l’esito nei flag, come se fossero senza segno.`,
    );
    return;
  }
  if (known.from === 'int' || known.to === 'int' || known.from) {
    const given =
      known.from === 'single'
        ? text(b.kind === 'mem' ? reads[0].value : regs[b.reg] & 0xffffffffn, 4)
        : known.from === 'double'
          ? text(b.kind === 'mem' ? reads[0].value : regs[b.reg], 8)
          : value(b);
    const out = a.vector ? text(after[a.reg] & ((1n << BigInt(8 * unit)) - 1n)) : S(after[a.reg], a.size);
    compute(
      `${given} → ${out}`,
      [{ from: from(b), tag: given }],
      known.to === 'int'
        ? it`Il numero ${given} diventa l’intero ${out}${known.round === 'trunc' ? it`: la parte dopo la virgola si perde` : it`, il più vicino`}.`
        : known.from === 'int'
          ? it`L’intero ${given} diventa un numero con la virgola: cambia la disposizione dei bit, non il valore.`
          : it`Il numero passa da ${known.from === 'single' ? both('32 a 64', '32 to 64') : both('64 a 32', '64 to 32')} bit: ${out}.`,
      { withFlags: false },
    );
    done();
    return;
  }
  if (known.does && unit && known.one) {
    const out = text(after[a.reg] & ((1n << BigInt(8 * unit)) - 1n));
    const formula =
      known.does === 'sqrt'
        ? `√${value(b)}`
        : SIGN[known.does].length > 1
          ? `${SIGN[known.does]}(${held(a)}, ${value(b)})`
          : `${held(a)} ${SIGN[known.does]} ${value(b)}`;
    compute(
      `${formula} = ${out}`,
      known.does === 'sqrt'
        ? [{ from: from(b), tag: value(b) }]
        : [
            { from: reg(a.reg), tag: held(a) },
            { from: from(b), tag: value(b) },
          ],
      it`L’unità per i numeri con la virgola calcola ${formula} = ${out}. I flag non cambiano.`,
      { withFlags: false },
    );
    done();
    return;
  }
  compute(
    known.does === 'xor' && a === b ? it`tutti i bit a 0` : name,
    [
      { from: reg(a.reg), tag: a.name },
      ...(b.kind === 'mem' ? [{ from: 'porta', tag: it`16 byte` }] : [{ from: reg(b.reg), tag: b.name }]),
    ],
    /^p?xor/.test(name) && a.reg === b.reg
      ? it`${a.name} con sé stesso: ogni bit diventa 0, e il registro contiene il numero 0.`
      : unit && !known.one
        ? it`Una sola istruzione lavora su ${16 / unit} numeri affiancati, ciascuno per conto proprio.`
        : it`I bit dei due operandi si combinano posto per posto.`,
    { withFlags: false },
  );
  done();
}
