// The two languages of the site. The text in the code is Italian and is marked with «it»; the pages under en/
// replace it with the entry of assets/en/texts.mjs that has the same Italian text, where {0}, {1}… stand for
// the values. A text without an entry stays in Italian: tests/i18n.test.mjs finds it.
//
// it`Riga ${n}`      a text of the page
// word(name)         the same for a word that the code also uses as a name, such as that of a phase
// both('riga','row') a word whose translation depends on the place
//
// A worker has no document: it receives the language as its name.
export const LANG =
  (globalThis.document ? globalThis.document.documentElement?.lang : globalThis.name) === 'en' ? 'en' : 'it';
export const EN = LANG === 'en';
export const LOCALE = EN ? 'en-US' : 'it-IT';
const texts = EN ? (await import('./en/texts.mjs')).default : null;
const made = new WeakMap();

// The pieces of a translation: a text, the number of a value, a text…
const pieces = text => text.split(/\{(\d+)\}/).map((part, i) => (i % 2 ? Number(part) : part));
export function translation(strings) {
  if (!made.has(strings)) {
    const key = strings.reduce((all, part, i) => `${all}{${i - 1}}${part}`);
    const text = texts?.[key];
    made.set(strings, text === undefined ? null : pieces(text));
  }
  return made.get(strings);
}
export function it(strings, ...values) {
  const found = texts && translation(strings);
  if (found) return found.map((part, i) => (i % 2 ? `${values[part]}` : part)).join('');
  return strings.reduce((all, part, i) => `${all}${values[i - 1]}${part}`);
}
export const word = text => texts?.[text] ?? text;
export const both = (italian, english) => (EN ? english : italian);
// The English article: a vector, an int.
export const an = text => (/^[aeiou]/i.test(text) ? 'an ' : 'a ') + text;
// Quotation marks around a name: «nome» and “name”.
export const OPEN = both('«', '“');
export const SHUT = both('»', '”');
export const quoted = text => OPEN + text + SHUT;
