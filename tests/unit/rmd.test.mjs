import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import {
  parseRmd,
  chunkParts,
  chunkInfo,
  cellsFromRmd,
  rmdFromCells,
  chunkHead,
  headInner,
  cellHead,
  validHead,
  rmdName,
  defaultYaml,
  yamlTitle,
  RMD_EXT,
  MAX_RMD_CELL,
  MAX_RMD_CELLS,
} from '../../site/assets/bench/rmd.mjs';
import { cleanIde } from '../../site/assets/bench/record.mjs';

const dir = new URL('../fixtures/', import.meta.url);
const fixtures = readdirSync(dir)
  .filter(name => RMD_EXT.test(name))
  .sort()
  .map(name => [name, readFileSync(new URL(name, dir), 'utf8')]);
const fixture = name => fixtures.find(([n]) => n === name)[1];
const roundTrip = text => {
  const { cells, eol } = cellsFromRmd(text);
  return rmdFromCells(cells, { eol });
};
const variants = text => [
  ['LF', text],
  ['CRLF', text.replace(/\n/g, '\r\n')],
  ['BOM', '﻿' + text],
  [
    'EOL misti',
    text
      .split('\n')
      .map((line, i) => line + (i % 3 ? '\n' : '\r\n'))
      .join(''),
  ],
];
const rCells = text => cellsFromRmd(text).cells.filter(cell => cell.type === 'r');

test('fixtures exist and cover R Markdown and Quarto', () => {
  assert.deepEqual(
    fixtures.map(([name]) => name),
    ['casi-limite.Rmd', 'notebook-base.Rmd', 'quarto-opzioni.qmd'],
  );
});

test('segments concatenate to the original text in every variant', () => {
  for (const [name, text] of fixtures) {
    for (const [label, value] of variants(text)) {
      assert.equal(
        parseRmd(value)
          .map(segment => segment.raw)
          .join(''),
        value,
        `${name} ${label}`,
      );
    }
  }
});

test('an unedited document is written back byte for byte', () => {
  for (const [name, text] of fixtures) {
    for (const [label, value] of variants(text)) {
      assert.equal(roundTrip(value), value, `${name} ${label}`);
    }
  }
  for (const text of [
    '',
    '\n',
    'solo testo',
    '---\ntitle: x\n---',
    '---\ntitle: x\n---\nTesto attaccato\n',
    '```{r}\n1\n```',
    '---\nnon chiuso\n',
  ]) {
    assert.equal(roundTrip(text), text, JSON.stringify(text));
  }
});

test('the round trip survives notebook validation and storage as JSON', () => {
  for (const [name, text] of fixtures) {
    for (const [label, value] of variants(text)) {
      const { cells, eol } = cellsFromRmd(value);
      const stored = JSON.parse(JSON.stringify(cleanIde({ cells, doc: { name, eol } })));
      assert.equal(rmdFromCells(cleanIde(stored).cells, { eol: stored.doc.eol }), value, `${name} ${label}`);
      assert.equal(stored.doc.name, name);
    }
  }
});

test('R Markdown notebook: header, chunks, labels and options', () => {
  const { cells, eol } = cellsFromRmd(fixture('notebook-base.Rmd'));
  assert.equal(eol, '\n');
  assert.equal(cells[0].yaml, true);
  assert.equal(cells[0].source.split('\n')[0], '---');
  assert.equal(yamlTitle(cells), 'Granulometria di un campione di sabbia');
  const chunks = cells.filter(cell => cell.type === 'r');
  assert.deepEqual(
    chunks.map(cell => chunkInfo(cell).label),
    ['setup', 'dati', 'istogramma', '', 'non-eseguito'],
  );
  assert.equal(chunkInfo(chunks[0]).include, false);
  assert.equal(chunkInfo(chunks[2]).echo, false);
  assert.equal(chunkInfo(chunks[2]).options['fig.width'], '6');
  assert.equal(chunkInfo(chunks[4]).eval, false);
  assert.equal(chunkInfo(chunks[1]).eval, true);
  assert.equal(
    chunks[1].source,
    'diametro_mm <- rlnorm(100, meanlog = log(0.5), sdlog = 0.4)\nsummary(diametro_mm)',
  );
  // Inline R code and tables stay in the prose.
  assert.ok(
    cells.some(cell => cell.type === 'text' && cell.source.includes('`r round(median(diametro_mm), 3)`')),
  );
});

test('Quarto document: hash-pipe options; other engines and quoted chunks are prose', () => {
  const chunks = rCells(fixture('quarto-opzioni.qmd'));
  assert.equal(chunks.length, 3);
  const first = chunkInfo(chunks[0]);
  assert.equal(first.label, 'fig-dispersione');
  assert.equal(first.echo, false);
  assert.equal(first.options['fig.cap'], '"Consumo e peso"');
  assert.equal(chunkInfo(chunks[1]).eval, false);
  assert.match(chunks[2].source, /^coef\(/);
  const prose = cellsFromRmd(fixture('quarto-opzioni.qmd'))
    .cells.filter(cell => cell.type === 'text')
    .map(cell => cell.source)
    .join('\n');
  for (const kept of ['```{python}', '```{{r}}', '````markdown', 'questo non è un chunk'])
    assert.ok(prose.includes(kept), kept);
});

test('edge cases: indentation, quotes, empty chunks, unterminated fence', () => {
  const chunks = rCells(fixture('casi-limite.Rmd'));
  assert.deepEqual(
    chunks.map(cell => chunkInfo(cell).label),
    ['', 'maiuscolo', 'rientrato', 'citato', 'vuoto', 'riga-vuota'],
  );
  assert.equal(chunks[2].source, 'z <- c(1, 2,\n       3)\n\nmean(z)');
  assert.equal(chunks[3].source, 'z * 2');
  assert.equal(chunks[4].source, '');
  assert.equal(chunkParts(chunks[2].raw).prefix, '    ');
  assert.ok(!chunks.some(cell => cell.source.includes('senza chiusura')));
});

test('editing one chunk changes that chunk only', () => {
  const text = fixture('notebook-base.Rmd');
  const { cells, eol } = cellsFromRmd(text);
  const target = cells.find(cell => cell.type === 'r' && chunkInfo(cell).label === 'dati');
  const before = target.source;
  target.source = 'diametro_mm <- runif(100)';
  assert.equal(rmdFromCells(cells, { eol }), text.replace(before, 'diametro_mm <- runif(100)'));
  target.source = before;
  assert.equal(rmdFromCells(cells, { eol }), text);
});

test('editing prose keeps a blank line before the next chunk and nothing else moves', () => {
  const text = fixture('notebook-base.Rmd');
  const { cells, eol } = cellsFromRmd(text);
  const last = cells.at(-1);
  assert.equal(last.source, 'Fine del notebook.');
  last.source = 'Fine.';
  assert.equal(rmdFromCells(cells, { eol }), text.replace('Fine del notebook.\n', 'Fine.\n'));
});

test('an edited indented or quoted chunk keeps its prefix; CRLF is preserved', () => {
  const text = fixture('casi-limite.Rmd');
  const { cells, eol } = cellsFromRmd(text);
  cells.find(cell => cell.type === 'r' && chunkInfo(cell).label === 'rientrato').source =
    'mean(1:3)\nsd(1:3)';
  cells.find(cell => cell.type === 'r' && chunkInfo(cell).label === 'citato').source = 'z / 2';
  const out = rmdFromCells(cells, { eol });
  assert.ok(out.includes('    ```{r rientrato}\n    mean(1:3)\n    sd(1:3)\n    ```\n'));
  assert.ok(out.includes('> ```{r citato}\n> z / 2\n> ```\n'));
  const windows = cellsFromRmd(fixture('notebook-base.Rmd').replace(/\n/g, '\r\n'));
  assert.equal(windows.eol, '\r\n');
  windows.cells.find(cell => cell.type === 'r').source = 'a <- 1\nb <- 2';
  const crlf = rmdFromCells(windows.cells, { eol: windows.eol });
  assert.ok(crlf.includes('```{r setup, include=FALSE}\r\na <- 1\r\nb <- 2\r\n```\r\n'));
  assert.ok(!/[^\r]\n/.test(crlf));
});

test('chunk header: editing, validation and effect on the document', () => {
  const text = fixture('notebook-base.Rmd');
  const { cells, eol } = cellsFromRmd(text);
  const target = cells.find(cell => cell.type === 'r' && chunkInfo(cell).label === 'dati');
  assert.equal(headInner(cellHead(target)), 'r dati');
  target.head = chunkHead('r dati, echo=FALSE', cellHead(target));
  assert.equal(chunkInfo(target).echo, false);
  assert.equal(rmdFromCells(cells, { eol }), text.replace('```{r dati}', '```{r dati, echo=FALSE}'));
  assert.equal(chunkHead(' r ', '    ````{r x}'), '    ````{r}');
  assert.equal(chunkHead('r, eval=FALSE'), '```{r, eval=FALSE}');
  for (const bad of ['python', 'r}\n```', 'r `x`', 'rr', '', 'r {x}'])
    assert.throws(() => chunkHead(bad), bad);
  assert.equal(validHead('```{r}'), true);
  for (const bad of ['```r', '~~~{r}', '```{r}\n1', '{r}', 5, undefined])
    assert.equal(validHead(bad), false, String(bad));
  assert.equal(cellHead({ type: 'r', source: '', head: 'not a head' }), '```{r}');
});

test('options: literal values only, comparison operators are not assignments', () => {
  const info = head => chunkInfo({ type: 'r', source: '', head });
  assert.equal(info('```{r, eval=F}').eval, false);
  assert.equal(info('```{r, eval = FALSE , echo = TRUE}').echo, true);
  assert.equal(info('```{r, eval = nrow(x) == 0}').eval, true);
  assert.equal(info('```{r grafico, fig.cap="a, b", include=FALSE}').options['fig.cap'], '"a, b"');
  assert.equal(info('```{r grafico, fig.cap="a, b", include=FALSE}').include, false);
  assert.equal(info('```{r label="tabella"}').label, 'tabella');
  assert.equal(
    chunkInfo({ type: 'r', source: '#| eval: false\n#| label: x\ny <- 1\n#| echo: false' }).eval,
    false,
  );
  assert.equal(chunkInfo({ type: 'r', source: 'y <- 1\n#| eval: false' }).eval, true);
});

test('notebook without a file becomes a document RStudio opens as a notebook', () => {
  const cells = [
    { type: 'text', source: '# Titolo\n' },
    { type: 'r', source: 'x <- 1\n', output: '[1] 1' },
    { type: 'r', source: '' },
    { type: 'text', source: 'Fine' },
  ];
  const header = (title, quarto) => ({ type: 'text', yaml: true, source: defaultYaml(title, quarto) });
  const text = rmdFromCells([header('Prova "uno"'), ...cells]);
  assert.equal(
    text,
    '---\ntitle: "Prova \\"uno\\""\noutput: html_notebook\n---\n\n# Titolo\n\n\n```{r}\nx <- 1\n```\n\n```{r}\n```\n\nFine\n',
  );
  assert.ok(!text.includes('[1] 1'));
  const back = cellsFromRmd(text).cells;
  assert.deepEqual(
    back.map(cell => cell.source),
    ['---\ntitle: "Prova \\"uno\\""\noutput: html_notebook\n---', '# Titolo', 'x <- 1', '', 'Fine'],
  );
  assert.equal(roundTrip(text), text);
  assert.ok(
    rmdFromCells([header('Q', true), ...cells], { eol: '\r\n' }).startsWith(
      '---\r\ntitle: "Q"\r\nformat: html\r\n---\r\n\r\n# Titolo',
    ),
  );
  assert.equal(defaultYaml('a\nb'), '---\ntitle: "a b"\noutput: html_notebook\n---');
  assert.equal(rmdFromCells([]), '');
});

test('structure edits: inserted, deleted and reordered cells stay well formed', () => {
  const { cells, eol } = cellsFromRmd('Primo.\n```{r a}\n1\n```\nSecondo.\n\n```{r b}\n2\n```\n');
  const [first, a, second, b] = cells;
  // Deleting the chunk between two paragraphs must not merge them.
  assert.equal(rmdFromCells([first, second, b], { eol }), 'Primo.\n\nSecondo.\n\n```{r b}\n2\n```\n');
  assert.equal(rmdFromCells([b, a, first], { eol }), '```{r b}\n2\n```\n```{r a}\n1\n```\nPrimo.\n');
  const inserted = rmdFromCells([first, { type: 'r', source: 'nuovo()' }, a, second, b], { eol });
  assert.equal(inserted, 'Primo.\n```{r}\nnuovo()\n```\n\n```{r a}\n1\n```\nSecondo.\n\n```{r b}\n2\n```\n');
  assert.equal(rCells(inserted).length, 3);
  // Code that contains a fence line gets a longer fence instead of closing the chunk early.
  const tricky = rmdFromCells([{ type: 'r', source: 'x <- 1\n```\ny <- 2' }], {});
  assert.equal(tricky, '````{r}\nx <- 1\n```\ny <- 2\n````\n');
  assert.deepEqual(
    rCells(tricky).map(cell => cell.source),
    ['x <- 1\n```\ny <- 2'],
  );
});

test('limits: long prose is split at blank lines, oversized input is refused', () => {
  const paragraph = 'parola '.repeat(1000).trim() + '\n\n';
  const long = paragraph.repeat(12) + '```{r}\n1\n```\n';
  const { cells } = cellsFromRmd(long);
  assert.ok(cells.filter(cell => cell.type === 'text').length >= 2);
  assert.ok(cells.every(cell => cell.source.length <= MAX_RMD_CELL));
  assert.equal(roundTrip(long), long);
  assert.throws(() => cellsFromRmd('x'.repeat(MAX_RMD_CELL + 1)), /righe vuote/);
  assert.throws(() => cellsFromRmd('```{r}\n' + 'x\n'.repeat(30000) + '```\n'), /chunk/);
  assert.throws(() => cellsFromRmd('a\0b'));
  assert.throws(() => cellsFromRmd('x'.repeat(500001)));
  assert.throws(() => cellsFromRmd('```{r}\n1\n```\ntesto\n'.repeat(MAX_RMD_CELLS / 2 + 1)), /sezioni/);
  assert.equal(cellsFromRmd('```{r}\n1\n```\ntesto\n'.repeat(MAX_RMD_CELLS / 2)).cells.length, MAX_RMD_CELLS);
});

test('file names and titles', () => {
  for (const name of ['analisi.Rmd', 'lezioni/m01.qmd', 'a.RMD', 'b.Qmd'])
    assert.equal(rmdName(' ' + name + ' '), name);
  for (const bad of ['analisi.R', 'analisi.md', 'b.Rmarkdown', 'rmd', '', null])
    assert.throws(() => rmdName(bad));
  assert.equal(yamlTitle([{ type: 'text', yaml: true, source: "---\ntitle: 'Uno'\n---" }]), 'Uno');
  assert.equal(yamlTitle([{ type: 'text', source: 'title: no' }]), undefined);
  const title = source => yamlTitle([{ type: 'text', yaml: true, source }]);
  assert.equal(
    title('---\r\ntitle: "L\'analisi: \\"più\\" città\\u0021"\r\n---'),
    'L\'analisi: "più" città!',
  );
  assert.equal(title("---\ntitle: 'L''analisi'\n---"), "L'analisi");
  assert.equal(
    title('---\ntitle: >\n  Un titolo ripiegato\n\n  su due righe\nauthor: X\n---'),
    'Un titolo ripiegato su due righe',
  );
  assert.equal(title('---\ntitle: |-\n  Riga uno\n  Riga due\n---'), 'Riga uno Riga due');
  for (const empty of ['---\ntitle: ""\n---', '---\ntitle: >\nauthor: X\n---', '---\nauthor: X\n---'])
    assert.equal(title(empty), undefined);
});

// Deterministic generator: many shapes of document, same guarantee.
function generator(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = list => list[Math.floor(next() * list.length)];
  const prose = [
    'Testo semplice.',
    '# Titolo',
    'Riga con spazi finali.  ',
    'Codice `r 1 + 1` in linea.',
    '- voce',
    '> citazione',
    '$$x^2$$',
    '',
    '',
    '   ',
    '---',
    'a | b',
    '~~~',
    '~~~',
  ];
  const heads = [
    '```{r}',
    '```{r, echo=FALSE}',
    '```{r etichetta, fig.width=5}',
    '````{r}',
    '  ```{r rientro}',
    '> ```{r}',
    '```{R}',
    '```{python}',
    '```r',
    '```{{r}}',
    '```',
  ];
  const code = ['x <- 1', '', '#| eval: false', 'plot(x)', '  y <- x', '# commento ``` interno'];
  return () => {
    const lines = [];
    if (next() < 0.4) lines.push('---', 'title: "t"', pick(['---', '...']));
    const blocks = 1 + Math.floor(next() * 8);
    for (let b = 0; b < blocks; b++) {
      if (next() < 0.55) {
        for (let n = Math.floor(next() * 4); n >= 0; n--) lines.push(pick(prose));
      } else {
        const head = pick(heads);
        const prefix = /^[ >]*/.exec(head)[0];
        const fence = /`+/.exec(head)[0];
        lines.push(head);
        for (let n = Math.floor(next() * 4); n > 0; n--) lines.push(prefix + pick(code));
        if (next() < 0.9) lines.push(prefix + fence + pick(['', '', '  ']));
        for (let n = Math.floor(next() * 3); n > 0; n--) lines.push('');
      }
    }
    const eol = pick(['\n', '\n', '\r\n']);
    return lines.join(eol) + pick(['', eol, eol + eol]);
  };
}

test('generated documents: 2000 shapes read and written without change', () => {
  const make = generator(20261212);
  let chunks = 0;
  for (let i = 0; i < 2000; i++) {
    const text = make();
    assert.equal(
      parseRmd(text)
        .map(segment => segment.raw)
        .join(''),
      text,
      JSON.stringify(text),
    );
    assert.equal(roundTrip(text), text, JSON.stringify(text));
    const { cells } = cellsFromRmd(text);
    for (const cell of cells.filter(c => c.type === 'r')) {
      chunks++;
      assert.equal(validHead(cellHead(cell)), true);
      assert.notEqual(chunkParts(cell.raw), null);
    }
    // Every R chunk found is a real one: regenerating all of them still yields the same chunks.
    const touched = cells.map(cell => (cell.type === 'r' ? { ...cell, head: cellHead(cell) + ' ' } : cell));
    assert.deepEqual(
      rCells(rmdFromCells(touched, {})).map(cell => cell.source),
      cells.filter(c => c.type === 'r').map(c => c.source),
      JSON.stringify(text),
    );
  }
  assert.ok(chunks > 1000, `only ${chunks} chunks generated`);
});

test('option names taken from a document cannot reach object prototypes', () => {
  const text =
    '```{r trappola, __proto__=1, constructor=2, toString=3, eval=FALSE}\n#| hasOwnProperty: 4\n#| __proto__: 5\nx <- 1\n```\n';
  const info = chunkInfo(cellsFromRmd(text).cells.find(cell => cell.type === 'r'));
  assert.equal(Object.getPrototypeOf(info.options), null);
  assert.deepEqual(Object.keys(info.options).sort(), [
    '__proto__',
    'constructor',
    'eval',
    'hasOwnProperty',
    'toString',
  ]);
  assert.equal(info.options.__proto__, '5');
  assert.equal(info.label, 'trappola');
  assert.equal(info.eval, false);
  assert.equal({}.constructor, Object);
  assert.equal(Object.prototype.eval, undefined);
});
