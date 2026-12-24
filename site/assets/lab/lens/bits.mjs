// How a value stands in memory, bit by bit. Nothing here touches the page: from the text of a value and its
// type come the bits, their groups and the numbers that they write.
import { LOCALE, it, quoted } from '../../i18n.mjs';
const M = size => (1n << BigInt(size)) - 1n;
const digits = (bits, size) => BigInt.asUintN(size, bits).toString(2).padStart(size, '0');
// Every type of the engines: the kind of number and the bits that it takes.
const TYPES = {
  i8: [8, true],
  i16: [16, true],
  i32: [32, true],
  i64: [64, true],
  u8: [8, false],
  u16: [16, false],
  u32: [32, false],
  u64: [64, false],
};
const WORDS = {
  python: { f64: 'float' },
  java: {
    i8: 'byte',
    i16: 'short',
    i32: 'int',
    i64: 'long',
    f32: 'float',
    f64: 'double',
    char: 'char',
    bool: 'boolean',
  },
  cpp: {
    i8: 'signed char',
    u8: 'unsigned char',
    i16: 'short',
    u16: 'unsigned short',
    i32: 'int',
    u32: 'unsigned int',
    i64: 'long long',
    u64: 'unsigned long long',
    f32: 'float',
    f64: 'double',
    char: 'char',
    bool: 'bool',
  },
  r: { i32: 'integer', f64: 'numeric', lgl: 'logical' },
};

function realBits(value, size) {
  const view = new DataView(new ArrayBuffer(8));
  if (size === 32) {
    view.setFloat32(0, value);
    return BigInt(view.getUint32(0));
  }
  view.setFloat64(0, value);
  return view.getBigUint64(0);
}
// The number that the bits write, with all its decimal digits.
export function exactly(bits, size = 64, most = 60) {
  const [wide, narrow, bias] = size === 32 ? [8, 23, 127] : [11, 52, 1023];
  const negative = (bits >> BigInt(size - 1)) & 1n;
  const power = Number((bits >> BigInt(narrow)) & M(wide));
  const part = bits & M(narrow);
  if (power === Number(M(wide))) return part ? 'NaN' : (negative ? '-' : '') + it`infinito`;
  const whole = power ? part | (1n << BigInt(narrow)) : part;
  const shift = (power || 1) - bias - narrow;
  let text;
  if (shift >= 0) {
    text = (whole << BigInt(shift)).toString();
  } else {
    const down = BigInt(-shift);
    const scaled = (whole * 5n ** down).toString().padStart(-shift + 1, '0');
    text = (scaled.slice(0, shift) + '.' + scaled.slice(shift)).replace(/\.?0+$/, '');
  }
  const zeros = /^0\.0*/.exec(text)?.[0].length ?? 0;
  if (text.length > most + zeros) {
    const point = text.indexOf('.') < 0 ? text.length : text.indexOf('.');
    return point > most
      ? `${negative ? '-' : ''}${text[0]},${text.slice(1, 40)}… × 10^${point - 1}`
      : (negative ? '-' : '') + text.slice(0, most + zeros) + '…';
  }
  return (negative ? '-' : '') + text;
}
const real = (text, size) => {
  const value = /^[-+]?(?:inf|Inf|Infinity)$/.test(text)
    ? text[0] === '-'
      ? -Infinity
      : Infinity
    : /^nan$/i.test(text)
      ? NaN
      : Number(text);
  return value;
};

// item: {text, type, exact}. title: the name of the sequence that contains it. Returns null for what has no
// bits of its own to show: objects, and values whose text is not whole.
export function represent({ text, type, exact, ref, own, head }, language, title = '') {
  const words = WORDS[language] ?? {};
  const inside = /^([a-z ]+)\[/.exec(title)?.[1];
  if ((ref && !own) || own || head || !text || text === '?') return null;
  const given =
    type ||
    { long: 'i64', float: 'f32', short: 'i16', byte: 'i8' }[language === 'java' ? inside : ''] ||
    (language === 'r' && /interi|integer/.test(title) ? 'i32' : '');
  const name = key => words[key] ?? key;
  if (/^(?:true|false|True|False|TRUE|FALSE)$/.test(text)) {
    const on = /^t/i.test(text);
    return language === 'r'
      ? whole(on ? 1n : 0n, 32, true, 'logical')
      : { kind: 'logico', value: on, size: 8, bits: on ? 1n : 0n, type: name('bool'), language };
  }
  if (language === 'r' && text === 'NA')
    return given === 'f64'
      ? { ...reals(NaN, 64, 'numeric'), bits: 0x7ff00000000007a2n, special: 'NA' }
      : { ...whole(-(1n << 31n), 32, true, given === 'lgl' ? 'logical' : 'integer'), special: 'NA' };
  const quoted = /^(['"])([\s\S]*)\1$/.exec(text);
  if (quoted) {
    const plain = unescape(quoted[2]);
    if ((language === 'cpp' || language === 'java') && quoted[1] === "'") {
      const code = plain.codePointAt(0) ?? 0;
      return language === 'java'
        ? { ...whole(BigInt(code), 16, false, 'char'), char: plain }
        : { ...whole(BigInt(code), 8, true, 'char'), char: plain };
    }
    return {
      kind: 'testo',
      type:
        language === 'r'
          ? 'character'
          : language === 'python'
            ? 'str'
            : language === 'java'
              ? 'String'
              : it`testo`,
      characters: characters(plain.replace(/…$/, '')),
      cut: /…$/.test(plain),
      language,
    };
  }
  const code = /^char (-?\d+)$/.exec(text);
  if (code) return whole(BigInt(code[1]), 8, true, 'char');
  if (/^0x[\da-f]+$/i.test(text))
    return { ...whole(BigInt(text), language === 'assembly' ? 64 : 32, false, it`indirizzo`), address: true };
  if (/^[-+]?\d+$/.test(text) && !/^f/.test(given)) {
    const value = BigInt(text);
    if (language === 'python')
      return { kind: 'libero', value, type: 'int', size: value.toString(2).replace('-', '').length };
    const [size, signed] = TYPES[given] ?? [32, true];
    return whole(value, size, signed, name(given || 'i32'));
  }
  if (/^[-+]?(?:\d+\.?\d*(?:e[-+]?\d+)?|\.\d+|inf|infinity|nan)$/i.test(text)) {
    const size = given === 'f32' ? 32 : 64;
    if (given && !/^f/.test(given)) return null;
    return reals(
      real(exact || text),
      size,
      language === 'python' ? 'float' : name(size === 32 ? 'f32' : 'f64'),
    );
  }
  return null;
}
const whole = (value, size, signed, type) => ({
  kind: 'intero',
  size,
  signed,
  type,
  bits: BigInt.asUintN(size, value),
  value: signed ? BigInt.asIntN(size, value) : BigInt.asUintN(size, value),
});
const reals = (value, size, type) => ({
  kind: 'reale',
  size,
  type,
  bits: realBits(value, size),
  value: size === 32 ? Math.fround(value) : value,
});
const unescape = text =>
  text.replace(/\\(?:n|t|r|0|\\|'|"|x([\da-f]{2})|u([\da-f]{4})|U([\da-f]{8}))/gi, (all, x, u, U) =>
    x || u || U
      ? String.fromCodePoint(parseInt(x ?? u ?? U, 16))
      : ({ '\\n': '\n', '\\t': '\t', '\\r': '\r', '\\0': '\0' }[all] ?? all[1]),
  );
// The characters of a text with their number and the bytes of UTF-8.
export function characters(text) {
  const encoder = new TextEncoder();
  return [...text].map(char => ({ char, code: char.codePointAt(0), bytes: [...encoder.encode(char)] }));
}

// The bits of a number, from the most important, divided in the parts that have a meaning.
export function groups(value) {
  const text = digits(value.bits, value.size);
  if (value.kind === 'reale') {
    const wide = value.size === 32 ? 8 : 11;
    return [
      ['segno', text[0]],
      ['esponente', text.slice(1, 1 + wide)],
      ['mantissa', text.slice(1 + wide)],
    ];
  }
  if (value.kind === 'intero' && value.signed)
    return [
      ['segno', text[0]],
      ['valore', text.slice(1)],
    ];
  return [['valore', text]];
}
export const hex = (bits, size) =>
  '0x' +
  BigInt.asUintN(size, bits)
    .toString(16)
    .padStart(size / 4, '0')
    .toUpperCase();

// A number written with an exponent, or with zeros that say nothing, in its plainest form.
export function written(text) {
  const [, sign, whole = '', part = '', exponent = '0'] =
    /^([-+]?)(\d*)\.?(\d*)(?:e([-+]?\d+))?$/i.exec(String(text).trim()) ?? [];
  if (whole + part === '') return String(text);
  const all = whole + part;
  const at = whole.length + Number(exponent);
  const padded = at <= 0 ? '0'.repeat(1 - at) + all : all.padEnd(at, '0');
  const point = Math.max(at, 1);
  const left = padded.slice(0, point).replace(/^0+(?=\d)/, '');
  const right = padded.slice(point).replace(/0+$/, '');
  return (sign === '-' ? '-' : '') + left + (right ? '.' + right : '');
}
// Very large and very small numbers are read with the power of ten beside them.
function spoken(text) {
  const [, sign, whole, part = ''] = /^(-?)(\d+)(?:\.(\d+))?…?$/.exec(text) ?? [];
  const more = text.endsWith('…') ? '…' : '';
  if (!whole) return text;
  const zeros = /^0*/.exec(part)[0].length;
  if (whole === '0' && zeros > 8) {
    const rest = part.slice(zeros);
    return `${sign.replace('-', '−')}${rest[0]},${rest.slice(1, 40)}${rest.length > 40 ? '…' : more} × 10^−${zeros + 1}`;
  }
  return (sign + whole).replace('-', '−') + (part ? ',' + part : '') + more;
}
const power = n => '2^' + (n < 0 ? '−' + -n : n);
// What the bits mean, in words. seen: how the program shows the number.
export function meaning(value, seen = '') {
  const said = n => n.toLocaleString(LOCALE).replace('-', '−');
  if (value.special === 'NA')
    return value.kind === 'reale'
      ? it`NA è un NaN speciale: esponente con tutti i bit a 1 e il numero 1954 nella mantissa.`
      : it`NA è il numero ${said(value.value)}, il più piccolo a 32 bit, che R riserva a questo scopo.`;
  if (value.kind === 'logico' && value.type === 'bool' && value.language === 'python')
    return it`In Python ${value.value ? 'True' : 'False'} è un intero particolare, con valore ${value.value ? 1 : 0}: un solo oggetto, condiviso da tutto il programma.`;
  if (value.kind === 'logico')
    return it`Vale ${value.value ? 1 : 0}: basterebbe un bit, ma la memoria si legge un byte alla volta.`;
  if (value.kind === 'libero')
    return it`In Python un int occupa tutto lo spazio che gli serve: l’interprete lo conserva a pezzi di 30 cifre binarie, qui ${Math.max(1, Math.ceil(value.size / 30))}, e tiene il segno a parte. Il numero si legge sommando le potenze di 2 dove la cifra è 1.`;
  if (value.kind === 'testo')
    return value.characters.length
      ? it`Ogni carattere ha un numero, assegnato da Unicode; UTF-8 lo scrive in uno o più byte. Qui ${value.characters.length === 1 ? it`un carattere` : value.characters.length + it` caratteri`} e ${value.characters.reduce((n, { bytes }) => n + bytes.length, 0)} byte${value.cut ? it`, del testo che continua` : ''}.${value.language === 'java' ? it` In memoria una comune macchina virtuale Java usa un byte per carattere finché bastano le lettere dell’Europa occidentale, due appena ne serve un’altra.` : ''}`
      : it`Il testo è vuoto: nessun byte.`;
  if (value.kind === 'intero') {
    if (value.address) return it`Un indirizzo è un numero: la posizione di un byte in memoria.`;
    if (value.char !== undefined)
      return it`Il carattere ${value.char.trim() ? quoted(value.char) + ' ' : ''}è conservato come il numero ${value.value}.`;
    const top = value.size - 1;
    const low = value.bits & M(top);
    return !value.signed
      ? it`Senza segno: ogni 1 aggiunge la sua potenza di 2. Con ${value.size} bit si va da 0 a ${said(M(value.size))}.`
      : value.value < 0n
        ? it`Complemento a due: il primo bit pesa −${power(top)}, gli altri aggiungono ${said(low)}. La somma è ${said(value.value)}.`
        : it`Il primo bit è 0, quindi il numero non è negativo: gli altri sommano le loro potenze di 2. Con ${value.size} bit si arriva a ${said(M(top))}.`;
  }
  const [wide, narrow, bias] = value.size === 32 ? [8, 23, 127] : [11, 52, 1023];
  const exponent = Number((value.bits >> BigInt(narrow)) & M(wide));
  const part = value.bits & M(narrow);
  const sign = value.bits >> BigInt(value.size - 1) ? '−' : '';
  if (exponent === Number(M(wide)))
    return part
      ? it`NaN: esponente con tutti i bit a 1 e mantissa diversa da zero. Indica un risultato che non è un numero.`
      : it`${sign ? it`Meno infinito` : it`Infinito`}: esponente con tutti i bit a 1 e mantissa a zero.`;
  if (!exponent && !part) return it`Zero: tutti i bit a 0, tranne eventualmente il segno.`;
  const exact = exactly(value.bits, value.size);
  const shown = (exponent ? 1 : 0) + Number(part) / 2 ** narrow;
  const same = exact === written(seen);
  const factor = exponent
    ? String(Math.min(Math.floor(shown * 1e7) / 1e7, 1.9999999)).replace('.', ',')
    : it`una mantissa senza l’1 iniziale`;
  return `${sign}${factor} × ${power((exponent || 1) - bias)}. ${same ? it`Il numero è rappresentato con esattezza.` : it`Il valore più vicino che entra in ${value.size} bit è ${spoken(exact)}.`}`;
}
