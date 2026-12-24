// The number of the version, in every place where it is written: node tools/version.mjs 5.1.0
// The one that counts is in package.json. The service worker keeps the files of a version until the number changes, so a
// new publication needs a new number. After it: npm run refresh.
import { readFileSync, writeFileSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url);
/** Files and what comes before the number, exactly as many times as it is there. */
const PLACES = {
  'package.json': [/(?<="version": ")/],
  'CITATION.cff': [/(?<=^version: )/m],
  'README.md': [/(?<=^# Ars Programmandi )/m],
  'site/sw.js': [/(?<=const cacheName = prefix \+ ')/],
  'site/r.html': [/(?<=<p>versione )/],
  'site/aggiorna.html': [/(?<=guard\.js\?v=)/, /(?<=update\.js\?v=)/, /(?<=notebook=1&amp;v=)/],
  'tests/browser/upgrade.py': [/(?<=notebook=1&v=)/],
};
const NUMBER = '\\d+\\.\\d+\\.\\d+';

/** What is written in each place, as [file, number]; undefined where there is none. */
export const written = () =>
  Object.entries(PLACES).flatMap(([file, places]) => {
    const text = readFileSync(new URL(file, ROOT), 'utf8');
    return places.map(place => [file, new RegExp(place.source + NUMBER, place.flags).exec(text)?.[0]]);
  });

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const version = process.argv[2] ?? '';
  if (!new RegExp(`^${NUMBER}$`).test(version)) throw Error('Uso: node tools/version.mjs 5.1.0');
  for (const [file, places] of Object.entries(PLACES)) {
    const address = new URL(file, ROOT);
    let text = readFileSync(address, 'utf8');
    for (const place of places) text = text.replace(new RegExp(place.source + NUMBER, place.flags), version);
    writeFileSync(address, text);
  }
  console.log(`Versione ${version} in ${Object.keys(PLACES).length} file. Ora: npm run refresh`);
}
