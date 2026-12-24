// The documentation of R.
import { it } from '../common/i18n.mjs';
import { boundedText } from '../common/text.mjs';
import { rQuote } from '../common/webr.mjs';
import { exclusive } from './controls.mjs';
import { inner } from './engine.mjs';
import { $, bench } from './state.mjs';

export function connect() {
  $('help-form').onsubmit = e => {
    e.preventDefault();
    const topic = $('help-topic').value.trim().slice(0, 200);
    exclusive(it`Ricerca documentazione R…`, async () => {
      $('help-output').textContent = boundedText(
        await bench.webR.evalRString(
          inner(
            `h <- utils::help((${rQuote(topic)}), try.all.packages=TRUE)
            if (!length(h)) '${it`Argomento non trovato nei pacchetti installati.`}' else {
              page <- utils:::.getHelpFile(h[1])
              paste(utils::capture.output(tools::Rd2txt(page, options=list(underline_titles=FALSE))), collapse='\\n')
            }`,
          ),
        ),
        100000,
      );
    });
  };
}
