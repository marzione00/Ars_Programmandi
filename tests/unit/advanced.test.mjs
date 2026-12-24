import { test } from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import {
  PROFILES,
  cleanArchive,
  cleanIde,
  cleanRegistry,
  validTitle,
} from '../../site/assets/bench/record.mjs';
import { catalogRows, cleanVersions } from '../../site/assets/bench/package-lists.mjs';
import { csvExport, importExpression } from '../../site/assets/bench/data-pages.mjs';
import { notebookHTML } from '../../site/assets/bench/notebook-report.mjs';
import { mathMarkup } from '../../site/assets/common/math.mjs';
import { hashBytes } from '../../site/assets/common/fingerprint.mjs';
const bytes = s => new TextEncoder().encode(s);
test('multi-script draft validation and state isolation', () => {
  const x = {
    title: 'Geologia',
    tabs: [
      { name: 'a.R', code: 'x <- 1' },
      { name: 'b.R', code: 'x <- 2' },
    ],
    cells: [{ type: 'r', source: '1+1', output: '[1] 2' }],
  };
  const y = cleanIde(x);
  y.tabs[0].code = '0';
  y.cells[0].source = '3';
  assert.equal(x.tabs[0].code, 'x <- 1');
  assert.equal(x.cells[0].source, '1+1');
});
test('duplicate and excessive script tabs rejected', () => {
  assert.throws(() =>
    cleanIde({
      tabs: [
        { name: 'a.R', code: '' },
        { name: 'A.r', code: '' },
      ],
    }),
  );
  assert.throws(() =>
    cleanIde({ tabs: Array.from({ length: 25 }, (_, i) => ({ name: `${i}.R`, code: '' })) }),
  );
});
test('notebook bounds and invalid types', () => {
  assert.throws(() => cleanIde({ cells: [{ type: 'html', source: 'x' }] }));
  assert.throws(() => cleanIde({ cells: Array.from({ length: 201 }, () => ({ type: 'r', source: 'x' })) }));
  assert.equal(
    cleanIde({ cells: Array.from({ length: 200 }, () => ({ type: 'r', source: 'x' })) }).cells.length,
    200,
  );
  assert.throws(() => cleanIde({ cells: [{ type: 'r', source: 'x'.repeat(50001) }] }));
});
test('notebook output bounded; preferences validated', () => {
  const x = cleanIde({
    layout: 'unsafe',
    font: 1,
    profile: 'constructor',
    cells: [{ type: 'r', source: 'x', output: 'a'.repeat(15000) }],
  });
  assert.equal(x.cells[0].output.length, 12000);
  assert.equal(x.profile, 'standard');
  assert.equal(x.font, 16);
  assert.equal(x.layout, 'auto');
});
test('registry validates stable ids and refuses collisions', () => {
  assert.equal(cleanRegistry()[0].id, 'initial');
  assert.throws(() => cleanRegistry([{ id: '../secret', title: 'x' }]));
  assert.throws(() =>
    cleanRegistry([
      { id: 'initial', title: 'x' },
      { id: 'initial', title: 'y' },
    ]),
  );
  assert.throws(() => validTitle('x\nX'));
});
test('project archive validation rejects traversal and wrong byte type', () => {
  const state = { name: 'a.R', code: 'x', packages: ['ggplot2'] };
  assert.throws(() => cleanArchive({ state, files: [['../x', bytes('1')]], ide: {} }));
  assert.throws(() => cleanArchive({ state, files: [['x', '1']], ide: {} }));
  const a = cleanArchive({ state, files: [['data/x.csv', bytes('x')]], ide: { title: 'A' } });
  assert.equal(a.files[0][0], 'data/x.csv');
});
test('catalog keeps only valid names and deduplicates entries', () => {
  const r = catalogRows([
    'ggplot2',
    '1',
    'R',
    'scales',
    'bad;name',
    '2',
    '',
    '',
    'ggplot2',
    '2',
    '',
    '',
    'sf',
    '1',
    '',
    '',
  ]);
  assert.deepEqual(
    r.map(p => p.name),
    ['ggplot2', 'sf'],
  );
  assert.throws(() => catalogRows(['x']));
});
test('catalog version record is metadata, not executable code', () => {
  const x = cleanVersions([
    { name: 'sf', version: '1.2', state: 'caricato' },
    { name: 'a;system', version: '2' },
  ]);
  assert.deepEqual(x, [{ name: 'sf', version: '1.2', state: 'caricato' }]);
});
test('CSV escaping and spreadsheet formula neutralization', () => {
  assert.equal(
    csvExport([['a,b', '"quote"', '-12.5', '=SUM(1,2)', '@x']]),
    '"a,b","""quote""","-12.5","\'=SUM(1,2)","\'@x"\r\n',
  );
});
test('CSV wizard rejects invalid paths and safely quotes user parameters', () => {
  assert.throws(() => importExpression('../x', ',', '.', true, 'UTF-8', 'NA'));
  assert.throws(() => importExpression('x.csv', ';DROP', '.', true, 'UTF-8', 'NA'));
  const code = importExpression('data/x.csv', ';', ',', true, 'UTF-8', 'NA");system("x');
  assert.match(code, /\/lab-r\/data\/x\.csv/);
  assert.match(code, /sep=";"/);
  assert.match(code, /dec=","/);
  assert.ok(code.includes('NA\\");system(\\"x'));
});
test('report and Markdown escape raw HTML, script and MathML injection', () => {
  const s = notebookHTML('<script>bad</script>', [
    { type: 'text', source: '# Heading\n<img src=x onerror=alert(1)>\n$\\frac{1}{2}$\n**bold**' },
    { type: 'r', source: '<script>evil</script>', output: '<iframe>' },
  ]);
  assert.ok(!s.includes('<script>'));
  assert.ok(!s.includes('<img '));
  assert.ok(s.includes('&lt;img'));
  assert.ok(s.includes('<mfrac>'));
  assert.ok(s.includes('<strong>bold</strong>'));
  assert.ok(s.includes('&lt;iframe&gt;'));
  assert.ok(s.includes("default-src 'none'"));
});
test('MathML supports fraction, square root, scripts and Greek; bounds malformed formula', () => {
  const x = mathMarkup('s=\\sqrt{\\frac{1}{n-1}\\sum_{i=1}^{n}(x_i-\\mu)^2}');
  assert.ok(x.includes('<msqrt>'));
  assert.ok(x.includes('<mfrac>'));
  assert.ok(x.includes('<msubsup>'));
  assert.ok(x.includes('μ'));
  assert.ok(!mathMarkup('<script>').includes('<script>'));
  assert.ok(mathMarkup('\\frac{1').includes('<code>'));
});
test('profile limits never exceed hard limits', () => {
  assert.equal(PROFILES.advanced.file, 32 * 1048576);
  assert.ok(PROFILES.lite.plots < PROFILES.advanced.plots);
  assert.ok(PROFILES.advanced.pixels <= 12000000);
});
test('SHA-256 reproducibility manifest uses cryptographic digest', async () => {
  if (!globalThis.crypto) globalThis.crypto = webcrypto;
  assert.equal(
    await hashBytes(bytes('abc')),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  );
});
test('R Markdown fields are validated: header flag, original text, chunk header and bound file', () => {
  const x = cleanIde({
    cells: [
      { type: 'text', yaml: true, source: '---\n---', raw: '---\n---\n\n' },
      { type: 'r', yaml: true, source: '1', raw: '```{r}\n1\n```\n', head: '```{r a}' },
      { type: 'r', source: '2', head: '<script>', raw: 5 },
      { type: 'text', source: 't', head: '```{r}', raw: 'a\0b' },
    ],
    doc: { name: 'lezioni/m01.Rmd', eol: '\r\n' },
  });
  assert.equal(x.cells[0].yaml, true);
  assert.equal(x.cells[0].raw, '---\n---\n\n');
  assert.equal(x.cells[1].yaml, undefined);
  assert.equal(x.cells[1].head, '```{r a}');
  assert.equal('head' in x.cells[2], false);
  assert.equal('raw' in x.cells[2], false);
  assert.equal('head' in x.cells[3], false);
  assert.equal('raw' in x.cells[3], false);
  assert.deepEqual(x.doc, { name: 'lezioni/m01.Rmd', eol: '\r\n' });
  for (const doc of [
    { name: '../x.Rmd' },
    { name: 'a.R' },
    { name: '.lab-r-manifest.json' },
    'a.Rmd',
    null,
    { name: 5 },
  ])
    assert.equal('doc' in cleanIde({ doc }), false);
  assert.equal(cleanIde({ doc: { name: 'a.qmd', eol: 'x' } }).doc.eol, '\n');
  assert.equal('doc' in cleanIde({}), false);
  assert.equal(
    cleanIde({ cells: [{ type: 'r', source: 'x', raw: 'y'.repeat(60001) }] }).cells[0].raw,
    undefined,
  );
  assert.throws(() =>
    cleanIde({
      cells: Array.from({ length: 11 }, () => ({ type: 'r', source: 'x', raw: 'y'.repeat(60000) })),
    }),
  );
});
test('report follows the document: YAML title, labels, echo and include', () => {
  const s = notebookHTML('Progetto', [
    { type: 'text', yaml: true, source: '---\ntitle: "Sabbie <b>"\n---' },
    { type: 'r', source: 'SEGRETO()', head: '```{r setup, include=FALSE}', output: 'NASCOSTO' },
    { type: 'r', source: 'plot(x)', head: '```{r grafico, echo=FALSE}', output: 'VISIBILE' },
    { type: 'r', source: '#| echo: false\nsummary(x)', output: 'RIEPILOGO' },
    { type: 'r', source: 'mean(x)', output: '[1] 3' },
  ]);
  assert.ok(s.includes('<h1>Sabbie &lt;b&gt;</h1>'));
  assert.ok(!s.includes('Progetto'));
  assert.ok(!s.includes('title:'));
  assert.ok(!s.includes('SEGRETO'));
  assert.ok(!s.includes('NASCOSTO'));
  assert.ok(!s.includes('plot(x)'));
  assert.ok(s.includes('VISIBILE'));
  assert.ok(s.includes('Codice R · grafico'));
  assert.ok(!s.includes('summary(x)'));
  assert.ok(s.includes('RIEPILOGO'));
  assert.ok(s.includes('<pre>mean(x)</pre>'));
  assert.ok(notebookHTML('Progetto', []).includes('<h1>Progetto</h1>'));
});
test('the symbols of a statistics lesson are shown as symbols', () => {
  const x = mathMarkup(
    'X \\sim \\mathcal{N}(\\mu,\\sigma^2), \\hat{\\beta} \\to \\beta, \\chi^2 \\le \\log n, x \\in A',
  );
  for (const text of ['∼', '→', 'χ', '≤', '∈', '<mtext>log</mtext>', '<mover>'])
    assert.ok(x.includes(text), text);
  assert.ok(!/sim|mathcal|chi|\\\\/.test(x), x);
});
