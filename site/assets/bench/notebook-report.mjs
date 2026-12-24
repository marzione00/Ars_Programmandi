// A notebook as a page of its own, which can be opened anywhere and runs nothing.
import { it } from '../common/i18n.mjs';
import { markdownMarkup } from '../common/markdown.mjs';
import { escapeHTML } from '../common/text.mjs';
import { cleanImages } from './images.mjs';
import { chunkInfo, yamlTitle } from './rmd.mjs';

export function notebookHTML(title, cells) {
  const e = escapeHTML;
  const heading = yamlTitle(cells) ?? title;
  return (
    it`<!doctype html><html lang="it"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>` +
    e(heading) +
    '</title><style>body{font:16px/1.65 system-ui;max-width:900px;margin:40px auto;padding:0 20px;color:#102537}h1,h2{color:#13384e}pre{white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid #bbcbd5;padding:12px;background:#f4f7f9}section{break-inside:avoid}img{max-width:100%;height:auto}table{border-collapse:collapse}th,td{border:1px solid #bbcbd5;padding:4px 10px}blockquote{margin:0;padding-left:14px;border-left:3px solid #bbcbd5}.stale{color:#8a5200}</style><h1>' +
    e(heading) +
    it`</h1><p>Ars Programmandi · Notebook di R · Output salvati, non ricalcolati</p>` +
    cells
      .map((c, i) => {
        if (c.type === 'text' && c.yaml) return '';
        const info = c.type === 'r' ? chunkInfo(c) : null;
        if (info && !info.include) return '';
        return (
          '<section><h2>' +
          String(i + 1).padStart(2, '0') +
          ' / ' +
          (c.type === 'r'
            ? it`Codice R` + (info.label ? ' · ' + e(info.label) : '')
            : it`Testo / Markdown e LaTeX`) +
          '</h2>' +
          (c.type === 'r'
            ? (info.echo ? '<pre>' + e(c.source) + '</pre>' : '') +
              (c.stale
                ? it`<p class="stale">Risultati da aggiornare: codice o celle precedenti modificati.</p>`
                : '') +
              '<pre>' +
              e(c.output || (c.ran ? it`Eseguita senza output testuale.` : it`Non eseguita`)) +
              '</pre>' +
              cleanImages(c.images)
                .map(
                  (src, j) =>
                    '<figure><img src="' +
                    e(src) +
                    '" alt="' +
                    it`Figura ${j + 1} della cella ${i + 1}` +
                    '"><figcaption>' +
                    it`Figura ${`${i + 1}.${j + 1}`}` +
                    '</figcaption></figure>',
                )
                .join('')
            : markdownMarkup(c.source)) +
          '</section>'
        );
      })
      .join('') +
    '</html>'
  );
}
