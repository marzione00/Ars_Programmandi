// Markdown, as markup that contains only the elements written here: links, images and HTML stay text.
import { it } from './i18n.mjs';
import { mathMarkup } from './math.mjs';
import { escapeHTML } from './text.mjs';

// Inline markup: escapes, formulas, strong, code and emphasis. Links and images stay inert text.
const INLINE =
  /\\([\\`*_{}[\]()#+.!$|~-])|\$([^$\n]{1,1000})\$|\*\*([^*\n]{1,1000})\*\*|`([^`\n]{1,1000})`|(!?)\[([^\]\n]{0,500})\]\(([^()\s]{1,2000})(?:[ \t]+"[^"\n]{0,200}")?\)|<(https?:\/\/[^\s<>]{1,2000})>|\*([^\s*](?:[^*\n]{0,998}[^\s*])?)\*|(^|[^A-Za-z0-9_])_([^\s_](?:[^_\n]{0,998}[^\s_])?)_(?![A-Za-z0-9_])/g;
function inlineMarkup(line) {
  return inlineFragment(line, 0);
}
function inlineFragment(line, depth) {
  if (depth > 4) return escapeHTML(line);
  let out = '';
  let last = 0;
  for (const m of line.matchAll(INLINE)) {
    out += escapeHTML(line.slice(last, m.index));
    if (m[1] !== undefined) out += escapeHTML(m[1]);
    else if (m[2] !== undefined) out += mathMarkup(m[2]);
    else if (m[3] !== undefined) out += '<strong>' + inlineFragment(m[3], depth + 1) + '</strong>';
    else if (m[4] !== undefined) out += '<code>' + escapeHTML(m[4]) + '</code>';
    else if (m[7] !== undefined)
      out += escapeHTML(
        m[5] ? it`[immagine: ` + m[6] + ']' : m[6] && m[6] !== m[7] ? m[6] + ' (' + m[7] + ')' : m[7],
      );
    else if (m[8] !== undefined) out += escapeHTML(m[8]);
    else if (m[9] !== undefined) out += '<em>' + inlineFragment(m[9], depth + 1) + '</em>';
    else out += escapeHTML(m[10]) + '<em>' + inlineFragment(m[11], depth + 1) + '</em>';
    last = m.index + m[0].length;
  }
  return out + escapeHTML(line.slice(last));
}
const MD_FENCE = /^[ \t]*(`{3,}|~{3,})(.*)$/;
const MD_ITEM = /^( *)([-*+]|\d{1,9}[.)])[ \t]+(.*)$/;
const MD_QUOTE = /^ {0,3}>/;
const MD_HEAD = /^ {0,3}(#{1,6})[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/;
const MD_RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const MD_DIVIDER = /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/;
const MD_BREAK = /(?: {2,}|\\)$/;
// TeX delimiters can share a line with their formula or stand on their own.
// Bound the search and leave malformed source visible, including later headings.
function displayMath(rows, i) {
  const first = rows[i].trim();
  if (!first.startsWith('$$') && !first.startsWith('\\[')) return null;
  const close = first.startsWith('$$') ? '$$' : '\\]';
  let tex = first.slice(2);
  let j = i + 1;
  while (!tex.endsWith(close)) {
    if (
      j >= rows.length ||
      tex.length > 1000 ||
      !rows[j].trim() ||
      MD_FENCE.test(rows[j]) ||
      MD_HEAD.test(rows[j])
    )
      return null;
    tex += ' ' + rows[j++].trimEnd();
  }
  return { tex: tex.slice(0, -2).trim(), end: j };
}
function tableCells(row) {
  const cells = [];
  let cell = '';
  const text = row.trim().replace(/^\|/, '');
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\\' && text[i + 1] === '|') {
      cell += '|';
      i++;
    } else if (text[i] === '|') {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += text[i];
    }
  }
  if (cell.trim() !== '' || !cells.length) cells.push(cell.trim());
  return cells;
}
function listMarkup(items) {
  const base = items[0].indent;
  let out = '';
  let i = 0;
  while (i < items.length) {
    const ordered = items[i].ordered;
    out += ordered ? '<ol>' : '<ul>';
    while (i < items.length && items[i].ordered === ordered) {
      const item = items[i++];
      let j = i;
      while (j < items.length && items[j].indent > base + 1) j++;
      out +=
        '<li>' +
        item.text.map(inlineMarkup).join('\n') +
        (j > i ? listMarkup(items.slice(i, j)) : '') +
        '</li>';
      i = j;
    }
    out += ordered ? '</ol>' : '</ul>';
  }
  return out;
}
function blockStart(row) {
  return (
    MD_FENCE.test(row) ||
    MD_ITEM.test(row) ||
    MD_QUOTE.test(row) ||
    MD_HEAD.test(row) ||
    MD_RULE.test(row) ||
    /^ {0,3}(?::{3,}|\$\$)/.test(row)
  );
}
function blocksMarkup(rows, depth) {
  const out = [];
  let para = [];
  let i = 0;
  const flush = () => {
    if (para.length)
      out.push(
        '<p>' +
          para
            .map(
              (line, k) =>
                inlineMarkup(line.replace(MD_BREAK, '')) +
                (k < para.length - 1 && MD_BREAK.test(line) ? '<br/>' : ''),
            )
            .join('\n') +
          '</p>',
      );
    para = [];
  };
  while (i < rows.length) {
    const row = rows[i];
    let m;
    if (row.trim() === '') {
      flush();
      i++;
    } else if ((m = MD_FENCE.exec(row)) && !(m[1][0] === '`' && m[2].includes('`'))) {
      flush();
      const close = new RegExp('^[ \\t>]*' + m[1][0] + '{' + m[1].length + ',}[ \\t]*$');
      const indent = /^[ \t]*/.exec(row)[0];
      let j = i + 1;
      while (j < rows.length && !close.test(rows[j])) j++;
      out.push(
        '<pre><code>' +
          escapeHTML(
            rows
              .slice(i + 1, j)
              .map(line => (line.startsWith(indent) ? line.slice(indent.length) : line))
              .join('\n'),
          ) +
          '</code></pre>',
      );
      i = j + 1;
    } else if ((m = displayMath(rows, i))) {
      flush();
      out.push('<p class="formula">' + mathMarkup(m.tex) + '</p>');
      i = m.end;
    } else if ((m = MD_HEAD.exec(row))) {
      flush();
      const level = Math.min(m[1].length + 1, 6);
      out.push('<h' + level + '>' + inlineMarkup(m[2]) + '</h' + level + '>');
      i++;
    } else if (para.length && /^ {0,3}(?:=+|-+)[ \t]*$/.test(row)) {
      const level = row.includes('=') ? 2 : 3;
      out.push('<h' + level + '>' + para.map(inlineMarkup).join(' ') + '</h' + level + '>');
      para = [];
      i++;
    } else if (MD_RULE.test(row)) {
      flush();
      out.push('<hr/>');
      i++;
    } else if (/^ {0,3}:{3,}/.test(row) || /^\s*<!--.*-->\s*$/.test(row)) {
      flush();
      i++;
    } // Quarto div markers and comments are not shown.
    else if (MD_QUOTE.test(row) && depth < 6) {
      flush();
      let j = i;
      while (j < rows.length && MD_QUOTE.test(rows[j])) j++;
      out.push(
        '<blockquote>' +
          blocksMarkup(
            rows.slice(i, j).map(line => line.replace(/^ {0,3}> ?/, '')),
            depth + 1,
          ) +
          '</blockquote>',
      );
      i = j;
    } else if (MD_ITEM.test(row)) {
      flush();
      const items = [];
      while (i < rows.length) {
        const item = MD_ITEM.exec(rows[i]);
        if (item) {
          items.push({ indent: item[1].length, ordered: /\d/.test(item[2]), text: [item[3]] });
          i++;
        } else if (rows[i].trim() === '') {
          let k = i + 1;
          while (k < rows.length && rows[k].trim() === '') k++;
          if (
            k < rows.length &&
            !MD_FENCE.test(rows[k]) &&
            (MD_ITEM.test(rows[k]) || /^ {2,}\S/.test(rows[k]))
          )
            i = k;
          else break;
        } else if (!blockStart(rows[i])) {
          items.at(-1).text.push(rows[i].trim());
          i++;
        } else {
          break;
        }
      }
      out.push(listMarkup(items));
    } else if (
      row.includes('|') &&
      i + 1 < rows.length &&
      rows[i + 1].includes('-') &&
      MD_DIVIDER.test(rows[i + 1]) &&
      tableCells(row).length === tableCells(rows[i + 1]).length
    ) {
      flush();
      const head = tableCells(row);
      let j = i + 2;
      const body = [];
      while (j < rows.length && rows[j].trim() !== '' && rows[j].includes('|')) {
        body.push(tableCells(rows[j]));
        j++;
      }
      out.push(
        '<table><thead><tr>' +
          head.map(cell => '<th>' + inlineMarkup(cell) + '</th>').join('') +
          '</tr></thead><tbody>' +
          body
            .map(
              cells =>
                '<tr>' +
                head.map((_, k) => '<td>' + inlineMarkup(cells[k] ?? '') + '</td>').join('') +
                '</tr>',
            )
            .join('') +
          '</tbody></table>',
      );
      i = j;
    } else {
      para.push(row);
      i++;
    }
  }
  flush();
  return out.join('');
}
// Markdown subset for notebooks: headings, paragraphs, lists, quotes, code blocks, tables, rules and formulas.
export function markdownMarkup(text) {
  return blocksMarkup(String(text).split('\n'), 0);
}
