// Writes the index of each collection of examples from its files: node tools/example_index.mjs
// The index holds what the list and the search show; the programs are read when a theme is opened. The symbol
// of a theme is chosen in the index itself, and stays. The English collections and lessons have the same files
// and the same symbols: their indexes take the titles from their own texts.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { readCollection } from '../site/assets/lab/lesson.mjs';

const root = new URL('../site/assets/lab/examples/', import.meta.url);
const english = new URL('../site/assets/en/examples/', import.meta.url);
const lessons = new URL('../site/assets/lab/lessons/', import.meta.url);
const lessonsInEnglish = new URL('../site/assets/en/lessons/', import.meta.url);
const read = path => readFileSync(path, 'utf8');
const known = path => (existsSync(path) ? JSON.parse(read(path)) : []);
export function indexOf(id, inEnglish = false) {
  const folder = new URL(id + '/', inEnglish ? english : root);
  const old = known(new URL(id + '/indice.json', root));
  return readdirSync(folder)
    .filter(name => name.endsWith('.md'))
    .sort()
    .map(file => {
      const { title, goal, items } = readCollection(read(new URL(file, folder)), { id }, file.slice(0, -3));
      return {
        file,
        titolo: title,
        obiettivo: goal,
        simbolo: old.find(item => item.file === file)?.simbolo ?? 'terminale',
        esempi: items.map(({ id: name, title: called, text }) => [
          name,
          called,
          text.split('\n')[0].replace(/`/g, ''),
        ]),
      };
    });
}
// The lessons of a folder in English, in the order of the Italian ones.
export function lessonsOf(id) {
  return known(new URL(id + '/indice.json', lessons)).map(({ file, simbolo }) => {
    const head = /^---\n([\s\S]*?)\n---\n/.exec(read(new URL(id + '/' + file, lessonsInEnglish)))[1];
    const of = name => new RegExp('^' + name + ': *(.*)$', 'm').exec(head)[1];
    return { file, titolo: of('titolo'), obiettivo: of('obiettivo'), simbolo };
  });
}
export const written = index => '[\n  ' + index.map(item => JSON.stringify(item)).join(',\n  ') + '\n]\n';
if (import.meta.url === `file://${process.argv[1]}`) {
  for (const id of readdirSync(root)) {
    for (const inEnglish of [false, true]) {
      const index = indexOf(id, inEnglish);
      writeFileSync(new URL(id + '/indice.json', inEnglish ? english : root), written(index));
      console.log(
        id,
        index.reduce((sum, { esempi }) => sum + esempi.length, 0),
        inEnglish ? 'esempi in inglese' : 'esempi',
      );
    }
  }
  for (const id of readdirSync(lessonsInEnglish))
    writeFileSync(new URL(id + '/indice.json', lessonsInEnglish), written(lessonsOf(id)));
}
