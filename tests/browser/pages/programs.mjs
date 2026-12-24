// Runs in the page of a language, with its engine and its policy: every example must give the output
// written in the lesson, every solution must pass and every wrong answer must be refused.
import { loadLanguage } from '../../../assets/lab/languages/index.mjs';
import { examples, readCollection, readLesson } from '../../../assets/lab/lessons/lesson.mjs';
import { known } from '../../../assets/lab/lens/code.mjs';
import { evaluate, sameOutput } from '../../../assets/lab/lessons/checks.mjs';
import { execute } from '../../../assets/lab/engines/session.mjs';
import { encode } from '../../../assets/lab/project/project.mjs';
import { Recording } from '../../../assets/lab/trace/recording.mjs';
import { Tale } from '../../../assets/lab/trace/tale.mjs';
import { VOICES } from '../../../assets/lab/trace/voice.mjs';
import { Board } from '../../../assets/lab/trace/board.mjs';
import { PROGRAMS } from './more-programs.mjs';
import { Lens } from '../../../assets/lab/lens/lens.mjs';
import { EN, both } from '../../../assets/common/i18n.mjs';
import { ITALIAN } from '../../support/italian.mjs';

// Where the contents are, for a page of either language. In English no sentence may have Italian words left;
// one example takes the letter è as a character.
const CONTENTS = new URL(both('../../../content/it/', '../../../content/en/'), import.meta.url).href;
const italian = text => EN && ITALIAN.exec(text.replace(/è(?=['"]|\s+(?:c3|\d))|(?<=['"])è/g, ''));
const PREPARING = both('Preparo le istruzioni', 'Preparing the instructions');
const SILENT = both(
  /Un’istruzione di servizio|non sono disponibili/,
  /A service instruction|The instructions are not available/,
);

// The lessons of a language, those common to all of them included, and then its collection of examples: a theme
// has the shape of a lesson without exercises.
const R = { id: 'r', name: 'R', file: 'script.R', extensions: ['R'] };
async function lessonsOf(language, only = '') {
  const get = async path => {
    const answer = await fetch(CONTENTS + 'lessons/' + path);
    if (!answer.ok) throw Error(path + ' non raggiungibile');
    return answer.text();
  };
  const out = [];
  for (const folder of [language.id, 'calcolatore', 'sicurezza']) {
    for (const { file, titolo } of JSON.parse(await get(folder + '/indice.json'))) {
      const name = (folder === language.id ? '' : folder + '/') + file;
      if (!name.includes(only)) continue;
      out.push({
        name,
        titolo,
        lesson: readLesson(await get(folder + '/' + file), language, name.replace('/', '-').slice(0, -3)),
      });
    }
  }
  for (const { file, titolo } of JSON.parse(await get(`../examples/${language.id}/indice.json`))) {
    const name = 'esempi/' + file;
    if (!name.includes(only)) continue;
    const { items, ...theme } = readCollection(
      await get(`../examples/${language.id}/${file}`),
      language,
      file.slice(0, -3),
    );
    out.push({ name, titolo, collection: true, lesson: { ...theme, items, exercises: [] } });
  }
  return out;
}
// Each view beside the drawing, at some steps of a program: a sentence for everything, and no unknown
// instruction. The views with a drawing of their own also move, from the beginning to the end of the step.
// code: a program that may contain some of the words that a view never says.
const PARTS = ['nucleo', 'ram', 'disco', 'schermo', 'tastiera', 'corrente', 'tempi', 'accensione'];
let turn = 0;
export async function look(lens, steps, code = '') {
  const own = ['undefined', 'NaN', '[object', 'Infinity'].filter(word => code.includes(word));
  const clean = text => own.reduce((all, word) => all.replaceAll(word, '…'), text);
  // The first one is the drawing of the program, which is not made here. On three of them the program itself writes.
  const views = [...lens.buttons.keys()].filter(name => name !== 'disegno');
  const written = ['scheda', 'tastiera', 'accensione'];
  const host = document.createElement('div');
  host.append(lens.bar, lens.body);
  document.body.append(host);
  try {
    for (const [k, view] of steps.entries()) {
      for (const name of views) {
        // The parts of the computer take turns: two at each step, all of them every four.
        if (name === views[0]) {
          lens.show(view);
          turn++;
        }
        if (PARTS.includes(name) && PARTS.indexOf(name) % 4 !== turn % 4) continue;
        lens.choose(name);
        for (let wait = 0; lens.body.textContent.includes(PREPARING) && wait < 600; wait++)
          await new Promise(resolve => setTimeout(resolve, 50));
        if (lens.drawings[name] && lens.body.querySelector('svg')) {
          for (const time of [0, 0.13, 0.31, 0.5, 0.72, 0.97]) lens.pass(time);
          const all = lens.body.querySelector('svg').outerHTML;
          const drawn = clean(written.includes(name) ? all.replace(/>[^<]*</g, '><') : all);
          const odd = /undefined|NaN|\[object/.exec(drawn.replace(/&quot;|undefined(?=[^<]*<\/text>)/g, ''));
          if (odd)
            throw Error(
              `disegno ${name}, passo ${k}: ${drawn.slice(Math.max(0, odd.index - 150), odd.index + 100)}`,
            );
          lens.rest();
        }
        const scenes = name === 'perche' ? view.scenes.map((_, i) => i) : [-1];
        for (const index of scenes) {
          lens.scene(index);
          const text = clean(lens.body.innerText);
          const odd =
            /undefined|\[object|NaN(?=%| (?:byte|bit|cicli|passaggi|volte|accessi|istruzioni|cycles|steps|times|accesses|instructions))|Infinity/.exec(
              text,
            ) ??
            SILENT.exec(text) ??
            italian(text);
          if (odd || !text.trim())
            throw Error(
              `vista ${name}, passo ${k}: ${text.slice(Math.max(0, (odd?.index ?? 0) - 120), (odd?.index ?? 0) + 160) || 'vuota'}`,
            );
        }
      }
    }
  } finally {
    host.remove();
  }
}
// How the panel calls the end of a recording.
export const STATUS = { error: 'errore', limit: 'limite', oltre: 'pronto', input: 'ingresso' };
export const some = (all, most = 24) =>
  all.filter((_, k) => all.length <= most || k % Math.ceil(all.length / most) === 0 || k === all.length - 1);

const examplesOf = lesson => lesson.items ?? examples(lesson);

export async function verify(id, only = '') {
  const language = await loadLanguage(id);
  const engine = language.engine();
  const problems = [];
  const count = { lessons: 0, themes: 0, examples: 0, exercises: 0, wrong: 0 };
  await engine.start({ progress() {} });
  let figures = 0;
  const run = request => {
    figures = 0;
    return execute(engine, request, {
      image() {
        figures++;
      },
    });
  };
  for (const { name: file, titolo, lesson, collection } of await lessonsOf(language, only)) {
    count[collection ? 'themes' : 'lessons']++;
    if (titolo !== lesson.title)
      problems.push(`${file}: il titolo dell’indice è «${titolo}», quello della lezione «${lesson.title}».`);
    for (const [i, example] of examplesOf(lesson).entries()) {
      const name = `${file}, esempio ${i + 1}${example.id ? ' ' + example.id : ''}`;
      const fails = example.attributes.errore;
      const files = [
        [language.file, encode(example.code)],
        ...Object.entries(example.files).map(([path, text]) => [path, encode(text)]),
      ];
      const result = await run({ files, entry: language.file, input: example.input, closed: true });
      count.examples++;
      // A program may only draw.
      if (example.output === null && !example.registers && !fails && !figures) {
        problems.push(name + ': manca l’uscita.');
        continue;
      }
      const text = fails
        ? (result.output ?? '') + (result.messages ?? '') + (result.error ?? '')
        : result.output;
      if (fails ? !text.includes(fails) : result.status !== 'ok' || !sameOutput(example.output ?? '', text))
        problems.push(
          `${name}: ${result.status}\n--- uscita\n${text}\n${result.messages ?? ''}${result.error ?? ''}`,
        );
      for (const [register, value] of Object.entries(example.registers ?? {}))
        if (BigInt.asIntN(64, result.registers?.[register] ?? 0n) !== value)
          problems.push(
            `${name}: ${register} vale ${BigInt.asIntN(64, result.registers?.[register] ?? 0n)}, nel testo ${value}.`,
          );
      if (result.status === 'ok' && result.messages && !fails && !example.attributes.avviso)
        problems.push(`${name}: avvisi del compilatore\n${result.messages}`);
    }
    for (const exercise of lesson.exercises) {
      const test = code =>
        evaluate({
          exercise,
          entry: language.file,
          grammar: language.grammar,
          run,
          files: [
            [language.file, encode(code)],
            ...Object.entries(exercise.files).map(([path, text]) => [path, encode(text)]),
          ],
        });
      const name = `${file}, ${exercise.id}`;
      const good = await test(exercise.solution);
      count.exercises++;
      if (!good.passed)
        problems.push(
          `${name}: la soluzione non passa.\n${JSON.stringify(good, (key, value) => (key === 'check' ? value.label : typeof value === 'bigint' ? String(value) : value), 1)}`,
        );
      for (const [i, code] of [exercise.start, ...exercise.wrong].entries()) {
        const bad = await test(code);
        count.wrong++;
        if (bad.passed)
          problems.push(
            i
              ? `${name}: la risposta sbagliata ${i} viene accettata.`
              : `${name}: il codice di partenza è già accettato.`,
          );
        else if (i && bad.kind === 'compile' && !exercise.compile)
          problems.push(`${name}: la risposta sbagliata ${i} non si compila.\n${bad.messages}`);
      }
      if (!exercise.hints.length) problems.push(name + ': mancano i suggerimenti.');
      if (!exercise.wrong.length) problems.push(name + ': manca una risposta sbagliata.');
    }
  }
  engine.stop();
  return { count, problems };
}

// The same programs, recorded one step at a time: they must end and write as in an ordinary run, and every
// step must have a sentence and a drawing, on a wide screen and on a phone.
export async function follow(id, only = '') {
  const language = await loadLanguage(id);
  const engine = language.engine();
  const problems = [];
  const count = { programs: 0, steps: 0, longest: 0 };
  const programs = [];
  await engine.start({ progress() {} });
  const input = '3\n4\n5\n6\n7\n';
  for (const { name: file, lesson, collection } of await lessonsOf(language)) {
    examplesOf(lesson).forEach((example, i) =>
      programs.push({ ...example, name: `${file}, esempio ${i + 1}`, collection }),
    );
    for (const { id: name, solution, files } of lesson.exercises)
      programs.push({ name: `${file}, ${name}`, code: solution, files, input });
  }
  // The difficult programs have names and texts in Italian.
  if (!EN) programs.push(...PROGRAMS[id]);
  const boards = drawings();
  const scripts = id === 'r';
  for (const { name, code, files = {}, input = '', collection, expected } of programs) {
    if (!name.includes(only)) continue;
    const request = {
      files: [
        [language.file, encode(code)],
        ...Object.entries(files).map(([path, text]) => [path, encode(text)]),
      ],
      entry: language.file,
      input,
      closed: true,
    };
    const began = performance.now();
    // The second run of a script starts from the same random numbers as the first.
    const collect = async (type, tape) => {
      let text = '';
      let figures = 0;
      const result = await engine[type](
        { ...request, tape },
        {
          output: (stream, part) => {
            text += part;
          },
          image() {
            figures++;
          },
        },
      );
      return { ...result, text, figures };
    };
    const plain = await collect('run');
    const traced = await collect('trace', plain.tape);
    count.programs++;
    const wrong = message => problems.push(`${name}: ${message}`);
    if (
      traced.status === 'oltre'
        ? !plain.text.startsWith(traced.text)
        : plain.status !== traced.status ||
          plain.text !== traced.text ||
          (plain.messages ?? '') !== (traced.messages ?? '')
    )
      wrong(
        `${plain.status} e ${traced.status}\n--- esecuzione\n${plain.text.slice(-600)}\n--- registrazione\n${traced.text.slice(-600)}`,
      );
    if (plain.figures !== traced.figures) wrong(`${plain.figures} e ${traced.figures} disegni`);
    if (
      scripts &&
      traced.status === 'ok' &&
      JSON.stringify(plain.variables) !== JSON.stringify(traced.variables)
    )
      wrong('le variabili alla fine sono diverse');
    if (expected !== undefined && plain.text !== expected)
      wrong(`l’uscita non è quella attesa\n${plain.text}`);
    if (!traced.recording?.before) {
      if (plain.status !== 'compile' && !plain.text.includes('SyntaxError'))
        wrong('non viene seguito. ' + (traced.refused ?? ''));
      continue;
    }
    if (traced.note) wrong(traced.note);
    const sources = new Map(request.files.map(([path, bytes]) => [path, new TextDecoder().decode(bytes)]));
    const recording = scripts
      ? engine.read(traced.recording, code)
      : new Recording(traced.recording, sources, traced.text);
    const tale = scripts ? recording.tale() : new Tale(recording, VOICES[language.trace]);
    count.steps += recording.steps.length;
    count.longest = Math.max(count.longest, Math.round(performance.now() - began));
    if (!inMain(id, traced.recording, traced.status)) wrong('la registrazione non passa da main.');
    try {
      draw(recording, tale, boards, scripts ? /undefined(?! columns)|\[object/ : undefined);
      // A recording may begin in the middle, as that of a long program does: the same steps are told from there.
      // Threads that wait may take turns in another order: the page then says so.
      if (
        recording.last > 8 &&
        count.programs % 3 === 0 &&
        !(id === 'java' && /\b(?:Thread|Executors?|ExecutorService|CompletableFuture)\b/.test(code))
      ) {
        const first = recording.last >> 1;
        const later = await engine.trace({ ...request, tape: traced.tape, first }, { output() {} });
        const half = scripts
          ? engine.read(later.recording, code)
          : new Recording(later.recording, sources, traced.text);
        if (half.first !== first || half.step(half.first + 1)?.at !== recording.step(first + 1).at)
          wrong(`dal passaggio ${first} la registrazione è diversa`);
        draw(
          half,
          scripts ? half.tale() : new Tale(half, VOICES[language.trace]),
          boards,
          scripts ? /undefined(?! columns)|\[object/ : undefined,
        );
      }
      const { code: listing } = scripts ? {} : await engine.translate(request);
      const strange = [
        ...new Set((listing ?? []).flatMap(([, , rows]) => rows.map(([, , name]) => name))),
      ].filter(name => !known(id, name));
      if (strange.length) wrong('istruzioni senza spiegazione: ' + strange.join(', '));
      const lens = new Lens({
        language: id,
        translate: async () =>
          scripts
            ? language.translate(recording, {
                translate: async texts => (await engine.translate({ texts })).code,
              })
            : listing,
        lesson() {},
      });
      await look(
        lens,
        some(
          Array.from({ length: recording.steps.length + 1 }, (_, k) => recording.first + k),
          collection ? 6 : 24,
        ).map(n => ({
          recording,
          n,
          scenes: tale.scenes(n),
          tale,
          status: n < recording.last ? 'pronto' : (STATUS[traced.status] ?? 'finito'),
          exit: traced.exit ?? 0,
        })),
      );
    } catch (error) {
      wrong(String(error.stack ?? error).slice(0, 500));
    }
  }
  engine.stop();
  return { count, problems };
}

export const drawings = () =>
  [880, 400].map(width => {
    const host = document.createElement('div');
    host.style.cssText = `position:absolute;left:0;top:0;width:${width}px`;
    document.body.append(host);
    const board = new Board(host);
    board.fit();
    return board;
  });
// The programs of these two languages begin with main: a recording that has reached the end has gone through it.
export const inMain = (id, recording, status) =>
  !['cpp', 'java'].includes(id) ||
  status === 'oltre' ||
  recording.steps.some(step =>
    step.stack.some(([, frame]) => /(?:^|\.)main\(/.test(recording.frames[frame][0])),
  );
// Every step has its scenes, and those of forty steps are drawn. strange: what a sentence never says.
export function draw(recording, tale, boards, strange = /undefined|NaN|\[object/) {
  for (let n = recording.first; n <= recording.last; n++) {
    const scenes = tale.scenes(n);
    const state = recording.state(n);
    if (n > recording.first && !scenes.length) throw Error(`passaggio ${n}: nessuna scena`);
    for (const scene of scenes)
      if (strange.test(scene.text + scene.formula + JSON.stringify(scene.moves)) || italian(scene.text))
        throw Error(`passaggio ${n}: ${scene.text} {${scene.formula}}`);
    if (n % Math.ceil(recording.last / 40 + 1) && n !== recording.last) continue;
    for (const board of boards) {
      for (let k = 0; k <= scenes.length; k++)
        board.show({ recording, n, state, scenes, index: k, whole: k === scenes.length, still: true });
      const drawn = board.svg.outerHTML;
      if (/undefined|NaN|null/.test(drawn.replace(/>[^<]*</g, '><')))
        throw Error(
          `passaggio ${n}: disegno non valido, ${/.{0,60}(?:undefined|NaN|null).{0,40}/.exec(drawn.replace(/>[^<]*</g, '><'))}`,
        );
    }
  }
}
// The programs of the simulators of a processor: at each instruction the views have something to say. An
// example that shows a mistake may not become a program at all.
export async function followProcessor(id, only = '') {
  const language = await loadLanguage(id);
  const { processor } = language;
  const problems = [];
  const count = { programs: 0, steps: 0, longest: 0 };
  const programs = [];
  for (const { name: file, lesson, collection } of await lessonsOf(language)) {
    examplesOf(lesson).forEach((example, i) =>
      programs.push({ ...example, name: `${file}, esempio ${i + 1}`, collection }),
    );
    for (const { id: name, solution } of lesson.exercises)
      programs.push({ name: `${file}, ${name}`, code: solution });
  }
  // As in the page, the same views show one program after the other.
  const lens = new Lens({ language: id, processor, lesson() {} });
  for (const { name, code, input = '', attributes, collection } of programs) {
    if (!name.includes(only)) continue;
    // The browser takes back the memory of the old drawings only between one task and the next.
    await new Promise(resolve => setTimeout(resolve));
    const program = processor.assemble(code);
    if (program.errors.length) {
      if (!attributes?.errore) problems.push(`${name}: ${program.errors[0].message}`);
      continue;
    }
    const began = performance.now();
    const machine = new processor.Machine(program, { input: encode(input), inputClosed: true, output() {} });
    const near = collection ? 14 : 60;
    count.programs++;
    try {
      for (let k = 0; k < 4000 && ['pronto'].includes(machine.status); k++) {
        machine.step(true);
        count.steps++;
        if (k < near || k % 97 === 0 || machine.status !== 'pronto')
          await look(lens, [{ machine, scenes: processor.story(machine, language.describe) }]);
      }
    } catch (error) {
      problems.push(`${name}: ${String(error.stack ?? error).slice(0, 500)}`);
    }
    count.longest = Math.max(count.longest, Math.round(performance.now() - began));
  }
  return { count, problems };
}
// The scripts of R, in an engine of their own: console, variables, random numbers and plots must be those of
// an ordinary run. The script is followed while it runs once, so here it runs twice from the same start.
export async function followScripts(only = '') {
  const [
    { WebR, ChannelType },
    { recorder, translator, scriptCode },
    { ScriptRecording },
    { BASE, rQuote },
    { EXAMPLES },
  ] = await Promise.all([
    import('../../../vendor/webr/webr.mjs'),
    import('../../../assets/lab/trace/r.mjs'),
    import('../../../assets/lab/trace/r.mjs'),
    import('../../../assets/common/webr.mjs'),
    import('../../../assets/bench/examples.mjs'),
  ]);
  const r = new WebR({ baseUrl: BASE, channelType: ChannelType.PostMessage });
  const problems = [];
  const count = { programs: 0, steps: 0, longest: 0 };
  const boards = drawings();
  await r.init();
  await r.evalRVoid(await recorder());
  await r.evalRVoid(await translator());
  // The programs that read what somebody types are followed in the laboratory, which can answer them.
  const taught = (await lessonsOf(R))
    .flatMap(({ name: file, lesson }) =>
      examplesOf(lesson).map(({ code, input, output, attributes, files }, i) => ({
        name: `${file}, esempio ${i + 1}`,
        code,
        input,
        output,
        files,
        fails: attributes.errore,
      })),
    )
    .filter(({ input }) => !input);
  const programs = [
    ...taught,
    ...PROGRAMS.r,
    ...Object.entries(EXAMPLES)
      .filter(([, code]) => !/install\.packages|read\.csv/.test(code))
      .map(([name, code]) => ({ name, code })),
  ];
  const said = async output => {
    const lines = [];
    for (const { type, data } of output)
      lines.push(
        type +
          ': ' +
          (typeof data === 'string' ? data : (await (await data.get('message')).toJs()).values.join('')),
      );
    return lines.join('\n');
  };
  // The place of an environment in memory and a time that was measured change at every run.
  const same = text =>
    text
      .replace(/<environment: 0x[0-9a-f]+>/g, '<environment>')
      .replace(/Named num [\d.e-]+(?=\s+- attr\(\*, "names"\)= chr "elapsed")/g, 'Named num');
  const left = `base::local({paste(c(vapply(ls(globalenv()),function(n){v<-get(n,globalenv());paste(n,if(is.function(v))paste(deparse(v),collapse=' ') else paste(utils::capture.output(utils::str(v)),collapse=' '))},''),paste(utils::head(get0('.Random.seed',globalenv()),5),collapse=' ')),collapse='\n')})`;
  for (const { name, code, output, fails, files = {} } of programs) {
    if (!name.includes(only)) continue;
    for (const [path, text] of Object.entries(files))
      await r.FS.writeFile('/home/web_user/' + path, encode(text));
    const runs = [];
    const wrong = message => problems.push(`${name}: ${message}`);
    count.programs++;
    let data;
    let longest = 0;
    for (const followed of [false, true]) {
      // The bench goes on in the same session: here every run finds the same folder and no temporary files.
      await r.evalRVoid(
        'setwd("/home/web_user");unlink(list.files(tempdir(),full.names=TRUE),recursive=TRUE);rm(list=ls(globalenv(),all.names=TRUE),envir=globalenv());set.seed(1);options(warn=0,digits=7)',
      );
      const shelter = await new r.Shelter();
      const began = performance.now();
      const capture = await shelter
        .captureR(followed ? 'base::getOption("lab.passi")$esegui(code)' : code, {
          ...(followed ? { env: { code } } : {}),
          withAutoprint: true,
          throwJsException: false,
        })
        .catch(error => {
          throw Error(`${name}: ${error.message}`);
        });
      longest = performance.now() - began;
      runs.push([
        await said(capture.output),
        same(await r.evalRString(left)),
        capture.images.length + ' grafici',
      ]);
      if (followed) data = JSON.parse(await r.evalRString('base::getOption("lab.passi")$dati()'));
      await shelter.purge();
    }
    count.longest = Math.max(count.longest, Math.round(longest));
    runs[0].forEach((text, i) => {
      if (text !== runs[1][i])
        wrong(
          `${['console', 'variabili', 'grafici'][i]}\n--- esecuzione\n${text.slice(-600)}\n--- passo passo\n${runs[1][i].slice(-600)}`,
        );
    });
    if (
      fails
        ? !runs[0][0].includes(fails)
        : output !== undefined && !sameOutput(output ?? '', runs[0][0].replace(/^stdout: /gm, ''))
    )
      wrong(`l’uscita non è quella della lezione\n${runs[0][0]}`);
    if (data.fault) wrong('registrazione: ' + data.fault);
    if (!data.events.length) {
      wrong('non viene seguito');
      continue;
    }
    const recording = new ScriptRecording(data, code);
    count.steps += recording.last;
    try {
      const tale = recording.tale();
      draw(recording, tale, boards, /undefined(?! columns)|\[object/);
      const lens = new Lens({
        language: 'r',
        translate: item =>
          scriptCode(item, async texts =>
            JSON.parse(
              await r.evalRString(`base::getOption("lab.codice")(c(${texts.map(rQuote).join(',')}))`),
            ),
          ),
        lesson() {},
      });
      await look(
        lens,
        some(Array.from({ length: recording.last + 1 }, (_, n) => n)).map(n => ({
          recording,
          n,
          scenes: tale.scenes(n),
          tale,
          status:
            n < recording.last
              ? 'pronto'
              : recording.step(n)?.error || recording.step(n)?.event === 'esce'
                ? 'errore'
                : 'finito',
          exit: 0,
        })),
      );
    } catch (error) {
      wrong(String(error.stack ?? error).slice(0, 500));
    }
  }
  r.close();
  return { count, problems };
}
