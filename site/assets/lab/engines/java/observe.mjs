// Prepares a Java program to be followed one step at a time. A small parser finds statements and expressions
// with their positions; calls to labtrace.LabTrace (observe.java) go between the characters of the source, without
// adding lines, so that the program does the same things and also tells them.
import { members } from './observe/members.mjs';
import { LITERAL, bodyOf, children, span } from './observe/text.mjs';
import { treeOf } from './tree.mjs';

/**
 * Prepares the texts of a program.
 * @param {Map<string, string>} sources the texts, by path
 * @param {object} options
 * @param {string} [options.main] the simple name of the class where the program starts
 * @param {boolean} [options.expressions] also the expressions inside the statements are told
 * @param {Map} [options.whole] for the places of some methods, 1 if only their statements are followed, 2 if they run
 *   without telling anything: these are the ones whose names are in `left`
 * @returns the prepared texts and what is needed to read the recording; `bodies` says where each method is, for those
 *   who have to find the one that the compiler refuses
 */
export function instrument(sources, { main = '', expressions = true, whole = new Map() } = {}) {
  const trees = new Map([...sources].map(([path, text]) => [path, treeOf(text)]));
  const classes = new Map();
  for (const [path, text] of sources) collect(trees.get(path), text, classes);
  const program = { main, expressions, whole, classes };
  Object.assign(program, { statements: [], nodes: [], changes: [], scopes: [], inner: [], tests: [] });
  Object.assign(program, { methods: [], bodies: [], left: new Map() });
  const files = new Map();
  for (const [path, text] of sources) files.set(path, prepared(program, path, text, trees.get(path)));
  const { statements, nodes, changes, scopes, inner, tests, methods, bodies, left } = program;
  return {
    files,
    statements,
    nodes,
    changes,
    scopes,
    inner,
    tests,
    methods,
    bodies,
    left: [...left.values()],
    main: methods.findIndex(({ name, owner }) => name === 'main()' && (!main || owner === main)),
  };
}
// The text of a file with the calls added between its characters.
function prepared(program, path, text, tree) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
  // waiting: the condition of a loop, told before its first part is computed.
  const writer = { program, path, text, starts, edits: [], order: 0, waiting: null };
  members(writer, tree, null);
  writer.edits.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  let out = '';
  let last = 0;
  for (const [offset, , , code] of writer.edits) {
    out += text.slice(last, offset) + code;
    last = offset;
  }
  return out + text.slice(last);
}

// The classes of the program with the names of their fields.
function collect(node, text, found) {
  if (/^(?:Class|Record|Enum|Interface)Declaration$/.test(node.name)) {
    const name = text.slice(...span(node.getChild('Definition')));
    const parent = text
      .slice(...span(node.getChild('Superclass')))
      .replace(/<[\s\S]*$/, '')
      .replace(/^extends\s+/, '')
      .trim();
    const fields = new Set();
    const common = new Set();
    const constants = new Set();
    for (const part of node.getChild('RecordHeader')?.getChildren('RecordComponent') ?? [])
      fields.add(text.slice(...span(part.getChild('Definition'))));
    const body = bodyOf(node);
    for (const holder of [body, body?.getChild('EnumBodyDeclarations')])
      for (const field of holder?.getChildren('FieldDeclaration') ?? [])
        for (const one of field.getChildren('VariableDeclarator')) {
          const label = text.slice(...span(one.getChild('Definition')));
          fields.add(label);
          if (
            /\bfinal\b/.test(text.slice(...span(field.getChild('Modifiers')))) &&
            LITERAL.test(children(one).at(-1).name)
          )
            constants.add(label);
          if (/\bstatic\b/.test(text.slice(...span(field.getChild('Modifiers'))))) common.add(label);
        }
    found.set(name, {
      fields,
      common,
      constants,
      parent: /^[a-z]\w*\s*\./.test(parent) ? '' : parent.split('.').at(-1),
      shown: /^(?:Class|Record)/.test(node.name),
    });
  }
  for (const child of children(node)) collect(child, text, found);
}
