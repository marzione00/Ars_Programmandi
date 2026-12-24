// Writes the English pages, en/*.html, from the Italian ones: node tools/english_pages.mjs
// The structure of a page is written once, in the Italian file. Here every piece of text and every attribute that is
// read by a person is replaced with its translation in tools/english_pages.json, and the addresses take account
// of the folder. A piece without a translation stops the program. After it: tools/verify_release.py --refresh.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const root = new URL('../site/', import.meta.url);
const MANIFEST = 'manifest.webmanifest';
export const PAGES = {
  'index.html': 'en/index.html',
  'lab.html': 'en/lab.html',
  'r.html': 'en/r.html',
  'crediti.html': 'en/credits.html',
};
const INLINE = /^<\/?(?:a|strong|em|code|kbd|span|b|i|abbr|br|time|var|small)\b/;
const READ = /\b(aria-label|title|alt|placeholder|content|label)="([^"]*)"/g;
const WORDS = /[A-Za-zÀ-ÿ]{2}/;

// The pieces of a page: tags, and runs of text with the inline tags inside them. Where the text is all inside elements,
// as in the links of a menu, the pieces are those of each element.
export function pieces(html) {
  const tokens = html.match(
    /<!--[\s\S]*?-->|<(?:script|style|svg)\b[\s\S]*?<\/(?:script|style|svg)>|<[^>]*>|[^<]+/g,
  );
  const out = [];
  let run = [];
  const plain = token => !token.startsWith('<');
  const opens = token => /^<[a-z]/.test(token) && !/^<br/.test(token);
  // Where the element that begins at from ends.
  const close = (list, from) => {
    let level = 0;
    for (let k = from; k < list.length; k++) {
      if (opens(list[k])) level++;
      else if (list[k].startsWith('</') && !--level) return k;
    }
    return -1;
  };
  const divide = list => {
    let said = false;
    for (let k = 0; k < list.length; k++) {
      if (plain(list[k]) && /\S/.test(list[k])) {
        said = true;
      } else if (opens(list[k])) {
        const end = close(list, k);
        if (end < 0) {
          k++;
          continue;
        }
        k = end;
      }
    }
    if (said) {
      out.push({ text: list.join(''), said });
      return;
    }
    for (let k = 0; k < list.length; k++) {
      const end = opens(list[k]) ? close(list, k) : -1;
      out.push({ text: list[k] });
      if (end > 0) {
        divide(list.slice(k + 1, end));
        out.push({ text: list[end] });
        k = end;
      }
    }
  };
  const flush = () => {
    // A tag without its other half, because a block is inside it, separates the run.
    let from = 0;
    for (let k = 0; k < run.length; k++) {
      if (run[k].startsWith('</') || (opens(run[k]) && close(run, k) < 0)) {
        divide(run.slice(from, k));
        out.push({ text: run[k] });
        from = k + 1;
      } else if (opens(run[k])) {
        k = close(run, k);
      }
    }
    divide(run.slice(from));
    run = [];
  };
  for (const token of tokens) {
    if (plain(token) || INLINE.test(token)) {
      run.push(token);
    } else {
      flush();
      out.push({ text: token });
    }
  }
  flush();
  return out;
}
const spoken = text => WORDS.test(text.replace(/<[^>]*>/g, ''));
export function translate(html, page, words, missing = new Set()) {
  const say = text => {
    const [, before, inside, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
    if (!spoken(inside)) return text;
    const found = inside.startsWith('versione ') ? inside.replace('versione', 'version') : words[inside];
    if (found === undefined) {
      missing.add(inside);
      return text;
    }
    return before + found + after;
  };
  const attributes = tag =>
    /^<(?:meta|link|script|html)\b/.test(tag) && !/name="description"/.test(tag)
      ? tag
      : tag.replace(READ, (whole, name, value) => (WORDS.test(value) ? `${name}="${say(value)}"` : whole));
  const inside = text => text.replace(/<[a-z][^>]*>/g, attributes);
  // The line that leads here from the Italian page is of no use.
  const made = pieces(html.replace(/ *<p id="english".*<\/p>\n/, ''))
    .map(({ text, said }) => {
      if (text.startsWith('<!--') || /^<(?:script|style)\b/.test(text)) return text;
      return said ? say(text.replace(/<[a-z][^>]*>/g, tag => tag)) : inside(text);
    })
    .join('');
  // The addresses: the files of the site are one folder up, the pages in English are beside.
  return made
    .replace('<html lang="it">', '<html lang="en">')
    .replace(/\b(href|src)="(assets\/[^"]*)"/g, '$1="../$2"')
    .replaceAll('href="crediti.html"', 'href="credits.html"')
    .replaceAll('lab.html?linguaggio=', 'lab.html?language=')
    .replaceAll('&amp;sezione=', '&amp;section=')
    .replaceAll('/deed.it"', '/deed.en"')
    .replace(
      /<a\b[^>]*\bid="tongue"[^>]*>[^<]*<\/a>/,
      `<a class="tongue" id="tongue" href="../${page === 'index.html' ? '' : page}" hreflang="it" lang="it" title="Italiano">IT</a>`,
    )
    .replace(
      /(<link rel="alternate" hreflang="it" href=")[^"]*(">\s*<link rel="alternate" hreflang="en" href=")[^"]*(">)/,
      `$1../${page === 'index.html' ? '' : page}$2${PAGES[page].slice(3).replace('index.html', './')}$3`,
    );
}
export function manifest() {
  const { id, start_url, scope, name, ...rest } = JSON.parse(readFileSync(new URL(MANIFEST, root), 'utf8'));
  return (
    JSON.stringify(
      {
        id,
        name,
        ...rest,
        lang: 'en',
        start_url,
        scope,
        icons: rest.icons.map(icon => ({ ...icon, src: '../' + icon.src })),
      },
      null,
      2,
    ) + '\n'
  );
}
const WORDS_FILE = new URL('english_pages.json', import.meta.url);
export const english = (page, missing) =>
  translate(
    readFileSync(new URL(page, root), 'utf8'),
    page,
    JSON.parse(readFileSync(WORDS_FILE, 'utf8')),
    missing,
  );
if (import.meta.url === `file://${process.argv[1]}`) {
  const missing = new Set();
  const made = Object.entries(PAGES).map(([page, target]) => [target, english(page, missing)]);
  if (missing.size) {
    console.log([...missing].join('\n§ '));
    console.error(missing.size + ' pezzi senza traduzione');
    process.exit(1);
  }
  mkdirSync(new URL('en/', root), { recursive: true });
  for (const [target, text] of made) writeFileSync(new URL(target, root), text);
  writeFileSync(new URL('en/' + MANIFEST, root), manifest());
}
