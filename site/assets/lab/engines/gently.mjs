// Prepares a program to be followed and, when the compiler refuses the prepared text, finds the function that it
// refuses and asks less of that one: first only its statements, then nothing. The rest of the program keeps all
// its steps.
import { both, it } from '../../common/i18n.mjs';

// The place of an error; when it is in the text added by the laboratory, the notes that follow say which line of
// the program asked for it.
const PLACE = /^(?:\.\/)?([^\s:][^:\n]*):(\d+):(?:\d+:)? (?:fatal )?(error|note):/gm;
const TURNS = 7;

// make({expressions, whole}): the prepared program, with `bodies` (key, path, from, to, size, level) and `left`.
// build(program): the compiler, {wasm, messages}. Gives {wasm, program}, or the last messages.
export async function gently(make, build) {
  const whole = new Map();
  let expressions = true;
  let last = '';
  for (let turn = 0; turn < TURNS; turn++) {
    const program = make({ expressions, whole });
    if (program.main < 0) break;
    const { wasm, messages = '' } = await build(program);
    if (wasm) return { wasm, program };
    last = messages;
    const refused = new Map();
    let open = false;
    for (const [, path, line, kind] of messages.matchAll(PLACE)) {
      if (kind === 'error') open = true;
      if (!open) continue;
      const body = program.bodies
        .filter(item => item.path === path && item.from <= line && line <= item.to)
        .sort((a, b) => a.size - b.size)[0];
      if (body) {
        refused.set(body.key, Math.max(body.level, expressions ? 0 : 1));
        open = false;
      }
    }
    if (refused.size) for (const [key, level] of refused) whole.set(key, level + 1);
    else if (expressions) expressions = false;
    else break;
  }
  return { refused: last };
}

// What the page says of a program that is followed only in part, or not at all.
export function halfway(left = []) {
  const names = [...new Set(left)];
  if (!names.length) return undefined;
  const shown =
    names.length > 4
      ? names.slice(0, 3).join(', ') + it` e altre ${names.length - 3} funzioni`
      : names.join(', ').replace(/, ([^,]*)$/, both(' e $1', ' and $1'));
  return it`Il laboratorio non mostra i passaggi di ${shown}: ${names.length > 1 ? it`vengono eseguite tutte insieme, come funzioni` : it`viene eseguita tutta insieme, come una funzione`} di libreria.`;
}
export const unfollowed = reason =>
  it`Il programma è stato eseguito in modo ordinario, senza mostrare i passaggi. ` +
  (reason || it`Il laboratorio non riesce a seguire una delle costruzioni che contiene.`);
