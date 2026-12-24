// The library of packages kept in the browser between one visit and the next, only on a dedicated address.
import { it } from '../common/i18n.mjs';
import { checkedSize } from '../common/paths.mjs';
import { rQuote } from '../common/webr.mjs';
import { exclusive, fileOperation } from './controls.mjs';
import { formatSize } from './elements.mjs';
import { refreshPackages } from './packages.mjs';
import { $, bench } from './state.mjs';

// Optional library cache; explicit mount and flush, no automatic package code loading.
export const LIBRARY_CACHE = '/lab-r-library-v060';
export let libraryCacheActive = false;
function dedicatedOrigin() {
  return (
    location.protocol === 'https:' &&
    !(
      location.hostname.endsWith('.github.io') &&
      location.pathname.split('/').filter(Boolean).length > 0 &&
      !/^\/(?:index|r)\.html$/.test(location.pathname)
    )
  );
}
export function deleteLibraryCacheDB() {
  if (!dedicatedOrigin()) return Promise.resolve();
  return new Promise((resolve, reject) => {
    let req;
    try {
      req = indexedDB.deleteDatabase(LIBRARY_CACHE);
    } catch (e) {
      reject(e);
      return;
    }
    const timer = setTimeout(
      () =>
        reject(Error(it`Cache libreria non cancellata: chiudi tutte le schede e cancella i dati del sito.`)),
      8000,
    );
    req.onsuccess = () => {
      clearTimeout(timer);
      resolve();
    };
    req.onerror = () => {
      clearTimeout(timer);
      reject(req.error);
    };
  });
}
// IDBFS keeps a browser connection open until the worker exits. During an R
// session, sync an empty mount to erase stored files. Full session purge also
// deletes the database after terminating the worker.
async function mountLibraryCache() {
  await bench.webR.evalRVoid(
    `if (!base::dir.exists(${rQuote(LIBRARY_CACHE)}) && !base::dir.create(${rQuote(LIBRARY_CACHE)})) base::stop('${it`Impossibile preparare la cache.`}')`,
  );
  await bench.webR.FS.mount('IDBFS', {}, LIBRARY_CACHE);
}

export function connect() {
  $('library-cache-open').onclick = () =>
    exclusive(it`Montaggio libreria locale…`, async () => {
      if (!dedicatedOrigin() || bench.sessionOnly)
        throw Error(it`La cache richiede HTTPS, origine dedicata e salvataggio attivo.`);
      if (libraryCacheActive) return;
      if (
        !confirm(
          it`Ripristinare la libreria locale fidata? I pacchetti sono codice eseguibile; non usare cache di origine sconosciuta.`,
        )
      )
        return;
      if (
        typeof bench.webR.FS.mount !== 'function' ||
        typeof bench.webR.FS.syncfs !== 'function' ||
        typeof bench.webR.FS.unmount !== 'function'
      ) {
        throw Error(it`API filesystem persistente non disponibile.`);
      }
      await mountLibraryCache();
      try {
        await bench.webR.FS.syncfs(true);
        await bench.webR.evalRVoid(`base::.libPaths(c(${rQuote(LIBRARY_CACHE)},base::.libPaths()))`);
        libraryCacheActive = true;
        await refreshPackages(true);
      } catch (error) {
        await bench.webR.evalRVoid(`base::.libPaths(setdiff(base::.libPaths(),${rQuote(LIBRARY_CACHE)}))`);
        await bench.webR.FS.unmount(LIBRARY_CACHE);
        libraryCacheActive = false;
        $('library-cache-status').textContent = it`Cache disattivata dopo il mancato ripristino.`;
        throw error;
      }
      $('library-cache-status').textContent =
        it`Cache montata. Installa dal Package Manager e scegli Salva cache.`;
    });
  $('library-cache-save').onclick = () =>
    exclusive(it`Sincronizzazione cache pacchetti…`, async () => {
      if (!libraryCacheActive || bench.sessionOnly) throw Error(it`Cache non attiva o salvataggio sospeso.`);
      const max =
        bench.ide.profile === 'lite'
          ? 64 * 1048576
          : bench.ide.profile === 'standard'
            ? 160 * 1048576
            : 256 * 1048576;
      const size = await bench.webR.evalRNumber(
        `base::local({
          p <- base::list.files(${rQuote(LIBRARY_CACHE)}, recursive=TRUE, all.files=TRUE, full.names=TRUE)
          if (length(p) > 60000) stop('${it`Troppi file cache`}')
          z <- base::Sys.readlink(p)
          if (any(!is.na(z) & nzchar(z))) stop('${it`Link simbolici nella cache`}')
          sum(base::file.info(p)$size, na.rm=TRUE)
        })`,
      );
      checkedSize(size, max);
      await bench.webR.FS.syncfs(false);
      $('library-cache-status').textContent =
        it`Cache sincronizzata (` + formatSize(size) + it`). Versioni non garantite per il futuro.`;
    });
  $('library-cache-clear').onclick = () =>
    fileOperation(it`Cancellazione cache libreria…`, async () => {
      if (!dedicatedOrigin()) throw Error(it`Cache non abilitabile in questa origine.`);
      if (!confirm(it`Eliminare i pacchetti conservati nella cache?`)) return;
      if (!bench.ready) {
        await deleteLibraryCacheDB();
      } else {
        const active = libraryCacheActive;
        if (!active) await mountLibraryCache();
        try {
          // A fresh mount is already empty; syncing it removes remote files.
          if (active) {
            await bench.webR.evalRVoid(`base::local({
          files <- list.files(${rQuote(LIBRARY_CACHE)}, all.files=TRUE, no..=TRUE, full.names=TRUE)
          if (length(files) && unlink(files,recursive=TRUE) != 0L) stop('${it`Cancellazione incompleta.`}')
        }, envir=new.env(parent=baseenv()))`);
          }
          await bench.webR.FS.syncfs(false);
          await bench.webR.evalRVoid(`base::.libPaths(setdiff(base::.libPaths(),${rQuote(LIBRARY_CACHE)}))`);
        } catch (error) {
          if (!active) await bench.webR.FS.unmount(LIBRARY_CACHE);
          $('library-cache-status').textContent =
            it`Svuotamento non confermato. Riprova oppure cancella i dati del sito.`;
          throw error;
        }
        await bench.webR.FS.unmount(LIBRARY_CACHE);
        libraryCacheActive = false;
        $('library-cache-status').textContent = it`Cache svuotata e disattivata.`;
        await refreshPackages(true);
      }
      $('library-cache-status').textContent =
        it`Cache svuotata e disattivata. Puoi riaprirla in questa sessione.`;
    });
}
