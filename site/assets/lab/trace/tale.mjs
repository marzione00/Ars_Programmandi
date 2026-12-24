// What happens in one step of a recorded program, in the order in which it happens: the values that are
// read, the computation, the calls, the objects that are created, the names that receive a value, the text
// that is printed. Each scene has its sentence, its movements and the state before and after them.
//
// Places of the drawing: nome:<frame>:<variable>, riquadro:<frame>, oggetto:<object>, parte:<object>:<index>,
// conto (where expressions are computed) and schermo.
import { both, it } from '../../common/i18n.mjs';

export const PHASES = ['Legge', 'Valuta', 'Chiama', 'Crea', 'Assegna', 'Stampa'];

const list = items =>
  items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + both(' e ', ' and ') + items.at(-1);
const contains = (a, b) =>
  (a.line < b.line || (a.line === b.line && a.column <= b.column)) &&
  (a.endLine > b.endLine || (a.endLine === b.endLine && a.endColumn >= b.endColumn));
const same = (a, b) => contains(a, b) && contains(b, a);
const once = (items, key) => [...new Map(items.map(item => [key(item), item])).values()];

/**
 * A part of a step that the drawing shows by itself.
 * @typedef {object} Scene
 * @property {string} phase one of PHASES, or Ritorna, Cambia, Libera, Errore, Filtra, Ricicla, Disegna
 * @property {string} text its sentence
 * @property {object} from the state before it: a State of recording.mjs
 * @property {object} to the state after it
 * @property {Array<{from: string, to: string, tag: string, at: [number, number], kind: string}>} moves the values that
 *   travel: from where, to where, what is written on them, and between which parts of the time of the scene
 * @property {string[]} lit the places that are lit
 * @property {string} [formula] the expression that is being computed
 */
export class Tale {
  // voice: the words of a language, see the module of each one.
  constructor(recording, voice) {
    this.recording = recording;
    this.voice = voice;
  }

  /** @returns {Scene[]} what happens in the step n */
  scenes(n) {
    const { recording, voice } = this;
    const step = recording.step(n);
    if (!step) return [];
    this.n = n;
    this.before = recording.state(n - 1);
    this.after = recording.state(n);
    this.taken = step;
    voice.state = this.after;
    this.statement = recording.statement(step.at);
    this.made = [];
    // A call to a function of the program stops the statement: it goes on when the function returns.
    this.broken = recording.step(n + 1)?.event === 'entra';
    const top = this.before.stack.at(-1);
    const { event } = step;
    if (event === 'entra') {
      this.enters(step);
      return this.made;
    }
    if (event === 'passa') {
      const now = this.after.stack.at(-1);
      this.add('Cambia', voice.passes(step.name), {
        from: this.before,
        to: this.after,
        lit: now ? ['riquadro:' + now.id] : [],
      });
      return this.made;
    }
    if (['torna', 'cede', 'esce'].includes(event) && top) {
      // The frame goes away and its value comes back to the statement that was waiting for it.
      const left = { ...this.before, stack: this.before.stack.slice(0, -1) };
      const name = top.name.replace(/\(.*$/s, '');
      const shown = voice.builds(name) ? '' : (step.result?.text ?? '');
      const phase = event === 'esce' ? 'Errore' : 'Ritorna';
      this.add(phase, voice[event](name, step), {
        from: this.before,
        to: left,
        moves: [this.move('riquadro:' + top.id, 'conto', event === 'esce' ? 'errore' : cut(shown, 14))],
        lit: ['riquadro:' + top.id],
        formula: event === 'esce' ? '' : shown,
      });
      this.before = left;
    }
    this.statementScenes(step, n);
    return this.made;
  }
  // told: the sentence stays when the step is over.
  add(
    phase,
    text,
    { from = this.before, to = from, moves = [], lit = [], formula = '', told = phase !== 'Legge' } = {},
  ) {
    this.made.push({ phase, text, from, to, moves, lit, formula, told });
  }
  move(from, to, tag, at = [0.05, 0.85], kind = 'value') {
    return { from, to, tag, at, kind };
  }
  get frame() {
    return this.before.stack.at(-1);
  }
  enters(step) {
    const { voice, before, after } = this;
    const made = after.stack.at(-1);
    if (!made) return;
    const name = step.name.replace(/\(.*$/s, '');
    const again = before.stack.some(({ id }) => id === made.id);
    const fresh = [...after.heap.values()].filter(({ id }) => !before.heap.has(id));
    const middle = { ...before, heap: after.heap };
    if (fresh.length)
      this.add('Crea', voice.creates(fresh), { to: middle, lit: fresh.map(({ id }) => 'oggetto:' + id) });
    this.add('Chiama', voice.entra(name, made, again, this.taken), {
      from: middle,
      to: after,
      moves: made.vars
        .slice(0, 4)
        .map((item, i, all) =>
          this.move('conto', `nome:${made.id}:${item.label}`, cut(item.text, 14), [
            0.05 + 0.1 * i,
            0.62 + (0.28 * (i + 1)) / all.length,
          ]),
        ),
      lit: ['riquadro:' + made.id],
      formula: cut(voice.call(name, made), 60),
    });
  }

  // ---- The parts of an ordinary statement
  statementScenes(step, n) {
    // A loop that ends: the last values of its variables, then their end.
    const last = this.after;
    if (step.middle) this.after = step.middle;
    const { voice, recording, before, after, statement } = this;
    const kind = statement?.kind ?? '';
    const values = step.values;
    const computed = values.filter(item => !voice.reads.includes(item.kind));
    const augmented = kind === 'AugAssign' ? this.augmented() : null;
    const reads = once(
      [
        ...(augmented?.read ?? []),
        ...values
          .filter(
            item =>
              voice.reads.includes(item.kind) &&
              !values.some(
                other =>
                  other !== item &&
                  voice.reads.includes(other.kind) &&
                  contains(other, item) &&
                  !same(other, item),
              ) &&
              !augmented?.base.includes(item),
          )
          .map(item => this.reading(item)),
      ],
      item => item.name,
    );
    const formulas = this.computation([...this.suspended(n), ...values], computed);
    if (augmented?.formula)
      formulas.splice(
        0,
        formulas.length,
        ...formulas.slice(0, -1).filter(item => item.kind !== 'Call'),
        augmented.formula,
      );
    voice.state = before;
    if (reads.length)
      this.add('Legge', voice.read(reads.slice(0, 4), reads.length - 4), {
        moves: reads
          .slice(0, 4)
          .map((item, i, all) =>
            this.move(item.from, 'conto', cut(item.text, 14), [
              0.03 + 0.12 * i,
              0.6 + (0.3 * (i + 1)) / all.length,
            ]),
          ),
        lit: reads.map(item => item.from),
        formula: formulas[0]?.source ?? (this.broken ? this.partial(values) : ''),
      });
    voice.state = after;
    const test =
      voice.tests.includes(kind) && !this.broken && !step.error
        ? values.findLast(
            item => !values.some(other => other !== item && contains(other, item) && !same(other, item)),
          )
        : null;
    if (formulas.length || test)
      this.add(
        'Valuta',
        [
          ...formulas.slice(0, 3).map(item => voice.formula(item)),
          test ? voice.outcome(kind, test.text, !formulas.length && this.text(test)) : '',
        ]
          .filter(Boolean)
          .join(' '),
        {
          lit: ['conto'],
          formula:
            formulas.map(item => item.shown).join('   ') || (test ? this.text(test) + ' = ' + test.text : ''),
        },
      );
    if (kind === 'ForRange' && step.event === 'giro' && !step.loop) {
      // How many turns came before is not known when the recording begins in the middle of the loop.
      let round = 1;
      let known = !recording.first;
      for (let k = n - 1; k > recording.first; k--) {
        const past = recording.step(k);
        if (past.at !== step.at || recording.state(k - 1).stack.length !== before.stack.length) continue;
        if (past.event === 'riga') {
          known = true;
          break;
        }
        round++;
      }
      const item = after.stack.at(-1)?.vars.find(({ label }) => label === statement.names[0]);
      step.loop = { round: known ? round : 0, text: item?.text ?? '', ref: item?.ref ?? 0, more: true };
    }
    if (step.loop) this.loop(step);
    // What the statement has produced: first the new objects, then the names and the parts that change.
    const fresh = [...after.heap.values()].filter(({ id }) => !before.heap.has(id));
    const middle = { ...before, heap: new Map([...before.heap, ...fresh.map(item => [item.id, item])]) };
    if (fresh.length)
      this.add('Crea', voice.creates(fresh), {
        to: middle,
        lit: fresh.map(({ id }) => 'oggetto:' + id),
        moves: fresh
          .slice(0, 3)
          .map(({ id }, i) => this.move('conto', 'oggetto:' + id, '', [0.05 + 0.1 * i, 0.7 + 0.08 * i])),
      });
    // Memory asked by the program and given back: the objects of the other languages go away by themselves.
    const freed =
      voice.frees && before.heap.size < 60
        ? [...before.heap.values()].filter(({ id, where }) => where === voice.heap && !after.heap.has(id))
        : [];
    if (voice.defines.includes(kind) && statement.names.length)
      this.add('Crea', voice.define(kind, statement.names[0]), {
        to: { ...after, out: before.out },
        lit: statement.names.map(name => this.place(after, name)).filter(Boolean),
      });
    const lost = voice.defines.includes(kind) ? '' : this.assigns(kind, middle, fresh);
    // The message of an error that stops the program comes after the error itself.
    const ends = n === recording.last && Boolean(step.error || step.event === 'esce');
    const quiet = { ...after, out: before.out };
    const prints = said =>
      this.add('Stampa', said, {
        from: quiet,
        to: after,
        lit: ['schermo'],
        moves: [
          this.move(
            'conto',
            'schermo',
            cut(this.printed(before.out, after.out).trim().split('\n')[0] || '↵', 14),
          ),
        ],
      });
    if (after.out > before.out && !ends) prints(voice.prints(recording, before.out, after.out));
    if (freed.length)
      this.add('Libera', voice.frees(freed, after), {
        from: { ...after, heap: new Map([...after.heap, ...freed.map(item => [item.id, item])]) },
        to: after,
        lit: freed.map(({ id }) => 'oggetto:' + id),
      });
    if (lost) this.add('Assegna', lost, { from: { ...after, stack: middle.stack }, to: after });
    // Where the header of a loop changes its variable first and tests it afterwards.
    if (kind === 'For' && voice.tests.includes('For')) {
      const [first, rest] = [true, false].map(wanted =>
        this.made.filter(({ phase }) => (phase === 'Assegna' || phase === 'Crea') === wanted),
      );
      for (const scene of rest) if (['Legge', 'Valuta'].includes(scene.phase)) scene.from = scene.to = after;
      this.made.splice(
        0,
        this.made.length,
        ...this.made.filter(({ phase }) => phase === 'Ritorna'),
        ...first,
        ...rest.filter(({ phase }) => phase !== 'Ritorna'),
      );
    }
    if (step.middle) {
      this.after = last;
      const gone =
        after.stack
          .at(-1)
          ?.vars.filter(({ label }) => !last.stack.at(-1)?.vars.some(item => item.label === label))
          .map(({ label }) => label) ?? [];
      if (gone.length) this.add('Assegna', voice.gone(gone), { from: after, to: last });
    }
    if (step.error && step.event !== 'esce')
      this.add('Errore', voice.error(step.error), {
        from: ends ? quiet : after,
        to: ends ? quiet : after,
        lit: ['conto'],
        formula: cut(step.error, 60),
      });
    if (after.out > before.out && ends)
      prints(it`Il programma si ferma qui e sullo schermo compare il messaggio dell’errore.`);
    if (!this.made.length || kind === 'Except')
      this.add('Valuta', voice.plain(kind, statement, step, this.broken), { from: after, to: after });
  }
  // The values that a statement had already computed when a call stopped it.
  suspended(n) {
    const { recording, taken } = this;
    const found = [];
    if (!['torna', 'cede'].includes(taken.event)) return found;
    const id = this.before.stack.at(-1)?.id;
    for (let k = n - 1; k > recording.first; k--) {
      const step = recording.step(k);
      const stack = recording.state(k - 1).stack;
      const back = ['torna', 'cede', 'esce'].includes(step.event);
      if (step.at !== taken.at || stack.at(back ? -2 : -1)?.id !== id || step.event === 'entra') continue;
      found.unshift(...step.values);
      if (!back) break;
    }
    return found;
  }
  // The expression of a statement that waits for a call, with what is already known.
  partial(values) {
    const { nodes } = this.recording;
    const at = this.taken.at;
    const all = nodes.filter(({ statement }) => statement === at);
    const whole = all.find(
      node =>
        values.every(value => contains(node, value)) &&
        !all.some(other => other !== node && contains(other, node) && !same(other, node)),
    );
    return whole && !values.some(value => same(value, whole))
      ? cut(
          flat(
            this.fill(
              whole,
              values.filter(
                value =>
                  !values.some(other => other !== value && contains(other, value) && !same(other, value)),
              ),
            ),
          ),
          60,
        )
      : '';
  }
  printed(from, to) {
    return this.recording.printed(from, to);
  }
  text(node) {
    const { path } = this.recording.statement(node.statement);
    return this.recording.slice(path, node.line, node.column, node.endLine, node.endColumn);
  }
  // An expression with the values in the place of what it contains, and its result.
  computation(values, computed) {
    const { voice } = this;
    const outer = (item, among) =>
      !among.some(other => other !== item && contains(other, item) && !same(other, item));
    // A call that gives nothing, as print does, leaves the stage to its arguments.
    let among = values;
    const silent = item => item.kind === 'Call' && item.text === voice.nothing;
    for (let k = 0; k < 4 && among.some(item => outer(item, among) && silent(item)); k++)
      among = among.filter(item => !(outer(item, among) && silent(item)));
    const back = ['torna', 'cede'].includes(this.taken.event)
      ? values.find(item => item.kind === 'Call')
      : null; // what the function has just given
    const tops = among.filter(item => outer(item, among) && this.taken.values.includes(item));
    const formulas = once(
      tops.filter(item => computed.includes(item) && item !== back && !voice.opaque(item)),
      item => this.text(item),
    )
      .map(item => {
        const inside = among.filter(other => other !== item && contains(item, other) && !same(item, other));
        const parts = inside.filter(other => outer(other, inside));
        const source = this.text(item);
        const filled = item.kind === 'JoinedStr' ? source : this.fill(item, parts, inside);
        return {
          source: flat(source),
          filled: flat(filled),
          result: item.text,
          kind: item.kind,
          shown: `${cut(flat(filled), 46)} = ${cut(item.text, 24)}`,
        };
      })
      .filter(item => item.filled !== item.result);
    return formulas;
  }
  // inside: what the parts contain. The comparisons joined by and, or keep their own values.
  fill(node, parts, inside = []) {
    const { path } = this.recording.statement(node.statement);
    const { recording } = this;
    let line = node.line;
    let column = node.column;
    let out = '';
    for (const part of [...parts].sort((a, b) => a.line - b.line || a.column - b.column)) {
      if (part.line < line || (part.line === line && part.column < column)) continue;
      out += recording.slice(path, line, column, part.line, part.column);
      // The object of a method keeps its name, and so does a value too long to be read.
      const after = recording.slice(path, part.endLine, part.endColumn, part.endLine, part.endColumn + 1);
      const own = inside.filter(other => other !== part && contains(part, other) && !same(part, other));
      out +=
        after === '.' ||
        part.text.length > 28 ||
        /^0x/.test(part.text) ||
        this.before.heap.get(part.ref)?.form === 'campi'
          ? this.text(part)
          : node.kind === 'BoolOp' && own.length
            ? this.fill(
                part,
                own.filter(
                  other => !own.some(more => more !== other && contains(more, other) && !same(more, other)),
                ),
              )
            : part.text;
      line = part.endLine;
      column = part.endColumn;
    }
    return out + recording.slice(path, line, column, node.endLine, node.endColumn);
  }
  // A value that is read: how the program calls it, what it is and where it comes from.
  reading(item) {
    return {
      name: flat(this.text(item)),
      text: item.text,
      object: this.before.heap.get(item.ref),
      to: item.to,
      part: item.part,
      from: this.origin(item),
    };
  }
  // x += 1 reads x, computes and writes: the tree of the program has a single node for the three.
  augmented() {
    const { statement, before, after, taken } = this;
    const { path, line, column, endLine, endColumn } = statement;
    const source = this.recording.slice(path, line, column, endLine, endColumn);
    const step = /^(?:(\+\+|--)(.+)|(.+?)(\+\+|--))$/s.exec(source);
    const parts = step
      ? [source, step[2] ?? step[3], (step[1] ?? step[4])[0], '1']
      : /^(.*?)(\*\*|\/\/|<<|>>|[-+*/%@&|^])=(.*)$/s.exec(source);
    if (!parts) return null;
    let from = null;
    let old;
    let now;
    let base = [];
    if (statement.names.length) {
      from = this.place(before, statement.names[0]);
      old = this.at(before, from);
      now = this.at(after, from);
      if (old?.alias && old.text === now?.text) return null;
    } else if (statement.changes.length) {
      const [number, key] = statement.changes[0];
      const holder = this.valueOf(number);
      const object = before.heap.get(holder?.ref);
      const index = object ? partOf(object, typeof key === 'string' ? key : this.valueOf(key)?.text) : -1;
      if (index >= 0) {
        from = `parte:${object.id}:${index}`;
        old = object.items[index];
        now = after.heap.get(object.id)?.items[index];
        base = [holder];
      }
    }
    if (!old || !now || this.broken || taken.error) return { read: [], base: [], formula: null };
    const value = step
      ? null
      : taken.values.findLast(
          item =>
            !taken.values.some(other => other !== item && contains(other, item) && !same(other, item)) &&
            source.endsWith(this.text(item)),
        );
    const name = flat(parts[1]);
    const right = value ? (value.text.length > 28 ? flat(this.text(value)) : value.text) : flat(parts[3]);
    const left = old.text.length > 28 || /^0x/.test(old.text) ? name : old.text;
    const filled = `${left} ${parts[2]} ${right}`;
    return {
      base,
      read: [{ name, text: old.text, object: before.heap.get(old.ref), to: old.to, part: old.part, from }],
      formula: {
        source: `${name} ${parts[2]} ${flat(parts[3])}`,
        filled,
        result: now.text,
        kind: 'BinOp',
        shown: `${cut(filled, 46)} = ${cut(now.text, 24)}`,
      },
    };
  }
  // Where a value that is read comes from: a name of the function or of the file, or a part of an object.
  origin(item) {
    const { detail, kind } = item;
    const find = number => this.valueOf(number);
    if (kind === 'Subscript' && detail[0] === -1) {
      const found = this.along(flat(this.text(item)), find(detail[1])?.text);
      if (found) return found;
    }
    if (kind !== 'Name' && detail.length) {
      if (detail[0] === -1 && kind === 'Attribute') return this.place(this.before, detail[1]) ?? 'conto';
      const base = find(detail[0]);
      const object = this.before.heap.get(base?.ref);
      if (base?.to && (kind === 'Deref' || typeof detail[1] === 'string')) {
        const label = base.to[1] + (kind === 'Deref' ? '' : '.' + detail[1]);
        if (
          this.before.stack.some(
            ({ id, vars }) => id === base.to[0] && vars.some(item => item.label === label),
          )
        )
          return `nome:${base.to[0]}:${label}`;
      }
      if (kind === 'Deref' && object) {
        const index = base.part ?? (object.items.length === 1 ? 0 : -1);
        return index >= 0 ? `parte:${object.id}:${index}` : 'oggetto:' + object.id;
      }
      const key = typeof detail[1] === 'string' ? detail[1] : find(detail[1])?.text;
      const index = object ? partOf(object, key) : -1;
      if (index >= 0) return `parte:${object.id}:${index}`;
      if (object) return 'oggetto:' + object.id;
    }
    return (
      this.place(
        this.before,
        kind === 'Name' && typeof detail[0] === 'string' ? detail[0] : flat(this.text(item)),
      ) ?? 'conto'
    );
  }
  // C++ does not record the array itself: the element that v[i][j].x means is reached one piece at a time from
  // the name. last: the value of the last index.
  along(text, last) {
    const pieces = /^\w+(?:\[[^\][]+\]|(?:\.|->)\w+)*$/.test(text)
      ? text.match(/^\w+|\[[^\][]+\]|(?:\.|->)\w+/g)
      : null;
    if (!pieces) return null;
    const { before, taken } = this;
    const frame = [before.stack.at(-1), before.stack[0]].find(frame =>
      frame?.vars.some(({ label }) => label === pieces[0]),
    );
    let item = frame?.vars.find(({ label }) => label === pieces[0]);
    let place = null;
    for (const [k, piece] of pieces.slice(1).entries()) {
      const object = before.heap.get(item?.ref);
      if (!object) return null;
      const key = piece.startsWith('[') ? piece.slice(1, -1).trim() : piece.replace(/^\W+/, '');
      const value =
        !piece.startsWith('[') || /^\d+$/.test(key)
          ? key
          : k === pieces.length - 2 && last !== undefined
            ? last
            : taken.values.find(other => flat(this.text(other)) === key)?.text;
      const index = partOf(object, value);
      if (index < 0) return null;
      item = object.items[index];
      place = `parte:${object.id}:${index}`;
    }
    return place;
  }
  valueOf(number) {
    const node = this.recording.nodes[number];
    return (
      node &&
      this.taken.values.find(
        item =>
          item.line === node.line &&
          item.column === node.column &&
          item.endLine === node.endLine &&
          item.endColumn === node.endColumn &&
          item.kind === node.kind,
      )
    );
  }
  place(state, name) {
    for (const label of [name, name.split(/[.[]/)[0]])
      for (const frame of [state.stack.at(-1), state.stack[0]])
        if (frame?.vars.some(item => item.label === label)) return `nome:${frame.id}:${label}`;
    // In a method, a field of its own object.
    const own = state.stack.at(-1)?.vars.find(({ label }) => label === 'this');
    if (!own) return null;
    if (own.to)
      return state.stack.some(
        ({ id, vars }) => id === own.to[0] && vars.some(({ label }) => label === `${own.to[1]}.${name}`),
      )
        ? `nome:${own.to[0]}:${own.to[1]}.${name}`
        : null;
    const object = state.heap.get(own.ref);
    const index = object ? partOf(object, name) : -1;
    return index < 0 ? null : `parte:${object.id}:${index}`;
  }
  // What is written in a place of the drawing.
  at(state, place) {
    const [kind, id, ...rest] = (place ?? '').split(':');
    return kind === 'nome'
      ? state.stack.find(frame => frame.id === Number(id))?.vars.find(({ label }) => label === rest.join(':'))
      : kind === 'parte'
        ? state.heap.get(Number(id))?.items[Number(rest[0])]
        : undefined;
  }
  loop({ loop }) {
    const { voice, statement } = this;
    const names = statement?.names ?? [];
    if (!loop.more) {
      this.add('Valuta', voice.loopEnds(loop.round), { lit: ['conto'] });
      return;
    }
    // The sequence, when it is an object, shows the element that is taken.
    const row = this.after.stack.at(-1);
    const source = [...this.before.heap.values()].find(
      object =>
        object.form === 'sequenza' &&
        object.items[loop.round - 1]?.text === loop.text &&
        this.iterated(object.id),
    );
    this.add('Legge', voice.loopTakes(loop.round, loop.text, names), {
      lit: source ? [`parte:${source.id}:${loop.round - 1}`] : ['conto'],
      moves:
        source && row ? [this.move(`parte:${source.id}:${loop.round - 1}`, 'conto', cut(loop.text, 14))] : [],
      formula: names.length === 1 ? `${names[0]} = ${loop.text}` : loop.text,
      told: true,
    });
  }
  // Whether the for goes along this object: the expression after `in` gave it when the loop was prepared, or
  // the name after the colon leads to it.
  iterated(id) {
    const { recording, taken, statement } = this;
    const named = statement.kind === 'ForRange' && /:\s*(\w+)\s*\)/.exec(recording.source(statement))?.[1];
    if (
      named &&
      this.before.stack.some(({ vars }) => vars.some(({ label, ref }) => label === named && ref === id))
    )
      return true;
    for (let n = recording.steps.indexOf(taken); n >= 0; n--) {
      const step = recording.steps[n];
      if (step.at === taken.at && step.event === 'riga') return step.values.some(value => value.ref === id);
    }
    return false;
  }
  assigns(kind, middle, fresh) {
    const { voice, after, statement } = this;
    const to = { ...after, out: this.before.out };
    const changes = [];
    const lost = [];
    const moves = [];
    const lit = [];
    const written = [];
    for (const frame of after.stack) {
      const old = middle.stack.find(({ id }) => id === frame.id);
      if (!old) continue;
      const current = frame.id === after.stack.at(-1).id;
      for (const item of frame.vars) {
        const past = old.vars.find(({ label }) => label === item.label);
        const sentence = () =>
          voice.binds(
            item,
            past,
            target,
            others,
            fresh.some(({ id }) => id === item.ref),
            { after, frame, old },
          );
        const bound = current && statement?.names.includes(item.label) && !voice.tests.includes(kind);
        if (
          (past &&
            past.ref === item.ref &&
            (past.text === item.text || (item.ref && !item.at)) &&
            String(past.to) === String(item.to) &&
            !bound) ||
          (past && item.at && /^0x/.test(item.text) && past.text === item.text && !bound) ||
          (item.own && past) ||
          (item.head && past)
        )
          continue;
        if ((this.taken.loop && !this.taken.loop.more) || this.taken.error === item.text || kind === 'Except')
          continue;
        const target = after.heap.get(item.ref);
        const others = target ? names(after, item.ref).filter(name => name !== item.label) : [];
        const said = sentence();
        if (said) changes.push(said);
        if (item.own) {
          lit.push(`nome:${frame.id}:${item.label}`);
          continue;
        }
        lit.push(`nome:${frame.id}:${item.label}`);
        written.push(`${item.label} = ${cut(item.text, 30)}`);
        moves.push(this.move('conto', `nome:${frame.id}:${item.label}`, cut(item.text, 14)));
      }
      // The variable of a for that goes on is about to come back.
      const next = this.recording.step(this.n + 1);
      const again = next?.event === 'giro' ? (this.recording.statement(next.at)?.names ?? []) : [];
      const gone = old.vars.filter(
        ({ label }) => !frame.vars.some(item => item.label === label) && !again.includes(label.split('.')[0]),
      );
      if (gone.length && frame.vars.length < 30) lost.push(voice.gone(gone.map(({ label }) => label)));
    }
    for (const object of after.heap.values()) {
      const old = middle.heap.get(object.id);
      if (!old || fresh.includes(object)) continue;
      const altered = object.items
        .map((item, i) => ({ item, i, past: old.items[i] }))
        .filter(
          ({ item, past }) =>
            !past ||
            past.ref !== item.ref ||
            (!item.ref && past.text !== item.text) ||
            past.label !== item.label,
        );
      if (!altered.length && old.size === object.size) continue;
      changes.push(voice.alters(object, old, altered, names(after, object.id), after));
      if (object.size >= old.size) {
        const name = names(after, object.id)[0] ?? object.title;
        written.push(
          ...altered.map(
            ({ item }) =>
              (object.form === 'campi' ? `${name}.${item.label}` : `${name}[${item.label}]`) +
              ` = ${cut(item.text, 30)}`,
          ),
        );
      }
      lit.push(
        ...altered.slice(0, 8).map(({ i }) => `parte:${object.id}:${i}`),
        ...(altered.length ? [] : ['oggetto:' + object.id]),
      );
      if (altered.length && altered.length < 4 && object.size >= old.size)
        moves.push(
          ...altered.map(({ i, item }) => this.move('conto', `parte:${object.id}:${i}`, cut(item.text, 14))),
        );
      else moves.push(this.move('conto', 'oggetto:' + object.id, ''));
    }
    if (!changes.length && !moves.length) return lost.join(' ');
    const spread = moves
      .slice(0, 5)
      .map((move, i, all) => ({ ...move, at: [0.03 + 0.1 * i, 0.6 + (0.3 * (i + 1)) / all.length] }));
    this.add(
      'Assegna',
      (changes.length ? changes : [voice.quiet]).slice(0, 4).join(' ') +
        (changes.length > 4 ? it` Cambiano anche altri ${changes.length - 4} valori.` : ''),
      { from: middle, to, moves: spread, lit, formula: written.slice(0, 2).join('   ') },
    );
    return lost.join(' ');
  }
}
export const flat = text => text.replace(/\s+/g, ' ').trim();
export const cut = (text, length) => (text.length > length ? text.slice(0, length - 1) + '…' : text);
export function partOf(object, key) {
  if (key === undefined) return -1;
  if (object.form === 'sequenza') {
    const at = Number(key);
    return Number.isInteger(at)
      ? object.items.findIndex(({ label }) => label === String(at < 0 ? object.size + at : at))
      : -1;
  }
  return object.items.findIndex(({ label }) => label === key);
}
// The names and the places from which an object can be reached directly.
export function names(state, id) {
  return [
    ...new Set([
      ...state.stack
        .toReversed()
        .flatMap(frame => frame.vars.filter(({ ref }) => ref === id).map(({ label }) => label)),
      ...[...state.heap.values()].flatMap(object =>
        object.items
          .filter(({ ref }) => ref === id)
          .map(
            ({ label }) =>
              object.title + (label ? (object.form === 'campi' ? '.' + label : `[${label}]`) : ''),
          ),
      ),
    ]),
  ];
}
export { list };
