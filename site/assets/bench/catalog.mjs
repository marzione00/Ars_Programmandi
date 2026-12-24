// The catalogue of the packages that can be installed, the profiles and the lists of dependencies.
import { LOCALE, it, word } from '../common/i18n.mjs';
import { boundedText } from '../common/text.mjs';
import { VERSION, rQuote } from '../common/webr.mjs';
import { checkedPackages } from './checks.mjs';
import { exclusive } from './controls.mjs';
import { button, download, empty, resource } from './elements.mjs';
import { basePackages, raw } from './engine.mjs';
import { execute } from './execution.mjs';
import { LIBRARY_CACHE, libraryCacheActive } from './library-cache.mjs';
import { errText, log, status } from './messages.mjs';
import { PACKAGE_PROFILES, catalogRows, cleanVersions } from './package-lists.mjs';
import { install, refreshPackages } from './packages.mjs';
import { $, bench } from './state.mjs';

let catalogKnown = false;
let catalogPage = 0;
// Catalog retrieved using the exact WebR 0.6.0 binary repository convention.
function newerPackageVersion(candidate, current) {
  // R package versions compare dot- or hyphen-separated integers.
  const pattern = /^[0-9]+(?:[.-][0-9]+)*$/;
  if (!pattern.test(candidate) || !pattern.test(current)) return false;
  const left = candidate.split(/[.-]/).map(Number);
  const right = current.split(/[.-]/).map(Number);
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const difference = (left[i] || 0) - (right[i] || 0);
    if (difference) return difference > 0;
  }
  return false;
}
// webR 0.6.0 skips installed packages. Stage a fresh binary, validate it and
// switch directories on the same filesystem only after the download succeeds.
async function updatePackage(pkg) {
  if (!confirm(it`Aggiornare ` + pkg.name + it` alla versione ` + pkg.version + '?')) return;
  const destination =
    libraryCacheActive && !bench.sessionOnly
      ? rQuote(LIBRARY_CACHE)
      : "file.path(tempdir(), 'lab-r-updates')";
  await bench.webR.evalRVoid(`base::evalq((function() {
    pkg <- ${rQuote(pkg.name)}
    expected <- ${rQuote(pkg.version)}
    if (pkg %in% loadedNamespaces())
      stop('${it`Pacchetto in uso: riavvia la sessione e aggiorna prima di caricarlo.`}')
    current <- utils::packageVersion(pkg)
    if (package_version(expected) <= current)
      stop('${it`La versione in catalogo non è più recente di quella installata.`}')
    lib <- ${destination}
    if (!dir.exists(lib) && !dir.create(lib, recursive=TRUE))
      stop('${it`Libreria di aggiornamento non disponibile.`}')
    repos <- getOption('webr_pkg_repos', 'https://repo.r-wasm.org/')
    minor <- paste(R.version$major, strsplit(R.version$minor,'[.]')[[1]][1],sep='.')
    urls <- sprintf('%s/bin/emscripten/contrib/%s', sub('/$','',repos), minor)
    info <- utils::available.packages(contriburl=urls)
    if (!(pkg %in% rownames(info)) || !identical(unname(info[pkg,'Version']),expected))
      stop('${it`Il catalogo è cambiato. Aggiorna il catalogo e riprova.`}')
    stage <- tempfile(pattern='.lab-r-stage-', tmpdir=lib)
    if (!dir.create(stage)) stop('${it`Spazio temporaneo non disponibile.`}')
    on.exit(unlink(stage, recursive=TRUE), add=TRUE)
    deps <- tools::package_dependencies(pkg, info, which=c('Depends','Imports'))[[pkg]]
    if (length(deps)) {
      webr::install(deps, info=info, lib=lib, mount=FALSE)
      if (any(!vapply(deps, function(p) length(find.package(p, lib.loc=c(lib,.libPaths()), quiet=TRUE)) > 0L, logical(1))))
        stop('${it`Dipendenze richieste non disponibili.`}')
    }
    webr:::install_tgz(sub('^file:', '', info[pkg,'Repository']),stage,pkg,expected)
    desc <- utils::packageDescription(pkg,lib.loc=stage)
    if (!identical(desc$Package,pkg) || !identical(desc$Version,expected))
      stop('${it`Pacchetto scaricato incompleto o versione inattesa.`}')
    target <- file.path(lib,pkg)
    previous <- tempfile(pattern='.lab-r-old-', tmpdir=lib)
    existed <- dir.exists(target)
    if (existed && !file.rename(target,previous))
      stop('${it`La copia installata è in uso.`}')
    if (!file.rename(file.path(stage,pkg),target)) {
      if (existed && !file.rename(previous,target))
        stop(paste('Ripristino manuale necessario. Copia precedente:',previous))
      stop('${it`Impossibile attivare la versione scaricata.`}')
    }
    .libPaths(c(lib,.libPaths()))
    if (existed) unlink(previous,recursive=TRUE)
  })(), envir=baseenv())`);
  await refreshPackages(true);
  if (bench.installed.find(p => p.name === pkg.name)?.version !== pkg.version) {
    throw Error(it`Versione attiva diversa da quella richiesta. Controlla i percorsi di libreria.`);
  }
  log(pkg.name + it` aggiornato a ` + pkg.version + '.', 'info');
}
export function renderCatalog() {
  const el = $('catalog-list');
  const q = $('catalog-query').value.toLowerCase().trim();
  const f = $('catalog-filter').value;
  const byName = new Map(bench.installed.map(p => [p.name, p]));
  let rows = bench.catalog.filter(p => p.name.toLowerCase().includes(q));
  if (f === 'available') rows = rows.filter(p => !byName.has(p.name));
  if (f === 'installed') rows = rows.filter(p => byName.has(p.name));
  if (f === 'updates')
    rows = rows.filter(p => byName.has(p.name) && newerPackageVersion(p.version, byName.get(p.name).version));
  const count = Math.ceil(rows.length / 30);
  catalogPage = Math.max(0, Math.min(catalogPage, count - 1));
  el.replaceChildren();
  for (const p of rows.slice(catalogPage * 30, (catalogPage + 1) * 30)) {
    const current = byName.get(p.name);
    const detail =
      p.version +
      ' · ' +
      (current ? word(current.state) + ' (' + current.version + ')' : it`binario a catalogo`) +
      (p.deps || p.imports ? ' · ' + [p.deps, p.imports].filter(Boolean).join('; ') : '');
    const actions = current
      ? [button(it`Carica`, () => execute(`library(${rQuote(p.name)})`))]
      : [button(it`Installa`, () => exclusive(it`Installazione ` + p.name + '…', () => install([p.name])))];
    if (current && newerPackageVersion(p.version, current.version))
      actions.push(
        button(it`Aggiorna`, () => exclusive(it`Aggiornamento ` + p.name + '…', () => updatePackage(p))),
      );
    resource(el, p.name, detail, actions);
  }
  if (!rows.length)
    empty(
      el,
      catalogKnown
        ? it`Nessun risultato nel catalogo. Non equivale a incompatibilità definitiva.`
        : it`Carica il catalogo WebAssembly per verificare la disponibilità.`,
    );
  $('catalog-page').textContent = `${count ? catalogPage + 1 : 0} / ${count}`;
  $('catalog-prev').disabled = catalogPage <= 0;
  $('catalog-next').disabled = catalogPage >= count - 1;
}
// The state of a package is written in the language of the page.
export const versions = rows => cleanVersions(rows).map(item => ({ ...item, state: word(item.state) }));

// ---- Commands
function loadCatalog() {
  return exclusive(it`Consultazione catalogo binari WebR…`, async () => {
    try {
      const a = await raw(
        `base::local({
          repos <- base::getOption('webr_pkg_repos')
          if (is.null(repos) || !length(repos)) repos <- 'https://repo.r-wasm.org/'
          version <- paste(R.version$major, strsplit(R.version$minor, '[.]')[[1]][1], sep='.')
          url <- sprintf('%s/bin/emscripten/contrib/%s', sub('/$', '', repos), version)
          x <- utils::available.packages(contriburl=url)
          if (!nrow(x)) stop('${it`Catalogo vuoto o non raggiungibile`}')
          if (nrow(x) > 30000) stop('${it`Catalogo troppo grande`}')
          v <- x[,c('Package','Version','Depends','Imports'),drop=FALSE]
          v[is.na(v)] <- ''
          as.character(t(v))
        })`,
      );
      bench.catalog = catalogRows(a);
      if (!bench.catalog.length) throw Error(it`Catalogo vuoto.`);
      catalogKnown = true;
      $('catalog-status').textContent =
        it`${bench.catalog.length} binari elencati · ${new Date().toLocaleString(LOCALE)} · disponibilità non equivale a test funzionale.`;
      renderCatalog();
    } catch (e) {
      catalogKnown = false;
      bench.catalog = [];
      $('catalog-status').textContent = it`Catalogo non disponibile: ` + errText(e);
      renderCatalog();
      throw e;
    }
  });
}
function installProfile() {
  const names = PACKAGE_PROFILES[$('package-profile').value];
  if (!names) return;
  if (
    confirm(
      it`Installare i binari disponibili del profilo ` +
        names.join(', ') +
        it`? Può richiedere memoria e traffico.`,
    )
  )
    exclusive(it`Installazione profilo…`, () => installAvailable(names));
}
async function installAvailable(names) {
  for (const n of names) {
    try {
      if (
        catalogKnown &&
        !bench.catalog.some(p => p.name === n) &&
        !bench.installed.some(p => p.name === n)
      ) {
        log(n + it`: non presente nel catalogo corrente.`, 'warning');
        continue;
      }
      await install([n]);
    } catch (e) {
      log(n + ': ' + errText(e), 'warning');
    }
  }
}
function exportDependencies() {
  return exclusive(it`Esportazione dipendenze…`, async () => {
    await refreshPackages();
    download(
      JSON.stringify(
        {
          format: 'Lab_R-packages',
          engine: VERSION,
          r: $('version').textContent,
          packages: versions(bench.installed.filter(p => !basePackages.has(p.name))),
        },
        null,
        2,
      ),
      'packages.json',
      'application/json',
    );
  });
}
async function importDependencies(file) {
  try {
    if (file.size > 131072) throw Error(it`Manifesto troppo grande.`);
    const d = JSON.parse(await file.text());
    if (d.format !== 'Lab_R-packages' || !Array.isArray(d.packages))
      throw Error(it`Manifesto dipendenze non valido.`);
    const names = checkedPackages(d.packages.map(p => p.name));
    if (!confirm(it`Installare le versioni attualmente disponibili? Il manifesto non esegue codice.`)) return;
    exclusive(it`Ripristino dipendenze…`, async () => {
      await install(names);
      for (const p of d.packages) {
        const v = bench.installed.find(x => x.name === p.name)?.version;
        if (v !== p.version)
          log(
            it`${p.name}: richiesta ${boundedText(p.version, 100)}, disponibile ${v ?? it`non installata`}`,
            'warning',
          );
      }
    });
  } catch (e) {
    status(errText(e), true);
  }
}

export function connect() {
  $('catalog-refresh').onclick = loadCatalog;
  for (const id of ['catalog-query', 'catalog-filter'])
    $(id).addEventListener('input', () => {
      catalogPage = 0;
      renderCatalog();
    });
  $('catalog-prev').onclick = () => {
    catalogPage--;
    renderCatalog();
  };
  $('catalog-next').onclick = () => {
    catalogPage++;
    renderCatalog();
  };
  $('install-profile').onclick = installProfile;
  $('dependencies-export').onclick = exportDependencies;
  $('dependencies-import').onclick = () => $('dependencies-picker').click();
  $('dependencies-picker').onchange = ({ target }) => {
    const [file] = target.files;
    target.value = '';
    if (file) importDependencies(file);
  };
}
