// The path of lessons, with examples to try and exercises that are checked by running them.
import { button, el, markup, scrollable, symbol } from '../../common/dom.mjs';
import { LANG, it } from '../../common/i18n.mjs';
import { highlight } from '../page/highlight.mjs';
import { examples, readLesson } from './lesson.mjs';
import { explained } from './notes.mjs';

const BASE = new URL(`../../../content/${LANG}/lessons/`, import.meta.url).href;
async function text(path) {
  const answer = await fetch(BASE + path);
  if (!answer.ok) throw Error(it`Lezione non raggiungibile. Controlla la connessione e riprova.`);
  return answer.text();
}

// These paths are the same for every language, with the examples of the one in use. Their files are named with
// their folder; mark is how the names of their examples begin in the project.
const COMMON = [
  {
    folder: 'calcolatore',
    mark: 'pc-',
    title: it`Come funziona un calcolatore`,
    here: it`Il calcolatore`,
    about: it`Che cosa accade nella macchina mentre un programma lavora, dalle porte logiche al sistema operativo.`,
  },
  {
    folder: 'sicurezza',
    mark: 'sic-',
    title: it`Scrivere codice sicuro`,
    here: it`Codice sicuro`,
    about: it`Gli errori che aprono la strada a chi attacca, visti dall’interno, e il modo di evitarli.`,
  },
];
const split = path => (path.includes('/') ? path.split('/') : ['', path]);

export class Study {
  // options: host, language, openExample(lesson,number,example), follow(lesson,number,example) for the
  // languages whose programs can be watched, openExercise(lesson,exercise,restart), check(lesson,exercise),
  // stop(). alone: only the path on how a computer works.
  constructor(options) {
    Object.assign(this, options);
    scrollable(this.host);
    this.lists = new Map();
    this.cache = new Map();
    this.solved = new Set();
    this.current = null;
  }
  async list(folder) {
    if (!this.lists.has(folder))
      this.lists.set(folder, JSON.parse(await text((folder || this.language.id) + '/indice.json')));
    return this.lists.get(folder);
  }
  async index() {
    let own;
    let common;
    try {
      [own, ...common] = await Promise.all([
        this.alone ? null : this.list(''),
        ...COMMON.map(({ folder }) => this.list(folder)),
      ]);
    } catch (error) {
      this.host.replaceChildren(
        el('p', { class: 'empty' }, error.message),
        button(it`Riprova`, () => this.index()),
      );
      return;
    }
    this.current = null;
    this.path = '';
    const list = (items, folder) =>
      el(
        'ol',
        { class: 'lesson-list' },
        ...items.map((item, i) => el('li', {}, this.card(item, i + 1, folder))),
      );
    const titles = COMMON.map(({ title }) =>
      el(own ? 'h3' : 'h2', { class: 'second-path', tabIndex: -1 }, title),
    );
    const paths = COMMON.flatMap(({ folder, about }, k) => [
      titles[k],
      el(
        'p',
        {},
        it`${about} ${common[k].length} lezioni comuni a tutti i linguaggi, con esempi in ${this.language.name}.`,
      ),
      list(common[k], folder + '/'),
    ]);
    const jump = (k, name = COMMON[k].title + ' ↓') =>
      button(name, () => this.reach(COMMON[k].folder), { class: 'quiet to-second' });
    this.titles = new Map(COMMON.map(({ folder }, k) => [folder, titles[k]]));
    this.host.replaceChildren(
      el('p', { class: 'eyebrow' }, it`Percorso di studio`),
      ...(own
        ? [
            el('h2', { tabIndex: -1 }, this.language.name),
            el(
              'p',
              {},
              it`Puoi cominciare da qualunque lezione. Gli esempi si aprono nell’editor e gli esercizi vengono controllati eseguendo il tuo programma.`,
            ),
            el('div', { class: 'jumps' }, ...COMMON.map((_, k) => jump(k))),
            list(own, ''),
          ]
        : [el('div', { class: 'jumps' }, ...COMMON.slice(1).map((_, k) => jump(k + 1)))]),
      ...paths,
    );
  }
  // Brings one of the common paths into sight in the list of the lessons; false if it is not there.
  reach(folder, focus = true) {
    const title = this.titles?.get(folder);
    title?.scrollIntoView({ block: 'start' });
    if (focus) title?.focus({ preventScroll: true });
    return Boolean(title);
  }
  card({ file, titolo, obiettivo, simbolo }, number, folder) {
    const id = file.replace(/\.md$/, '');
    const solved = folder ? 0 : [...this.solved].filter(key => key.startsWith(id + '/')).length;
    return el(
      'button',
      { type: 'button', class: solved ? 'card done' : 'card', onclick: () => this.open(folder + file) },
      symbol(simbolo),
      el(
        'span',
        {},
        el(
          'span',
          { class: 'k' },
          it`LEZIONE ${number}` +
            (solved ? ` · ${solved === 1 ? it`UN ESERCIZIO RISOLTO` : solved + it` ESERCIZI RISOLTI`}` : ''),
        ),
        el('span', { class: 'v' }, titolo),
        el('span', { class: 'w' }, obiettivo),
      ),
    );
  }
  async lesson(path) {
    const [folder, file] = split(path);
    if (!this.cache.has(path))
      this.cache.set(
        path,
        readLesson(
          await text((folder || this.language.id) + '/' + file),
          this.language,
          (COMMON.find(item => item.folder === folder)?.mark ?? '') + file.replace(/\.md$/, ''),
        ),
      );
    return this.cache.get(path);
  }
  async open(path, focus = true) {
    const [folder, file] = split(path);
    const prefix = folder && folder + '/';
    let lesson;
    let lessons;
    try {
      lessons = await this.list(folder);
      lesson = await this.lesson(path);
    } catch (error) {
      this.host.replaceChildren(
        el('p', { class: 'empty' }, error.message),
        button(it`Torna al percorso`, () => this.index()),
      );
      return;
    }
    this.current = lesson;
    this.path = path;
    const at = lessons.findIndex(item => item.file === file);
    const list = examples(lesson);
    let number = 0;
    const title = el('h2', { tabIndex: -1 }, lesson.title);
    this.host.replaceChildren(
      el(
        'nav',
        { class: 'lesson-nav', 'aria-label': it`Lezioni` },
        button(it`← Percorso`, () => this.index()),
        at > 0 && button(it`Precedente`, () => this.open(prefix + lessons[at - 1].file)),
        at < lessons.length - 1 && button(it`Successiva`, () => this.open(prefix + lessons[at + 1].file)),
      ),
      el(
        'div',
        { class: 'lesson-head' },
        el('span', { class: 'stand' }, symbol(lessons[at]?.simbolo ?? 'terminale', 58)),
        el(
          'div',
          {},
          el(
            'p',
            { class: 'eyebrow' },
            (folder ? COMMON.find(item => item.folder === folder).here + it`, lezione ` : it`Lezione `) +
              it`${at + 1} di ${lessons.length}`,
          ),
          title,
          el('p', {}, lesson.goal),
        ),
      ),
      el(
        'div',
        { class: 'prose' },
        ...lesson.body.flatMap(part => {
          if (part.kind === 'testo') return [markup(part.text)];
          if (part.kind === 'esempio') {
            const example = list[number++];
            const index = number;
            const slow = this.follow && (!('errore' in part.attributes) || 'vista' in part.attributes);
            return [
              el(
                'div',
                { class: 'example' },
                this.program(part.text),
                el(
                  'div',
                  { class: 'example-tools' },
                  button(it`Prova nell’editor`, () => this.openExample(lesson, index, example), {
                    'aria-label': it`Prova nell’editor l’esempio ${index}`,
                  }),
                  slow &&
                    button(it`Al rallentatore`, () => this.follow(lesson, index, example), {
                      'aria-label': it`Segui al rallentatore l’esempio ${index}`,
                    }),
                ),
              ),
            ];
          }
          if (part.kind === 'file')
            return [
              el(
                'div',
                { class: 'example' },
                el('p', { class: 'caption' }, 'File ' + part.attributes.nome),
                this.code(part.text, ''),
              ),
            ];
          return [this.block(part)];
        }),
      ),
      ...lesson.exercises.map((exercise, i) => this.exercise(lesson, exercise, i + 1)),
    );
    this.top();
    if (focus) title.focus({ preventScroll: true });
  }
  // A new page begins from its title, also where the panel does not scroll by itself.
  top() {
    const panel = this.host.closest('.panel');
    if (panel) panel.scrollTo?.(0, 0);
    else if (this.host.getBoundingClientRect().top < 0) this.host.scrollIntoView({ block: 'start' });
  }
  code(text, grammar = this.language.grammar) {
    return el(
      'pre',
      { class: 'sample' },
      el(
        'code',
        {},
        ...(grammar && this.language.paint
          ? this.language.paint(text)
          : grammar
            ? highlight(text, grammar)
            : [['', text]]
        ).map(([kind, piece]) => (kind ? el('span', { class: 'k-' + kind }, piece) : piece)),
      ),
    );
  }
  // A program with its comments beside the lines they explain, as text and not as code.
  program(text) {
    const parts = explained(text, this.language.grammar);
    if (!parts.some(({ notes }) => notes.length)) return this.code(text);
    const paint = pieces =>
      pieces.map(([kind, piece]) => (kind ? el('span', { class: 'k-' + kind }, piece) : piece));
    return el(
      'div',
      { class: 'explained' },
      ...parts.map(({ notes, code }) =>
        el(
          'div',
          { class: code.length ? 'line' : 'line whole' },
          notes.length ? el('div', { class: 'note' }, ...notes.map(note => el('p', {}, note))) : null,
          code.length
            ? el(
                'pre',
                {},
                el(
                  'code',
                  {},
                  ...code.flatMap(({ pieces }, i) => (i ? ['\n', ...paint(pieces)] : paint(pieces))),
                ),
              )
            : null,
        ),
      ),
    );
  }
  block(part) {
    if (part.kind === 'codice') return this.code(part.text);
    return el(
      'div',
      { class: 'sample-output' },
      el(
        'p',
        { class: 'caption' },
        { uscita: it`Uscita`, ingresso: it`Ingresso`, registri: it`Registri alla fine` }[part.kind],
      ),
      el('pre', { class: 'sample' }, part.text),
    );
  }
  key(lesson, exercise) {
    return lesson.id + '/' + exercise.id;
  }
  exercise(lesson, exercise, number) {
    const result = el('div', { class: 'check-result', role: 'status' });
    const hints = el('ul', { class: 'hints' });
    const solution = el('div', {});
    let shown = 0;
    const hint =
      exercise.hints.length &&
      button(it`Suggerimento`, () => {
        hints.append(el('li', {}, markup(exercise.hints[shown++])));
        if (shown === exercise.hints.length) hint.disabled = true;
        else hint.textContent = it`Altro suggerimento (${exercise.hints.length - shown})`;
      });
    const show = button(
      it`Mostra la soluzione`,
      () => {
        const open = !solution.childNodes.length;
        show.textContent = open ? it`Nascondi la soluzione` : it`Mostra la soluzione`;
        show.setAttribute('aria-expanded', String(open));
        solution.replaceChildren(...(open ? [this.code(exercise.solution.trimEnd())] : []));
      },
      { 'aria-expanded': 'false' },
    );
    const section = el(
      'section',
      { class: 'exercise' },
      el('p', { class: 'eyebrow' }, it`Esercizio ` + number),
      el('h3', {}, exercise.title),
      el(
        'div',
        { class: 'prose' },
        ...exercise.text.map(part => (part.kind === 'testo' ? markup(part.text) : this.block(part))),
      ),
      el(
        'div',
        { class: 'tools' },
        button(it`Apri nell’editor`, () => this.openExercise(lesson, exercise, false), { class: 'primary' }),
        button(it`Verifica`, () => this.verify(lesson, exercise, result)),
        hint,
        show,
        button(it`Ricomincia`, () => this.openExercise(lesson, exercise, true)),
      ),
      result,
      hints,
      solution,
    );
    if (this.solved.has(this.key(lesson, exercise)))
      result.append(el('p', { class: 'passed' }, it`Risolto.`));
    exercise.view = result;
    return section;
  }
  async verify(lesson, exercise, view = exercise.view) {
    view.className = 'check-result';
    view.replaceChildren(
      el('p', {}, it`Verifica in corso…`),
      button(it`Ferma la verifica`, () => this.stop()),
    );
    const report = await this.check(lesson, exercise, (done, total) =>
      view.replaceChildren(
        el('p', {}, it`Verifica in corso, prova ${done + 1} di ${total}…`),
        button(it`Ferma la verifica`, () => this.stop()),
      ),
    );
    if (report) this.report(lesson, exercise, view, report);
    else view.replaceChildren();
    view.scrollIntoView({ block: 'nearest' });
  }
  report(lesson, exercise, view, report) {
    if (report.passed) {
      this.solved.add(this.key(lesson, exercise));
      view.replaceChildren(
        el(
          'p',
          { class: 'passed' },
          it`Esercizio risolto: ${report.count === 1 ? it`la prova è superata` : it`tutte le ` + report.count + it` prove sono superate`}.`,
        ),
      );
      return;
    }
    const { check, difference } = report;
    const call =
      check?.call &&
      check.call[0] !== '_' &&
      `${check.call}(${Object.entries(check.registers ?? {})
        .map(([name, value]) => name + ' = ' + value)
        .join(', ')})`;
    const told = (report.messages || report.errors || report.output || '').trim();
    const pair = (title, value) =>
      el(
        'div',
        {},
        el('p', { class: 'caption' }, title),
        el('pre', { class: 'sample' }, value === '' ? it`(niente)` : value),
      );
    view.replaceChildren(
      ...[
        el('p', { class: 'failed' }, report.message),
        check?.label ? el('p', {}, check.label) : null,
        call ? el('p', {}, it`Chiamata: `, el('code', {}, call)) : null,
        report.kind === 'output'
          ? el(
              'div',
              { class: 'compare' },
              check.input ? pair(it`Ingresso`, check.input.trimEnd()) : null,
              pair(it`Atteso`, check.output),
              pair(it`Ottenuto`, report.output.trimEnd()),
            )
          : null,
        report.kind === 'output' && difference && (check.output + report.output).split('\n').length > 4
          ? el('p', {}, it`La prima differenza è alla riga ${difference.line}.`)
          : null,
        report.kind === 'error' && check.input ? pair(it`Ingresso`, check.input.trimEnd()) : null,
        report.explanation
          ? el('p', {}, el('strong', {}, report.explanation.title + '. '), report.explanation.text)
          : null,
        (report.kind === 'error' || report.kind === 'compile') && told
          ? pair(it`Messaggio` + (report.line ? it`, riga ` + report.line : ''), told.slice(-1500))
          : null,
      ].filter(Boolean),
    );
  }
}
