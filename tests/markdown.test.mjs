import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { markdownMarkup } from '../site/assets/advanced.mjs';

// The preview copies only these elements into the page; anything else is dropped.
const app = readFileSync(new URL('../site/assets/app.mjs', import.meta.url), 'utf8');
const allowed = new Set(JSON.parse(/const tags=new Set\((\[[^\]]+\])\)/.exec(app)[1].replaceAll("'", '"')));

// Strict check of the markup: balanced elements, known names, escaped text, no attributes
// other than the three the renderer writes itself.
function inspect(markup) {
  const stack = [];
  const used = new Set();
  let last = 0;
  for (const m of markup.matchAll(/<(\/?)([A-Za-z][A-Za-z0-9]*)([^<>]*?)(\/?)>/g)) {
    const text = markup.slice(last, m.index);
    assert.ok(
      !/[<>]/.test(text) && !/&(?!(?:amp|lt|gt|quot|#39);)/.test(text),
      'unescaped text: ' + text.slice(0, 80),
    );
    const [, closing, name, attributes, selfClosing] = m;
    assert.ok(allowed.has(name), 'element not allowed: ' + name);
    assert.ok(
      ['', ' class="formula"', ' xmlns="http://www.w3.org/1998/Math/MathML"', ' width="0.2em"'].includes(
        attributes,
      ),
      'attribute: ' + attributes,
    );
    used.add(name);
    if (closing) assert.equal(stack.pop(), name, 'unbalanced ' + name);
    else if (!selfClosing) stack.push(name);
    last = m.index + m[0].length;
  }
  const tail = markup.slice(last);
  assert.ok(!/[<>]/.test(tail) && !/&(?!(?:amp|lt|gt|quot|#39);)/.test(tail), 'unescaped tail');
  assert.deepEqual(stack, [], 'unclosed elements');
  return used;
}
const md = text => {
  const markup = markdownMarkup(text);
  inspect(markup);
  return markup;
};

test('the preview allow-list covers every element the renderer can write', () => {
  for (const name of [
    'p',
    'h2',
    'h6',
    'em',
    'strong',
    'code',
    'pre',
    'ul',
    'ol',
    'li',
    'blockquote',
    'table',
    'thead',
    'tbody',
    'tr',
    'th',
    'td',
    'hr',
    'br',
    'math',
  ])
    assert.ok(allowed.has(name), name);
  for (const name of ['a', 'img', 'script', 'iframe', 'style', 'svg', 'object', 'h1'])
    assert.ok(!allowed.has(name), name);
});

test('headings, paragraphs and line breaks', () => {
  assert.equal(md('# Uno\n## Due ##\n###### Sei'), '<h2>Uno</h2><h3>Due</h3><h6>Sei</h6>');
  assert.equal(
    md('prima riga\nseconda riga\n\naltro paragrafo'),
    '<p>prima riga\nseconda riga</p><p>altro paragrafo</p>',
  );
  assert.equal(md('a capo  \nqui\\\nfine'), '<p>a capo<br/>\nqui<br/>\nfine</p>');
  assert.equal(md('Titolo\n======\nSotto\n---'), '<h2>Titolo</h2><h3>Sotto</h3>');
  assert.equal(md('#non titolo'), '<p>#non titolo</p>');
  assert.equal(md(''), '');
});

test('emphasis follows word boundaries; identifiers and products are left alone', () => {
  assert.equal(
    md('*corsivo* e _corsivo_ e **forte**'),
    '<p><em>corsivo</em> e <em>corsivo</em> e <strong>forte</strong></p>',
  );
  assert.equal(md('diametro_mm e media_dei_valori'), '<p>diametro_mm e media_dei_valori</p>');
  assert.equal(md('2 * 3 * 4 e a * b'), '<p>2 * 3 * 4 e a * b</p>');
  assert.equal(md('\\*non corsivo\\* e \\_x\\_'), '<p>*non corsivo* e _x_</p>');
  assert.equal(
    md('`r round(x_1 * 2)` e `a_b_c`'),
    '<p><code>r round(x_1 * 2)</code> e <code>a_b_c</code></p>',
  );
});

test('lists: bullets, numbers, nesting and continuation lines', () => {
  assert.equal(
    md('- uno\n- due\n  - dentro\n  - ancora\n- tre'),
    '<ul><li>uno</li><li>due<ul><li>dentro</li><li>ancora</li></ul></li><li>tre</li></ul>',
  );
  assert.equal(md('1. primo\n2) secondo\n\ntesto'), '<ol><li>primo</li><li>secondo</li></ol><p>testo</p>');
  assert.equal(md('- voce\n  che continua\n- altra'), '<ul><li>voce\nche continua</li><li>altra</li></ul>');
  assert.equal(md('* a\n\n* b'), '<ul><li>a</li><li>b</li></ul>');
  assert.equal(md('- a\n1. b'), '<ul><li>a</li></ul><ol><li>b</li></ol>');
});

test('quotes, rules, tables and code blocks', () => {
  assert.equal(
    md('> nota\n> su due righe\n\ndopo'),
    '<blockquote><p>nota\nsu due righe</p></blockquote><p>dopo</p>',
  );
  assert.equal(md('sopra\n\n***\nsotto'), '<p>sopra</p><hr/><p>sotto</p>');
  assert.equal(
    md('| Classe | mm |\n|:--|--:|\n| fine | 0.125 |\n| a \\| b |'),
    '<table><thead><tr><th>Classe</th><th>mm</th></tr></thead><tbody><tr><td>fine</td><td>0.125</td></tr><tr><td>a | b</td><td></td></tr></tbody></table>',
  );
  assert.equal(md('a | b\nnon una tabella'), '<p>a | b\nnon una tabella</p>');
  assert.equal(
    md('```{python}\nprint("<x>")\n```\ndopo'),
    '<pre><code>print(&quot;&lt;x&gt;&quot;)</code></pre><p>dopo</p>',
  );
  assert.equal(md('````markdown\n```{r}\n1 + 1\n```\n````'), '<pre><code>```{r}\n1 + 1\n```</code></pre>');
  assert.equal(md('~~~\nmai chiuso'), '<pre><code>mai chiuso</code></pre>');
  assert.equal(md('    ```r\n    x <- 1\n    ```'), '<pre><code>x &lt;- 1</code></pre>');
});

test('formulas inline, on one line and across lines; Quarto markers and comments are hidden', () => {
  assert.ok(md('La media $\\mu$ vale').includes('<math'));
  assert.ok(md('$$\\frac{1}{2}$$').startsWith('<p class="formula"><math'));
  assert.ok(md('$$\n\\frac{a}{b}\n$$').includes('<mfrac>'));
  assert.equal(
    md('::: {.callout-note}\nDentro il riquadro.\n:::\n<!-- nota per il docente -->'),
    '<p>Dentro il riquadro.</p>',
  );
});

test('links, images and raw HTML are inert text everywhere', () => {
  const markup = md(
    '[CRAN](https://cran.r-project.org) ![figura](dati/a.png) <https://example.org> [x](javascript:alert(1))\n\n- <img src=x onerror=alert(1)>\n\n| <script>a</script> |\n|---|\n| <b>b</b> |\n\n> <iframe src="x"></iframe>\n\n# <svg onload=x>\n\n```\n</code></pre><script>1</script>\n```',
  );
  assert.ok(markup.includes('CRAN (https://cran.r-project.org)'));
  assert.ok(markup.includes('[immagine: figura]'));
  assert.ok(markup.includes('https://example.org'));
  // The words survive as escaped text; no element or attribute is created from them.
  for (const bad of ['<a', '<img', '<script', '<iframe', '<svg']) assert.ok(!markup.includes(bad), bad);
  assert.ok(markup.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(markup.includes('&lt;script&gt;a&lt;/script&gt;'));
  assert.ok(markup.includes('&lt;/code&gt;&lt;/pre&gt;&lt;script&gt;'));
});

test('random input always yields balanced, allow-listed, escaped markup', () => {
  let a = 987654321;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const parts = [
    '#',
    '# ',
    '- ',
    '  - ',
    '1. ',
    '> ',
    '>',
    '|',
    '---',
    '```',
    '~~~',
    '$$',
    '$',
    '*',
    '**',
    '_',
    '`',
    '[',
    '](',
    ')',
    '!',
    '<',
    '>',
    '&',
    '"',
    "'",
    '\\',
    ':::',
    '<!--',
    '-->',
    ' ',
    '  ',
    '\n',
    '\n',
    '\n\n',
    'a',
    'x_1',
    'testo',
    '<script>',
    '</p>',
    '\\frac{1}{',
    '{',
    '}',
    '=',
    '\t',
  ];
  for (let i = 0; i < 4000; i++) {
    let text = '';
    for (let n = 1 + Math.floor(next() * 40); n > 0; n--) text += parts[Math.floor(next() * parts.length)];
    try {
      inspect(markdownMarkup(text));
    } catch (error) {
      assert.fail(error.message + ' for ' + JSON.stringify(text));
    }
  }
});

test('long hostile lines are rendered in bounded time', () => {
  const cases = [
    '*a '.repeat(16000),
    '_'.repeat(50000),
    '*'.repeat(50000),
    '|'.repeat(50000),
    '> '.repeat(25000),
    '- '.repeat(25000),
    '$'.repeat(50000),
    '`'.repeat(50000),
    '['.repeat(50000),
    ('  '.repeat(60) + '- x\n').repeat(400),
    '\\'.repeat(50000),
    '_a'.repeat(25000),
    '[a](b '.repeat(8000),
  ];
  for (const text of cases) {
    const started = performance.now();
    inspect(markdownMarkup(text));
    assert.ok(performance.now() - started < 3000, text.slice(0, 12) + ' took too long');
  }
});

test('multi-line display formulas keep TeX subscripts, spacing and text units', () => {
  const html = md(
    '$$\\bar{\\rho}_{\\text{campioni}} = \\frac{\\sum_{j=1}^{6} n_j\\bar{\\rho}_j}{\\sum_{j=1}^{6} n_j},\n\\qquad\n\\bar{\\rho}_{\\text{stazioni}} = \\frac{1}{6}\\sum_{j=1}^{6}\\bar{\\rho}_j.$$\n\n$$\\bar{x}_{\\text{dopo}} = 9{,}5125\\ \\text{mg/L}.$$',
  );
  assert.equal(html.match(/<math /g)?.length, 2);
  assert.doesNotMatch(html, /\$\$|\\(?:text|qquad|frac)|<em>/);
  for (const word of ['campioni', 'stazioni', 'dopo', 'mg/L'])
    assert.ok(html.includes('<mtext>' + word + '</mtext>'));
  assert.ok(html.includes('<mtext>\u2003\u2003</mtext>'));
  assert.ok(html.includes('<msubsup>'));
  assert.ok(md('\\[\nx = \\text{a < b & c}\n\\]').includes('<mtext>a &lt; b &amp; c</mtext>'));
  assert.ok(md('$$\nx\n\n## Risultati').endsWith('<h3>Risultati</h3>'));
});

test('references in emphasized attributions and formulas within bold text remain inert', () => {
  assert.equal(
    md('*Fonte [CC BY-NC-SA 4.0](https://example.org/).*'),
    '<p><em>Fonte CC BY-NC-SA 4.0 (https://example.org/).</em></p>',
  );
  assert.ok(md('**Media $\\bar{x}$**').includes('<strong>Media <math '));
  assert.ok(md('*<img src=x onerror=alert(1)>*').includes('&lt;img'));
});
