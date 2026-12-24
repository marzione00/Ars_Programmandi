// What the drawing of the machine writes: registers, flags, instructions, data, stack.
import { it } from '../../common/i18n.mjs';
import { STACK_TOP } from '../asm/computer.mjs';
import { DATA } from '../asm/text.mjs';
import { hex, place, real, short } from '../asm/values.mjs';
import { appear, cut, prism, s } from './draw.mjs';

// The registers, the flags and the memory as they are once the parts in `done` have happened.
export function showContent(scene, machine, done, whole) {
  const before = machine.last;
  const past = name => whole || !before || done.has(name);
  const { program } = machine;
  const { sp, fp, pc, names, bare } = scene.processor;
  const regs = machine.regs.map((value, r) => (past('reg:' + r) ? value : before.regs[r]));
  const flags = past('flags') ? machine : before.flags;
  const old = past('memory') ? [] : before.writes;
  for (const key of scene.flags) {
    scene.parts.get('flag:' + key).classList.toggle('on', flags[key]);
    scene.digits.get(key).textContent = Number(flags[key]);
  }
  const running = past('pc')
    ? machine.status === 'pronto' || machine.status === 'ingresso' || machine.status === 'errore'
      ? machine.instruction
      : null
    : before.instruction;
  const shown = running ?? machine.last?.instruction ?? program.instructions[0];
  scene.instruction.textContent = cut(
    (machine.status === 'errore' ? shown : (before?.instruction ?? shown)).name,
    9,
  );
  // Instructions around the current one.
  const { instructions } = program;
  const at = shown.index;
  const count = scene.rows.istruzioni.length;
  const from = Math.max(0, Math.min(at - Math.floor((count - 1) / 2), instructions.length - count));
  // The path of the fetch ends at the instruction that was read, also when the pc already points to the next.
  scene.fetched = (before?.instruction && machine.status !== 'errore' ? before.instruction : shown).address;
  const read = (program.at.get(scene.fetched)?.index ?? -1) - from + 1;
  scene.fetchRow = read > 0 && read <= count ? read : null;
  scene.rows.istruzioni.forEach((row, r) => {
    const item = instructions[from + r];
    showRow(
      scene,
      row,
      item ? String(item.line).padStart(3) + ' ' + bare(item.source) : '',
      item === running ? pc : '',
      item === running ? 'now' : item === before?.instruction ? 'past' : '',
    );
  });
  // Memory before the instruction has written: the old bytes take the place of the new ones.
  const byte = (view, offset) => {
    let value = view.getUint8(offset);
    for (let w = old.length - 1; w >= 0; w--) {
      const [where, start, bytes] = old[w];
      if (where === view && offset >= start && offset < start + bytes.length) value = bytes[offset - start];
    }
    return value;
  };
  const valueAt = (view, offset, size) => {
    let value = 0n;
    for (let k = size - 1; k >= 0; k--) value = (value << 8n) | BigInt(byte(view, offset + k));
    return value;
  };
  dataRows(scene, machine, byte, valueAt);
  // A push has already written below the top of the stack, which moves a moment later: the new cell is shown as well.
  const low = STACK_TOP - BigInt(machine.stack.length);
  const pushed = past('memory')
    ? before?.writes
        .map(([, , , address]) => address)
        .find(address => address < regs[sp] && address >= regs[sp] - 64n && address >= machine.regs[sp])
    : undefined;
  const top = pushed ?? regs[sp];
  scene.stackFrom = top;
  scene.rows.stack.forEach((row, r) => {
    const address = top + BigInt(r) * 8n;
    if (address < low || address + 8n > STACK_TOP) {
      showRow(scene, row, '', '', '');
      return;
    }
    const value = valueAt(machine.stackView, Number(address - low), 8);
    const where = place(program, value);
    showRow(
      scene,
      row,
      '…' +
        hex(address).slice(-4) +
        ' ' +
        (where?.area === 'istruzioni'
          ? (row.chars < 22 ? '→ ' : it`torna a `) + where.name.replace(/^.*, /, '')
          : short(program, value)),
      address === regs[sp] ? names[sp] : address === regs[fp] ? names[fp] : '',
      address === regs[sp] ? 'top' : '',
    );
  });
  pile(scene, Number((STACK_TOP - 64n - top) / 8n));
  // The last lines of the screen.
  const written = machine.screen(past('screen'));
  const [columns, tall, rows] = scene.layout.text;
  const lines = written
    .split('\n')
    .flatMap(text => (text.length ? text.match(new RegExp(`.{1,${columns}}`, 'gu')) : ['']))
    .slice(-rows);
  scene.screenText.replaceChildren(
    ...lines.map((text, i) => s('text', { x: 0, y: tall - 1 + i * tall }, text)),
  );
}
// text: a string, or the text before, the part to mark and the text after.
function showRow(scene, row, text, end, mark) {
  const said = [text, end].flat().join('|');
  if (scene.gradual && row.said !== undefined && row.said !== said) appear(row.text);
  row.said = said;
  if (Array.isArray(text))
    row.text.replaceChildren(text[0], s('tspan', { class: 'marked' }, text[1]), text[2]);
  else row.text.textContent = cut(text, row.chars - (end ? end.length + 1 : 0) + (end ? 0 : 2));
  row.end.textContent = end;
  row.back.setAttribute('class', 'row ' + mark);
}
// A line for each name of the program, in groups: the one used by the instruction is always there.
function dataRows(scene, machine, byte, valueAt) {
  const { program } = machine;
  const size = program.data.length;
  const rows = scene.rows.dati;
  const labels = [...program.symbols]
    .filter(([, at]) => at >= DATA && at < DATA + BigInt(size))
    .sort((a, b) => (a[1] < b[1] ? -1 : 1));
  const starts = labels.length ? labels : size ? [[it`dati`, DATA]] : [];
  const touched =
    [...(machine.last?.reads ?? []), ...(machine.last?.writes ?? []).map(([, , , address]) => ({ address }))]
      .map(item => item.address)
      .find(address => address >= DATA && address < DATA + BigInt(size)) ??
    (machine.last?.service?.bytes ? machine.last.regs[machine.arch.call[2]] : undefined);
  const which = touched === undefined ? -1 : starts.findLastIndex(([, at]) => at <= touched);
  const first = Math.max(0, Math.min(which - 1, starts.length - rows.length));
  scene.dataShown = [];
  rows.forEach((row, r) => {
    const item = starts[first + r];
    if (!item) {
      showRow(scene, row, !size && !r ? it`nessun dato` : '', '', '');
      return;
    }
    const [label, at] = item;
    const start = Number(at - DATA);
    const end = first + r + 1 < starts.length ? Number(starts[first + r + 1][1] - DATA) : size;
    const cell = program.cells.get(start) ?? 1;
    const name = cut(label.replace(/^.+(?=\.)/, ''), 10);
    const room = row.chars - name.length - 1;
    const skip =
      which === first + r
        ? Math.max(0, Math.floor((Number(touched - DATA) - start) / cell) - (cell > 1 ? 1 : 4))
        : 0;
    const parts = [];
    let used = 0;
    let k = start + skip * cell;
    // The element used by the instruction stands out from the others of the same name.
    const target = which === first + r ? Number(touched - DATA) : -1;
    let mark = -1;
    if (cell === 1) {
      let text = '';
      while (k < end && text.length < room - 3) {
        const code = byte(machine.dataView, k);
        if (k === target) mark = text.length;
        k++;
        text += code >= 32 && code < 127 ? String.fromCharCode(code) : '·';
      }
      text = (skip ? '…"' : '"') + text + (k < end ? '"…' : '"');
      showRow(
        scene,
        row,
        mark < 0 || end - start === 1
          ? name + ' ' + text
          : [
              name + ' ' + text.slice(0, mark + (skip ? 2 : 1)),
              text[mark + (skip ? 2 : 1)],
              text.slice(mark + (skip ? 3 : 2)),
            ],
        '',
        '',
      );
    } else {
      if (skip) parts.push('…');
      while (k + cell <= end) {
        const bits = valueAt(machine.dataView, k, cell);
        const text = program.points?.has(k) ? real(BigInt(bits), cell) : short(program, bits, cell);
        if (used + text.length > room - 1) {
          parts.push('…');
          break;
        }
        if (target >= k && target < k + cell) mark = parts.length;
        parts.push(text);
        used += text.length + 1;
        k += cell;
      }
      showRow(
        scene,
        row,
        mark < 0 || parts.length < 2
          ? name + ' ' + parts.join(' ')
          : [
              [name, ...parts.slice(0, mark)].join(' ') + ' ',
              parts[mark],
              ' ' + parts.slice(mark + 1).join(' '),
            ],
        '',
        '',
      );
    }
    scene.dataShown.push([at, DATA + BigInt(end)]);
  });
}
// The row of a place, if it can be seen. Without an address: that of the instruction that was read.
export function rowOf(scene, area, where) {
  if (where === undefined) return area === 'istruzioni' ? scene.fetchRow : null;
  const address = BigInt(where);
  if (area === 'dati') {
    const r = (scene.dataShown ?? []).findIndex(([from, to]) => address >= from && address < to);
    return r < 0 ? null : r + 1;
  }
  if (area === 'stack' && scene.stackFrom !== undefined) {
    const r = Number((address - scene.stackFrom) / 8n);
    return address >= scene.stackFrom && r < scene.rows.stack.length ? r + 1 : null;
  }
  return null;
}
// The stack is a pile: a plate for every value pushed, up to eight.
function pile(scene, depth) {
  const solid = scene.parts.get('ram:stack');
  const at = scene.parts.get('ram-at:stack');
  const count = Math.max(1, Math.min(9, depth + 2));
  solid.replaceChildren(
    ...Array.from({ length: count }, (_, k) => {
      const plate = s('g', { class: 'solid' }, ...prism(at, 4, 4, k * 8 - 18, 72, 62, 5));
      if (k === count - 1) scene.parts.set('stack-top', plate);
      return plate;
    }),
  );
}
