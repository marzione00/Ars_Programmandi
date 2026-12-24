// The instructions of vector.mjs told phase by phase.
import { it } from '../../common/i18n.mjs';
import { read } from './vector-run.mjs';

// ---- The story. tale: see asm/tale.mjs.
export function tell(tale, machine, i, condition) {
  const {
    known,
    name,
    ops: [a, b, c, d],
    size,
    shape,
  } = i;
  const { regs, after, S, reg, scene, writeBack, compute } = tale;
  const mask = n => (1n << BigInt(8 * n)) - 1n;
  const text = (bits, n) => {
    const value = read(bits & mask(n), n);
    return String(n === 4 ? Number(value.toPrecision(8)) : value).replace('-', '−');
  };
  const held = o =>
    o.vector && known.from
      ? S(regs[o.reg] & mask(o.size), o.size)
      : o.vector
        ? text(regs[o.reg], o.size)
        : o.kind === 'reg'
          ? o.zero
            ? '0'
            : S(regs[o.reg] & mask(o.size), o.size)
          : String(o.value);
  const from = o => (o.kind === 'reg' && !o.zero ? reg(o.reg) : 'controllo');
  const input = o => ({ from: from(o), tag: held(o) });
  const out = () =>
    a.vector && known.to
      ? S(after[a.reg] & mask(a.size), a.size)
      : a.vector
        ? text(after[a.reg], a.size)
        : S(after[a.reg] & mask(a.size), a.size);
  const done = way => {
    if (a.zero)
      scene(
        'Write back',
        it`La destinazione è ${a.name}, il registro che vale sempre zero: il risultato va perduto.`,
      );
    else writeBack([{ r: a.reg, from: way }]);
  };
  if (known.two !== undefined) {
    const formula =
      known.sign.length > 1 && known.sign !== '× −'
        ? `${known.sign}(${held(b)}, ${held(c)})`
        : known.sign === '× −'
          ? `−(${held(b)} × ${held(c)})`
          : `${held(b)} ${known.sign} ${held(c)}`;
    compute(
      `${formula} = ${out()}`,
      [input(b), input(c)],
      it`L’unità per i numeri con la virgola calcola ${formula} = ${out()}. I flag non cambiano.`,
      { withFlags: false },
    );
    done('alu.r');
    return;
  }
  if (known.three) {
    const product = `${held(b)} × ${held(c)}`;
    const last = held(d);
    const formula = {
      fmadd: `${product} + ${last}`,
      fmsub: `${last} − ${product}`,
      fnmadd: `−(${product}) − ${last}`,
      fnmsub: `${product} − ${last}`,
    }[name];
    compute(
      `${formula} = ${out()}`,
      [input(b), input(c)],
      it`Il prodotto e la somma si calcolano insieme, con un solo arrotondamento: ${formula} = ${out()}.`,
      { withFlags: false },
    );
    done('alu.r');
    return;
  }
  if (known.compares !== undefined) {
    const other = shape === 'Fz' ? '0' : held(b);
    compute(
      it`${held(a)} con ${other}`,
      [input(a), ...(shape === 'Fz' ? [] : [input(b)])],
      it`L’unità per i numeri con la virgola confronta ${held(a)} e ${other} e scrive l’esito nei flag.`,
    );
    return;
  }
  if (name === 'fcsel') {
    const { text: words, looked } = condition(d);
    const holds = machine.constructor.holds(tale.flags, d.name);
    tale.condition(words, looked, holds);
    done(from(holds ? b : c));
    return;
  }
  if (name === 'fmov' || known.zero) {
    done(from(b));
    return;
  }
  const what = known.from
    ? it`L’intero ${held(b)} diventa un numero con la virgola: cambia la disposizione dei bit, non il valore.`
    : known.to
      ? it`Il numero ${held(b)} diventa l’intero ${out()}.`
      : name === 'fcvt'
        ? it`Il numero passa da ${b.size * 8} a ${a.size * 8} bit: ${out()}.`
        : name === 'fsqrt'
          ? it`L’unità per i numeri con la virgola calcola la radice di ${held(b)}: ${out()}.`
          : it`L’unità per i numeri con la virgola trasforma ${held(b)} in ${out()}.`;
  compute(`${name === 'fsqrt' ? '√' : ''}${held(b)} → ${out()}`, [input(b)], what, { withFlags: false });
  void size;
  done('alu.r');
}
