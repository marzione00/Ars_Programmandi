// What happens inside the computer during one instruction, told in the phases of the course on computer
// architecture: fetch, decode, execute, memory, write back, PC. Everything comes from what the simulator
// recorded for that instruction: nothing is invented for the drawing. A real processor overlaps many
// instructions and keeps copies of the memory in its caches; here they follow one another.
//
// This module holds what is the same for every processor; the story of each one says what its instructions do.
import { it } from '../../i18n.mjs';
import { EXIT } from './computer.mjs';
import { place, short, long, real, hex, list, bytesText } from './values.mjs';
import { SERVICES, REFUSED } from './system.mjs';
import { PURPOSE } from './library.mjs';

// How many arguments of a function are worth saying, when they are not two.
const TAKES = {
  puts: 1,
  putchar: 1,
  getchar: 0,
  exit: 1,
  malloc: 1,
  free: 1,
  strlen: 1,
  atoi: 1,
  rand: 0,
  srand: 1,
  time: 1,
  abs: 1,
  sqrt: 0,
  pow: 0,
  abort: 0,
  memcpy: 3,
  memset: 3,
  fgets: 3,
  toupper: 1,
  tolower: 1,
};

// words: {names: the registers, flags: {key: name}, pc: how the processor calls the address of the next
// instruction}. Returns null when nothing has happened yet.
export function begin(machine, { names, flags: FLAGS, pc }) {
  const failed = machine.status === 'errore';
  const before = failed ? null : machine.last;
  const i = failed ? machine.instruction : before?.instruction;
  const scenes = [];
  if (!i) return null;
  const { program } = machine;
  const regs = before?.regs ?? machine.regs;
  const after = machine.regs;
  const flags = before?.flags ?? machine.flags();
  const now = machine.flags();
  const reads = before?.reads ?? [];
  const writes = (before?.writes ?? []).map(([, , old, address, value]) => ({
    address,
    value,
    size: old.length,
    old,
  }));
  const S = (value, n = 8) => short(program, value, n);
  const L = (value, n = 8) => long(program, value, n);
  const reg = r => 'reg:' + r;
  const called = r => names[r];
  const worth = (r, when) =>
    r >= machine.arch.floats ? real(when.regs[r], when.wide[r - machine.arch.floats]) : null;
  const areaOf = address => place(program, address)?.area ?? 'dati';
  const spot = address => areaOf(address) + ':' + address;
  const changed = Object.keys(FLAGS).filter(key => now[key] !== flags[key]);
  const lights = () => changed.map(key => 'scritto:flag:' + key);
  const flagText = () =>
    ' ' +
    (changed.length
      ? it`Flag modificati: ${list(changed.map(key => `${FLAGS[key]} = ${Number(now[key])}`))}.`
      : it`I flag non cambiano.`);
  const scene = (phase, text, { moves = [], lit = [], alu = '', done = [], tags = [] } = {}) =>
    scenes.push({ phase, text, moves, lit, alu, done, tags });
  return {
    failed,
    before,
    i,
    scenes,
    program,
    regs,
    after,
    flags,
    now,
    reads,
    writes,
    service: before?.service,
    outside: before?.outside,
    worth,
    S,
    L,
    reg,
    called,
    areaOf,
    changed,
    lights,
    flagText,
    scene,
    fetch() {
      scene(
        'Fetch',
        it`${pc} contiene ${hex(i.address)}, l’indirizzo della prossima istruzione. La CPU lo invia alla RAM e riceve l’istruzione della riga ${i.line}.`,
        {
          moves: [
            { from: 'controllo', to: 'istruzioni', tag: hex(i.address), kind: 'address', at: [0, 0.45] },
            { from: 'istruzioni', to: 'controllo', tag: i.name, kind: 'code', at: [0.5, 1] },
          ],
          lit: ['istruzioni', 'controllo'],
        },
      );
    },
    // Decode: the registers that will be read, with the value they hold now. reading: register → {shown, value, n}.
    decode(reading, text) {
      const values = [...reading.values()].map(
        ({ shown, value, n, text: own }) => `${shown} = ${own ?? L(value, n)}`,
      );
      scene('Decode', `${text || i.name}${values.length ? it` Legge ${list(values)}.` : ''}`, {
        lit: ['controllo', ...[...reading.keys()].map(reg)],
        tags: [...reading].map(([r, { value, n, text: own }]) => ({ at: reg(r), text: own ?? S(value, n) })),
      });
    },
    // kind: where the instruction has failed.
    failure(where) {
      scene('Errore', machine.fault.message, { lit: ['errore:' + where] });
      return scenes;
    },
    // Memory, reading.
    fetchData({ address, size: n, value }, text = '') {
      scene(
        'Memory',
        text || it`La RAM riceve l’indirizzo ${L(address)} e risponde con ${bytesText(n)}: ${L(value, n)}.`,
        {
          moves: [
            { from: 'porta', to: spot(address), tag: hex(address), kind: 'address', at: [0, 0.45] },
            { from: spot(address), to: 'porta', tag: S(value, n), kind: 'value', at: [0.5, 1] },
          ],
          lit: [spot(address)],
        },
      );
    },
    // Memory, writing.
    storeData({ address, size: n, value }, from = 'alu.r', text = '') {
      scene(
        'Memory',
        text || it`Scrive ${L(value, n)} nella RAM all’indirizzo ${L(address)}, ${bytesText(n)}.`,
        {
          moves: [{ from, to: spot(address), tag: S(value, n), kind: 'value', at: [0, 0.9] }],
          lit: ['scritto:' + spot(address)],
          done: ['memory'],
        },
      );
    },
    // Write back: the registers that receive a value, even when it is the one they already had.
    writeBack(items) {
      const shown = (r, when) => worth(r, when) ?? L(when.regs[r]);
      const was = before ?? machine;
      const changes = items.map(({ r }) =>
        regs[r] === after[r]
          ? it`${called(r)} resta ${shown(r, machine)}`
          : it`${called(r)} passa da ${shown(r, was)} a ${shown(r, machine)}`,
      );
      scene(
        'Write back',
        changes.length > 1 ? list(changes) + '.' : it`Il valore entra nel registro: ${changes[0]}.`,
        {
          moves: items
            .filter(({ from }) => from)
            .map(({ r, from, tag }) => ({
              from,
              to: reg(r),
              tag: tag ?? worth(r, machine) ?? S(after[r]),
              kind: 'value',
              at: [0, 0.85],
            })),
          lit: items.map(({ r }) => 'scritto:' + reg(r)),
          done: items.map(({ r }) => reg(r)),
          tags: items.map(({ r }) => ({ at: reg(r), text: worth(r, machine) ?? S(after[r]), done: true })),
        },
      );
    },
    // Execute, in the ALU.
    compute(formula, inputs, text, { withFlags = true } = {}) {
      scene('Execute', text + (withFlags ? flagText() : ''), {
        moves: inputs
          .slice(0, 2)
          .map(({ from, tag }, k) => ({ from, to: k ? 'alu.b' : 'alu.a', tag, kind: 'value', at: [0, 0.6] })),
        lit: ['alu', ...(withFlags ? lights() : [])],
        alu: formula,
        done: withFlags ? ['flags'] : [],
      });
    },
    // Execute, in the control unit: the flags that a condition reads, and its answer.
    condition(text, looked, holds, more = '') {
      scene(
        'Execute',
        it`Il controllo legge ${looked.length > 1 ? it`i flag` : it`il flag`} ${list(looked.map(key => `${FLAGS[key]} = ${Number(flags[key])}`))}. La condizione «${text}» ${holds ? it`è vera` : it`è falsa`}.${more}`,
        {
          moves: looked.map(key => ({
            from: 'flag:' + key,
            to: 'controllo',
            tag: `${FLAGS[key]} ${Number(flags[key])}`,
            kind: 'value',
            at: [0, 0.7],
          })),
          lit: looked.map(key => 'flag:' + key),
        },
      );
      return holds;
    },
    // Execute and Memory of a request to the operating system. number: the register that says which one; code:
    // the register of the exit code.
    system({ number, reading, code }) {
      const { service } = before;
      const { name, kind, bytes, device, path, way } = service;
      const [, buffer] = way.call.slice(1).map(r => regs[r]);
      const near = place(program, buffer);
      const area = near && spot(buffer);
      const text = bytes && JSON.stringify(new TextDecoder().decode(bytes)).slice(1, -1);
      const tag = text && text.length > 12 ? text.slice(0, 11) + '…' : text;
      const cut = text?.slice(0, 60) + (text?.length > 60 ? '…' : '');
      const file = path ? it`del file ${path}` : '';
      const told = SERVICES[name]?.[0];
      const refused = service.answer !== null && service.answer < 0n;
      scene(
        'Execute',
        it`La CPU sospende il programma e passa il controllo al sistema operativo. In ${number} c’è ${service.number}: ${name ? `${name}, ${told}${path && device === 'disco' ? ` (${path})` : ''}` : it`un servizio non disponibile`}.`,
        {
          moves: [...reading]
            .slice(0, 2)
            .map(([r, { value }]) => ({
              from: reg(r),
              to: 'controllo',
              tag: S(value),
              kind: 'value',
              at: [0, 0.7],
            })),
          lit: ['controllo'],
        },
      );
      if (kind === 'write' && bytes)
        scene(
          'Memory',
          device === 'disco'
            ? it`Il sistema operativo legge dalla RAM ${bytesText(bytes.length)} a partire da ${L(buffer)} e li scrive nel file ${path}: «${cut}».`
            : it`Il sistema operativo legge dalla RAM ${bytes.length} byte a partire da ${L(buffer)} e li scrive sullo schermo: «${cut}».`,
          {
            moves: area
              ? [
                  {
                    from: area,
                    to: device === 'disco' ? 'controllo' : 'schermo',
                    tag: tag || it`0 byte`,
                    kind: 'value',
                    at: [0, 0.9],
                  },
                ]
              : [],
            lit: [...(area ? [area] : []), ...(device === 'disco' ? ['controllo'] : ['schermo'])],
            done: ['screen'],
          },
        );
      else if (kind === 'read' && bytes)
        scene(
          'Memory',
          bytes.length
            ? it`Il sistema operativo copia nella RAM, a partire da ${L(buffer)}, i ${bytes.length} byte arrivati ${device === 'disco' ? it`dal file ` + path : it`dalla tastiera`}: «${cut}».`
            : device === 'disco'
              ? it`La lettura ${file} è finita: non arriva alcun byte.`
              : it`L’ingresso è finito: non arriva alcun byte.`,
          {
            moves:
              bytes.length && area
                ? [
                    {
                      from: device === 'disco' ? 'controllo' : 'schermo',
                      to: area,
                      tag,
                      kind: 'value',
                      at: [0, 0.9],
                    },
                  ]
                : [],
            lit: [
              device === 'disco' ? 'controllo' : 'schermo',
              ...(bytes.length && area ? ['scritto:' + area] : []),
            ],
            done: ['memory'],
          },
        );
      else if (writes.length)
        scene(
          'Memory',
          it`Il sistema operativo scrive la risposta nella RAM, a partire da ${L(writes[0].address)}.`,
          { lit: ['scritto:' + spot(writes[0].address)], done: ['memory'] },
        );
      if (machine.status !== 'finito') {
        if (refused)
          scene(
            'Memory',
            it`Il sistema operativo rifiuta la richiesta e risponde ${String(service.answer).replace('-', '−')}: ${REFUSED[service.answer] ?? it`un errore`}. Il programma prosegue, e sta a lui controllare la risposta.`,
            { lit: ['controllo'] },
          );
        else if (['brk', 'mmap'].includes(kind))
          scene(
            'Memory',
            it`Il sistema operativo assegna al programma altra memoria, che ora appartiene allo heap: la risposta è l’indirizzo ${hex(service.answer)}.`,
            { lit: ['controllo'] },
          );
        return true;
      }
      scene(
        'Memory',
        it`Il sistema operativo chiude il programma e ne libera la memoria. Il codice di uscita è ${machine.exitCode}, preso da ${called(code)}.`,
        {
          moves: [
            {
              from: reg(code),
              to: 'schermo',
              tag: it`codice ` + machine.exitCode,
              kind: 'value',
              at: [0, 0.8],
            },
          ],
          lit: ['schermo'],
        },
      );
      return false;
    },
    // A call to a function of the library of C, which is a single step. by: the name of the instruction.
    external(by) {
      const { name, arguments: given, answer, real: point, bytes, typed } = before.outside;
      const { result, given: places, floats, spare } = machine.arch;
      const text = bytes && JSON.stringify(new TextDecoder().decode(bytes)).slice(1, -1);
      const cut = (words, n = 60) => (words.length > n ? words.slice(0, n - 1) + '…' : words);
      const used = TAKES[name] ?? 2;
      const first = places.slice(0, used);
      scene(
        'Execute',
        it`${by} chiama ${name}, una funzione della libreria C${PURPOSE[name] ? it`, che ` + PURPOSE[name] : ''}.${used ? it` I primi argomenti sono ${list(first.map((r, k) => `${called(r)} = ${L(given[k] ?? regs[r])}`))}.` : ''} Le sue istruzioni non fanno parte del programma: qui si vede soltanto l’effetto.`,
        {
          moves: first
            .slice(0, 2)
            .map((r, k) => ({
              from: reg(r),
              to: 'controllo',
              tag: S(given[k] ?? regs[r]),
              kind: 'value',
              at: [0, 0.7],
            })),
          lit: ['controllo', ...first.map(reg)],
        },
      );
      if (typed !== null)
        scene(
          'Memory',
          typed
            ? it`${name} riceve dalla tastiera «${cut(JSON.stringify(typed).slice(1, -1))}»${writes.length ? it` e scrive il risultato nella RAM, a partire da ${L(writes[0].address)}` : ''}.`
            : it`L’ingresso è finito: non arriva alcun carattere.`,
          {
            moves:
              typed && writes.length && place(program, writes[0].address)
                ? [
                    {
                      from: 'schermo',
                      to: spot(writes[0].address),
                      tag: cut(typed.trim(), 12),
                      kind: 'value',
                      at: [0, 0.9],
                    },
                  ]
                : [],
            lit: ['schermo', ...(writes.length ? ['scritto:' + spot(writes[0].address)] : [])],
            done: ['memory', 'screen'],
          },
        );
      else if (writes.length)
        scene(
          'Memory',
          it`${name} scrive nella RAM ${bytesText(writes.reduce((sum, { size }) => sum + size, 0))}, a partire da ${L(writes[0].address)}.`,
          {
            moves: [
              {
                from: 'controllo',
                to: spot(writes[0].address),
                tag: S(writes[0].value, writes[0].size),
                kind: 'value',
                at: [0, 0.9],
              },
            ],
            lit: ['scritto:' + spot(writes[0].address)],
            done: ['memory'],
          },
        );
      if (bytes)
        scene('Memory', it`Sullo schermo compare «${cut(text)}».`, {
          moves: [
            {
              from: 'controllo',
              to: 'schermo',
              tag: cut(text, 12) || it`nulla`,
              kind: 'value',
              at: [0, 0.9],
            },
          ],
          lit: ['schermo'],
          done: ['screen'],
        });
      if (machine.status === 'finito') {
        scene('Memory', it`Il programma termina con il codice ${machine.exitCode}.`, { lit: ['schermo'] });
        return;
      }
      const back = point === null ? result : floats;
      scene(
        'Write back',
        it`${name} ha finito: ${point === null ? it`il risultato è in ${called(result)}, ${L(answer ?? 0n)}` : it`il risultato è in ${called(floats)}, ${point}`}. ${list(
          spare
            .filter(r => r !== back)
            .slice(0, 3)
            .map(called),
        )} e gli altri registri che una funzione può usare non hanno più il valore di prima.`,
        {
          moves: [
            {
              from: 'controllo',
              to: reg(back),
              tag: point === null ? S(answer ?? 0n) : String(point),
              kind: 'value',
              at: [0, 0.85],
            },
          ],
          lit: ['scritto:' + reg(back)],
          done: spare.map(reg),
        },
      );
    },
    // The next instruction. may: the instruction jumps only in some cases; jumps: it can jump.
    end({ may, jumps }) {
      if (machine.status !== 'finito' || before.next === EXIT) {
        const next = before.next;
        const to = place(program, next);
        const straight = before.straight;
        const back = !straight && next < i.address;
        scene(
          'PC',
          next === EXIT
            ? it`L’indirizzo di ritorno conduce alla fine del programma.`
            : straight
              ? it`${may ? it`Il salto non avviene: ` : ''}${pc} avanza a ${hex(next)}, l’istruzione che segue${to ? `, ${to.name.replace(/^.*, /, '')}` : ''}.`
              : it`${jumps ? it`Il salto avviene: ` : ''}${pc} prende l’indirizzo ${hex(next)}${to ? it` e l’esecuzione ${back ? 'torna' : 'passa'} a ${to.name}` : ''}.`,
          {
            lit: ['controllo'],
            done: ['pc'],
            tags: [{ at: 'controllo', text: pc + ' ' + hex(next), done: true }],
          },
        );
      }
      // What is still to be shown at the end belongs to the last scene, so that nothing remains behind.
      const last = scenes.at(-1);
      const shown = new Set(scenes.flatMap(item => item.done));
      for (const item of ['flags', 'memory', 'screen', 'pc', ...names.map((_, r) => reg(r))])
        if (!shown.has(item)) last.done.push(item);
      return scenes;
    },
  };
}
