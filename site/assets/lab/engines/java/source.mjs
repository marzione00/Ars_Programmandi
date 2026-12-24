// The sources before javac reads them: where the program starts, and the small changes that TeaVM needs.
import { java } from './state.mjs';

export const decoder = new TextDecoder();
export const encoder = new TextEncoder();

// The source with spaces in place of comments and texts, at the same positions.
export const onlyCode = text =>
  text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, part =>
    part.replace(/[^\n]/g, ' '),
  );
export const packageOf = text => /^\s*(?:@\w+\s*)*package\s+([\w.$]+)\s*;/.exec(onlyCode(text))?.[1] ?? '';
// The main method the program starts from: how to call it and, when it is written without a class around it
// as Java 25 allows, the class to add. Comments and strings do not count.
export function entryPoint(sources, entry) {
  const found = [];
  for (const [path, text] of sources) {
    const code = onlyCode(text);
    for (const main of code.matchAll(/\bvoid\s+main\s*\(([^()]*)\)/g)) {
      const before = code.slice(0, main.index);
      const modifiers = /[^;{}]*$/.exec(before)[0];
      const owners = [];
      if (/\bprivate\b/.test(modifiers)) continue;
      // The types whose braces are still open at that point, from the outside in.
      let last = '';
      for (const [mark, , name] of before.matchAll(
        /[{};]|\b(class|record|enum|interface)\s+([A-Za-z_$][\w$]*)/g,
      )) {
        if (name) {
          last = name;
        } else if (mark === '{') {
          owners.push(last);
          last = '';
        } else if (mark === '}') {
          owners.pop();
        } else {
          last = '';
        }
      }
      if (owners.length > 1) continue;
      const isStatic = /\bstatic\b/.test(modifiers);
      const given = /\S/.test(main[1]);
      found.push({
        path,
        isStatic,
        given,
        owner: owners[0],
        pack: packageOf(text),
        code,
        rank: (path === entry ? 4 : 0) + (isStatic ? 2 : 0) + (given ? 1 : 0),
      });
    }
  }
  const main = found.sort((a, b) => b.rank - a.rank)[0];
  if (!main) return null;
  const name =
    main.owner ??
    main.path
      .split('/')
      .at(-1)
      .replace(/\.java$/i, '');
  const full = [main.pack, name].filter(Boolean).join('.');
  const wrap = main.owner
    ? null
    : {
        path: main.path,
        name,
        at: [...main.code.matchAll(/^[ \t]*import\s[^;]*;/gm)].reduce(
          (end, item) => Math.max(end, item.index + item[0].length),
          0,
        ),
      };
  return {
    name,
    pack: main.pack,
    call: (main.isStatic ? full : `new ${full}()`) + `.main(${main.given ? 'args' : ''})`,
    wrap,
  };
}
// Without a class around them, methods and variables belong to a class with the name of the file, and the
// most common packages are already imported. The added text stays on one line, so the lines do not move.
const IMPORTS = [
  'util',
  'io',
  'math',
  'util.function',
  'util.stream',
  'nio.file',
  'nio.file.attribute',
  'nio.charset',
  'util.concurrent',
  'util.concurrent.atomic',
  'util.concurrent.locks',
  'util.regex',
  'security',
  'time',
  'time.format',
  'time.temporal',
  'text',
]
  .map(name => `import java.${name}.*;`)
  .join('');
// All of them at once, as `import module java.base` says: the module of TeaVM has other classes too.
export const everything = text => text.replace(/\bimport\s+module\s+java\.base\s*;/g, IMPORTS);
export function wrapped(path, text, wrap) {
  if (wrap?.path !== path) return text;
  const added = `${IMPORTS}final class ${wrap.name} {`;
  java.shift = {
    file: path.split('/').at(-1),
    line: text.slice(0, wrap.at).split('\n').length,
    from: wrap.at - text.lastIndexOf('\n', wrap.at - 1),
    by: added.length,
    more: 0,
  };
  return text.slice(0, wrap.at) + added + text.slice(wrap.at) + '\n}';
}
// TeaVM cannot generate code for an array variable that only ever holds null, the usual example of a
// null reference: there the null comes from a method, which leaves the type of the variable in the class.
const NULL_ARRAY =
  /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|\b([A-Za-z_$][\w$.]*(?:<[^<>;{}()]*>)?(?:\s*\[\s*\])+)(\s+[A-Za-z_$][\w$]*\s*=\s*)null\b/g;
export const typedNulls = text =>
  text.replace(NULL_ARRAY, (all, type, name) => (type ? `${type}${name}(${type})LabHere.none()` : all));
// '\u0000' as a character: the compiler takes it for two. In octal it is the same, and as long with two spaces.
export const zeros = text => text.replace(/'\\u+0000'/g, all => "'\\000'" + ' '.repeat(all.length - 6));
// A public class can have a name other than that of its file, as for the command `java` with a single source: the
// word public becomes spaces, so that lines and columns do not move.
export function anyName(path, text) {
  const code = onlyCode(text);
  const name = path
    .split('/')
    .at(-1)
    .replace(/\.java$/i, '');
  let depth = 0;
  let out = text;
  for (const item of code.matchAll(
    /[{}]|\bpublic\b(?=(?:\s+(?:final|abstract|sealed|strictfp|non-sealed))*\s+(?:class|interface|enum|record|@\s*interface)\s+([A-Za-z_$][\w$]*))/g,
  )) {
    if (item[0] === '{') depth++;
    else if (item[0] === '}') depth--;
    else if (!depth && item[1] !== name)
      out = out.slice(0, item.index) + ' '.repeat(6) + out.slice(item.index + 6);
  }
  return out;
}
// The same source with the divisors written as a constant, or as a name, taken from a method.
export function withoutConstants(text) {
  let out = '';
  let from = 0;
  for (const item of onlyCode(text).matchAll(
    /[/%]\s*(-?\s*(?:\d[\d_]*[lL]?|[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*))(?![\w$.]|\s*[([])/g,
  )) {
    const at = item.index + item[0].length - item[1].length;
    out += text.slice(from, at) + 'LabHere.divisor(' + item[1] + ')';
    from = at + item[1].length;
  }
  return out + text.slice(from);
}
// The positions in the text of the user, where the class added around a program without one is not there.
export function unshifted(program, path, shift) {
  const back = (line, column) =>
    line === shift.line && column + 1 >= shift.from + shift.by ? column - shift.by : column;
  const place = (item, own) =>
    own === path
      ? [item[0], item[1], back(item[1], item[2]), item[3], back(item[3], item[4]), ...item.slice(5)]
      : item;
  return {
    ...program,
    statements: program.statements.map(item => place(item, item[0])),
    nodes: program.nodes.map(item => place(item, program.statements[item[0]][0])),
  };
}
