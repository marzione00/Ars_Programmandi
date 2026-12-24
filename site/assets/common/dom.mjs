// Small helpers for the page. Text always enters as text: nothing here reads HTML from a string.
import { markdownMarkup } from './markdown.mjs';

export const $ = id => document.getElementById(id);
export function el(tag, options = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(options)) {
    if (value === undefined || value === null) continue;
    if (value === false) {
      if (typeof node[key] === 'boolean') node[key] = false;
      continue;
    }
    if (key === 'class') node.className = value;
    else if (key === 'data') Object.assign(node.dataset, value);
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    // Some attributes, like autocorrect, take a word while the property of the same name is true or false.
    else if (
      (key in node && !key.startsWith('aria') && typeof node[key] !== 'boolean') ||
      (value === true && key in node)
    )
      node[key] = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat().filter(child => child !== null && child !== undefined && child !== false));
  return node;
}
// A program wider than its panel must be reachable with the keyboard, to scroll it.
export function scrollable(host) {
  const mark = () => {
    for (const sample of host.querySelectorAll('.sample'))
      sample.tabIndex = sample.scrollWidth > sample.clientWidth ? 0 : -1;
  };
  new ResizeObserver(mark).observe(host);
  new MutationObserver(mark).observe(host, { childList: true, subtree: true });
}

// Drawings of assets/images/symbols.svg: decorative, always next to a text.
const SVG = 'http://www.w3.org/2000/svg';
const SYMBOLS = new URL('../images/symbols.svg', import.meta.url).href;
export function symbol(name, size = 44) {
  const drawing = document.createElementNS(SVG, 'svg');
  const use = document.createElementNS(SVG, 'use');
  for (const [key, value] of Object.entries({
    class: 'symbol',
    width: size,
    height: size,
    'aria-hidden': 'true',
  }))
    drawing.setAttribute(key, value);
  use.setAttribute('href', SYMBOLS + '#' + name);
  drawing.append(use);
  return drawing;
}
export const button = (label, onclick, options = {}) =>
  el('button', { type: 'button', onclick, ...options }, label);

// The Markdown of the lessons and of the notebooks: its markup is parsed as XML and only these elements are copied,
// without attributes. Nothing that a text contains becomes an element of the page in another way.
export const ELEMENTS = new Set(
  [
    'p h2 h3 h4 h5 h6 strong em br hr ul ol li blockquote pre code table thead tbody tr th td',
    'math mrow mi mn mo mtext mspace mfrac msqrt msub msup msubsup mover',
  ].flatMap(names => names.split(' ')),
);
const MATH = 'http://www.w3.org/1998/Math/MathML';
export function markup(source) {
  const parsed = new DOMParser().parseFromString(
    '<div xmlns="http://www.w3.org/1999/xhtml">' + markdownMarkup(source) + '</div>',
    'application/xml',
  );
  const out = document.createDocumentFragment();
  if (parsed.querySelector('parsererror')) {
    out.append(source);
    return out;
  }
  (function copy(from, to) {
    for (const node of from.childNodes) {
      if (node.nodeType === 3) {
        to.append(node.textContent);
        continue;
      }
      if (node.nodeType !== 1 || !ELEMENTS.has(node.localName)) continue;
      const made =
        node.namespaceURI === MATH
          ? document.createElementNS(MATH, node.localName)
          : document.createElement(node.localName);
      if (node.localName === 'p' && node.getAttribute('class') === 'formula') made.className = 'formula';
      if (node.localName === 'mspace') made.setAttribute('width', '0.2em');
      copy(node, made);
      to.append(made);
    }
  })(parsed.documentElement, out);
  return out;
}
export function download(data, name, type = 'application/octet-stream') {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
  el('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
export const formatSize = bytes =>
  bytes < 1024
    ? bytes + ' B'
    : bytes < 1048576
      ? (bytes / 1024).toFixed(1).replace('.', ',') + ' KiB'
      : (bytes / 1048576).toFixed(1).replace('.', ',') + ' MiB';
