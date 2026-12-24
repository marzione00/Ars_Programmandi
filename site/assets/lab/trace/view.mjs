// The panel of a recorded program: the drawing with its commands, and below names and objects as text.
import { el } from '../../common/dom.mjs';
import { LOCALE, it } from '../../common/i18n.mjs';
import { Player } from '../drawing/player.mjs';
import { Lens } from '../lens/lens.mjs';
import { Board } from './board.mjs';
import { PHASES, Tale, cut } from './tale.mjs';

export class TraceView extends Player {
  // title(path): the name of another file of the program, to say where a line is.
  // language, translate(recording), lesson(file) and below: see the lens.
  constructor(host, { voice, seek, title, language, translate, lesson, below }) {
    super(host, {
      unit: it`Passaggio`,
      preface: voice.preface,
      lens: new Lens({ language, translate, lesson, below }),
      phases: voice.phases ?? PHASES,
      seek,
      drawing: stage => new Board(stage),
      empty: [
        ...voice.empty.map(text => el('p', {}, text)),
        voice.hint
          ? el('p', {}, voice.hint)
          : el(
              'p',
              {},
              el('strong', {}, it`Al rallentatore`),
              it` percorre il programma una fase alla volta. `,
              el('strong', {}, it`Passo`),
              it` esegue una riga e si ferma. La barra del tempo riporta a qualunque passaggio. `,
              el('strong', {}, it`Esegui`),
              it` va fino in fondo e mostra qui il valore finale delle variabili.`,
            ),
      ],
    });
    this.voice = voice;
    this.name = title;
    this.machine = null;
    this.results = el('div');
    host.append(this.results);
    this.stage.parentNode.after(el('p', { class: 'outline' }, voice.outline));
  }
  show(machine, reached) {
    this.hurry();
    if (this.recording !== machine?.recording) {
      this.recording = machine?.recording ?? null;
      this.tale = this.recording && (this.recording.tale?.() ?? new Tale(this.recording, this.voice));
    }
    this.machine = machine;
    this.empty.hidden = Boolean(machine) || Boolean(this.results.childElementCount);
    this.body.hidden = !machine;
    this.results.hidden = Boolean(machine);
    if (!machine) return;
    this.scenes = this.tale.scenes(machine.steps);
    this.clock(machine.steps, this.recording.first, Math.max(reached, machine.steps));
    this.whole();
    this.lens.show({
      recording: this.recording,
      n: machine.steps,
      scenes: this.scenes,
      tale: this.tale,
      status: machine.status,
      exit: machine.exitCode ?? 0,
    });
    this.fill();
    this.road.show(this.way());
  }
  // The table that follows an ordinary run, without a drawing.
  outcome(node) {
    this.results.replaceChildren(...(node ? [node] : []));
    this.empty.hidden = Boolean(this.machine) || Boolean(node);
  }
  scene(index, still) {
    this.drawing.show({
      recording: this.recording,
      heading: this.voice.heading,
      n: this.machine.steps,
      state: this.recording.state(this.machine.steps),
      scenes: this.scenes,
      index,
      still,
    });
  }
  where({ path, line }) {
    const file = this.name(path);
    return it`riga ${line}` + (file ? it` di ${file}` : '');
  }
  title() {
    const done = this.recording.step(this.machine.steps);
    const statement = done && this.recording.statement(done.at);
    this.heading(statement && cut(this.recording.source(statement), 90), statement && this.where(statement));
    this.comment(
      this.recording.sources.get(statement?.path ?? [...this.recording.sources.keys()][0]) ?? '',
      statement?.line,
    );
  }
  whole() {
    const { machine, recording, scenes } = this;
    const { steps, status } = machine;
    const next = status === 'pronto' || status === 'ingresso' ? recording.following(steps) : null;
    this.drawing.show({
      recording,
      heading: this.voice.heading,
      n: steps,
      state: recording.state(steps),
      scenes,
      index: scenes.length,
      whole: true,
    });
    this.title();
    this.chips(-1);
    const failed = scenes.some(({ phase }) => phase === 'Errore');
    // At rest only what has changed is told: what was read is already in the drawing.
    const told = scenes.filter(({ told }) => told);
    const texts = (told.length ? told : scenes).map(({ text }) => text);
    this.say(
      texts.join(' ') ||
        (steps === recording.first && steps
          ? it`La registrazione comincia da questo punto del programma.`
          : this.voice.start),
      failed,
    );
    this.next.hidden = false;
    this.next.replaceChildren(
      ...(next
        ? [
            el('strong', {}, status === 'ingresso' ? it`Aspetta un valore: ` : it`Prossima: `),
            this.where(next) + ', ',
            el('code', {}, cut(recording.source(next), 80)),
          ]
        : machine.note
          ? [machine.note]
          : [
              el(
                'strong',
                {},
                (this.voice.program ?? it`Programma`) +
                  (status === 'errore'
                    ? it` interrotto da un errore.`
                    : status === 'limite'
                      ? it` fermato: troppa uscita.`
                      : it` terminato.`),
              ),
            ]),
    );
  }
  // What the strip above the drawing needs to know of the step.
  way() {
    const {
      recording,
      machine: { steps: n },
    } = this;
    const place = k => {
      const done = recording.step(k);
      const found = done && recording.statement(done.at);
      return found ? [found.path, found.line] : null;
    };
    // The end of a function may have no line of its own: the last one stays.
    const reached = k => {
      for (; k > recording.first; k--) {
        const at = place(k);
        if (at) return at;
      }
      return null;
    };
    const [file, line] = reached(n) ?? [recording.following(n)?.path ?? [...recording.sources.keys()][0], 0];
    return {
      key: recording,
      n,
      first: recording.first,
      file,
      line,
      text: recording.sources.get(file) ?? '',
      place,
      effect: line ? this.effect() : '',
      failed: Boolean(recording.step(n)?.error),
      made: line ? this.lens.under() || it`istruzioni della riga` : '',
    };
  }
  // What the step has changed, in a few words.
  effect() {
    const {
      recording,
      machine: { steps: n },
    } = this;
    const step = recording.step(n);
    const before = recording.state(n - 1);
    const after = recording.state(n);
    const old = new Map(before.stack.map(frame => [frame.id, frame]));
    const short = text => text.split('\n')[0].trim();
    if (step.error) return step.error.split(':')[0].slice(0, 40) || 'errore';
    if (after.out > before.out)
      return it`scrive ` + (short(recording.printed(before.out, after.out)) || it`una riga vuota`);
    if (step.event === 'entra') return it`comincia ` + step.name;
    const fresh = after.stack.flatMap(({ id, vars }) => {
      const was = new Map((old.get(id)?.vars ?? []).map(item => [item.label, item]));
      return vars.filter(
        item =>
          item.label &&
          item.text !== '…' &&
          (was.get(item.label)?.text !== item.text || was.get(item.label)?.ref !== item.ref),
      );
    });
    if (fresh.length)
      return fresh
        .slice(0, 3)
        .map(({ label, text }) => `${label} = ${short(text)}`)
        .join(', ');
    if (step.event === 'torna') return it`${step.name} dà ${step.result?.text || it`niente`}`;
    const altered = [...after.heap].find(
      ([id, object]) => JSON.stringify(object.items) !== JSON.stringify(before.heap.get(id)?.items),
    );
    if (altered) return it`cambia ` + altered[1].title;
    return this.scenes.findLast(({ formula }) => formula)?.formula || it`nessun cambiamento`;
  }
  // The same state as text: every name with its value, every object with its content.
  fill() {
    const state = this.recording.state(this.machine.steps);
    const rows = item =>
      item.map(({ label, text }) =>
        el('tr', {}, el('th', { scope: 'row' }, label || '·'), el('td', { class: 'value' }, text)),
      );
    const content = ({ form, items, size }) => {
      const said = items
        .slice(0, 40)
        .map(({ label, text }) =>
          form === 'tabella'
            ? `${label}: ${text.split('\u001f').join(' ')}`
            : form === 'campi' || form === 'chiavi'
              ? `${label}: ${text}`
              : text,
        )
        .join(form === 'tabella' ? '; ' : ', ');
      return (
        (said || it`vuoto`) +
        (size > items.length ? it` … altri ${(size - items.length).toLocaleString(LOCALE)}` : '')
      );
    };
    this.tables.replaceChildren(
      ...state.stack
        .toReversed()
        .map(({ name, vars, rest }) =>
          el(
            'table',
            { class: 'data' },
            el('caption', {}, name),
            el(
              'tbody',
              {},
              ...(vars.length ? rows(vars) : [el('tr', {}, el('td', {}, it`Nessun nome.`))]),
              rest ? el('tr', {}, el('td', { colSpan: 2 }, it`Altri ${rest} nomi.`)) : null,
            ),
          ),
        ),
      state.heap.size
        ? el(
            'table',
            { class: 'data' },
            el('caption', {}, this.voice.heading ?? it`Oggetti in memoria`),
            el(
              'tbody',
              {},
              ...[...state.heap.values()].map(object =>
                el(
                  'tr',
                  {},
                  el(
                    'th',
                    { scope: 'row' },
                    object.title + (object.where ? ', ' + object.where.split('\u001f').join(' ') : ''),
                  ),
                  el('td', { class: 'value' }, content(object)),
                ),
              ),
            ),
          )
        : el('span'),
    );
  }
}
