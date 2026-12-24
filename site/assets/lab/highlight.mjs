// Colours of the code: a list of patterns for each language, tried in order from the current position.
const word = list => new RegExp('\\b(?:' + list.split(' ').join('|') + ')\\b', 'y');
const NUMBER =
  /\b(?:0[xX][\da-fA-F_']+|0[bB][01_']+|\d[\d_']*(?:\.[\d_']*)?(?:[eE][+-]?\d+)?)[uUlLfFdDjJ]*\b|\.\d+(?:[eE][+-]?\d+)?[fFdD]?/y;
const C_LIKE = [
  ['comment', /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y],
  ['string', /"(?:\\.|[^"\\\n])*\\?(?:"|(?=\n)|$)|'(?:\\.|[^'\\\n])*\\?(?:'|(?=\n)|$)/y],
];
const NAME = /[A-Za-z_$\u00c0-\u024f][\w$\u00c0-\u024f]*/y;
export const GRAMMARS = {
  python: [
    ['comment', /#[^\n]*/y],
    [
      'string',
      /(?:[rRbBuUfFtT]{0,2})(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\[\s\S]|[^"\\\n])*\\?(?:"|(?=\n)|$)|'(?:\\[\s\S]|[^'\\\n])*\\?(?:'|(?=\n)|$))/y,
    ],
    [
      'keyword',
      word(
        'and as assert async await break case class continue def del elif else except finally for from global if import in is lambda match nonlocal not or pass raise return try while with yield',
      ),
    ],
    ['constant', word('True False None self')],
    ['type', /@[A-Za-z_][\w.]*/y],
    ['number', NUMBER],
    ['function', /[A-Za-z_\u00c0-\u024f][\w\u00c0-\u024f]*(?=\s*\()/y],
    ['', NAME],
  ],
  cpp: [
    ...C_LIKE.slice(0, 1),
    ['type', /^[ \t]*#[ \t]*\w+(?:[ \t]*<[^>\n]*>)?/my],
    ['string', /R"(\w*)\([\s\S]*?\)\1"/y],
    C_LIKE[1],
    [
      'keyword',
      word(
        'alignas alignof auto break case catch class concept const consteval constexpr constinit const_cast continue co_await co_return co_yield decltype default delete do dynamic_cast else enum explicit export extern for friend goto if inline mutable namespace new noexcept operator private protected public register reinterpret_cast requires return sizeof static static_assert static_cast struct switch template this throw try typedef typeid typename union using virtual volatile while final override',
      ),
    ],
    [
      'type',
      word(
        'bool char char8_t char16_t char32_t double float int long short signed unsigned void wchar_t size_t string vector map set array',
      ),
    ],
    ['constant', word('true false nullptr NULL')],
    ['number', NUMBER],
    ['function', /[A-Za-z_]\w*(?=\s*\()/y],
    ['', NAME],
  ],
  java: [
    C_LIKE[0],
    ['string', /"""[\s\S]*?(?:"""|$)/y],
    C_LIKE[1],
    ['type', /@[A-Za-z_][\w.]*/y],
    [
      'keyword',
      word(
        'abstract assert break case catch class continue default do else enum exports extends final finally for if implements import instanceof interface module native new non-sealed package permits private protected public record return sealed static strictfp super switch synchronized this throw throws transient try var volatile when while yield',
      ),
    ],
    ['type', word('boolean byte char double float int long short void String Integer Double Object')],
    ['constant', word('true false null')],
    ['number', NUMBER],
    ['function', /[A-Za-z_$][\w$]*(?=\s*\()/y],
    ['', NAME],
  ],
  r: [
    ['comment', /#[^\n]*/y],
    ['string', /[rR]"(-*)\([\s\S]*?\)\1"|"(?:\\[\s\S]|[^"\\])*"?|'(?:\\[\s\S]|[^'\\])*'?/y],
    ['', /`[^`\n]*`?/y],
    ['keyword', /(?:if|else|for|while|repeat|function|in|next|break)(?![\w.])/y],
    ['constant', /(?:TRUE|FALSE|NULL|NA(?:_integer_|_real_|_character_)?|NaN|Inf)(?![\w.])/y],
    ['number', /(?:0x[\da-fA-F]+|\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)[Li]?/y],
    ['function', /[A-Za-z.\u00c0-\u024f][\w.\u00c0-\u024f]*(?=\s*\()/y],
    ['', /[A-Za-z.\u00c0-\u024f][\w.\u00c0-\u024f]*/y],
  ],
  assembly: [
    ['comment', /[;#][^\n]*|\/\/[^\n]*/y],
    [
      'string',
      /"(?:\\.|[^"\\\n])*\\?(?:"|(?=\n)|$)|'(?:\\.|[^'\\\n])*\\?(?:'|(?=\n)|$)|`(?:\\.|[^`\\\n])*\\?(?:`|(?=\n)|$)/y,
    ],
    ['function', /^[ \t]*[.\w$@?]+(?=:)/my],
    [
      'constant',
      /\b(?:[re]?(?:ax|bx|cx|dx|si|di|bp|sp)|[abcd][lh]|(?:si|di|bp|sp)l|r(?:8|9|1[0-5])[dwb]?|rip|[xy]mm\d+)\b/iy,
    ],
    [
      'type',
      /%(?:i?macro|endm(?:acro)?|rep|endrep|exitrep|if\w*|el(?:se|if)\w*|endif|[ix]?define|assign|undef|include)\b|\b(?:section|segment|global|globl|extern|default|bits|equ|times|d[bwdq]|res[bwdq]|byte|word|dword|qword|ptr|rel|offset)\b|\.(?:text|data|bss|rodata|section|globa?l|intel_syntax|byte|word|short|long|int|quad|ascii|asciz|string|zero|skip|space|equ|set|align|balign|p2align|float|double|macro|endm|rept|irpc?|endr|if\w*|else|endif|include|comm|fill)\b/iy,
    ],
    ['number', /\b(?:0x[\da-f_]+|\d+\.\d*(?:e[+-]?\d+)?|[\da-f]+h|0b[01_]+|[01]+b|\d[\d_]*)\b/iy],
    ['keyword', /(?=[a-z])(?<=(?:^|:)[ \t]*(?:rep(?:n?[ez])?[ \t]+)?)[a-z]\w*/imy],
    ['', /[.\w$@?]+/y],
  ],
  arm: [
    ...C_LIKE,
    ['function', /^[ \t]*[.\w$]+(?=:)/my],
    ['constant', /\b(?:[xw](?:[12]?\d|30|zr)|[dsqv](?:[12]?\d|3[01])|w?sp|lr|fp|ip[01])\b/iy],
    [
      'type',
      /\.(?:text|data|bss|rodata|section|globa?l|byte|hword|short|word|int|long|xword|dword|quad|ascii|asciz|string|zero|skip|space|equ|set|align|p2align|balign|size|type|float|single|double|macro|endm|rept|irpc?|endr|if\w*|else|endif|include|comm|fill|struct|req)\b|\b(?:[su]xt[bhwx]|ls[lr]|asr|ror)\b(?<=,[ \t]{0,9}\w{3,4})/iy,
    ],
    ['number', /#?-?\b(?:0x[\da-f_]+|0b[01_]+|\d+\.\d*(?:e[+-]?\d+)?|\d[\d_]*)\b/iy],
    ['keyword', /(?=[a-z])(?<=(?:^|:)[ \t]*)[a-z][\w.]*/imy],
    ['', /[.\w$]+/y],
  ],
};
// [class, text] pairs that give back the whole code.
export function highlight(code, grammar) {
  const rules = GRAMMARS[grammar] ?? [];
  const out = [];
  let at = 0;
  let plain = '';
  while (at < code.length) {
    let found = null;
    for (const [kind, pattern] of rules) {
      pattern.lastIndex = at;
      const match = pattern.exec(code);
      if (match && match[0]) {
        found = [kind, match[0]];
        break;
      }
    }
    if (found && found[0]) {
      if (plain) {
        out.push(['', plain]);
        plain = '';
      }
      out.push(found);
      at += found[1].length;
    } else {
      const text = found?.[1] ?? code[at];
      plain += text;
      at += text.length;
    }
  }
  if (plain) out.push(['', plain]);
  return out;
}
// The code without comments and strings, for the rules about how an exercise is solved. The expressions
// between braces in an f-string of Python are code. texts: the strings stay, only the comments go.
const spaces = text => text.replace(/[^\n]/g, ' ');
function formatted(text) {
  let out = '';
  let depth = 0;
  let format = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (!depth && (c === '{' || c === '}') && text[i + 1] === c) {
      out += '  ';
      i++;
      continue;
    }
    if (c === '{' && (!depth || format)) {
      depth++;
      format = false;
      out += ' ';
      continue;
    }
    if (c === '}' && depth) {
      depth--;
      format = depth > 0;
      out += ' ';
      continue;
    }
    if (depth && c === ':' && !format) format = true;
    out += (depth && !format) || c === '\n' ? c : ' ';
  }
  return out;
}
export const bare = (code, grammar, texts = false) =>
  highlight(code, grammar)
    .map(([kind, text]) =>
      kind === 'comment'
        ? spaces(text)
        : kind !== 'string' || texts
          ? text
          : grammar === 'python' && /^[a-z]*[ft][a-z]*["']/i.test(text)
            ? formatted(text)
            : spaces(text),
    )
    .join('');
