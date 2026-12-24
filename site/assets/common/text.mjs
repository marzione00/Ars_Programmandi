// Texts that come from outside: shortened, shown as they are, with hidden characters made visible.
import { it } from './i18n.mjs';
import { MAX_OUTPUT_ITEM } from './limits.mjs';

// All previews are plain text; do not decode user-provided HTML, SVG or compressed images into DOM.
export function textPreview(path, bytes) {
  const ext = path.split('.').at(-1).toLowerCase();
  if (
    ![
      'csv',
      'tsv',
      'txt',
      'r',
      'rmd',
      'qmd',
      'json',
      'md',
      'log',
      'xml',
      'yaml',
      'yml',
      'html',
      'htm',
      'svg',
      'tex',
      'sql',
      'js',
      'css',
      'ini',
    ].includes(ext)
  )
    return null;
  return (
    new TextDecoder().decode(bytes.subarray(0, 16000)) +
    (bytes.length > 16000 ? it`\n[Anteprima limitata ai primi 16.000 byte]` : '')
  );
}
// Bidirectional controls can make code read differently from what runs (CVE-2021-42574, "Trojan Source").
// The R parser refuses them in strings and names but accepts them in comments.
export function bidiControls(text) {
  return [...new Set(String(text).match(/[\u202a-\u202e\u2066-\u2069]/g) ?? [])]
    .map(c => 'U+' + c.codePointAt(0).toString(16).toUpperCase())
    .sort();
}
export function boundedText(s, max = MAX_OUTPUT_ITEM) {
  s = String(s);
  return s.length > max ? s.slice(0, max) + it`\n[Output abbreviato]` : s;
}
export function escapeHTML(s) {
  return String(s).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
}
