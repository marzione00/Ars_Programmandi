import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDE_FILE, cleanArchive, cleanIde, switchNotebook } from '../../site/assets/bench/record.mjs';
import { cellsFromRmd, rmdFromCells } from '../../site/assets/bench/rmd.mjs';
import { boundedText } from '../../site/assets/common/text.mjs';
import { checkProject } from '../../site/assets/bench/checks.mjs';
import { MANIFEST } from '../../site/assets/common/paths.mjs';
import { makeZip, readZip } from '../../site/assets/common/zip.mjs';

const bytes = s => new TextEncoder().encode(s);
const image =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0v8AAAAASUVORK5CYII=';
const a = 'A/campioni.Rmd';
const b = 'B/campioni.Rmd';
const c = 'lezione.qmd';
const original =
  '---\r\ntitle: "Misure"\r\n---\r\n\r\n## Massa\r\n\r\n' +
  '\x60\x60\x60{r dati, echo=TRUE}\r\nx <- 3\r\n\x60\x60\x60\r\n';
const second = '## Prova\n\n\x60\x60\x60{r}\n1+1\n\x60\x60\x60\n';
const draft = (name, cells = []) => ({ doc: { name, eol: '\n' }, cells });
const text = source => ({ type: 'text', source });

test('three notebooks share a project with an independent script, preserving edits, figures and CRLF', () => {
  const script = { name: 'esempio.R', code: 'x <- 1' };
  const first = switchNotebook(cleanIde({ tabs: [script] }), a, cellsFromRmd(original));
  assert.equal(first.drafts, undefined);
  Object.assign(first.cells.at(-1), {
    source: 'x <- 4',
    head: '\x60\x60\x60{r dati, echo=FALSE}',
    ran: true,
    stale: true,
    output: '[1] 4',
    images: [image],
  });
  first.cells[1].source = '## Peso';
  const parsed = cellsFromRmd(second);
  const two = switchNotebook(first, b, parsed);
  parsed.cells[0].source = 'unrelated';
  first.cells[0].source = 'unrelated';
  assert.equal(two.cells[0].source, '## Prova');
  assert.equal(two.drafts[0].cells[0].yaml, true);
  assert.notEqual(two.drafts[0].cells[0].source, 'unrelated');
  const three = switchNotebook(two, c, cellsFromRmd('Nuovo'));
  assert.deepEqual(
    three.drafts.map(d => d.doc.name),
    [a, b],
  );
  const restored = switchNotebook(cleanIde(JSON.parse(JSON.stringify(three))), a);
  assert.deepEqual(restored.tabs, [script]);
  assert.deepEqual(restored.doc, { name: a, eol: '\r\n' });
  assert.equal(
    rmdFromCells(restored.cells, restored.doc),
    original.replace('Massa', 'Peso').replace('TRUE', 'FALSE').replace('3', '4'),
  );
  assert.equal(restored.cells.at(-1).ran, true);
  assert.equal(restored.cells.at(-1).stale, true);
  assert.equal(restored.cells.at(-1).output, '[1] 4');
  assert.deepEqual(restored.cells.at(-1).images, [image]);
  restored.cells.at(-1).images.pop();
  assert.deepEqual(three.drafts[0].cells.at(-1).images, [image]);
  assert.equal(rmdFromCells(switchNotebook(restored, b).cells), second);
});

test('resuming a tab never reloads it, explicit incoming data replaces only its target', () => {
  const first = switchNotebook(cleanIde(), a, cellsFromRmd(original));
  first.cells.at(-1).source = 'x <- 7';
  const same = switchNotebook(first, a);
  assert.deepEqual(same, first);
  assert.notEqual(same.cells, first.cells);
  const activeReload = switchNotebook(first, a, cellsFromRmd(second));
  assert.equal(rmdFromCells(activeReload.cells), second);
  assert.equal(activeReload.drafts, undefined);
  const two = switchNotebook(first, b, cellsFromRmd(second));
  const reload = switchNotebook(two, a, cellsFromRmd('Nuovo'));
  assert.deepEqual(
    reload.drafts.map(d => d.doc.name),
    [b],
  );
  assert.equal(reload.cells[0].source, 'Nuovo');
  assert.equal(switchNotebook(two, a).cells.at(-1).source, 'x <- 7');
  assert.throws(() => switchNotebook(two, c), /Bozza/);
});

test('classic notebooks have one unnamed slot and named empty files survive switching', () => {
  const classic = cleanIde({ cells: [text('Appunti')] });
  const loaded = switchNotebook(classic, a, cellsFromRmd(''));
  assert.equal(loaded.drafts.length, 1);
  assert.equal(loaded.drafts[0].doc, undefined);
  const back = switchNotebook(loaded, null);
  assert.equal(back.doc, undefined);
  assert.deepEqual(back.cells, classic.cells);
  assert.equal(back.drafts[0].doc.name, a);
  assert.deepEqual(switchNotebook(back, a), loaded);
  assert.deepEqual(switchNotebook(switchNotebook(cleanIde(), a, cellsFromRmd('')), null).cells, []);
  assert.equal(
    switchNotebook(cleanIde({ ...loaded, drafts: [{ doc: null, cells: [text('nota')] }] }), null).cells[0]
      .source,
    'nota',
  );
});

test('project snapshots and ZIP backups keep independent notebook drafts and original file bytes', async () => {
  const script = { name: 'analisi.R', code: 'y <- 1' };
  const one = switchNotebook(cleanIde({ tabs: [script] }), a, cellsFromRmd(original));
  one.cells[1].source = 'Nota privata';
  const state = { ...script, packages: [] };
  const files = [
    [script.name, bytes(script.code)],
    [a, bytes(original)],
    [b, bytes(second)],
  ];
  const archive = cleanArchive({ state, files, ide: switchNotebook(one, b, cellsFromRmd(second)) });
  const manifest = {
    format: 'Lab_R',
    version: 1,
    activeScript: script.name,
    ideFile: IDE_FILE,
    packages: [],
  };
  const zip = makeZip([
    ...archive.files,
    [IDE_FILE, bytes(JSON.stringify(archive.ide))],
    [MANIFEST, bytes(JSON.stringify(manifest))],
  ]);
  const restored = checkProject(readZip(await zip.arrayBuffer()));
  assert.deepEqual(restored.files.get(a), bytes(original));
  const metadata = cleanIde(JSON.parse(new TextDecoder().decode(restored.metadata)));
  assert.equal(switchNotebook(metadata, a).cells[1].source, 'Nota privata');
  assert.equal(rmdFromCells(metadata.cells), second);
});

test('reject invalid, duplicate, nested and cyclic drafts without changing the prior notebook', () => {
  const initial = switchNotebook(cleanIde(), a, cellsFromRmd(original));
  const snapshot = structuredClone(initial);
  const cyclic = draft(b);
  cyclic.drafts = [cyclic];
  for (const entry of [
    null,
    {},
    [],
    draft('../bad.Rmd'),
    draft('bad.R'),
    draft(a),
    draft(a.toUpperCase()),
    cyclic,
    draft(b, [{ type: 'html', source: '1' }]),
    draft(b, [{ ...text('t'), raw: 'x'.repeat(60001) }]),
    draft(b, [{ type: 'r', source: 'x', head: 'bad' }]),
    draft(b, [{ ...text('t'), output: 'x'.repeat(12001) }]),
    draft(b, [{ type: 'r', source: 'plot(x)', images: ['https://example.org/a.png'] }]),
  ]) {
    assert.throws(() => cleanIde({ ...initial, drafts: [entry] }));
  }
  assert.throws(() => cleanIde({ ...initial, drafts: [{ cells: [] }, { cells: [] }] }));
  assert.throws(() => cleanIde({ ...initial, drafts: {} }));
  for (const bad of ['../x.Rmd', 'x.R', 'dati.csv', undefined, 42])
    assert.throws(() => switchNotebook(initial, bad, cellsFromRmd('x')));
  assert.throws(() => switchNotebook(initial, b, { cells: [text('x'.repeat(50001))] }));
  assert.deepEqual(initial, snapshot);
});

test('per-document limits apply separately, too many tabs never silently evict an older one', () => {
  const cells = Array.from({ length: 200 }, () => text('x'));
  const two = switchNotebook(switchNotebook(cleanIde(), a, { cells }), b, { cells });
  assert.equal(two.cells.length, 200);
  assert.equal(two.drafts[0].cells.length, 200);
  assert.throws(() => switchNotebook(two, c, { cells: [...cells, text('x')] }));
  const full = cleanIde({
    doc: { name: a },
    cells: [],
    drafts: Array.from({ length: 23 }, (_, i) => draft(i + '.Rmd')),
  });
  assert.equal(switchNotebook(full, '1.Rmd').drafts.length, 23);
  assert.throws(() => switchNotebook(full, b, { cells: [] }), /chiudi/);
  assert.equal(full.drafts.length, 23);
});

test('cumulative ZIP limit counts UTF-8 bytes and preserves existing output markers', () => {
  const cells = Array.from({ length: 10 }, () => text('岩'.repeat(50000)));
  cells[0].output = boundedText('x'.repeat(12001), 12000);
  const base = cleanIde({
    doc: { name: a },
    cells,
    drafts: Array.from({ length: 5 }, (_, i) => draft(i + '.Rmd', cells)),
  });
  assert.equal(switchNotebook(base, '0.Rmd').cells[0].output, cells[0].output);
  assert.ok(bytes(JSON.stringify(base)).length < 9 * 1048576);
  assert.throws(() => switchNotebook(base, b, { cells }), /9 MiB.*chiudi/);
  assert.equal(base.drafts.length, 5);
});
