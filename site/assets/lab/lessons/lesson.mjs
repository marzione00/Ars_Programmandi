// Lessons are Markdown files, so that a teacher can change or add them without touching the code. The
// format is described in docs/scrivere-le-lezioni.md; this module turns a file into data.
import { both, it } from '../../common/i18n.mjs';

const LABELS = new Set([
  'esempio',
  'uscita',
  'ingresso',
  'inizio',
  'soluzione',
  'sbagliata',
  'prova',
  'verifica',
  'suggerimento',
  'regola',
  'file',
  'registri',
]);
const FENCE = /^(`{3,})\s*([^\s`]*)[ \t]*(.*)$/;

// name="value" pairs after the label of a block; \n and \t inside the quotes are a new line and a tab.
export function attributes(text) {
  const out = {};
  for (const match of text.matchAll(/([\w-]+)(?:=("(?:\\.|[^"\\])*"|[^\s"]+))?/g))
    out[match[1]] =
      match[2] === undefined
        ? true
        : match[2][0] === '"'
          ? match[2].slice(1, -1).replace(/\\(n|t|"|\\)/g, (all, c) => ({ n: '\n', t: '\t' })[c] ?? c)
          : match[2];
  return out;
}
// Splits a text in prose and blocks; the prose stays Markdown.
export function parts(text) {
  const out = [];
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  let prose = [];
  const flush = () => {
    const source = prose.join('\n').trim();
    if (source) out.push({ kind: 'testo', text: source });
    prose = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const open = FENCE.exec(lines[i]);
    if (!open) {
      prose.push(lines[i]);
      continue;
    }
    const end = lines.findIndex((line, j) => j > i && line.trimEnd() === open[1]);
    if (end < 0) throw Error(it`Blocco non chiuso alla riga ` + (i + 1) + '.');
    const kind = LABELS.has(open[2]) ? open[2] : 'codice';
    if (
      open[2] &&
      kind === 'codice' &&
      /^[a-zà-ù]+$/.test(open[2]) &&
      !['text', 'python', 'cpp', 'java', 'asm', 'testo'].includes(open[2])
    )
      throw Error(it`Blocco sconosciuto: ` + open[2] + both(' (riga ', ' (line ') + (i + 1) + ').');
    flush();
    out.push({
      kind,
      text: lines.slice(i + 1, end).join('\n'),
      attributes: attributes(open[3]),
      line: i + 1,
    });
    i = end;
  }
  flush();
  return out;
}

// A lesson shared by several languages: what stands between «:::python java» and «:::» is only for them.
export function forLanguage(source, id) {
  const out = [];
  let chosen = true;
  let open = 0;
  let fence = '';
  source.split('\n').forEach((line, i) => {
    const mark = !fence && /^:::\s*([a-z ]*?)\s*$/.exec(line);
    const block = FENCE.exec(line);
    if (mark) {
      if ((mark[1] && open) || (!mark[1] && !open))
        throw Error(
          it`Parte per un linguaggio ` +
            (open ? it`dentro un’altra` : it`chiusa senza essere aperta`) +
            it` alla riga ` +
            (i + 1) +
            '.',
        );
      open = mark[1] ? i + 1 : 0;
      chosen = !open || mark[1].split(/\s+/).includes(id);
      return;
    }
    if (fence) {
      if (line.trimEnd() === fence) fence = '';
    } else if (block) {
      fence = block[1];
    }
    if (chosen) out.push(line);
  });
  if (open) throw Error(it`Parte per un linguaggio non chiusa, aperta alla riga ` + open + '.');
  return out.join('\n').replace(/\n{3,}/g, '\n\n');
}

const REGISTER = /^(?:r(?:[abcd]x|[sd]i|bp|sp|8|9|1[0-5])|x(?:[12]?\d|30))$/;
function exercise(title, body, language, position) {
  const [, name, id] = /^(.*?)\s*(?:\{#([\w-]+)\})?\s*$/.exec(title);
  const item = {
    id: id ?? String(position),
    title: name,
    text: [],
    start: '',
    solution: '',
    wrong: [],
    hints: [],
    rules: [],
    checks: [],
    files: {},
  };
  for (const part of parts(body)) {
    const a = part.attributes ?? {};
    if (
      part.kind === 'testo' ||
      part.kind === 'codice' ||
      part.kind === 'uscita' ||
      part.kind === 'ingresso'
    ) {
      item.text.push(part);
    } else if (part.kind === 'inizio') {
      item.start = part.text + '\n';
    } else if (part.kind === 'soluzione') {
      item.solution = part.text + '\n';
    } else if (part.kind === 'sbagliata') {
      item.wrong.push(part.text + '\n');
    } else if (part.kind === 'suggerimento') {
      item.hints.push(part.text);
    } else if (part.kind === 'file') {
      item.files[a.nome] = part.text + '\n';
    } else if (part.kind === 'regola') {
      const pattern = a.richiede ?? a.vieta;
      if (!pattern || !part.text) throw Error(name + it`: la regola richiede un’espressione e un messaggio.`);
      // Registers and instructions are the same in capital letters. ovunque: the rule also reads the texts
      // between quotes, where a result can be written by hand.
      item.rules.push({
        [a.richiede ? 'need' : 'forbid']: new RegExp(pattern, language.processor ? 'i' : ''),
        whole: Boolean(a.ovunque),
        message: part.text,
      });
    } else if (part.kind === 'prova' || part.kind === 'verifica') {
      const check = { label: a.nome ?? '', input: a.ingresso ?? '' };
      if (part.kind === 'verifica') {
        // The block is a second program that uses the one of the student; the output is an attribute.
        const file = a.file ?? language.checkFile ?? 'verifica.' + language.extensions[0];
        check.files = { [file]: (language.checkPrefix ?? '') + part.text + '\n' };
        check.entry = file;
        check.output = a.uscita;
        if (language.id === 'cpp') check.only = [file];
      } else if (part.text || a.uscita !== undefined) {
        check.output = a.uscita ?? part.text;
      }
      if (a.chiama) {
        check.call = a.chiama;
        check.registers = {};
        check.expect = {};
        for (const [key, value] of Object.entries(a)) {
          if (REGISTER.test(key)) check.registers[key] = BigInt(value);
          else if (key.startsWith('atteso-')) check.expect[key.slice(7)] = BigInt(value);
        }
      } else {
        for (const [key, value] of Object.entries(a))
          if (key.startsWith('atteso-')) (check.expect ??= {})[key.slice(7)] = BigInt(value);
      }
      if (a.codice !== undefined) check.exit = Number(a.codice);
      item.checks.push(check);
    } else {
      throw Error(name + it`: il blocco ` + part.kind + it` non può stare in un esercizio.`);
    }
  }
  if (!item.solution || !item.checks.length)
    throw Error(name + it`: servono una soluzione e almeno una prova.`);
  return item;
}

// The heading of a file, and the text that is left.
function heading(source, id) {
  source = forLanguage(source.replace(/\r\n?/g, '\n'), id);
  const head = /^---\n([\s\S]*?)\n---\n/.exec(source);
  if (!head) throw Error(it`Manca l’intestazione.`);
  const info = Object.fromEntries(
    head[1]
      .split('\n')
      .map(line => /^(\w+):\s*(.*)$/.exec(line))
      .filter(Boolean)
      .map(m => [m[1], m[2]]),
  );
  if (!info.titolo) throw Error(it`Manca il titolo.`);
  return { title: info.titolo, goal: info.obiettivo ?? '', text: source.slice(head[0].length) };
}
const PARTS = ['testo', 'codice', 'esempio', 'uscita', 'ingresso', 'registri', 'file'];
export function readLesson(source, language, id) {
  const { title, goal, text } = heading(source, language.id);
  const sections = text.split(/^## Esercizio: /m);
  const body = parts(sections[0]);
  for (const part of body)
    if (!PARTS.includes(part.kind))
      throw Error(it`Il blocco ` + part.kind + it` appartiene a un esercizio (riga ` + part.line + ').');
  return {
    id,
    title,
    goal,
    body,
    exercises: sections.slice(1).map((section, i) => {
      const end = section.indexOf('\n');
      return exercise(section.slice(0, end).trim(), section.slice(end + 1), language, i + 1);
    }),
  };
}
// Lines like "rax = 12": the registers at the end of an example in assembly.
const registers = text =>
  Object.fromEntries(
    text
      .split('\n')
      .filter(Boolean)
      .map(line => {
        const [, name, value] = /^(\w+) = (-?\w+)$/.exec(line) ?? [];
        if (!name) throw Error(it`Registro non leggibile: ` + line);
        return [name, BigInt(value)];
      }),
  );
// Examples of a lesson, each with the input and output that follow it in the text.
export function examples(lesson) {
  const out = [];
  lesson.body.forEach((part, i) => {
    if (part.kind !== 'esempio') return;
    const item = {
      code: part.text + '\n',
      input: '',
      output: null,
      registers: null,
      attributes: part.attributes,
      files: {},
    };
    for (const next of lesson.body.slice(i + 1)) {
      if (next.kind === 'ingresso') item.input = next.text + '\n';
      else if (next.kind === 'uscita') item.output = next.text;
      else if (next.kind === 'registri') item.registers = registers(next.text);
      else break;
    }
    for (const file of lesson.body)
      if (file.kind === 'file') item.files[file.attributes.nome] = file.text + '\n';
    out.push(item);
  });
  return out;
}
// A theme of the collection of examples: each one begins with «## Title {#name}» and has a sentence, one
// program and what it writes. The result can take the place of a lesson when a program is opened.
export function readCollection(source, language, id) {
  const { title, goal, text } = heading(source, language.id);
  const [before, ...sections] = text.split(/^## /m);
  const names = new Set();
  if (before.trim()) throw Error(it`Prima del primo esempio non deve esserci testo.`);
  const items = sections.map((section, k) => {
    const end = section.indexOf('\n');
    const found = /^(.+?)\s*\{#([a-z0-9-]+)\}$/.exec(section.slice(0, end).trim());
    if (!found || names.has(found[2]))
      throw Error(it`Il titolo dell’esempio ${k + 1} deve avere un nome proprio, come {#nome}.`);
    names.add(found[2]);
    const body = parts(section.slice(end + 1));
    const odd = body.find(part => !PARTS.includes(part.kind));
    const programs = examples({ body });
    if (odd || programs.length !== 1 || body[0]?.kind !== 'testo')
      throw Error(it`${found[1]}: servono una frase e un solo programma.`);
    return {
      ...programs[0],
      id: found[2],
      title: found[1],
      text: body[0].text,
      shown: body.filter(({ kind }) => ['ingresso', 'uscita', 'registri'].includes(kind)),
    };
  });
  if (!items.length) throw Error(it`La raccolta è vuota.`);
  return { id, title, goal, collection: true, items };
}
