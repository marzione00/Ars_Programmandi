// The R engine starts only through the laboratory's own worker, which confines it (common/r-worker.js). Any other worker,
// including one requested by the engine, is refused. The sites that R asks for are opened only after a question.
import { LANG, it } from '../common/i18n.mjs';
import { BASE, siteOrigin } from '../common/webr.mjs';
import { log } from './messages.mjs';
import { bench } from './state.mjs';

// The worker of the engine reports the sites it refused: the report is read here and never reaches webR.
let engineWorker = null;
const declinedSites = new Set();
export const refusedSites = new Set();
// R contacts a site outside the default list only after the user agrees, one site at a time and until
// the engine restarts. The engine keeps the list; the page explains the refusal and forwards the decision.
export function offerSites() {
  const sites = [...refusedSites];
  refusedSites.clear();
  if (!engineWorker || bench.purging) return;
  for (const reported of sites) {
    const site = siteOrigin(reported, location.protocol === 'http:');
    if (!site) {
      log(it`Il motore R ha chiesto un indirizzo che il laboratorio non consente.`, 'info');
      continue;
    }
    if (declinedSites.has(site)) {
      log(it`Sito non autorizzato in questa sessione di R: ${site}.`, 'info');
      continue;
    }
    if (
      !confirm(
        it`Il codice R chiede di contattare ${site}.\n\nChi gestisce quel sito può ricevere ciò che il codice decide di inviare, compresi i file e gli oggetti del progetto aperto. Autorizzare questo sito fino al prossimo riavvio di R?`,
      )
    ) {
      declinedSites.add(site);
      log(it`Sito non autorizzato: ${site}. La scelta vale fino al prossimo riavvio di R.`, 'info');
      continue;
    }
    engineWorker.postMessage({ type: 'lab-r-network', origin: site });
    log(it`Sito autorizzato fino al prossimo riavvio di R: ${site}. Esegui di nuovo il codice.`, 'info');
  }
}

export function connect() {
  const NativeWorker = globalThis.Worker;
  if (typeof NativeWorker !== 'function') return;
  const engine = new URL('webr-worker.js', BASE).href;
  const confined = new URL('../common/r-worker.js', import.meta.url).href;
  globalThis.Worker = class extends NativeWorker {
    constructor(url, options) {
      if (String(url) !== engine)
        throw new DOMException(it`Ars Programmandi avvia soltanto il worker del motore R.`, 'SecurityError');
      super(confined, { ...options, name: LANG });
      engineWorker = this;
      declinedSites.clear();
      refusedSites.clear();
      this.addEventListener('message', event => {
        if (event.data?.type !== 'lab-r-refused') return;
        event.stopImmediatePropagation();
        if (refusedSites.size < 4)
          refusedSites.add(typeof event.data.site === 'string' ? event.data.site : '');
      });
    }
  };
}
