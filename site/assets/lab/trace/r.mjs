// The execution of a script of R: what assets/lab/engines/observe.R records, and how it is told. R computes on whole
// vectors, so besides names and objects there is a bench, with the operands one above the other.
import { EN, LOCALE, an, both, it } from '../../i18n.mjs';
import { worded } from '../engines/words.mjs';
import { Recording } from './recording.mjs';
import { Tale, cut, flat, list, names, partOf } from './tale.mjs';
import { common } from './voice.mjs';

const array = value => (Array.isArray(value) ? value : []);
const text = (value, length = 400) => (typeof value === 'string' ? value.slice(0, length) : '');
const whole = value => (Number.isInteger(value) ? value : 0);
const operand = item => ({
  source: text(item?.e, 120),
  size: whole(item?.n),
  text: text(item?.t),
  cells: array(item?.v)
    .slice(0, 12)
    .map(value => text(value, 60)),
  table: Boolean(item?.table),
});
const VECTORS = ['vettori', 'filtro', 'scelta', 'riassunto', 'elementi'];

export class ScriptRecording extends Recording {
  // The states come whole: here equal frames and equal objects become one, as the drawing expects.
  // shown: how much of the text on the page belongs to each event, when it is more than what the script prints.
  constructor(data, source, shown = null) {
    const tables = { frames: new Map(), objects: new Map() };
    const index = (table, item) => {
      const key = JSON.stringify(item);
      if (!table.has(key)) table.set(key, table.size);
      return table.get(key);
    };
    const bytes = new TextEncoder().encode(text(data.output, 5e6));
    const decoder = new TextDecoder();
    const seen = new Map();
    const written = n => {
      if (!seen.has(n)) seen.set(n, decoder.decode(bytes.subarray(0, n)).length);
      return seen.get(n);
    };
    const state = item => ({
      stack: array(item?.stack).map(([id, ...frame]) => [id, index(tables.frames, frame)]),
      hidden: 0,
      heap: array(item?.heap).map(([id, ...object]) => [id, index(tables.objects, object)]),
      out: written(whole(item?.out)),
    });
    const events = array(data.events);
    const steps = events
      .slice(1)
      .map(event => ({
        event: event.event,
        at: event.at,
        name: event.name,
        error: event.error,
        ...(event.result === undefined ? {} : { result: [event.result, 0] }),
        ...state(event.state),
      }));
    const before = state(events[0]?.state);
    super(
      {
        statements: data.statements,
        frames: [...tables.frames.keys()].map(key => JSON.parse(key)),
        objects: [...tables.objects.keys()].map(key => JSON.parse(key)),
        before,
        steps,
        first: whole(data.first),
        pending: Number.isInteger(data.pending) ? data.pending : -1,
      },
      new Map([['', source]]),
      text(data.output, 5e6),
    );
    this.more = data.more === true;
    this.shown = shown;
    this.lines = array(data.lines).map(whole);
    this.steps.forEach((step, i) => {
      const {
        reads,
        sums,
        whole: value,
        test,
        loop,
        round,
        warning,
        message,
        draws,
        state: now,
      } = events[i + 1];
      Object.assign(step, {
        reads: array(reads)
          .filter(Array.isArray)
          .map(([name, shown, ref]) => ({ name: text(name, 120), text: text(shown), ref: whole(ref) })),
        sums: array(sums)
          .filter(Boolean)
          .map(sum => ({
            name: text(sum.f, 40),
            kind: text(sum.kind),
            source: text(sum.e, 120),
            operands: array(sum.a).slice(0, 6).map(operand),
            result: operand(sum.r),
            taken: array(sum.p).map(whole),
          })),
        value: value ? operand(value) : null,
        test: text(test),
        item: loop === undefined ? null : text(loop),
        round: whole(round),
        warning: text(warning),
        message: text(message),
        draws: Boolean(draws),
        plots: whole(now?.plots) - whole(events[i].state?.plots),
      });
    });
    this.statements.forEach((statement, i) =>
      this.#place(statement, text(array(data.statements[i])[8], 130)),
    );
    this.bench = this.steps.some(({ sums }) => sums.some(({ kind }) => VECTORS.includes(kind)));
  }
  tale() {
    return new ScriptTale(this);
  }
  // How much of what the page has received was written after n steps: messages and warnings are counted too.
  reached(n) {
    return this.shown?.[n - this.first] ?? this.state(n).out;
  }
  stops(wanted) {
    return new Set(
      wanted.flatMap(([, line]) => {
        const next = this.lines.find(item => item >= line);
        return next === undefined ? [] : [':' + next];
      }),
    );
  }
  // A branch without braces has the position of the whole if: its text says where it begins and ends.
  #place(statement, expression) {
    if (!expression || expression.endsWith('…')) return;
    const found = this.#find(expression, statement);
    if (!found) return;
    const [all, from, to] = found;
    const at = index => {
      const before = all.slice(0, index);
      const rows = before.filter(character => character === '\n').length;
      return [statement.line + rows, rows ? index - before.lastIndexOf('\n') - 1 : statement.column + index];
    };
    const begin = at(from);
    const end = at(to);
    [statement.line, statement.column] = begin;
    if (!['If', 'For', 'While'].includes(statement.kind)) [statement.endLine, statement.endColumn] = end;
  }
  // Where an expression is in the text of a statement: R gives it back with its own spaces and quotes.
  #find(expression, statement) {
    const same = character => (character === "'" ? '"' : character);
    const all = [...this.slice('', statement.line, statement.column, statement.endLine, statement.endColumn)];
    const solid = all.flatMap((character, i) => (/\s/.test(character) ? [] : [i]));
    const wanted = [...expression]
      .filter(character => !/\s/.test(character))
      .map(same)
      .join('');
    const at = solid
      .map(i => same(all[i]))
      .join('')
      .indexOf(wanted);
    return at < 0 ? null : [all, solid[at], solid[at + [...wanted].length - 1] + 1];
  }
  written(expression, statement) {
    const found = statement && expression ? this.#find(expression, statement) : null;
    return found ? flat(found[0].slice(found[1], found[2]).join('')) : expression;
  }
}

const size = (n, word = it`elemento`, words = it`elementi`) =>
  n === 1 ? both('un ', 'one ') + word : `${n.toLocaleString(LOCALE)} ${words}`;
const FEMININE = /^(?:lista|tabella|matrice)/;
const the = title => (EN ? 'the ' : FEMININE.test(title) ? 'la ' : 'il ') + title;
const one = title => (EN ? an(title) : (FEMININE.test(title) ? 'una ' : 'un ') + title);
const fresh = title => (EN ? 'the new ' : FEMININE.test(title) ? 'la nuova ' : 'il nuovo ') + title;
const cap = said => said.charAt(0).toUpperCase() + said.slice(1);
const measure = ({ title, size: n, form }) =>
  form === 'tabella' ? '' : form === 'campi' ? it` con ${size(n)}` : it` di ${size(n)}`;
// Functions that work on one element at a time.
const EACH = new Set([
  'sqrt',
  'abs',
  'round',
  'signif',
  'floor',
  'ceiling',
  'exp',
  'log',
  'log10',
  'log2',
  'is.na',
  'nchar',
  'toupper',
  'tolower',
  'ifelse',
  'as.numeric',
  'as.integer',
  'as.character',
  'as.logical',
  '!',
  '-',
  'paste',
  'paste0',
  'substr',
]);
const PLAIN = {
  Return: () => it`La funzione è arrivata al valore da restituire.`,
  break: () => it`break interrompe il ciclo.`,
  next: () => it`next passa subito al giro successivo.`,
};
export const VOICE = {
  ...common,
  heading: it`Vettori e oggetti`,
  nothing: 'NULL',
  tests: ['If', 'While', 'Change'],
  program: 'Script',
  phases: ['Legge', 'Ricicla', 'Valuta', 'Filtra', 'Assegna', 'Stampa'],
  preface: it`L’interprete legge lo script e ne controlla la forma. Il significato di ogni istruzione, con i suoi nomi e i suoi tipi, lo scopre soltanto eseguendola.`,
  start: it`Lo script è pronto. L’interprete prende le istruzioni una alla volta, dalla prima: un nome sbagliato più in basso si scopre soltanto arrivandoci.`,
  outline: it`Una freccia unisce ogni nome al suo vettore, alla sua lista o alla sua tabella; un valore singolo sta accanto al nome. Il banco mostra le operazioni su interi vettori, un elemento accanto all’altro. Il segno … indica un argomento che R non ha ancora calcolato.`,
  empty: [
    it`Qui lo script si vede mentre viene eseguito: i vettori in memoria, le operazioni elemento per elemento, il riciclo dei più corti, i filtri, le tabelle, le chiamate di funzione.`,
  ],
  read(items, rest) {
    const what = ({ object, text: shown }) => (object ? the(object.title) + measure(object) : cut(shown, 40));
    const said =
      items.length === 1
        ? items.map(item => it`${item.name}, che ${item.object ? it`indica` : it`vale`} ${what(item)}`)
        : items.map(item => `${item.name} (${item.object ? object_(item.object) : cut(item.text, 30)})`);
    return it`Legge ${list(said)}${rest > 0 ? it`, e altri ${rest} valori` : ''}.`;
  },
  outcome: (kind, test, otherwise) =>
    test === 'NA'
      ? it`La condizione è NA: R non può decidere e segnala un errore.`
      : kind === 'If'
        ? test === 'TRUE'
          ? it`La condizione è TRUE: si entra nel blocco.`
          : it`La condizione è FALSE: ${otherwise ? it`si passa a ciò che segue else` : it`il blocco viene saltato`}.`
        : test === 'TRUE'
          ? it`La condizione è TRUE: il ciclo fa un altro giro.`
          : it`La condizione è FALSE: il ciclo termina.`,
  creates: objects =>
    objects.length === 1
      ? it`Nasce in memoria ${one(objects[0].title)}${measure(objects[0])}.`
      : it`Nascono in memoria ${list(objects.slice(0, 3).map(object => one(object.title) + measure(object)))}${objects.length > 3 ? it` e altri oggetti` : ''}.`,
  define: (kind, name) =>
    it`R registra la funzione ${name} senza eseguirla: il suo codice verrà eseguito quando qualcuno la chiama.`,
  binds(item, past, target, others, made) {
    const { label, text: shown } = item;
    if (target)
      return it`${label} indica ${made ? fresh(target.title) : the(target.title)}${!made && others.length ? it`: lo stesso di ${list(others.slice(0, 3))}, perché R copia un vettore solo quando uno dei nomi lo modifica` : ''}.`;
    if (shown === both('funzione', 'function')) return it`${label} indica una funzione.`;
    if (!past) return it`Nasce ${label} con il valore ${cut(shown, 40)}.`;
    if (past.text === '…') return it`R calcola ora l’argomento ${label}: vale ${cut(shown, 40)}.`;
    return past.text === shown && !past.ref
      ? it`${label} riceve di nuovo ${cut(shown, 40)}.`
      : past.ref
        ? it`${label} ora vale ${cut(shown, 40)}.`
        : it`${label} passa da ${cut(past.text, 30)} a ${cut(shown, 30)}.`;
  },
  alters(object, old, altered, called) {
    const said = [];
    if (object.form === 'tabella') {
      const [now, past] = [object, old].map(({ where }) => where.split('\u001f'));
      const added = now.filter(name => !past.includes(name));
      const lost = past.filter(name => !now.includes(name));
      if (added.length)
        said.push(it`entra${added.length > 1 ? it`no le colonne` : it` la colonna`} ${list(added)}`);
      if (lost.length)
        said.push(it`esc${lost.length > 1 ? it`ono le colonne` : it`e la colonna`} ${list(lost)}`);
      if (object.size !== old.size)
        said.push(it`ora ha ${size(object.size, it`riga`, it`righe`).replace(/^un riga$/, 'una riga')}`);
      if (!said.length) {
        const columns = [
          ...new Set(
            altered.flatMap(({ item, past: before }) => {
              const cells = item.text.split('\u001f');
              const earlier = before?.text.split('\u001f') ?? [];
              return cells.flatMap((cell, j) => (cell === earlier[j] ? [] : [now[j]]));
            }),
          ),
        ];
        said.push(
          altered.length === 1 && columns.length === 1
            ? it`nella riga ${altered[0].item.label} cambia ${columns[0]}`
            : it`cambiano ${altered.length === 1 ? it`i valori` : altered.length + both(' righe', ' rows')}${columns.length ? ` ${columns.length === 1 ? it`nella colonna` : it`nelle colonne`} ${list(columns)}` : ''}`,
        );
      }
    } else if (object.size < old.size) {
      said.push(it`ora ha ${size(object.size)}`);
    } else if (altered.length > 4) {
      said.push(it`${altered.length} elementi hanno un valore nuovo`);
    } else {
      for (const { item, past } of altered) {
        const where = object.form === 'campi' ? it`l’elemento ${item.label}` : it`in posizione ${item.label}`;
        said.push(
          !past || past.label !== item.label
            ? `${object.form === 'campi' ? it`entra ` + where : where + it` entra`} ${cut(item.text, 24)}`
            : object.form === 'campi'
              ? it`${where} diventa ${cut(item.text, 24)}`
              : it`${where} ${cut(past.text, 16)} diventa ${cut(item.text, 24)}`,
        );
      }
    }
    return it`${cap(the(object.title.replace(/ \d+ × \d+$/, '')))}${called.length ? it` di ` + list(called.slice(0, 3)) : ''} cambia: ${list(said) || it`ha un contenuto diverso`}.`;
  },
  gone: labels =>
    it`${labels.length > 1 ? it`I nomi` : it`Il nome`} ${list(labels)} non ${labels.length > 1 ? it`esistono` : it`esiste`} più.`,
  loopTakes: (round, shown) =>
    it`${round ? it`Giro ${round}` : it`Un altro giro`} del ciclo: l’elemento preso dalla sequenza è ${cut(shown, 40)}.`,
  entra(name, frame) {
    const values = frame.vars
      .slice(0, 4)
      .map(({ label, text: shown }) =>
        shown === '…' ? it`${label} ancora da calcolare` : `${label} = ${cut(shown, 24)}`,
      );
    return it`Comincia ${name}: nasce un ambiente${values.length ? it` con ` + list(values) : it` vuoto per i suoi nomi`}. Chi ha chiamato resta in attesa.${frame.vars.some(({ text: shown }) => shown === '…') ? it` R calcola un argomento solo quando la funzione lo usa.` : ''}`;
  },
  torna: (name, { result }) =>
    !result || result.text === 'NULL'
      ? it`${name} termina e restituisce NULL. Il suo ambiente sparisce.`
      : it`${name} restituisce ${cut(result.text, 40)} e il suo ambiente sparisce.`,
  esce: name =>
    it`${name} si interrompe per un errore, che passa a chi l’ha chiamata. Il suo ambiente sparisce.`,
  error: said => it`Errore: ${flat(said).replace(/\.$/, '')}. L’istruzione si interrompe.`,
};
const object_ = object => object.title + measure(object);

class ScriptTale extends Tale {
  constructor(recording) {
    super(recording, VOICE);
  }
  statementScenes(step, n) {
    const { before, after, statement, recording } = this;
    const { kind = '', names: own = [] } = statement ?? {};
    const say = (...parts) => parts.filter(Boolean).join(' ');
    if (step.event === 'giro') {
      this.round(step, n);
      this.assigns('Assign', before, []);
      return;
    }
    // What the statement reads and computes.
    const back = step.event !== 'riga';
    const reads = back ? [] : step.reads.map(item => this.reads(item));
    const sums = back ? [] : step.sums;
    const first = sums[0] ? this.source(sums[0]) : '';
    if (reads.length)
      this.add('Legge', VOICE.read(reads.slice(0, 4), reads.length - 4), {
        moves: reads
          .slice(0, 4)
          .map((item, i, all) =>
            this.move(item.from, 'conto', item.object ? '' : cut(item.text, 14), [
              0.03 + 0.12 * i,
              0.6 + (0.3 * (i + 1)) / all.length,
            ]),
          ),
        lit: reads.map(({ from }) => from),
        formula: first,
      });
    let simple = [];
    const flush = (test = '') => {
      if (!simple.length && !test) return;
      this.add('Valuta', say(...simple.map(({ said }) => said), test), {
        lit: ['conto'],
        formula:
          simple
            .map(({ shown }) => shown)
            .slice(-2)
            .join('   ') ||
          (step.value && step.value.source !== step.test
            ? `${this.source(step.value)} = ${step.test}`
            : step.test),
      });
      simple = [];
    };
    for (const sum of sums) {
      if (VECTORS.includes(sum.kind)) {
        flush();
        this.vector(sum);
      } else {
        simple.push(this.simple(sum));
      }
    }
    if (kind === 'For' && step.value)
      simple.push({
        said: it`${this.source(step.value)} ha ${size(step.value.size)}: il ciclo ne prenderà uno per ogni giro.`,
        shown: cut(step.value.text, 60),
      });
    flush(step.test && !this.broken ? VOICE.outcome(kind, step.test, statement.more === 'else') : '');
    // The calls that cannot be looked into are named, before what they produce.
    const call =
      !back && !step.value && !this.broken && !step.error && kind !== 'FunctionDef' && !PLAIN[kind]
        ? this.called()
        : '';
    if (call && !step.draws && step.plots < 1)
      this.add('Valuta', it`R esegue ${cut(call, 70)}.`, { lit: ['conto'], formula: cut(call, 60) });
    if (this.broken && !back)
      this.add('Valuta', it`Per completare l’istruzione R esegue prima ${recording.step(n + 1).name}.`, {
        lit: ['conto'],
        formula: cut(recording.source(statement), 60),
      });
    // What it leaves: new objects, names, text, plots.
    const objects = [...after.heap.values()].filter(({ id }) => !before.heap.has(id));
    const middle = { ...before, heap: new Map([...before.heap, ...objects.map(item => [item.id, item])]) };
    if (objects.length)
      this.add('Crea', this.copied(step, own[0], objects) || VOICE.creates(objects), {
        to: middle,
        lit: objects.map(({ id }) => 'oggetto:' + id),
        moves: objects
          .slice(0, 3)
          .map(({ id }, i) => this.move('conto', 'oggetto:' + id, '', [0.05 + 0.1 * i, 0.7 + 0.08 * i])),
      });
    if (kind === 'FunctionDef' && own.length && !back)
      this.add('Crea', VOICE.define(kind, own[0]), {
        to: { ...after, out: before.out },
        lit: own.map(name => this.place(after, name)).filter(Boolean),
      });
    const lost =
      kind === 'FunctionDef' ? '' : this.assigns(kind === 'Modifica' ? 'Change' : kind, middle, objects);
    if (after.out > before.out)
      this.add('Stampa', VOICE.prints(recording, before.out, after.out), {
        from: { ...after, out: before.out },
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
    if (step.plots > 0 || (step.draws && !step.error))
      this.add(
        'Disegna',
        step.plots > 0
          ? it`${cut(this.called() || it`L’istruzione`, 60)} disegna un grafico nuovo, nella scheda Grafici.`
          : it`${cut(this.called(), 60)} aggiunge i suoi segni al grafico aperto.`,
        { from: after, to: after, lit: ['conto'], formula: cut(this.called(), 60) },
      );
    const notes = say(
      step.message && it`R scrive un messaggio: ${cut(flat(step.message), 90)}.`.replace(/\.\.$/, '.'),
      step.warning && it`R avvisa: ${cut(flat(step.warning), 120)}. Lo script va avanti.`,
    );
    if (notes)
      this.add('Stampa', notes, {
        from: after,
        to: after,
        lit: ['conto'],
        formula: cut(flat(step.warning || step.message), 60),
      });
    if (lost) this.add('Assegna', lost, { from: { ...after, stack: middle.stack }, to: after });
    if (step.error)
      this.add('Errore', VOICE.error(step.error), {
        from: after,
        to: after,
        lit: ['conto'],
        formula: cut(flat(step.error), 60),
      });
    if (!this.made.length)
      this.add('Valuta', PLAIN[kind]?.() ?? it`L’istruzione non cambia nessuna variabile.`, {
        from: after,
        to: after,
      });
  }
  source({ source }) {
    return this.recording.written(source, this.statement);
  }
  // The text of the call of a statement, without the name that receives its value.
  called() {
    const { path, line, column, endLine, endColumn } = this.statement ?? {};
    return this.statement
      ? flat(this.recording.slice(path, line, column, endLine, endColumn)).replace(
          /^[\p{L}\p{N}_.$\[\]"', ]+?\s*(?:<<?-|=(?!=))\s*/u,
          '',
        )
      : '';
  }
  reads(item) {
    const { before } = this;
    const { name, text: shown, ref } = item;
    const object = before.heap.get(ref) ?? null;
    const holder = /^([\p{L}\p{N}_.]+)\$/u.exec(name)?.[1];
    const at = holder
      ? (before.stack.at(-1)?.vars.find(({ label }) => label === holder) ??
        before.stack[0]?.vars.find(({ label }) => label === holder))
      : null;
    const inside = at && before.heap.get(at.ref);
    const index = inside?.form === 'campi' ? partOf(inside, name.slice(holder.length + 1)) : -1;
    return {
      name: this.source({ source: name }),
      text: shown,
      object,
      from:
        index >= 0
          ? `parte:${inside.id}:${index}`
          : inside
            ? 'oggetto:' + inside.id
            : (this.place(before, name) ?? 'conto'),
    };
  }
  // An operation between single values, or one that has no drawing of its own.
  simple(sum) {
    const { operands, result, name } = sum;
    const many = /^(?:tabella|matrice|lista|oggetto|funzione|table|matrix|list|object|function)\b/;
    const values = operands.map(({ text: shown, source }) =>
      shown.length > 28 || many.test(shown) ? this.source({ source }) : shown,
    );
    const infix = operands.length === 2 && !/^[\w.]+$/.test(name) && !name.startsWith('[');
    const source = this.source(sum);
    const filled = infix
      ? values.join(` ${name} `)
      : name.startsWith('[') || name === 'c' || name === '('
        ? source
        : name === '!' || (operands.length === 1 && name === '-')
          ? name + values[0]
          : `${name}(${values.join(', ')})`;
    const truth = /^(?:TRUE|FALSE)$/.test(result.text);
    return {
      said:
        truth && infix
          ? it`${cut(filled, 60)} è ${result.text}.`
          : it`${cut(filled, 60)} dà ${/^(?:tabella|matrice|lista|table|matrix|list) /.test(result.text) ? both('una ', 'a ') : ''}${cut(result.text, 40)}.`,
      shown: `${cut(filled, 46)} = ${cut(result.text, 24)}`,
    };
  }
  // An operation on whole vectors, with its operands on the bench.
  vector(sum) {
    const { kind, operands, result, name, taken } = sum;
    const [left, right] = operands;
    const source = this.source(sum);
    const told = item => this.source(item);
    const formula = `${cut(source, 40)} = ${cut(result.text, 34)}`;
    const row = item => ({
      name: told(item),
      size: item.size,
      cells: item.cells.map(shown => ({ text: shown })),
      table: item.table,
    });
    const bench = (rows, sign, more = {}) => ({
      rows,
      sign,
      result: row(result),
      title: cut(source, 60),
      ...more,
    });
    const fall = (rows, count, late = 0) =>
      Array.from({ length: Math.min(count, 6) }, (_, i) =>
        rows.map(r =>
          this.move(`banco:${r}:${i}`, `banco:r:${i}`, '', [late + 0.05 + 0.07 * i, 0.55 + 0.07 * i]),
        ),
      ).flat();
    if (kind === 'vettori') {
      const most = Math.max(left.size, right.size);
      const rows = [left, right].map(item => {
        const made = row(item);
        const length = item.cells.length;
        if (item.size < most && length)
          for (let i = length; i < Math.min(most, 12); i++)
            made.cells.push({ text: item.cells[i % length], ghost: true });
        return made;
      });
      const short = left.size < right.size ? 0 : 1;
      if (left.size !== right.size) {
        const less = operands[short];
        const long = operands[1 - short];
        const said =
          less.size === 1
            ? it`${told(less)} è un valore solo: R lo ripete accanto a ciascuno dei ${size(long.size)} di ${told(long)}.`
            : it`${told(less)} ha ${size(less.size)}, ${told(long)} ne ha ${long.size}: R riprende da capo il vettore più corto fino a coprirli tutti.${long.size % less.size ? it` ${long.size} non è un multiplo di ${less.size}, e R lo segnala con un avviso.` : ''}`;
        this.add('Ricicla', said, {
          lit: ['conto'],
          formula: cut(source, 60),
          bench: { ...bench(rows, name), result: { ...row(result), cells: [] } },
          moves: rows[short].cells
            .flatMap((cell, i) =>
              cell.ghost
                ? [
                    this.move(`banco:${short}:${i % less.cells.length}`, `banco:${short}:${i}`, '', [
                      0.05 + 0.03 * i,
                      0.5 + 0.035 * i,
                    ]),
                  ]
                : [],
            )
            .slice(0, 8),
        });
      }
      const [a, b] = rows.map(({ cells }) => cells[0].text);
      this.add(
        'Valuta',
        it`${cut(source, 60)} lavora elemento per elemento: ${a} ${name} ${b} dà ${result.cells[0]}${result.size === 2 ? it`, e lo stesso vale per l’altro elemento` : it`, e lo stesso vale per gli altri ${result.size - 1}`}.`,
        { lit: ['conto'], formula, bench: bench(rows, name), moves: fall([0, 1], result.size) },
      );
    } else if (kind === 'filtro') {
      const rows = [row(left), row(right)];
      const most = left.size;
      for (let i = right.cells.length; i < Math.min(most, 12); i++)
        rows[1].cells.push({ text: right.cells[i % right.cells.length], ghost: true });
      for (const line of rows)
        line.cells.forEach((cell, i) => {
          cell.out = !taken.includes(i + 1);
        });
      const what = left.table ? [it`riga`, it`righe`] : [it`posizione`, it`posizioni`];
      const kept = result.size;
      const moves = taken
        .filter(at => at > 0 && at <= 12)
        .slice(0, 6)
        .map((at, i) =>
          this.move(`banco:0:${at - 1}`, `banco:r:${i}`, '', [0.05 + 0.07 * i, 0.55 + 0.07 * i]),
        );
      this.add(
        'Filtra',
        kept
          ? it`${cut(told(right), 50)} vale TRUE in ${kept === 1 ? both('una ', 'one ') + what[0] : `${kept} ${what[1]}`} su ${most}: R conserva ${left.table ? (kept === 1 ? it`quella riga` : it`quelle righe`) : `${kept === 1 ? it`l’elemento corrispondente` : it`gli elementi corrispondenti`}, ${cut(list(result.cells.slice(0, 3)) + (kept > 3 ? it` e gli altri` : ''), 50)}`}.`
          : it`${cut(told(right), 50)} non vale TRUE in nessuna ${what[0]}: il risultato è ${left.table ? it`una tabella senza righe` : it`un vettore vuoto`}.`,
        { lit: ['conto'], formula, bench: bench(rows, '[ ]'), moves },
      );
    } else if (kind === 'scelta') {
      const rows = [row(left)];
      rows[0].cells.forEach((cell, i) => {
        cell.out = !taken.includes(i + 1);
      });
      const good = taken.filter(at => at > 0);
      const what = left.table ? [it`la riga`, it`le righe`] : [it`la posizione`, it`le posizioni`];
      this.add(
        'Filtra',
        it`L’indice ${cut(told(right), 40)} indica ${good.length === 1 ? `${what[0]} ${good[0]}` : `${what[1]} ${cut(list(good.slice(0, 6).map(String)), 30)}${good.length > 6 ? it` e altre` : ''}`}: R prende ${good.length === 1 ? (left.table ? it`quella riga` : it`quell’elemento`) : left.table ? it`le righe in quest’ordine` : it`gli elementi in quest’ordine`}.`,
        {
          lit: ['conto'],
          formula,
          bench: bench(rows, '[ ]'),
          moves: good
            .filter(at => at <= 12)
            .slice(0, 6)
            .map((at, i) =>
              this.move(`banco:0:${at - 1}`, `banco:r:${i}`, '', [0.05 + 0.07 * i, 0.55 + 0.07 * i]),
            ),
        },
      );
    } else if (kind === 'riassunto') {
      this.add(
        'Valuta',
        it`${cut(source, 60)} riassume ${size(left.size)} in un solo valore: ${cut(result.text, 30)}.`,
        {
          lit: ['conto'],
          formula,
          bench: bench([row(left)], name),
          moves: left.cells
            .slice(0, 6)
            .map((_, i) => this.move(`banco:0:${i}`, 'banco:r:0', '', [0.05 + 0.05 * i, 0.6 + 0.05 * i])),
        },
      );
    } else {
      this.add(
        'Valuta',
        EACH.has(name)
          ? it`${cut(source, 60)} si applica a ciascuno dei ${size(left.size)} e dà un vettore della stessa lunghezza.`
          : it`${cut(source, 60)} dà ${cut(result.text, 40)}: un vettore lungo quanto quello di partenza.`,
        {
          lit: ['conto'],
          formula,
          bench: bench([row(left)], name),
          moves: EACH.has(name) ? fall([0], result.size) : [],
        },
      );
    }
  }
  add(phase, said, { bench, ...more } = {}) {
    // The cells of a table stay in the drawing.
    const cells = /\u001f/;
    if (cells.test(more.formula)) more.formula = '';
    more.moves = more.moves?.map(move => (cells.test(move.tag) ? { ...move, tag: '' } : move));
    super.add(phase, said, more);
    if (bench) this.made.at(-1).bench = bench;
  }
  round(step, n) {
    const { recording, before, after } = this;
    const { round } = step;
    let value = null;
    for (let k = n - 1; k > recording.first && !value; k--) {
      const past = recording.step(k);
      if (
        past.event === 'riga' &&
        past.at === step.at &&
        recording.state(k - 1).stack.length === before.stack.length
      )
        value = past;
    }
    const source = [...before.heap.values()].find(
      ({ id, form, items }) =>
        form === 'sequenza' &&
        value?.reads.some(({ ref }) => ref === id) &&
        items[round - 1]?.text === step.item,
    );
    const at = source ? `parte:${source.id}:${round - 1}` : 'conto';
    this.add('Legge', VOICE.loopTakes(round, step.item), {
      to: before,
      lit: [at],
      moves: source ? [this.move(at, 'conto', cut(step.item, 14))] : [],
      formula: `${this.statement.names[0]} = ${cut(step.item, 40)}`,
      told: true,
    });
    this.after = after;
  }
  // y <- x makes two names for one vector: the first change gives its own copy to the name that changes.
  copied(step, name, objects) {
    if (step.event !== 'riga' || this.statement?.kind !== 'Modifica' || objects.length !== 1) return '';
    const old = this.before.stack.at(-1)?.vars.find(({ label }) => label === name);
    const now = this.after.stack.at(-1)?.vars.find(({ label }) => label === name);
    const others = old?.ref ? names(this.before, old.ref).filter(item => item !== name) : [];
    if (!others.length || now?.ref !== objects[0].id) return '';
    return it`${name} e ${list(others.slice(0, 2))} indicavano ${the(this.before.heap.get(old.ref).title)} in comune: prima di cambiarlo R ne fa una copia per ${name}, e ${list(others.slice(0, 2))} resta com’era.`;
  }
}

// R code from the same release as the page: the one that records a script, and the one that gives the
// instructions of its statements.
async function source(name) {
  const answer = await fetch(new URL('../engines/' + name, import.meta.url));
  if (!answer.ok)
    throw Error(it`Il file che segue lo script non è disponibile. Controlla la rete e riprova.`);
  return worded(name, await answer.text());
}
export const recorder = () => source('observe.R');
export const translator = () => source('bytecode.R');
// The instructions of a script for the lens. ask(texts): a promise of the instructions of each statement.
export async function scriptCode(recording, ask) {
  const { statements } = recording;
  const rows = await ask(
    statements.map(({ path, line, column, endLine, endColumn }) =>
      recording.slice(path, line, column, endLine, endColumn),
    ),
  );
  return {
    of: statement => {
      const found =
        statement.kind === 'FunctionDef' &&
        !rows[statements.indexOf(statement)]?.some(([, , name]) => name === 'SETVAR')
          ? []
          : rows[statements.indexOf(statement)];
      return found?.length ? [{ title: '', rows: found }] : [];
    },
  };
}
