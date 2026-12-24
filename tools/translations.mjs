// The English of the texts in the code: node tools/translations.mjs
//
// It writes site/assets/common/texts-en.mjs again, with the texts marked with it`…` in the order of the modules and
// without the ones that nobody uses any more. A new text has to be added to that file by hand, in any place; the command
// says which are missing, and at the next run each one goes beside the others of its module.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse } from 'acorn';
import { full } from 'acorn-walk';

const ASSETS = new URL('../site/assets/', import.meta.url);
const CATALOGUE = new URL('common/texts-en.mjs', ASSETS);
const HEAD = `// The English of every text marked with it\`…\` in the code, by module: the Italian text, then the translation.
// {0}, {1}… are the values, in the order of the Italian text; the translation may move them.
// node tools/translations.mjs puts it in order and says which translations are missing.
`;

/** The texts marked in a module, with {0}, {1}… in place of the values, and the names given to word('…'). */
export function marked(source) {
  const found = [];
  const tree = parse(source, { ecmaVersion: 'latest', sourceType: 'module' });
  full(tree, node => {
    if (node.type === 'TaggedTemplateExpression' && node.tag.name === 'it') {
      const text = node.quasi.quasis.map((part, k) => (k ? `{${k - 1}}` : '') + part.value.cooked).join('');
      found.push([node.start, text]);
    }
    if (node.type === 'CallExpression' && node.callee.name === 'word' && node.arguments[0].type === 'Literal')
      found.push([node.start, node.arguments[0].value]);
  });
  return found.sort(([a], [b]) => a - b).map(([, text]) => text);
}

/** The modules of the site that have texts, as paths inside site/assets/. */
export const modules = () =>
  readdirSync(ASSETS, { recursive: true })
    .map(name => name.replaceAll('\\', '/'))
    .filter(name => name.endsWith('.mjs'))
    .filter(name => /^import \{[^}]*\} from '[^']*\bi18n\.mjs';/m.test(read(name)))
    .sort();
const read = name => readFileSync(new URL(name, ASSETS), 'utf8');

async function arrange() {
  const { default: known, names } = await import(CATALOGUE);
  const { default: prettier } = await import('prettier');
  const left = new Map(Object.entries(known));
  const entry = text => `${JSON.stringify(text)}: ${JSON.stringify(known[text])},`;
  const lines = [
    HEAD,
    '/** Names that the code also uses: word(name) finds them. */',
    'export const names = {',
  ];
  lines.push(...Object.keys(names).map(entry), '};', '', 'export default {', '...names,');
  const missing = [];
  const seen = new Set();
  for (const name of modules()) {
    const texts = [...new Set(marked(read(name)))].filter(
      text => !seen.has(text) && !Object.hasOwn(names, text),
    );
    if (!texts.length) continue;
    lines.push('// ' + name);
    for (const text of texts) {
      seen.add(text);
      left.delete(text);
      if (Object.hasOwn(known, text)) lines.push(entry(text));
      else missing.push(name + ': ' + JSON.stringify(text));
    }
  }
  // What no module marks is one of the names, or it has been abandoned.
  for (const text of Object.keys(names)) left.delete(text);
  lines.push('};');
  const path = fileURLToPath(CATALOGUE);
  const options = { ...(await prettier.resolveConfig(path)), filepath: path };
  writeFileSync(CATALOGUE, await prettier.format(lines.join('\n'), options));
  for (const text of left.keys()) console.log('Tolto:', JSON.stringify(text));
  for (const text of missing) console.log('Manca la traduzione di', text);
  console.log(`${seen.size} testi, ${missing.length} senza traduzione`);
  process.exitCode = missing.length ? 1 : 0;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await arrange();
