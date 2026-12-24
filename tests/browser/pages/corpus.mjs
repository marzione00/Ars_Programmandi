// Runs in the page of a language: a program written by anybody, first as usual and then one step at a time.
// The two runs must agree, and every step must have a sentence, a drawing and all the views.
import { loadLanguage } from '../../../assets/lab/languages/index.mjs';
import { known } from '../../../assets/lab/lens/code.mjs';
import { encode } from '../../../assets/lab/project/project.mjs';
import { Recording } from '../../../assets/lab/trace/recording.mjs';
import { Tale } from '../../../assets/lab/trace/tale.mjs';
import { VOICES } from '../../../assets/lab/trace/voice.mjs';
import { Lens } from '../../../assets/lab/lens/lens.mjs';
import { STATUS, draw, drawings, inMain, look, some } from './programs.mjs';

const brief = text =>
  String(text ?? '')
    .trim()
    .slice(0, 700);
const clip = text => (text.length > 1500 ? text.slice(0, 700) + '\n…\n' + text.slice(-700) : text);
let language = null;
let engine = null;
let boards = null;
export async function prepare(id) {
  language = await loadLanguage(id);
  engine = language.engine();
  boards = drawings();
  if (!language.processor) await engine.start({ progress() {} });
}

// What happens to a program: `bene`, or the first thing that goes wrong.
export async function probe({ code, input = '', files = {}, limit = 20000 }) {
  return language.processor ? processor({ code, input }) : program({ code, input, files, limit });
}
async function program({ code, input, files, limit }) {
  const request = {
    files: [
      [language.file, encode(code)],
      ...Object.entries(files).map(([path, text]) => [path, encode(text)]),
    ],
    entry: language.file,
    input,
    closed: true,
  };
  const id = language.id;
  const scripts = id === 'r';
  // A program that never ends is stopped; the engine starts again for the next one.
  const collect = async (type, tape) => {
    let text = '';
    let late = false;
    let figures = 0;
    const timer = setTimeout(
      () => {
        late = true;
        engine.stop();
      },
      type === 'trace' ? limit * 4 : limit,
    );
    const began = performance.now();
    try {
      const result = await engine[type](
        { ...request, tape },
        {
          output: (stream, part) => {
            if (text.length < 4e6) text += part;
          },
          image() {
            figures++;
          },
        },
      );
      return { ...result, text, late, figures, ms: Math.round(performance.now() - began) };
    } catch (error) {
      return {
        status: 'guasto',
        text,
        late,
        messages: String(error?.message ?? error),
        ms: Math.round(performance.now() - began),
      };
    } finally {
      clearTimeout(timer);
    }
  };
  const plain = await collect('run');
  if (plain.status === 'compile' || /^ *(?:SyntaxError|IndentationError|TabError):/m.test(plain.text))
    return { kind: 'non si traduce', detail: brief(plain.messages || plain.text) };
  if ((/ModuleNotFoundError|ImportError/.test(plain.text) || plain.missing) && plain.status === 'error')
    return { kind: 'libreria assente', detail: brief(plain.text.slice(-300)) };
  // A script draws the same random numbers when it is taken up from the same start.
  const traced = await collect('trace', plain.tape);
  if (traced.late)
    return { kind: plain.late ? 'mai finito' : 'troppo lento', detail: `${plain.ms} ms`, ms: traced.ms };
  if (traced.status === 'guasto' || traced.broken)
    return {
      kind: plain.status === traced.status ? 'guasto anche prima' : 'guasto',
      detail: brief(traced.messages),
    };
  if (!traced.recording?.before)
    return {
      kind: 'senza disegno',
      detail: brief([traced.refused, traced.note, traced.messages, traced.text.slice(-300)].find(Boolean)),
    };
  const same =
    traced.status === 'oltre' || plain.late
      ? plain.text.startsWith(traced.text) || traced.text.startsWith(plain.text)
      : plain.status === traced.status &&
        plain.text === traced.text &&
        plain.figures === traced.figures &&
        (plain.messages ?? '') === (traced.messages ?? '');
  if (!same) {
    const again = await collect('run', plain.tape);
    if (again.text === plain.text && !plain.late)
      return {
        kind: 'diverso',
        detail: `${plain.status} e ${traced.status}\n--- esecuzione\n${clip(plain.text)}\n--- registrazione\n${clip(traced.text)}`,
      };
  }
  const sources = new Map(request.files.map(([path, bytes]) => [path, new TextDecoder().decode(bytes)]));
  try {
    const recording = scripts
      ? engine.read(traced.recording, code)
      : new Recording(traced.recording, sources, traced.text);
    const tale = scripts ? recording.tale() : new Tale(recording, VOICES[language.trace]);
    if (!recording.steps.length) return { kind: 'nessun passaggio', detail: brief(traced.text) };
    if (!inMain(id, traced.recording, traced.status))
      return { kind: 'senza main', detail: brief(traced.note || traced.text) };
    // Words that no sentence says, unless the program does.
    draw(
      recording,
      tale,
      boards,
      scripts
        ? /undefined(?! columns)|\[object/
        : new RegExp(
            ['undefined', 'NaN', '[object']
              .filter(word => !code.includes(word))
              .map(word => word.replace('[', '\\['))
              .join('|') || '$^',
          ),
    );
    const { code: listing } = scripts ? {} : await engine.translate(request);
    const strange = [
      ...new Set((listing ?? []).flatMap(([, , rows]) => rows.map(([, , name]) => name))),
    ].filter(name => !known(id, name));
    if (strange.length) return { kind: 'istruzioni senza spiegazione', detail: strange.join(', ') };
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
        5,
      ).map(n => ({
        recording,
        n,
        scenes: tale.scenes(n),
        tale,
        status: n < recording.last ? 'pronto' : (STATUS[traced.status] ?? 'finito'),
        exit: traced.exit ?? 0,
      })),
      code,
    );
    return {
      kind: 'bene',
      steps: recording.steps.length,
      more: traced.status === 'oltre',
      ms: traced.ms,
      plain: plain.ms,
      ...(traced.note ? { note: traced.note } : {}),
    };
  } catch (error) {
    return { kind: 'disegno', detail: brief(error?.stack ?? error) };
  }
}
async function processor({ code, input }) {
  const { processor } = language;
  const program = processor.assemble(code);
  if (program.errors.length)
    return {
      kind: 'non si traduce',
      detail: program.errors
        .map(({ line, message }) => `${line}: ${message}`)
        .join('\n')
        .slice(0, 700),
    };
  const machine = new processor.Machine(program, { input: encode(input), inputClosed: true, output() {} });
  const lens = new Lens({ language: language.id, processor, lesson() {} });
  let k = 0;
  try {
    for (; k < 20000 && machine.status === 'pronto'; k++) {
      machine.step(true);
      if (k < 20 || k % 997 === 0 || machine.status !== 'pronto')
        await look(lens, [{ machine, scenes: processor.story(machine, language.describe) }]);
      else processor.story(machine, language.describe);
    }
    return {
      kind: machine.status === 'errore' ? 'errore del programma' : 'bene',
      detail: machine.error ?? '',
      steps: k,
    };
  } catch (error) {
    return { kind: 'disegno', detail: brief(error?.stack ?? error) };
  }
}
