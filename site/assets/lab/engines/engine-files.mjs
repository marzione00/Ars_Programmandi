// The files that an engine reads as text: the recorders and the sessions, each in the language of its laboratory.
// They are written in Italian. When the page is in English, the pieces of code below take the place of the Italian
// ones before the engine reads the file. Each of them is there exactly as many times as it says, and a test checks it.
import { EN, it } from '../../common/i18n.mjs';

const WORDS = {
  'r/observe.R': [
    [`return('funzione')`, `return('function')`],
    [`paste0('oggetto ', class(v)[1L])`, `paste0(class(v)[1L], ' object')`],
    [`paste0('tabella ', nrow(v)`, `paste0('table ', nrow(v)`],
    [`paste0('matrice ', nrow(v)`, `paste0('matrix ', nrow(v)`],
    [`paste0('lista di ', length(v))`, `paste0('list of ', length(v))`],
    [`paste0(tipo(v), ' vuoto')`, `paste0('empty ', tipo(v))`],
    [`'fattore'`, `'factor'`],
    [`'vettore di date'`, `'date vector'`],
    [`'vettore numerico'`, `'numeric vector'`],
    [`'vettore di interi'`, `'integer vector'`],
    [`'vettore di testi'`, `'text vector'`],
    [`'vettore logico'`, `'logical vector'`],
    [`'vettore'`, `'vector'`],
    [`"valore calcolato"`, `"computed value"`],
    [`'ambiente globale'`, `'global environment'`],
    [`"campi","oggetto"`, `"campi","object"`],
    [`if (tabella) 'tabella ' else 'matrice '`, `if (tabella) 'table ' else 'matrix '`],
    [
      `'campi',
            'lista'`,
      `'campi',
            'list'`,
    ],
  ],
  'r/session.R': [
    [`paste0('colonne: '`, `paste0('columns: '`],
    [`detta('Errore'`, `detta('Error'`],
    [`detta('Avviso'`, `detta('Warning'`],
    [
      `paste0('Errore: il pacchetto ', manca, ' non \\u00e8 installato.')`,
      `paste0('Error: the package ', manca, ' is not installed.')`,
    ],
    [`'valore calcolato'`, `'computed value'`],
    [`'funzione'`, `'function'`],
  ],
  'python/observe.py': [
    [
      `f'intero di {int(int.bit_length(value) * 0.30103) + 1} cifre circa'`,
      `f'integer of about {int(int.bit_length(value) * 0.30103) + 1} digits'`,
    ],
    [`'classe ' + about`, `'class ' + about`],
    [`return 'funzione'\n`, `return 'function'\n`],
    [
      `'metodo' if kind is types.MethodType else 'funzione di Python'`,
      `'method' if kind is types.MethodType else 'Python function'`,
    ],
    [`(list, 'lista')`, `(list, 'list')`],
    [`(tuple, 'tupla')`, `(tuple, 'tuple')`],
    [`(collections.deque, 'coda')`, `(collections.deque, 'queue')`],
    [`(set, 'insieme')`, `(set, 'set')`],
    [`(frozenset, 'insieme')`, `(frozenset, 'set')`],
    [`(dict, 'dizionario')`, `(dict, 'dictionary')`],
    [`else 'programma'`, `else 'program'`],
  ],
  'python/lab.py': [
    [
      `le coroutine aspettano tutte: nessuna può andare avanti`,
      `all the coroutines are waiting: none of them can go on`,
    ],
    [`return 'classe', '', ''`, `return 'class', '', ''`],
    [`return 'funzione', '',`, `return 'function', '',`],
  ],
  'python/bytecode.py': [[`f'riga {lines`, `f'line {lines`]],
  'java/observe.java': [
    [`return "funzione"`, `return "function"`],
    [`equals("funzione")`, `equals("function")`],
    [`"classe anonima"`, `"anonymous class"`],
    [`row("messaggio"`, `row("message"`, 2],
    [`row("testo"`, `row("text"`],
    [`row("chiave"`, `row("key"`],
    [`row("valore"`, `row("value"`, 3],
    [`"stato" : "valore"`, `"state" : "value"`],
  ],
  'cpp/observe.h': [
    [`"una funzione"`, `"a function"`, 2],
    [`"vuoto"`, `"empty"`, 2],
    [`"vuota"`, `"empty"`],
    [`"reale"`, `"real"`],
    [`"immaginaria"`, `"imaginary"`],
    [`"membro"`, `"member"`],
    [`"riuscito"`, `"successful"`],
    [`"errore"`, `"error"`],
  ],
};
export const worded = (name, text, english = EN) =>
  english
    ? (WORDS[name] ?? []).reduce((made, [italian, words, times = 1]) => {
        const pieces = made.split(italian);
        if (pieces.length !== times + 1) throw Error(name + ': ' + italian);
        return pieces.join(words);
      }, text)
    : text;
export const NAMES = Object.keys(WORDS);

/** The text of a file of an engine, such as 'python/lab.py'. */
export async function engineFile(name) {
  const answer = await fetch(new URL(name, import.meta.url));
  if (!answer.ok) throw Error(it`File del motore non raggiungibile: ` + name);
  return worded(name, await answer.text());
}
