// The pages that the site publishes: the same author and licence everywhere, the same strict policy, and no
// other document. Everything outside site/ stays in the repository. A page without the policy would run its scripts next to the projects saved in the browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, existsSync } from 'node:fs';
import { ROOT, SITE, read } from '../support/files.mjs';
import { PAGES as ENGLISH, english, manifest } from '../../tools/english_pages.mjs';
import { written } from '../../tools/version.mjs';

const PAGES = [
  'aggiorna.html',
  'crediti.html',
  'en/credits.html',
  'en/index.html',
  'en/lab.html',
  'en/r.html',
  'index.html',
  'lab.html',
  'r.html',
];
const inEnglish = page => page.startsWith('en/');
const VERSION = /'(\d+\.\d+\.\d+)'/.exec(read('sw.js'))[1];
const files = (root, folder = '') =>
  readdirSync(new URL(folder || '.', root), { withFileTypes: true }).flatMap(item =>
    item.name === '.git' || item.name === '__pycache__' || item.name === 'node_modules'
      ? []
      : item.isDirectory()
        ? files(root, folder + item.name + '/')
        : [folder + item.name],
  );
const all = files(SITE);
const project = files(ROOT);
const policy = html =>
  Object.fromEntries(
    /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/
      .exec(html)[1]
      .split(';')
      .map(part => part.trim().split(/\s+/))
      .map(([name, ...values]) => [name, values]),
  );

test('nessun documento oltre alle cinque pagine del laboratorio e alle quattro in inglese', () => {
  assert.deepEqual(
    all.filter(name => /\.(?:x?html?|xht|xml|mht|svgz|pdf|swf)$/i.test(name)),
    PAGES,
  );
  for (const name of all.filter(name => /\.svg$/i.test(name)))
    assert.doesNotMatch(
      read(name),
      /<script|\son\w+\s*=|<foreignObject|javascript:|https?:\/\/(?!www\.w3\.org|github\.com\/marzione00\/)/i,
      name,
    );
});
test('ogni pagina ha la politica più stretta che le basta', () => {
  for (const page of PAGES) {
    const html = read(page);
    const rules = policy(html);
    const engines = {
      'lab.html': ["'self'", "'wasm-unsafe-eval'"],
      'r.html': ["'self'", "'wasm-unsafe-eval'"],
    }[page.replace('en/', '')] ?? ["'self'"];
    assert.deepEqual(rules['default-src'], ["'none'"], page);
    assert.deepEqual(rules['script-src'], engines, page);
    assert.deepEqual(rules['style-src'], ["'self'"], page);
    assert.deepEqual(rules['base-uri'], ["'none'"], page);
    assert.deepEqual(rules['form-action'], ["'none'"], page);
    assert.deepEqual(rules['require-trusted-types-for'], ["'script'"], page);
    assert.deepEqual(rules['trusted-types'], ['default'], page);
    assert.deepEqual(
      rules['connect-src'],
      {
        'lab.html': ["'self'", 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/'],
        'r.html': ["'self'", 'https://repo.r-wasm.org'],
      }[page.replace('en/', '')] ?? ["'self'"],
      page,
    );
    assert.ok(
      html.indexOf('Content-Security-Policy') < html.search(/<(?:script|link|style)\b/),
      page + ': la politica precede ogni risorsa',
    );
    assert.match(html, /<meta name="referrer" content="no-referrer">/, page);
    assert.doesNotMatch(html, /<style\b|\sstyle=|\son\w+=|<iframe|<object|<embed|<base\b/i, page);
    for (const [, address] of html.matchAll(
      /<(?:script|link rel="(?:stylesheet|icon|manifest|apple-touch-icon)"|img)\b[^>]*?\b(?:src|href)="([^"]+)"/g,
    ))
      assert.doesNotMatch(address, /^(?:[a-z]+:|\/\/)/i, page + ': ' + address);
    for (const [tag] of html.matchAll(/<script\b[^>]*>[^<]/g))
      assert.fail(page + ': script nel testo ' + tag);
    for (const [tag] of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g))
      assert.match(tag, /rel="[^"]*noopener/, page);
    assert.match(
      html,
      inEnglish(page)
        ? /<script src="\.\.\/assets\/common\/guard\.js[^>]*>/
        : /<script src="assets\/common\/guard\.js[^>]*>/,
      page,
    );
  }
});
test('nessun dato riservato e nessun indirizzo inatteso nel codice', () => {
  const secret =
    /gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY|xox[baprs]-[\w-]{10,}|AIza[\w-]{35}|sk-[A-Za-z0-9]{32,}/;
  for (const name of project.filter(
    name =>
      !name.startsWith('site/vendor/') &&
      /\.(?:mjs|js|py|R|json|md|html|css|yml|toml|cff|webmanifest|txt)$/.test(name),
  ))
    assert.doesNotMatch(read(name), secret, name);
  const known =
    /^https?:\/\/(?:www\.w3\.org|creativecommons\.org|marzione00\.github\.io|www\.mdctopologicalmanifolds\.it$|github\.com|cdn\.jsdelivr\.net\/pyodide|repo\.r-wasm\.org|docs\.r-wasm\.org|cran\.r-project\.org|esempio\.|unapproved\.invalid|laboratorio\.invalid|[\w.]*example\.|local|127\.|www\.npmjs\.com|pypi\.org|github\.io)/;
  for (const name of all.filter(name => /^assets\/.*\.m?js$/.test(name)))
    for (const [address] of read(name).matchAll(/https?:\/\/[\w.-]+[^\s'"`)]*/g))
      assert.match(address, known, name);
});
test('autore e licenza sono gli stessi in ogni pagina e in ogni documento', () => {
  for (const page of PAGES) {
    const html = read(page);
    const foot = /<footer class="signature[^"]*">([\s\S]*?)<\/footer>/.exec(html);
    assert.ok(foot, page);
    assert.match(
      foot[1].replace(/<[^>]+>/g, ''),
      inEnglish(page)
        ? /^\s*Marzio De Corato · License CC BY-NC-SA 4\.0/
        : /^\s*Marzio De Corato · Licenza CC BY-NC-SA 4\.0/,
      page,
    );
    assert.match(html, /<meta name="author" content="Marzio De Corato">/, page);
    assert.match(
      html,
      /<link rel="license" href="https:\/\/creativecommons\.org\/licenses\/by-nc-sa\/4\.0\/">/,
      page,
    );
  }
  assert.match(read('LICENSE'), /^Attribution-NonCommercial-ShareAlike 4\.0 International/);
  for (const name of ['docs/licenza.md', 'README.md', 'crediti.html'])
    assert.match(read(name), /CC BY-NC-SA 4\.0/, name);
  const citation = read('CITATION.cff');
  assert.match(citation, /license: CC-BY-NC-SA-4\.0/);
  assert.match(citation, new RegExp('version: ' + VERSION.replaceAll('.', '\\.')));
  assert.match(read('README.md'), new RegExp('^# Ars Programmandi ' + VERSION.replaceAll('.', '\\.')));
  const reuse = read('REUSE.toml');
  for (const id of new Set(
    [...reuse.matchAll(/SPDX-License-Identifier = "([^"]+)"/g)].flatMap(([, text]) =>
      text.split(/ (?:AND|OR|WITH) /),
    ),
  ))
    assert.ok(existsSync(new URL('LICENSES/' + id + '.txt', ROOT)), id);
  for (const [, , path] of [
    ...read('crediti.html').matchAll(
      /href="https:\/\/github\.com\/marzione00\/Ars_Programmandi\/(blob|tree)\/main\/([^"#]+)"/g,
    ),
  ])
    assert.ok(existsSync(new URL(path, ROOT)), path);
});
// The numbers on the first page and in the README are those of the contents.
test('le quantità dichiarate sono quelle dei contenuti', () => {
  const count = folder => JSON.parse(read(folder + '/indice.json'));
  const home = read('index.html');
  const words = { 8: 'Otto', 21: 'Ventuno' };
  const programs = Object.fromEntries(
    ['r', 'python', 'cpp', 'java', 'assembly', 'arm'].map(id => [
      id,
      count('content/it/examples/' + id).reduce((sum, { esempi }) => sum + esempi.length, 0),
    ]),
  );
  const total = Object.values(programs).reduce((a, b) => a + b);
  assert.ok(
    home.includes(
      `<p>${words[count('content/it/lessons/calcolatore').length]} lezioni comuni ai sei laboratori`,
    ),
  );
  assert.ok(home.includes(`<p>${words[count('content/it/lessons/sicurezza').length]} lezioni sugli errori`));
  assert.ok(
    home.includes(`<p>${total} programmi divisi per tema`) &&
      read('README.md').includes(`${total} programmi`),
  );
  for (const [id, name] of [
    ['python', 'Python'],
    ['r', 'R'],
    ['cpp', 'C++'],
    ['java', 'Java'],
    ['assembly', 'assembly x86'],
    ['arm', 'assembly ARM'],
  ])
    assert.ok(home.includes(`${programs[id]} in ${name}`), name);
});
// The English pages are written from the Italian ones: same structure, same scripts, nothing left to translate.
test('le pagine in inglese sono quelle ricavate dalle pagine italiane', () => {
  const same = html => html.replace(/ integrity="[^"]*"/g, '');
  for (const [page, target] of Object.entries(ENGLISH)) {
    const missing = new Set();
    assert.equal(same(read(target)), same(english(page, missing)), target + ': node tools/english_pages.mjs');
    assert.deepEqual([...missing], [], page);
    assert.match(read(target), /^<!doctype html>\n<html lang="en">/i);
    assert.match(read(page), /<html lang="it">/);
    // Each page leads to the other one, for who reads and for the search engines.
    const [here, there] = [read(page), read(target)].map(html => [
      /<link rel="alternate" hreflang="it" href="([^"]+)">\s*<link rel="alternate" hreflang="en" href="([^"]+)">/
        .exec(html)
        .slice(1),
      /<a class="tongue" id="tongue" href="([^"]+)"/.exec(html)[1],
    ]);
    const at = (address, from) =>
      new URL(address, 'https://lab.example/Ars_Programmandi/' + from).pathname.replace(/index\.html$/, '');
    assert.deepEqual(
      here[0].map(address => at(address, page)),
      there[0].map(address => at(address, target)),
      page,
    );
    assert.equal(at(here[1], page), at(target, ''), page);
    assert.equal(at(there[1], target), at(page, ''), target);
    for (const [, address] of read(target).matchAll(/\b(?:src|href)="(?![a-z]+:|#)([^"#?]+)/g))
      assert.ok(existsSync(new URL(address, new URL(target, SITE))), target + ': ' + address);
  }
  assert.equal(read('en/manifest.webmanifest'), manifest());
});
// What the project says about itself: links between the documents lead somewhere, and the site is only site/.
test('ogni collegamento fra i documenti porta a un file che esiste', () => {
  for (const name of project.filter(
    name =>
      /^(?:README\.md|\.github\/|docs\/(?!collaudo\/storico\/)).*(?:\.md)?$/.test(name) &&
      name.endsWith('.md'),
  )) {
    for (const [, address] of read(name)
      .replace(/```[\s\S]*?```/g, '')
      .matchAll(/\]\((?![a-z]+:|#)([^)#]+)/g))
      assert.ok(existsSync(new URL(address, new URL(name, ROOT))), name + ': ' + address);
  }
  const publish = read('.github/workflows/pubblica.yml');
  assert.match(publish, /path: site\n/);
  assert.deepEqual(
    readdirSync(ROOT)
      .filter(name => !['.git', '.pytest_cache', '.ruff_cache', '.claude', 'node_modules'].includes(name))
      .sort(),
    [
      '.clang-format',
      '.editorconfig',
      '.git-blame-ignore-revs',
      '.github',
      '.gitignore',
      '.prettierignore',
      '.prettierrc.json',
      'CITATION.cff',
      'LICENSE',
      'LICENSES',
      'README.md',
      'REUSE.toml',
      'air.toml',
      'docs',
      'eslint.config.mjs',
      'package-lock.json',
      'package.json',
      'pyproject.toml',
      'site',
      'tests',
      'tools',
    ],
  );
});
test('il numero di versione è lo stesso in ogni file', () => {
  const [[, version], ...others] = written();
  for (const [file, number] of others)
    assert.equal(number, version, file + ': node tools/version.mjs ' + version);
  assert.ok(read('docs/cronologia.md').includes(`\n## ${version}\n`), 'manca la voce nella cronologia');
});
