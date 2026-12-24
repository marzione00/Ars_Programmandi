// The packages installed in this session.
import { it, word } from '../common/i18n.mjs';
import { MAX_PACKAGES } from '../common/limits.mjs';
import { boundedText } from '../common/text.mjs';
import { rQuote } from '../common/webr.mjs';
import { renderCatalog } from './catalog.mjs';
import { checkedPackages, packageNames, validPackage } from './checks.mjs';
import { exclusive } from './controls.mjs';
import { button, empty, resource } from './elements.mjs';
import { basePackages, raw } from './engine.mjs';
import { execute } from './execution.mjs';
import { LIBRARY_CACHE, libraryCacheActive } from './library-cache.mjs';
import { errText, log, status } from './messages.mjs';
import { persistState } from './saving.mjs';
import { $, bench } from './state.mjs';

export async function refreshPackages(force = false) {
  const a = await raw(
    `local({
      x <- utils::installed.packages(noCache=${force ? 'TRUE' : 'FALSE'})
      x <- utils::head(x[!duplicated(x[,'Package']),,drop=FALSE], 500L)
      state <- ifelse(x[,'Package'] %in% .packages(), 'caricato', 'installato')
      as.character(t(cbind(x[,'Package'], x[,'Version'], state)))
    })`,
  );
  if (!Array.isArray(a) || a.length > MAX_PACKAGES * 3 || a.length % 3)
    throw new Error(it`Elenco pacchetti non valido.`);
  bench.installed = [];
  for (let i = 0; i < a.length; i += 3) {
    if (validPackage(a[i]))
      bench.installed.push({
        name: a[i],
        version: boundedText(a[i + 1], 100),
        state: a[i + 2] === 'caricato' ? 'caricato' : 'installato',
      });
  }
  bench.restoredPackages = [
    ...new Set([
      ...bench.restoredPackages,
      ...bench.installed.map(p => p.name).filter(n => !basePackages.has(n)),
    ]),
  ].slice(0, MAX_PACKAGES);
  renderPackages();
  renderCatalog();
}
function renderPackages() {
  const list = $('package-list');
  const q = $('package-filter').value.trim().toLowerCase();
  list.replaceChildren();
  const found = bench.installed
    .filter(p => p.name.toLowerCase().includes(q))
    .sort((a, b) => a.name.localeCompare(b.name));
  if (!found.length) {
    empty(list, it`Nessun pacchetto corrispondente.`);
    return;
  }
  for (const p of found)
    resource(
      list,
      p.name,
      `${p.version} · ${word(p.state)}`,
      p.state === 'caricato' ? [] : [button(it`Carica`, () => execute(`library(${rQuote(p.name)})`))],
    );
}
export async function install(names) {
  names = checkedPackages(names);
  const missing = names.filter(n => !bench.installed.some(p => p.name === n));
  if (missing.length) {
    log(it`Installazione: ` + missing.join(', '), 'info');
    if (libraryCacheActive && !bench.sessionOnly)
      await bench.webR.evalRVoid(
        `webr::install(base::c(${missing.map(rQuote).join(',')}),lib=${rQuote(LIBRARY_CACHE)},mount=FALSE)`,
      );
    else await bench.webR.installPackages(missing);
    await refreshPackages();
    const absent = missing.filter(n => !bench.installed.some(p => p.name === n));
    if (absent.length) throw new Error(it`Non installati o non disponibili per WebR: ` + absent.join(', '));
  } else {
    log(it`Pacchetti già installati.`, 'info');
  }
  await persistState();
}

export function connect() {
  $('package-filter').oninput = renderPackages;
  $('refresh-packages').onclick = () => exclusive(it`Aggiornamento pacchetti…`, () => refreshPackages(true));
  $('package-form').onsubmit = e => {
    e.preventDefault();
    try {
      const names = packageNames($('package-name').value);
      exclusive(it`Download e installazione dei pacchetti…`, () => install(names));
    } catch (e) {
      status(errText(e), true);
    }
  };
  $('reinstall-packages').onclick = () =>
    exclusive(it`Ripristino pacchetti compatibili…`, () => install(bench.restoredPackages));
}
