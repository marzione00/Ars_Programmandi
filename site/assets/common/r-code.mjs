// Reading R code without running it: words, statements, questions to the keyboard, indentation.
import { it } from './i18n.mjs';
import { rQuote } from './webr.mjs';

export function selectedCode(value, start, end) {
  if (start !== end) return value.slice(start, end);
  const a = start === 0 ? 0 : value.lastIndexOf('\n', start - 1) + 1;
  let b = value.indexOf('\n', start);
  if (b < 0) b = value.length;
  return value.slice(a, b);
}
export function tokenize(code) {
  const out = [];
  // Consume every identifier once. Requiring a following '(' inside this
  // alternative made long plain identifiers trigger quadratic backtracking.
  const re =
    /(#[^\n]*|"(?:\\[\s\S]|[^"\\])*"?|'(?:\\[\s\S]|[^'\\])*'?|`(?:\\[\s\S]|[^`\\])*`?|\b(?:0x[0-9a-fA-F]+|(?:\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?L?)\b|[A-Za-z.][A-Za-z0-9._]*|%[^%\n]*%|<<-|<-|->>|->|\|>|:::{0,1}|==|!=|<=|>=|&&|\|\||[+*/^~$=<>!&|:-])/g;
  const keyword =
    /^(if|else|for|while|repeat|function|in|next|break|TRUE|FALSE|NULL|NA(?:_integer_|_real_|_complex_|_character_)?|NaN|Inf)$/;
  let pos = 0;
  for (const match of code.matchAll(re)) {
    if (match.index > pos) out.push(['', code.slice(pos, match.index)]);
    const text = match[0];
    let kind = 'operator';
    if (text[0] === '#') {
      kind = 'comment';
    } else if (/^['"`]/.test(text)) {
      kind = 'string';
    } else if (/^\d/.test(text)) {
      kind = 'number';
    } else if (keyword.test(text)) {
      kind = 'keyword';
    } else if (/^[A-Za-z.]/.test(text)) {
      let next = match.index + text.length;
      while (next < code.length && /\s/.test(code[next])) next++;
      kind = code[next] === '(' ? 'function' : '';
    }
    out.push([kind, text]);
    pos = match.index + text.length;
  }
  if (pos < code.length) out.push(['', code.slice(pos)]);
  return out;
}

const INDENT = '  ';
// The whole lines touched by a selection, moved one level right or left. Returns the range to replace,
// its new text and the selection that keeps the same lines selected; null when nothing changes.
export function indentLines(value, start, end, outdent = false, indent = INDENT) {
  const from = value.lastIndexOf('\n', start - 1) + 1;
  // A selection that stops at the beginning of a line does not include that line.
  const last = end > start && value[end - 1] === '\n' ? end - 1 : end;
  const newline = value.indexOf('\n', last);
  const to = newline < 0 ? value.length : newline;
  const lines = value.slice(from, to).split('\n');
  const text = lines
    .map(line =>
      outdent
        ? line.replace(/^(?: +|\t)/, space => (space === '\t' ? '' : space.slice(indent.length)))
        : line && indent + line,
    )
    .join('\n');
  return text === value.slice(from, to) ? null : { from, to, text, start: from, end: from + text.length };
}

// A closing brace typed on an empty line goes under the line that opened the block. When the brace the editor
// had added is already on the next line, the cursor moves past it. Returns the range to replace, its text
// and the position of the cursor; null when the brace is an ordinary character.
export function closeBrace(value, at) {
  const from = value.lastIndexOf('\n', at - 1) + 1;
  if (!from || value.slice(from, at).trim()) return null;
  const code = value.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#[^\n]*|\/\/[^\n]*/g, text =>
    ' '.repeat(text.length),
  );
  const count = mark => code.split(mark).length;
  const next = /^[ \t]*\n[ \t]*\}/.exec(value.slice(at));
  if (next && count('{') <= count('}'))
    return { from: from - 1, to: at, text: '', cursor: from - 1 + next[0].length };
  let open = from;
  let depth = 1;
  while (depth && --open >= 0) depth += code[open] === '}' ? 1 : code[open] === '{' ? -1 : 0;
  if (depth) return null;
  const indent = /^[ \t]*/.exec(value.slice(value.lastIndexOf('\n', open) + 1))[0];
  return { from, to: at, text: indent + '}', cursor: from + indent.length + 1 };
}

// Lines of the statement at the cursor and line of the next one, found by the parser of R. When the code
// has an error further down, parse(n = k) still gives the statements that come before it.
const STATEMENT = `function(code,line) {
  attempt <- function(text,n=-1L) tryCatch(parse(text=text,n=n,keep.source=TRUE),error=function(e) e)
  spans <- function(parsed,offset=0L) {
    refs <- lapply(utils::getSrcref(parsed),as.integer)
    if (!length(refs)) return(matrix(integer(),0,2))
    offset+cbind(vapply(refs,\`[\`,1L,1L),vapply(refs,\`[\`,1L,3L))
  }
  answer <- function(from,to,following,state) c(from,to,following,state)
  lines <- strsplit(paste0(code,"\\n"),"\\n",fixed=TRUE)[[1]]; n <- length(lines)
  blank <- function(i) i<=n && grepl("^\\\\s*(#.*)?$",lines[i])
  whole <- attempt(lines); state <- "ok"
  if (!inherits(whole,"error")) at <- spans(whole) else {
    low <- 0L; high <- n
    while (low<high) {
      k <- (low+high+1L)%/%2L; part <- attempt(lines,k)
      if (inherits(part,"error")) high <- k-1L else {
        if (length(part)<k) high <- length(part)
        low <- min(k,length(part))
      }
    }
    at <- if (low>0L) spans(attempt(lines,low)) else matrix(integer(),0,2)
    done <- if (nrow(at)) max(at[,2]) else 0L
    if (line>done) {
      from <- line; while (blank(from)) from <- from+1L
      bad <- done+1L; while (blank(bad)) bad <- bad+1L
      if (from>n) return(answer(0,0,n,"end"))
      part <- attempt(lines[from:n],1L)
      if (from<=bad || inherits(part,"error") || !length(part)) return(answer(from,from,from,"error"))
      at <- spans(part,from-1L); state <- "after-error"
    }
  }
  hit <- which(at[,1]<=line & at[,2]>=line)
  if (!length(hit)) {
    hit <- which(at[,1]>line)
    if (!length(hit)) return(answer(0,0,n,"end"))
    hit <- hit[1]
  }
  first <- min(at[hit,1]); last <- max(at[hit,2])
  repeat {
    touching <- which(at[,1]<=last & at[,2]>=first)
    a <- min(at[touching,1]); b <- max(at[touching,2])
    if (a==first && b==last) break
    first <- a; last <- b
  }
  following <- last+1L; while (following<n && blank(following)) following <- following+1L
  answer(first,last,min(following,n),state)
}`;
export function statementExpression(code, line) {
  return `base::as.character((${STATEMENT})(${rQuote(code)},${Number(line)}L))`;
}
// {from,to,next,state}: 1-based lines; state is ok, end (nothing to run), error or after-error.
export function parseStatement(rows) {
  if (!Array.isArray(rows) || rows.length !== 4 || !['ok', 'end', 'error', 'after-error'].includes(rows[3]))
    throw Error(it`Risposta del parser non valida.`);
  const [from, to, next] = rows.slice(0, 3).map(Number);
  if (![from, to, next].every(x => Number.isSafeInteger(x) && x >= 0) || from > to)
    throw Error(it`Risposta del parser non valida.`);
  return { from, to, next, state: rows[3] };
}

// Functions that wait for an answer: the engine returns at once, without asking.
const INPUT = new Set(['readline', 'readLines', 'scan', 'menu']);
export function inputCalls(code) {
  const parts = tokenize(code).filter(([kind, text]) => kind !== 'comment' && !(kind === '' && !text.trim()));
  const found = new Set();
  parts.forEach(([kind, text], i) => {
    if (kind !== 'function' || !INPUT.has(text)) return;
    // readLines() and scan() ask only when they read from the keyboard.
    if (text === 'readLines' || text === 'scan') {
      const rest = parts
        .slice(i + 1, i + 6)
        .map(part => part[1].trim())
        .join('');
      if (!/^\((?:\)|(?:file=)?(?:""|''|stdin\())/.test(rest)) return;
    }
    found.add(text + '()');
  });
  return [...found];
}
