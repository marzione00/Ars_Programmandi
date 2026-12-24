import { test } from 'node:test';
import assert from 'node:assert/strict';
import { csvReferences } from '../../site/assets/bench/csv-references.mjs';
import { cellsFromRmd } from '../../site/assets/bench/rmd.mjs';

const r = source => ({ type: 'r', source });
const refs = (...code) => csvReferences(code.map(r));

test('CSV readers, namespaces and named arguments yield unique notebook-relative paths in order', () => {
  assert.deepEqual(
    refs(
      'utils::read.csv("./dati/campioni.csv"); read.csv2("dati/campioni.csv")',
      'read.table(header = TRUE, file = "tabella.csv", sep = ";")',
      'read.delim("delimitato.CSV"); readr::read_csv("tracce.csv")',
      'read_csv2(file="densità #2.csv"); data.table::fread("dati/serie.csv")',
      'read.csv("tracce.csv"); fread(input="riga.csv")',
    ),
    [
      'dati/campioni.csv',
      'tabella.csv',
      'delimitato.CSV',
      'tracce.csv',
      'densità #2.csv',
      'dati/serie.csv',
      'riga.csv',
    ],
  );
});

test('file.path, literal assignments and aliases survive cell boundaries and multiline calls', () => {
  assert.deepEqual(
    refs(
      'cartella = "dati"\npercorso <-\n file.path(cartella, # cartella del modulo\n "stazioni.csv")',
      'alias <- percorso\nregistro <- read.csv(\n file = alias, na.strings = c("", "NA")\n)',
      "read_csv(base::file.path('dati','prove','misure.csv'))",
      'percorso <- scegli()\nread.csv(percorso)',
    ),
    ['dati/stazioni.csv', 'dati/prove/misure.csv'],
  );
});

test('Markdown, disabled chunks, comments, strings and output are not input references', () => {
  const text = [
    'Leggere `read.csv("testo.csv")`',
    '```{r, eval=FALSE}',
    'read.csv("disabilitato.csv")',
    '```',
    '```{r}',
    '# read.csv("commento.csv")',
    's <- \'read.csv("stringa.csv")\'',
    's <- r"(read.csv("testo.csv"))"',
    'read.csv("valido.csv")',
    '```',
    '```{python}',
    'read.csv("python.csv")',
    '```',
  ].join('\n');
  const { cells } = cellsFromRmd(text);
  cells[0].output = 'read.csv("output.csv")';
  assert.deepEqual(csvReferences(cells), ['valido.csv']);
});

test('default paths in a local reader have local scope and exported tables read back need no upload', () => {
  assert.deepEqual(
    refs(
      'p <- "altro.csv"\nleggi <- function(p = "dati/fossili.csv") {\n read.csv(p, sep = ";")\n}',
      'read.csv(p)\na <- file.path("risultati","analisi.csv")\nwrite.csv(dati,a,row.names=FALSE)',
      'write.csv(x=dati,file="registro.csv")\nread.csv(a); read.csv("registro.csv")',
      'write.csv(dati, "altro.csv")',
    ),
    ['dati/fossili.csv', 'altro.csv'],
  );
});

test('no absolute paths, traversal, reserved files, commands, guessed names or non-CSV data', () => {
  const unsafe = [
    '../a.csv',
    './../a.csv',
    'dati/../a.csv',
    '/tmp/a.csv',
    '~/a.csv',
    '~utente/a.csv',
    'C:/a.csv',
    'https://esempio.it/a.csv',
    'dati\\\\a.csv',
    '.lab-r-manifest.json/a.csv',
    'NUL.csv',
    'a.csv.zip',
    'x.txt',
    'a.csv?1',
    'x\\na.csv',
  ];
  assert.deepEqual(
    refs(
      ...unsafe.map(path => 'read.csv("' + path + '")'),
      'read.csv(file.path("..","a.csv"))',
      'read.csv(paste0("nome",".csv"))',
      'fread(cmd="echo file.csv")',
      'write.csv(dati, "output.csv")',
      'messaggio("test.csv"); read.csv2("incerto.csv" + x)',
      'obj$read.csv("metodo.csv")',
    ),
    [],
  );
});

test('incomplete expressions and excessive nesting are ignored without disturbing later cells', () => {
  assert.deepEqual(
    refs(
      'read.csv("troncato.csv"',
      '('.repeat(5000) + 'read.csv("nested.csv")' + ')'.repeat(5000),
      'read.csv("fine.csv")',
    ),
    ['fine.csv'],
  );
});
