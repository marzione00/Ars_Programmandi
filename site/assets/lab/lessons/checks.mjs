// Evaluation of an exercise: rules on the source, then runs of the program compared with what is expected.
import { it } from '../../common/i18n.mjs';
import { bare } from '../page/highlight.mjs';
import { encode } from '../project/project.mjs';

const tidy = text =>
  String(text)
    .replace(/\r/g, '')
    .split('\n')
    .map(line => line.trimEnd())
    .join('\n')
    .replace(/\n+$/, '')
    .replace(/^\n+/, '');
export function sameOutput(expected, actual) {
  return tidy(expected) === tidy(actual);
}
// The first line that differs, to help reading long outputs.
export function firstDifference(expected, actual) {
  const a = tidy(expected).split('\n');
  const b = tidy(actual).split('\n');
  for (let i = 0; i < Math.max(a.length, b.length); i++)
    if (a[i] !== b[i]) return { line: i + 1, expected: a[i] ?? null, actual: b[i] ?? null };
  return null;
}
// The whole answer is there, with something more around it.
const surplus = (expected, actual) =>
  Boolean(tidy(expected)) &&
  tidy(actual) !== tidy(expected) &&
  (tidy(actual).startsWith(tidy(expected) + '\n') ||
    (tidy(actual).endsWith(tidy(expected)) &&
      !/[\w.,-]$/.test(tidy(actual).slice(0, -tidy(expected).length))));
function sourceProblem(exercise, code, grammar) {
  const plain = bare(code, grammar);
  const full = bare(code, grammar, true);
  for (const { need, forbid, whole, message } of exercise.rules ?? []) {
    const text = whole ? full : plain;
    if (need && !need.test(text)) return message;
    if (forbid && forbid.test(text)) return message;
  }
  return '';
}

// The program that checks an exercise includes the one of the student: only the latter matters here.
const ownMessages = (text, entry) =>
  entry
    ? text
        .split('\n')
        .filter(line => !line.startsWith('In file included from ' + entry))
        .join('\n')
        .replace(/^\.\//gm, '')
    : text;

// exercise.checks: {label, input, output, files, entry, registers, call, expect, status}. run(request) is
// the run of the engine; it gives {status, output, …}. The first check that fails ends the evaluation.
export async function evaluate({ exercise, files, entry, grammar, run, progress = () => {} }) {
  const code = new TextDecoder().decode(files.find(([path]) => path === entry)?.[1] ?? new Uint8Array(0));
  const problem = sourceProblem(exercise, code, grammar);
  if (problem) return { passed: false, kind: 'source', message: problem };
  let build;
  // Messages written to the stream of the errors help the student and do not count as output.
  const said = result => result.printed ?? result.output;
  for (const [i, check] of exercise.checks.entries()) {
    progress(i, exercise.checks.length);
    const extra = Object.entries(check.files ?? {}).map(([path, text]) => [
      path,
      encode(
        text
          .replaceAll('@PROGRAMMA@', entry)
          .replaceAll('@MODULO@', entry.replace(/\.\w+$/, ''))
          .replaceAll('@SORGENTE@', () => code),
      ),
    ]);
    const names = new Set(extra.map(([path]) => path));
    const shared = !extra.length && !check.entry;
    const result = await run({
      files: [...files.filter(([path]) => !names.has(path)), ...extra],
      entry: check.entry ?? entry,
      input: check.input ?? '',
      closed: true,
      build: shared ? build : undefined,
      keep: shared,
      only: check.only,
      registers: check.registers,
      call: check.call,
    });
    if (result.status === 'stopped')
      return { passed: false, kind: 'stopped', message: it`Verifica interrotta.` };
    if (result.status === 'compile')
      return {
        passed: false,
        kind: 'compile',
        check,
        messages: ownMessages(result.messages, check.entry),
        message: check.compile ?? it`Il programma non si compila: correggi gli errori e riprova.`,
      };
    if (result.status === 'limit' || result.status === 'time')
      return { passed: false, kind: 'limit', check, message: result.error };
    if (shared) build = result.build;
    if (result.status === 'error' && check.status !== 'error')
      return {
        passed: false,
        kind: 'error',
        check,
        message: it`Il programma si è interrotto con un errore.`,
        output: result.output,
        errors: (result.errors ?? result.output ?? '') + '\n' + (result.error ?? ''),
        line: result.line,
      };
    if (check.output !== undefined && !sameOutput(check.output, said(result)))
      return {
        passed: false,
        kind: 'output',
        check,
        message: surplus(check.output, said(result))
          ? it`Il risultato c’è, ma il programma scrive anche altro testo: togli le domande e i messaggi che l’esercizio non chiede.`
          : it`Il risultato è diverso da quello atteso.`,
        output: said(result),
        difference: firstDifference(check.output, said(result)),
      };
    if (check.exit !== undefined && result.exit !== check.exit)
      return {
        passed: false,
        kind: 'exit',
        check,
        message: it`Il programma doveva terminare con il codice ${check.exit}, invece ha restituito ${result.exit}.`,
      };
    for (const [register, value] of Object.entries(check.expect ?? {})) {
      const actual = BigInt.asUintN(64, result.registers[register]);
      const expected = BigInt.asUintN(64, BigInt(value));
      if (actual !== expected)
        return {
          passed: false,
          kind: 'register',
          check,
          message: it`In ${register} doveva esserci ${BigInt.asIntN(64, expected)}, invece c’è ${BigInt.asIntN(64, actual)}.`,
          output: result.output,
        };
    }
    if (check.after) {
      const wrong = check.after(result);
      if (wrong) return { passed: false, kind: 'state', check, message: wrong, output: result.output };
    }
  }
  return { passed: true, count: exercise.checks.length };
}
