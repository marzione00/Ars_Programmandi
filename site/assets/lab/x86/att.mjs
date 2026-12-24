// The syntax of AT&T, which gcc writes and the GNU assembler reads when nobody asks for the one of Intel: the
// origin before the destination, % in front of registers, $ in front of numbers, the size at the end of the
// name of the instruction, addresses as distance(base,index,scale). Here a statement becomes the same statement
// in the syntax of Intel, as tokens.
import { it } from '../../common/i18n.mjs';
import { instruction } from './isa.mjs';

const REGISTER = /%(?:[re]?(?:[a-d]x|[sb]p|[sd]i)|[a-d][lh]|(?:[sb]p|[sd]i)l|r\d+[dwb]?|rip|[xy]mm\d+)\b/i;
const SIZES = { b: 'byte', w: 'word', l: 'dword', q: 'qword' };
const LONG = {
  cltq: 'cdqe',
  cqto: 'cqo',
  cltd: 'cdq',
  cwtl: 'cwde',
  cwtd: 'cwd',
  cbtw: 'cbw',
  movabsq: 'mov',
  movabs: 'mov',
  movsl: 'movsd',
  stosl: 'stosd',
  lodsl: 'lodsd',
  scasl: 'scasd',
  cmpsl: 'cmpsd',
};
const FLOATING = /^(?:v?(?:mov|add|sub|mul|div|sqrt|max|min|ucomi|comi|cvt|and|or|xor|unpck|shuf|p)\w*)$/;

// Whether a program is written in this way. Comments and texts do not count.
export const isAtt = source =>
  !/^[ \t]*\.intel_syntax/m.test(source) &&
  REGISTER.test(source.replace(/"(?:\\.|[^"\\\n])*"?|\/\*[\s\S]*?\*\/|[#;].*/g, ' '));

// [name, size word or '', parts]: the name of Intel and the operands in its order.
export function translate(word, parts, fail) {
  let name = word;
  let size = '';
  let from = '';
  const extend = /^mov([sz])([bwl])([wlq])$/.exec(word);
  if (extend && parts.length === 2) {
    name = extend[2] === 'l' ? 'movsxd' : extend[1] === 's' ? 'movsx' : 'movzx';
    from = SIZES[extend[2]];
    if (word === 'movzlq') fail(it`movzlq non esiste: movl su un registro a 32 bit azzera già la metà alta.`);
  } else if (!parts.length && Object.hasOwn(LONG, word)) {
    name = LONG[word];
  } else if (word.startsWith('movabs')) {
    name = 'mov';
  }
  // movq is also the ordinary copy of 8 bytes, when no register xmm takes part.
  else if (word === 'movq' && !parts.some(part => /^%xmm/i.test(part[0]?.t ?? ''))) {
    name = 'mov';
    size = 'qword';
  } else if (!instruction(word) || (parts.length && /^(?:movs|cmps|stos|lods|scas)[bwlq]$/.test(word))) {
    const stem = word.slice(0, -1);
    const last = word.at(-1);
    if (Object.hasOwn(SIZES, last) && instruction(stem)) {
      name = stem;
      size = SIZES[last];
    } else if (/^cvtt?s[sd]2si[lq]$|^cvtsi2s[sd][lq]$/.test(word)) {
      name = stem;
      size = SIZES[last];
    }
  }
  const branch = /^(?:j\w+|call|loop\w*)$/.test(name);
  const operands = parts.map(part =>
    operand(part, { size: from || size, branch, fail, only: FLOATING.test(name) && !size }),
  );
  return [name, operands.reverse()];
}
function operand(list, { size, branch, fail }) {
  let items = list;
  let indirect = false;
  if (items[0]?.t === '*') {
    items = items.slice(1);
    indirect = true;
  }
  const first = items[0]?.t ?? '';
  if (/^%[cdefgs]s$/i.test(first) && items[1]?.t === ':')
    fail(it`I segmenti come ` + first + it` servono ai thread e alle librerie: il simulatore non li ha.`);
  if (first.startsWith('%') && items.length === 1) return [{ t: first.slice(1) }];
  if (first === '$') return [...named(items.slice(1)), ...items.slice(1)];
  if (first.startsWith('$')) return [{ t: 'offset' }, { t: first.slice(1) }, ...items.slice(1)];
  if (branch && !indirect) return items;
  // distance(base,index,scale)
  const open = items.findIndex(
    (token, k) => token.t === '(' && (items[k + 1]?.t?.startsWith?.('%') || items[k + 1]?.t === ','),
  );
  const shift = open < 0 ? items : items.slice(0, open);
  const inside = [];
  if (open >= 0) {
    const parts = [[]];
    for (const token of items.slice(
      open + 1,
      items.findLastIndex(({ t }) => t === ')'),
    ))
      if (token.t === ',') parts.push([]);
      else parts.at(-1).push(token);
    const [base, index, scale] = parts;
    const plain = part => ({ t: part[0].t.replace(/^%/, '') });
    if (base?.length) inside.push(plain(base));
    if (index?.length) {
      if (inside.length) inside.push({ t: '+' });
      inside.push(plain(index));
      if (scale?.length) inside.push({ t: '*' }, ...scale);
    }
  }
  if (shift.length) {
    if (inside.length) inside.push({ t: '+' }, { t: '(' }, ...shift, { t: ')' });
    else inside.push(...shift);
  }
  return [...(size ? [{ t: size }, { t: 'ptr' }] : []), { t: '[' }, ...inside, { t: ']' }];
}
// A name after $ is an address, and the reader of Intel wants to be told.
const named = list => (list.some(({ t }) => /^[A-Za-z_.]/.test(t) && t !== '"') ? [{ t: 'offset' }] : []);
