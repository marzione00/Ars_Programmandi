// Cache the fixed shell and the laboratories already used. The engine of R, packages and user files have their own lifecycles.
const scope = self.registration.scope;
const prefix = 'lab-r-shell-' + new URL(scope).pathname + ':';
const cacheName = prefix + '5.0.2';
// The shell: the first page, the bench of R and what they share. It is kept whole, before it is needed. aggiorna.html
// and its script stay out, because they are the ones that bring a new release.
const SHELL =
  /^(?:(?:index|crediti|r)\.html|manifest\.webmanifest|assets\/(?:home|images)\/[^/]+|assets\/fonts\/[^/]+\.woff2|assets\/(?:bench|common)\/(?!update\.js|texts-en\.mjs)[^/]+|assets\/lab\/languages\/index\.mjs)$/;
// The laboratories, their engines and the English pages always come from the network, so that a page and its
// modules belong to the same release. A copy is kept for when the network is missing.
const laboratories = prefix + 'laboratori';
const LABORATORY =
  /^(?:lab\.html$|en\/|content\/|assets\/lab\/|assets\/common\/texts-en\.mjs$|vendor\/(?:clang|java|pyodide)\/)/;
// The pages that work in this way.
const PAGE = /^(?:lab\.html|en\/(?:[a-z]+\.html)?)$/;
const inside = address => new URL(address).pathname.slice(new URL(scope).pathname.length);
let loadingShell;

const nameOf = address => decodeURIComponent(address.slice(scope.length)).replace(/(^|\/)$/, '$1index.html');
const inShell = address => address.startsWith(scope) && SHELL.test(nameOf(address));
async function genuine(address, response) {
  const expected = SUMS[nameOf(address)];
  if (!expected || !response) return false;
  const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
  return btoa(String.fromCharCode(...new Uint8Array(digest))) === expected;
}
// The copy of a file, if there is one and nobody has changed it.
async function copyOf(cache, address) {
  const stored = await cache?.match(address);
  if (!stored) return null;
  if (await genuine(address, stored)) return stored;
  await cache.delete(address);
  return null;
}

function populateShell(cache) {
  if (!loadingShell) {
    const names = ['./', ...Object.keys(SUMS).filter(name => SHELL.test(name))];
    const fresh = names.map(name => new Request(new URL(name, scope), { cache: 'reload' }));
    loadingShell = cache.addAll(fresh).finally(() => {
      loadingShell = undefined;
    });
  }
  return loadingShell;
}

self.addEventListener('install', event => {
  // Switch only after all assets are present. Do not navigate clients or restart R
  // in other tabs, which can still contain unsaved analyses.
  event.waitUntil(
    caches
      .open(cacheName)
      .then(populateShell)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key.startsWith(prefix) && key !== cacheName && key !== laboratories)
            .map(key => caches.delete(key)),
        ),
      )
      .then(renewLaboratories),
  );
});

// The laboratories already used stay available without network after a new release: only the files that have
// changed are downloaded again, one at a time.
async function renewLaboratories() {
  if (!(await caches.has(laboratories))) return;
  const cache = await caches.open(laboratories);
  for (const { url } of await cache.keys()) {
    try {
      if ((await copyOf(cache, url)) || !SUMS[nameOf(url)]) continue;
      const answer = await fetch(url, { cache: 'reload' });
      if (answer.status === 200 && (await genuine(url, answer))) await cache.put(url, answer);
    } catch {
      /* without network the file comes back at the next visit */
    }
  }
}

// An earlier worker may still be active while the browser downloads this one.
// Only acknowledge the update page in this exact scope after activation.
self.addEventListener('message', event => {
  if (event.data !== 'lab-r:notebook-ready' || !event.source?.url) return;
  const page = new URL(event.source.url);
  page.search = page.hash = '';
  if (page.href === new URL('aggiorna.html', scope).href) {
    event.ports[0]?.postMessage(scope);
  }
});

// A page opened before this worker existed asks to keep its own files: the next ones pass from here.
async function keepLaboratory(urls) {
  const cache = await caches.open(laboratories);
  await self.clients.claim();
  await Promise.all(
    urls
      .filter(url => typeof url === 'string')
      .slice(0, 300)
      .map(async url => {
        const address = new URL(url);
        address.hash = '';
        if (!address.href.startsWith(scope)) return;
        if (PAGE.test(inside(address))) address.search = '';
        if (!SUMS[nameOf(address.href)] || (await cache.match(address.href))) return;
        const answer = await fetch(address.href);
        if (answer.status === 200) await cache.put(address.href, answer);
      }),
  );
}
self.addEventListener('message', event => {
  if (
    event.data?.type !== 'lab-r:keep' ||
    !Array.isArray(event.data.urls) ||
    !event.source?.url?.startsWith(scope) ||
    !PAGE.test(inside(event.source.url))
  )
    return;
  event.waitUntil(keepLaboratory(event.data.urls).catch(() => {}));
});

// The address in the shell: without the fragment and, for the page itself, without the query. A link
// such as Ars_Programmandi/#guida or Ars_Programmandi/?utm_source=... opens the same shell as Ars_Programmandi/, online and offline,
// so the page and its scripts always come from the same release.
function shellAddress(request) {
  const address = new URL(request.url);
  address.hash = '';
  if (request.mode === 'navigate') address.search = '';
  return address.href;
}

async function serveShell(request, address) {
  try {
    const cache = await caches.open(cacheName);
    const stored = await copyOf(cache, address);
    if (stored) return stored;
    // An explicit local purge or browser eviction may remove the cache of an active worker.
    await populateShell(cache);
    const restored = await copyOf(cache, address);
    if (restored) return restored;
  } catch {
    // Online access should still work when browser storage is unavailable.
  }
  return fetch(request);
}

async function serveLaboratory(request, address) {
  const cache = await caches.open(laboratories).catch(() => null);
  try {
    const answer = await fetch(request);
    if (cache && answer.status === 200) {
      const stored = await cache.match(address);
      const mark = response => response?.headers.get('etag') ?? response?.headers.get('last-modified');
      // The engines weigh tens of megabytes: the copy is written again only when the file has changed.
      if (!stored || !mark(answer) || mark(stored) !== mark(answer))
        await cache.put(address, answer.clone()).catch(() => {});
    }
    return answer;
  } catch (error) {
    // Without network a module of the shell can also come from there.
    const stored =
      (await copyOf(cache, address)) ??
      (await copyOf(await caches.open(cacheName).catch(() => null), address));
    if (stored) return stored;
    throw error;
  }
}

// A laboratory also uses some modules of the shell: it receives them from the network like the others.
async function serve(event, address) {
  if (LABORATORY.test(inside(address)) && !inShell(address)) return serveLaboratory(event.request, address);
  const client =
    event.request.mode === 'navigate' ? null : await self.clients.get(event.clientId).catch(() => null);
  if (client?.url.startsWith(scope) && PAGE.test(inside(client.url)))
    return serveLaboratory(event.request, address);
  return serveShell(event.request, address);
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const address = request.method === 'GET' ? shellAddress(request) : '';
  if (inShell(address) || (address.startsWith(scope) && LABORATORY.test(address.slice(scope.length)))) {
    event.respondWith(serve(event, address));
  }
});

// SHA-256 of every file that can be kept, written by tools/verify_release.py. The caches of the browser are
// shared by all the sites of the same origin: a copy is served only if it is still the file of this release.
// prettier-ignore
const SUMS = {
  'assets/bench/after-run.mjs': 'Shyzqo0+N95AG7Pvv0kyB5MHZtTv8YdYOgzDJYtKjFs=',
  'assets/bench/bench.css': 'CmQ/iQ+aoMwgejnMb/TIj6Rjv9txGNvvCuCnzI7plZ0=',
  'assets/bench/catalog.mjs': 'BrOW0FicZce1dj59rF7F1Kih4Gzy6CO0c0f+0bISmtI=',
  'assets/bench/checks.mjs': 'Nq3Zlex/g+8if2S44385z0+qwSiRKLBO+1LOQrA/yDM=',
  'assets/bench/commands.mjs': '8YszP+9V9M7KqmAIAhaekq2GSQ/I3gYlzxAOE0sLdxo=',
  'assets/bench/completion.mjs': 'o/MHxiMDDo935uhXH+1u2Vf9ZPf3tRnToXzcEDyUL3E=',
  'assets/bench/confinement.mjs': 'zaZERcou2w+FxO29JEXbcMO2ht+ZfX1U9yfqJ3w1XsQ=',
  'assets/bench/controls.mjs': 'WFTJRK7tkufMjUxHVdIc6j11/Uvt37VVESmjD4FQlZY=',
  'assets/bench/csv-references.mjs': 'Ps1zYJpm5XUeBUQnAeiV9SottvGsRPBez+Tby/4A4VM=',
  'assets/bench/data-pages.mjs': 'ikBuFhVzPgSFPBXXNyxL3sjmdeTX9RBTRNvOgr4pp+A=',
  'assets/bench/documents.mjs': 'Xw4AfNzVgDfzCG9AMgNWAneQTB41sRBuaQpkLPDVloQ=',
  'assets/bench/editor-tools.mjs': 'IqtxdMkgxpIzFdyyQ0LyAErS112vgdDBOYE0tm1vZdo=',
  'assets/bench/editor.mjs': 'G0C6RPnBaCYs6FFpWDXEKs8OQ4MrB4wHO0by3cFmpk4=',
  'assets/bench/elements.mjs': 'VZcZY43ptHwHIUuEskzkTqKhEzP9pB1AJ/iTh8E2hr4=',
  'assets/bench/engine.mjs': 'maoY5nl1lXPAzREVrnDBtQygmx6k9vwPd2nDyNeCKck=',
  'assets/bench/examples.mjs': 'qghvQ/0B6WmfiHYcydxH1zdapBAL02S4ixExjh+DB3s=',
  'assets/bench/execution.mjs': '9+wVe54e3+MnFRBfzHxcCzN7Zqnjg3RA1zPP7n5K9Vc=',
  'assets/bench/explorer.mjs': 'D182l+H4qrizSNx1zXgR40s2ztwrLuJuMBqr80IUe1o=',
  'assets/bench/files.mjs': '4HXK983XwC2ejoW70ZiU/Ob6mtzFgWN/5arpAOqW5gc=',
  'assets/bench/help.mjs': 'vQqdOEdnSIvSPyFFmt2/Nl+WcYWpjsseD05wel/BIBY=',
  'assets/bench/images.mjs': '88dJmy5iCtF8Mtr1493N+vNjDPN9C93oTBHgf6oQnN4=',
  'assets/bench/importing.mjs': '50CZBlgDaeZ307piHz5UKIVhnQ+DAPlu8jfAKZnZSkc=',
  'assets/bench/layout.mjs': 'y5u4IC1Wj2XUbdVDWlegwGqfR1FhRJNF9CqdBL6tImA=',
  'assets/bench/library-cache.mjs': 'X7kvur+am6i0CxmCgqgOo86ShndGHOI816RF/dUBvq4=',
  'assets/bench/local-data.mjs': 'KtExYiX74MDsu7ecYXRh+XGRAM83v36+Ew3cFy+iBMo=',
  'assets/bench/main.mjs': '4XEqxEhErcL9GQ4kYNcnUPoqLSc959rOpJGtszdbM3k=',
  'assets/bench/messages.mjs': 'cW5+/IomVMgIt5jAXoV11JHORLIRWPYZ0h0uBESiwtA=',
  'assets/bench/notebook-cell.mjs': 'JCM5cZR6IyrX7W0/IlzpUYEBkfUhvjLDOkKY6/AfoOo=',
  'assets/bench/notebook-data.mjs': '1QEY6M71q8zC/dVfrlWXRCYJpqRd/Ibve0sZVLYm8Gw=',
  'assets/bench/notebook-file.mjs': 'uTshBPJ0P5n7VGKBAPl492sctjMRrw7ARpdEcF/XdJE=',
  'assets/bench/notebook-report.mjs': 'qYDAh+9FVe751/n2f8HjzU6WhbZtmkKOMUzUXD8z5cw=',
  'assets/bench/notebook-run.mjs': 'lb0unxBYoTXTbd9tB6TFGbBgA0MKylcLAfPyRBb/iJ4=',
  'assets/bench/notebook.mjs': 'Kcem/7z126pQZnN2XKPBmeFNcy0sGOEBgv2cpu2bC0k=',
  'assets/bench/package-lists.mjs': 'ZYgC1awg6z0jr2+1Pzl26+eu59fw5pG+YcnSbOhy0I4=',
  'assets/bench/packages.mjs': 'e2LDnS2NExI+6PjvT4vQnKA/Na2/JJFb0lDFaqGqFQ0=',
  'assets/bench/panels.css': 'MoBzYGrsaDpgoDZW7MdpQYKIjoXxslz1Lq6ItjgstBs=',
  'assets/bench/plots.mjs': 'a2DoI0qMMhHiWezbgOv+UJwxBJdzI+rDI9en4yHe7GY=',
  'assets/bench/project-file.mjs': 'arkBP8PihtqTWgFyLFCkp6eGwzDv/RmOYEnahLkh9QQ=',
  'assets/bench/projects.mjs': 'PH7NHBB/H7UAkQomldrYfjCPtM9vvsylM6Q4/R3Epcw=',
  'assets/bench/record.mjs': 'UHy2zJJ9YX4XTh2oonsTlwvq78CKxnYnUGMJLRHjwww=',
  'assets/bench/reproducibility.mjs': 'WuqxqQ7WTtVlYQ+7ZBTn6CaXU5SVFHc/Y+5HBF5rW7w=',
  'assets/bench/rmd.mjs': 'Ae6NZWjqmyh12BZswVk3hhQ1bmMHcCGWSmqKD0cq+SQ=',
  'assets/bench/run.mjs': 'QtnKyQDDZonwNN4YTvu/VO8r5aIdE8pv2PXS1k8Gk14=',
  'assets/bench/saving.mjs': 'pQxesczVJN1oFFAvXzZhfvAPnVLppQe0qXuqHuIXn5Y=',
  'assets/bench/scripts.mjs': 'FO4O+8pBIIXabmN8Fkt1+rl+SR+NiYBQeqedgDU6iqw=',
  'assets/bench/slow-motion.mjs': 'OK5iOig+CdR7YTKp2xGd+Bl/b3IL3JKwV97jpRPFLv4=',
  'assets/bench/state.mjs': '3rjdbMgjD6C+uPpSv2vKAq00cIjP5AYC7eH/mYG6ifY=',
  'assets/bench/storage.mjs': '8eZOj3UerS2IkWveC6Ebj7eJyNPehKQJ5jbXjvgy/kU=',
  'assets/bench/teaching.mjs': '77JFpEVpSbJx6tXv2G0O36Clsiug5w/a88ag50Y1ADI=',
  'assets/bench/viewer.mjs': 'pROZpfPMSIl5WN63VgnRoPCjEfv0CC7P6hEl2deLa80=',
  'assets/common/background.js': 'LZxEOIyUVrDAM4bQiW96LHE66J9KgVcTbrdDKyu4BhY=',
  'assets/common/dom.mjs': 'k8XVpDRV1kGpuV2ZgnD8dox7XfYLFD/u+325ssnDzgQ=',
  'assets/common/fingerprint.mjs': 'MzLgjGUvaMG3KMNrSqrHGo1EnpydFbm/Si9dxv560Ys=',
  'assets/common/fonts.css': 'KXa/oRDdfMDQxs9zbfwANS9o4ZanEdovZaTrA6Ymb3Y=',
  'assets/common/guard.js': 'ZhJ4lbe7OAz4gKDsXPei+tWBDjKcCLtUwBs86qZwifQ=',
  'assets/common/i18n.mjs': '3sdCwEnWNGaEeGskV+SjW+SwbcOz7lh+a56993gqwI4=',
  'assets/common/limits.mjs': 'vcqhiolKGRHp+zvGl851UIq9rzEDcNvuQ1Q3zsbGxf0=',
  'assets/common/markdown.mjs': 'S+DnZZbkVqDMRJVthLli/6oFZcgF5FMqO7RCLmIvW1E=',
  'assets/common/math.mjs': '3PEysImLeRb0oGI1lQGAIQVgLi/6wIA2CO2pFRZfRO0=',
  'assets/common/offline.mjs': '7A9tziPkoIv4++zaT5SK0dM6MMNklh4i6FkwCAaM51s=',
  'assets/common/paths.mjs': 'YVyGKvPdO8CtAk0JsSxSUJQ8dfGYwutrW+QmFnYgFDI=',
  'assets/common/portal.mjs': 'IauB0DP8ViWzvf18y2DxCv7F4OrI9MQf/Bm+ntcNt18=',
  'assets/common/r-code.mjs': '9arDBgw079/nIvaFD423tTpfddjTyLvxrJqYZA18izg=',
  'assets/common/r-worker.js': '96x8vAKk8MxbkRhlcSyv3l3nRC9EpOCV/x9ifAM45bw=',
  'assets/common/recover.js': '7os8qT8KVedO6IgYy8LRwSW3zdTJTaS6gVQYm/dmUro=',
  'assets/common/signature.css': 'A9M4np5/NSGsd9SL9Y+PZmH3b+eWHZ0TTfkJjJiOxeo=',
  'assets/common/text.mjs': '4iSp0k35y7MRfoYyJfukmKqcOsvyIlhTeInpsQhHmD8=',
  'assets/common/texts-en.mjs': 'IWuVv8o8vi2oJeNwj+6Dq4xM0Xuakds/7ar2jUCYDBU=',
  'assets/common/theme-button.mjs': 'h/0+v+xLKrMiSu+puNlCN5MP8o4pWf4qrUieYpc4tB0=',
  'assets/common/theme.css': 'YT9/FNaiwCwwVdUtKnHUy0fRnQKaDxZ1E2zI+0epiQw=',
  'assets/common/theme.js': 'M9Pt259ab4amaIw/JtttGQp9ki4p/J2SklOvoUf9cik=',
  'assets/common/webr.mjs': 'EQb7hnGnDka8Dkwe2Fjej3mG2HM0OicjePxKf8F30SI=',
  'assets/common/zip.mjs': 'X+0cy/EEHT/50T2PsJPdTDrsD+YiOAGshE5IFtacZ7c=',
  'assets/fonts/chakra-petch-600.woff2': 'pYiGlunrG0u77MjrOSK4Np9J1L3bciY+Azy9F/OZvnY=',
  'assets/fonts/chakra-petch-700.woff2': 'zlCV3ByyAKqpOeOAZ6BncBjRDp8m7DjNzxVXrFJPx3U=',
  'assets/fonts/ibm-plex-mono-400.woff2': 'CJSfco3FLVKOabFmfRXImlaGpO6aKW/5CYOYX5nDgPc=',
  'assets/fonts/ibm-plex-mono-500.woff2': 'AdKFRHQJyKWIaSFiQ5oDi4y9eHEwnuICZ7DS2RxujiI=',
  'assets/fonts/ibm-plex-mono-600.woff2': 'DR8LjQciIk4y6fKCYb3IbHkRW+c0RK5ezrc5dqG834M=',
  'assets/fonts/ibm-plex-sans-400.woff2': 'O2RpkdMAVak6TsxJlxPUNHlTp0qUfsq0NatyBwy9qw4=',
  'assets/fonts/ibm-plex-sans-600.woff2': 'iWCFHWkcBU7TjiWb3PGmGQ0Ve0ID7VuzLGMqhj+47C8=',
  'assets/home/home.css': 'WPLskr7kmQNhQ+6arkhGWSxCCVT685kSqaJG4R4nI7o=',
  'assets/home/home.mjs': 'VPdw8SOV4fgtH+rWmrdtS/joD9truvOpRsgkqqRZlLs=',
  'assets/home/old-addresses.js': 'HsOt8CoYPfcVvhH2494cEdB6aalVlu0PqmJvlLfsZIg=',
  'assets/images/icon-192.png': 's0W3Qs6DT3RiN/eIf33q5f5m5Ed5iqdbT+dwr9yRoyU=',
  'assets/images/icon-512.png': '8+yVtIgHQzIlbyylzyec+gpcwD1Tf81ZtB7es1m8REk=',
  'assets/images/mark.svg': 'pjfA+kAgEhPXnGqXGc4VrWJcBdXrT3WBRwO+zV00MAg=',
  'assets/images/symbols.svg': '0VuRHBmFFfteSnjLqMNukJzDuUgWEjrkMGDmya9l6pY=',
  'assets/lab/arm/assembler.mjs': 'KnHHHnnbVGTTLA3fomQqUCRoLnFrHq+cgESFvucqpwg=',
  'assets/lab/arm/encoder.mjs': '3ucsSYcVO5v953jJWREBKL/db4ryHy7ebQ4uNUW6YCM=',
  'assets/lab/arm/isa.mjs': 'od0ohEp3tF5KZvJvc5h6QKuBx9mg735mTx3rctKB2T4=',
  'assets/lab/arm/layout.mjs': 'mcDl7WjOH5IMqbzYMmH6lVzw+PEIhTijYNAmE1hTEP4=',
  'assets/lab/arm/machine.mjs': 'ob7UKsonI6Gz8KeUd7f8GG4jdyuyTzbnYeg5DgEkiGQ=',
  'assets/lab/arm/processor.mjs': 'lFGz3l0gToYrS1IJjVyXgRzrErIcl8xM1DFuaISPAmo=',
  'assets/lab/arm/story.mjs': 'RW6DK87sjfggDFKA8LTH4mtKiZwe1c1xdUbv3EGtakQ=',
  'assets/lab/arm/vector-code.mjs': '9qfW+5nlIBBZDEeH8AM6PoM/aqf9Ge5feKCiF5/5Nh4=',
  'assets/lab/arm/vector-run.mjs': 'hlfZ/lUjyu2i9fPqicRVbmvjSQo9/sOV8oixSW1kETE=',
  'assets/lab/arm/vector-story.mjs': 'X9cHJ9eMd5eJS9fgonCPLQPx0LVLQH74Xa6of3iBPhQ=',
  'assets/lab/arm/vector.mjs': '5ECEkFbbWQr5Wwhf0yMB0g+boUBTC9vMbBUNebbNPVM=',
  'assets/lab/asm/computer.mjs': 'E/RSsxHaZIziDCi7PAJFxzOs83D68rXARKy3hJvu3JI=',
  'assets/lab/asm/engine.mjs': 'm91UUjrAynJ6rIKbo+bcF/XU3MsZ8Ltxf/n8LSawT7k=',
  'assets/lab/asm/library.mjs': 'RDTWgDJEu30YRmP8b6qltpIXIkUEQyZpSY0rchWe4cY=',
  'assets/lab/asm/lines.mjs': 'd1CbZpY/Zmi6ZFGD0dcsaG5ku97CdAbDvu4LceruvXg=',
  'assets/lab/asm/source.mjs': '7/yRUaTCfHW2JRiM6clJn+mGHFR3WznfrroO5nj/tfo=',
  'assets/lab/asm/system.mjs': 'rWLVa4D3WRnAlUHbaYR4Y4R0ra6P2eiGBIwlVoSrWnM=',
  'assets/lab/asm/tale.mjs': 'G0Zqzql2YCiFhtqKQjLW99rdfIdINbTVuW9nfc7KlLg=',
  'assets/lab/asm/text.mjs': 'IzZLGVamoR665WuoRLqtg4kh+sBzf2wsBM6/0aa4vrA=',
  'assets/lab/asm/values.mjs': '9RGps0s8ULB4enqXrizNNBZK3E3hR3VZX9JdBf+kJ1E=',
  'assets/lab/computer/board.mjs': 'AuFJKd2/T0dDBmxijI6EnTp3uJqOpsDjYJSPQl+6mF8=',
  'assets/lab/computer/boot.mjs': 'FrHTfVC/Tx6dbS+GfuADhjyxGGBhYTezyHUXx/bymYc=',
  'assets/lab/computer/chip.mjs': 'Zt/3NHQRQA8QN6wlH1Suz2MQoz7d0S/hb0CMwBsMqhY=',
  'assets/lab/computer/dram.mjs': 'G5yZWEU3zPn3Sel+Pi5BzktQ6LWbr1q6DbOI3QRN+ps=',
  'assets/lab/computer/font.mjs': 'H+STQtfEx9VSXVcx3u2ovFtUQQ8iparZMLrcSWw96yo=',
  'assets/lab/computer/insides.mjs': 'AaEsrS2N4cggDQ7W/THnXnOxYNKOeCziFi+w3Z8V24c=',
  'assets/lab/computer/journey.mjs': 'g8dnoXh97P5yjMW1wCgWDkcbwdQS6VzGV0phwwJSy/E=',
  'assets/lab/computer/single.mjs': '2YdlF3bvgSjUNlbkTdneHmKwn/lavsIPfHC6eeiBWUY=',
  'assets/lab/computer/solids.mjs': 's+OUekHCXQNuT34GXMC2DQ/r89BMeR2Pr2Pg3vf/cbc=',
  'assets/lab/computer/times.mjs': 'cfPDLKZ/Sya0nQz7fnliPpSlFD8EpPplDhvTJPQONig=',
  'assets/lab/computer/tower.mjs': 'fkxe3rhrDA2AeJLAYExA3sdGsEOUfVZbTXbaQ17HOMg=',
  'assets/lab/computer/views.mjs': 'hEn/FAdJamZExgEzO8o9io5e0Z2wcvkKSvVt+qXot/0=',
  'assets/lab/drawing/draw.mjs': 'xtqpqts6DSHM7UhfN08BMhWZ/sAT6FsWECWG3e/5JI0=',
  'assets/lab/drawing/drawing.css': 'i7WI0vbRlJIjNmTE2VTFfeT2CB1kTvnCKL/Acpf0ziI=',
  'assets/lab/drawing/inspector.mjs': 'H1LdCwMRmkPVxnbayeow5Qb/UOI/RpCw51crHqofVtM=',
  'assets/lab/drawing/player.mjs': '69CH1YPAT4oo6PyWv/NMlZB1QPpPy66nifjpUSwptWE=',
  'assets/lab/drawing/scene-content.mjs': 'uNWIWFyesgxncriU1f2KnW5+xXzdopEdApqGzL6n6kA=',
  'assets/lab/drawing/scene-layout.mjs': '0YMHq/rRF4ehTRsFQw5UjsgD8hWdkz8QF78zvy7YpZg=',
  'assets/lab/drawing/scene-paths.mjs': 'MEOCFhMTpupbwtFcAXcQfaPd2zLFziRDgZ28OX/wPu4=',
  'assets/lab/drawing/scene-solids.mjs': '6kl+Dph3lM/b5p0I9k7Y3RSwqQJDK4EY6CboAuV0RLs=',
  'assets/lab/drawing/scene.mjs': 'Ixmq6s4wWEVkEpJDcJUpZQAVVszaNk/tsRNS+JvKOLA=',
  'assets/lab/engines/cpp/code.mjs': '39Aj/yvUU2/r9qGBlZ5vz7AqjtQWlDJw+JIGLszR1ME=',
  'assets/lab/engines/cpp/flags.mjs': 'H7lFbfb9pZSKn7p4sBdJu4Rb6N7g4GKIMZJo9V+VNIM=',
  'assets/lab/engines/cpp/observe/declarations.mjs': 'TLJQAcHbYQXkgcYxxxPkCMnmmh+tA0aEuE7f6yTJ40Y=',
  'assets/lab/engines/cpp/observe/expressions.mjs': 'qEOei4V4dYNhwDsIO8lIWJsySDbPtPKu6fE6sTl1zSc=',
  'assets/lab/engines/cpp/observe/statements.mjs': 'fQQsVm9sh9LcLZe2i5aVg0123OSgnyzSOoEy9WWxot0=',
  'assets/lab/engines/cpp/observe/tree.mjs': 'sYZKe3eKACLPj5h2mlmu4XlLKy7q43U3QmhwQit+cQ0=',
  'assets/lab/engines/cpp/observe/walker.mjs': 'WkKNknz6vYveVyhnwZ9JJtrn8Dc+gN3wKgnA2UL3gz0=',
  'assets/lab/engines/cpp/observe-memory.cpp': 'fL4C/3m7uDlikmoOLPWyVewiS0N2NZgspqDgvsGuSx4=',
  'assets/lab/engines/cpp/observe.h': 'vku/W+lx5RGbv4a/WwtuCi25cDWYKvoyDT16FNzLZrE=',
  'assets/lab/engines/cpp/observe.mjs': 'bczkrsF6rNPDUfJcxr8tAcf3+5WoKa5duC/0AfwlDI0=',
  'assets/lab/engines/cpp/state.mjs': 'xCYbqG3RoHoRBXkl8QAXkThHQ+p21KqblDaxq0JQs68=',
  'assets/lab/engines/cpp/trace.mjs': '51S3WoST1Aer3payU7DD9cLQdAN1wnFFCIPxf6vDMps=',
  'assets/lab/engines/cpp/wasi.mjs': 'sdE4W2N7UcE4AMXVy5Jjprhi2g7qPRlYc6B/L6s/Ras=',
  'assets/lab/engines/cpp/worker.mjs': 'EWqiH6AgV41pauhDLBsx6jSQ/lwiQ9hrF1gVRiIEjcU=',
  'assets/lab/engines/engine-files.mjs': 'h0p1sqvmfy0/X3fKNRKBXx2VFbAa4rRhCbE9w97UX74=',
  'assets/lab/engines/gently.mjs': 'jojtijZilzmkX5fFjlWBXz8i9jEWvNluzpL494l22Kk=',
  'assets/lab/engines/java/classfile.mjs': 'BsbVAADi/Q3DKCY5co1r0mRUBu4dWsUmqaDUvPfmUys=',
  'assets/lab/engines/java/code.mjs': 'oclKGW7ESQduTq7Wx0G56kriljvVpJzGHAby72qPizo=',
  'assets/lab/engines/java/compiler.mjs': '9/tlKyXMB9YAGiVpHjgyAxDfXy66Fr+pbN9nMe6NgrA=',
  'assets/lab/engines/java/files.mjs': 'VeZNeDPaz05IEq27sB7PmPzss1xHYKWzpvXksDt9daU=',
  'assets/lab/engines/java/library.mjs': '76ajDvvAq3TGbH/UvUJwcDDm6hDaFcl0+IKXjsPmCbQ=',
  'assets/lab/engines/java/names.mjs': 'l1QmLIJsBTeG2WxGWyuZpvvL83fPXrw5+devzrRF6rs=',
  'assets/lab/engines/java/observe/expressions.mjs': 'EHsnVVhNUVov3AnZdD2qfrT0x33dOH8GMi3qvLwfqBc=',
  'assets/lab/engines/java/observe/members.mjs': 'WkCMNqnMoGrTljArBdDM6bIpmuZtQdxsX1/ImdJBRII=',
  'assets/lab/engines/java/observe/statements.mjs': 'XMyHTVBkT9XyIP/PX6G5wPPSPREl5EHp/pCaetcG260=',
  'assets/lab/engines/java/observe/text.mjs': 'ZkNh1PnG+jnXjXOPVrDYfmskmwhdcEMTlmFJVkIJSGo=',
  'assets/lab/engines/java/observe.java': '8OzVlT3TBgIGQelSA706s1w81tytag+Qo3WhL7HEFSk=',
  'assets/lab/engines/java/observe.mjs': 'PEN46uX2G9eaAO9wk/vkrmn+CcNQmXx9IgMIFlSFHT0=',
  'assets/lab/engines/java/runtime.mjs': 'Uluo/UQTtSmRNg/1eGu9yuMatpiUWDUGOtBEcheBmnE=',
  'assets/lab/engines/java/source.mjs': 'n/AnqeQdDWjg/K35/Nl1s2Yg7uIsesKN0RC7SzszYnA=',
  'assets/lab/engines/java/sources/library/lang/Ending.java': 'DAI7mfuYZOiTENOINzDI+8aqd22fy1STOUlWmk/LBEU=',
  'assets/lab/engines/java/sources/library/lang/IllegalThreadStateException.java': 'mboy0r4cM1A/x1T6zfnIc3+/+w1AHnJnO7dzjuzmruI=',
  'assets/lab/engines/java/sources/library/security/MessageDigest.java': 'z3rpaZf/NH2SBxNbyKCdvhql+HroH1MQf+RWelhh2II=',
  'assets/lab/engines/java/sources/library/util/HexFormat.java': 'H1cFFtsRhRA9zpKEKbh3fdWCKCL1snjtLCoX/HN2TE4=',
  'assets/lab/engines/java/sources/library/util/Timer.java': 'GtGBFvvy3siKtBv4MD8y9TJQnA882Wmufg6i1POObrI=',
  'assets/lab/engines/java/sources/library/util/TimerTask.java': 'TSgklWpey0ErcrwntlE1Ctuc6EDvdizHZvd8k64Y/lo=',
  'assets/lab/engines/java/sources/library/util/concurrent/BrokenBarrierException.java': 'xOqxZa94kNR0EuwCMi0v9IuOp2+DRpJiaXjCIy/xYFA=',
  'assets/lab/engines/java/sources/library/util/concurrent/CompletableFuture.java': '5XdmqElfMaryQKMbYjdinK2RHU+7Hd4gNjdq29UKLyk=',
  'assets/lab/engines/java/sources/library/util/concurrent/CompletionException.java': 'RWHRZCucXPKlt98XLbeBZ2vy2eEjVU8qZhQaB0O6E2s=',
  'assets/lab/engines/java/sources/library/util/concurrent/CompletionStage.java': 'aAWmmdKh6DHn1MXdGUb6r+p2/aKbMFelk6jMaOvorJM=',
  'assets/lab/engines/java/sources/library/util/concurrent/ConcurrentLinkedDeque.java': '8KL5f2fmS3chLdpAvqW5q+D+5S22sH1nVQARxBInBjU=',
  'assets/lab/engines/java/sources/library/util/concurrent/ConcurrentLinkedQueue.java': 'TfkyQpDZomnDuoFpEDSETWSJfgk3pjbWNYYeEQR0gA8=',
  'assets/lab/engines/java/sources/library/util/concurrent/ConcurrentSkipListMap.java': 'tdo27IFnotc8d0b1zQ3GeESr8hKoDUdii5KxZUB4RwQ=',
  'assets/lab/engines/java/sources/library/util/concurrent/ConcurrentSkipListSet.java': 'T78j676EEdHau41p8NL7P0RCDAjxWZpAzdNdNFabRG8=',
  'assets/lab/engines/java/sources/library/util/concurrent/CopyOnWriteArraySet.java': 'bR8kzGmGpVyG2oidTmFHM7vbI7MOsUfWAMzKjmrxDO4=',
  'assets/lab/engines/java/sources/library/util/concurrent/CountDownLatch.java': 'patLhmcoazR+zkbDlk/e6CrXrbo75BVuFbCOSYFPG0w=',
  'assets/lab/engines/java/sources/library/util/concurrent/CyclicBarrier.java': '/NRGTxvix6kZEZMc4zq1Hjv1dlq5pBFblMyLhgd1CTk=',
  'assets/lab/engines/java/sources/library/util/concurrent/Delayed.java': 'e74BopU3YRqaxQeEjmbBoX8xIH+nnEFPnBw0MLDwXpU=',
  'assets/lab/engines/java/sources/library/util/concurrent/ExecutorService.java': 'NHtvuyB6VcOM3z3GygPZRGPTDDx2y89dgzyNXsCk0GU=',
  'assets/lab/engines/java/sources/library/util/concurrent/Executors.java': 'Y17V+1NbyLLNY28HCjMRuClrX27yHMLfvKavILFk16E=',
  'assets/lab/engines/java/sources/library/util/concurrent/ForkJoinPool.java': 'ZWkHJmYjgEmIGwBQvFS7ZSSmSlTtvV0u7YPahpFXvoM=',
  'assets/lab/engines/java/sources/library/util/concurrent/ForkJoinTask.java': 'EjMRU52QuzydjxKi6b/G0uUq2Fta2o6YMZDubo+6wyk=',
  'assets/lab/engines/java/sources/library/util/concurrent/Future.java': 'BjSCA092eSJC6dijxpOsnsTg9Z74qDBudKYjSToEWsE=',
  'assets/lab/engines/java/sources/library/util/concurrent/FutureTask.java': '538HiYoRcZQl0yZ8aG4NnO2UZPJc6h6yeLZbvQl9pUc=',
  'assets/lab/engines/java/sources/library/util/concurrent/LinkedBlockingQueue.java': 'yYVLO0Thz9+1ZjHmq7Sz8CH8PiZzplNtdtQvFVUePxU=',
  'assets/lab/engines/java/sources/library/util/concurrent/PriorityBlockingQueue.java': 'uDDdFNz93/1gBBoDE9HqauV8pB35NtiOq2B1KsbDWVA=',
  'assets/lab/engines/java/sources/library/util/concurrent/RecursiveAction.java': 'Tno0OsLGVmmE0W5HfldwHOa6uXPJ9UNIpDQQuABO6+8=',
  'assets/lab/engines/java/sources/library/util/concurrent/RecursiveTask.java': 'Qp1NmIaQBrAGRmlhQ/GdNm77fKBMh+7SHwYHnPtxzK8=',
  'assets/lab/engines/java/sources/library/util/concurrent/RejectedExecutionException.java': '2xKWha1UvFH9h7Q0AO93qAj0Zusi4wz9yVQR0f0T3no=',
  'assets/lab/engines/java/sources/library/util/concurrent/RejectedExecutionHandler.java': 'mfovIQCHDo99Db52h8E6ckPOgrIbZCFA+XnAprCU5YQ=',
  'assets/lab/engines/java/sources/library/util/concurrent/RunnableFuture.java': 'Q5MZdKaVwRzcEnnNx//vcIwuFb7/Fp9CzwS67E+i7Us=',
  'assets/lab/engines/java/sources/library/util/concurrent/ScheduledExecutorService.java': 'JULFCJm47EMsUm6b05WNwu7YBLx4iYgTwR1oqPnMDXk=',
  'assets/lab/engines/java/sources/library/util/concurrent/ScheduledFuture.java': 'NujIh1Vw/GdMPH92tjzzPKTGSfbdTwrZoquQ2eNMMQc=',
  'assets/lab/engines/java/sources/library/util/concurrent/ScheduledThreadPoolExecutor.java': '1qSlX/t15ikGKlBvl9YdsDjAEWTBRyO6uNd513Nekkg=',
  'assets/lab/engines/java/sources/library/util/concurrent/Semaphore.java': 'RNFLyuaPKcYzrJILBARsDaY6IEw+pCV3mc36K8aqyXI=',
  'assets/lab/engines/java/sources/library/util/concurrent/SynchronousQueue.java': 'QXKNWeTYBWs6bjc7QpPvIbupNCAQH6SBRJOMsB82qkM=',
  'assets/lab/engines/java/sources/library/util/concurrent/ThreadFactory.java': 'sAXJWCg2C037peTPk212sCl5wFF7bziperJ+s4um08A=',
  'assets/lab/engines/java/sources/library/util/concurrent/ThreadLocalRandom.java': 'WuE+BcUHJJLWM3PD/MF/qoLYFqfHoEOQmND/ejJUpPk=',
  'assets/lab/engines/java/sources/library/util/concurrent/ThreadPoolExecutor.java': 'suugUv8fB4bMc2B9Hl8Rk4JTkvEnwt1/+cVH/J45Si0=',
  'assets/lab/engines/java/sources/library/util/concurrent/TimeoutException.java': '6iDezNlDmWpJGuGTHL6wXegBpJfmPgdvVTFzTgSjb7k=',
  'assets/lab/engines/java/sources/library/util/concurrent/atomic/AtomicIntegerArray.java': 'CkpdrzzyiJLC02xOQq8X6ZXAB1kpydgBXtFzePtEPfk=',
  'assets/lab/engines/java/sources/library/util/concurrent/atomic/AtomicLongArray.java': '2Wr6Dc7oG2LEZeYsHC2KaplEZIBgTOKWj0IHK32D0Rg=',
  'assets/lab/engines/java/sources/library/util/concurrent/atomic/LongAdder.java': 'dT+qkoeSsWZsu7nRM1N8mmFOnm6sTY1XXcy+65j4mLo=',
  'assets/lab/engines/java/sources/library/util/concurrent/locks/Condition.java': 'dwBszIZZAZxibE4aGlYHBEGy/wDGLxQ/0DiQGoD4ww4=',
  'assets/lab/engines/java/sources/library/util/concurrent/locks/Lock.java': 'Vb6KX9VEyhnq9JTBDeUTdA9nH5YWdyNpQU8drH23p08=',
  'assets/lab/engines/java/sources/library/util/concurrent/locks/ReadWriteLock.java': 'fh4JlCFBCVxYeE3PReyvXtZbeIZ/C367k8rx8Y2/Zws=',
  'assets/lab/engines/java/sources/library/util/concurrent/locks/ReentrantLock.java': 'waQNHZtQvywNDP5oP8t2xajaHM/GvJBhsuVOoYtR/1w=',
  'assets/lab/engines/java/sources/library/util/concurrent/locks/ReentrantReadWriteLock.java': 'n76aIOyy9ksYE0iF1lxYFdZ7yNxGkX9JjaH2BWYeK9A=',
  'assets/lab/engines/java/sources/on-request/IO.java': 'UFeIST5VpWMMchCNdgxeeJj0WlbjdAkkAvUdL0PYobU=',
  'assets/lab/engines/java/sources/on-request/LabMore.java': 'XAl84HTLcoBA33sAcY5mq4HKgX8/wIeMU6JLz/DpuBs=',
  'assets/lab/engines/java/sources/on-request/LabRoot.java': 'IYbbs0kwIFaO2imRshsj43zQ5en8/fYlk03hp/ynDcg=',
  'assets/lab/engines/java/sources/on-request/LabStringJoiner.java': 'LQVyCmsHelJN/hRaJVNmOmCj5UXDV+e7/Wr5WeDjw1c=',
  'assets/lab/engines/java/sources/on-request/LabTerminal.java': 'QiSLlnLzs4LvVGQYO8ilgSqZxtlrQd2R5xdCYHTuUdg=',
  'assets/lab/engines/java/sources/on-request/LabThread.java': 'DGDEG1cGjY29vODIGsiUZo4bbnRfQoVR05vG6XFN1VI=',
  'assets/lab/engines/java/sources/support/LabConsole.java': 'dvHp1BoKBbcNuSM+J19JSXw6S+3oCe0+S5Qu3n8sNHk=',
  'assets/lab/engines/java/sources/support/LabFile.java': 'nt9LNk/MIF5t18ZeKidqEEKZegqNXngwDfycOTgvatY=',
  'assets/lab/engines/java/sources/support/LabFiles.java': 'CXWEIPBVXIU9WmrEkTBlcHaogIwAGglnaaJ2L3rHDHs=',
  'assets/lab/engines/java/sources/support/LabFormat.java': '9Dr++KfqQgT9ZDPAxR0UMDrUIICDqRWC6kwJoAnozfc=',
  'assets/lab/engines/java/sources/support/LabIllegalFormatConversionException.java': 'xfEAUQ3SjwHFKBkmVFsC22zg84uXqAsYXT7VtBur/bk=',
  'assets/lab/engines/java/sources/support/LabInput.java': 'AYvo+e8Z/8ZQnQn08tQsjqh3rCuWGLiKY/SQvcO56Mc=',
  'assets/lab/engines/java/sources/support/LabMath.java': 'sCIv+IFEzsuMnuh9dRe8SAl+MmPimqpr/mJbUIf6NbU=',
  'assets/lab/engines/java/sources/support/LabMissingFormatArgumentException.java': 'FO3O9XYZhARpxeRD3fb35+N8+4AxIks2HfkIx3Ly7kk=',
  'assets/lab/engines/java/sources/support/LabOutputStreamWriter.java': 'SZ+B3vi9VHFyqpCiQ1Iq+H80LJgURmgmo++rWEgQJ/Q=',
  'assets/lab/engines/java/sources/support/LabPrintWriter.java': 'qXvXV06QAw0C5+PpnsHnoumdi/nAP7t1Ktp0u//+V0o=',
  'assets/lab/engines/java/sources/support/LabRandom.java': 'qRiGPPGXlU8ZHegZASONMrUaLzNYDm3WbOSHodE+lIw=',
  'assets/lab/engines/java/sources/support/LabRuntime.java': 'ZuKXvmswKseKvRg3L+m95syzDssyZx/4vv26FuyV/WE=',
  'assets/lab/engines/java/sources/support/LabScanner.java': 'azR8fPa+ZRcca1aWBqntiUUSZcw8PoADVV31HU8zoz0=',
  'assets/lab/engines/java/state.mjs': 'eApKTCrYRx6s3Jl00Gfo7biJ4w7BZIxIH4ijC30lslY=',
  'assets/lab/engines/java/support.mjs': 'uJnaMuJvkxvQvob1dG5jH7cTGmvGSEi+DY8EVgUnrE0=',
  'assets/lab/engines/java/trace.mjs': 'TVL9/4QhX61BcrQcvNOyKboohm1DAJ/umoX6VGwztys=',
  'assets/lab/engines/java/transform.mjs': 'TepPyR/A/ooS7sl1O9k6wvRo9wCq3n4cmqXS2ifhONM=',
  'assets/lab/engines/java/tree.mjs': '9sBl8SxUUPiF8hoabE3TTUSEgpv1e3ta8+5mqgBmlo4=',
  'assets/lab/engines/java/worker.mjs': '9xOx/VYwsPlHgExn8wt3fQSprT6CauSCxdmHNSLreC4=',
  'assets/lab/engines/python/bytecode.py': 'KTNw8aDBDBEEyrwQnDCUqFJHiTNMpzhBh1H8qhi73O0=',
  'assets/lab/engines/python/lab.py': 'TIg+wjXZMqskKcigGY/kLC/5JeIrixfG/7ITDesJshk=',
  'assets/lab/engines/python/observe.py': 'pRNSiKLXkiNxYiAvn0o4CFHY7T+sDR4/45mtBBBz5IQ=',
  'assets/lab/engines/python/worker.mjs': '4ymdAgeJnoKM9ks0O0iGxeotzzHdzpYXrN63dsZkAVE=',
  'assets/lab/engines/r/bytecode.R': '6Idkb5NK6nafyuvKTE5g1w6rD2OKURjif4T3YWbx/+Y=',
  'assets/lab/engines/r/observe.R': 'FhAljP4wjtz4pfovF3zdQoTI2B4PlOT+F5iqG4vwKZ0=',
  'assets/lab/engines/r/r.mjs': 'WYbMnWpYLNRkAtcK6DpMLQq04l8Z3GeXzX4vYwErueM=',
  'assets/lab/engines/r/session.R': 'a1aZ7EbOuhAoy29JlU2RgLJdvrMzbqaf22VHpW6nqpo=',
  'assets/lab/engines/session.mjs': 'QoSIwmU0pqyP0EbY04K00P9KVdmgAzMTALtWIwosyhE=',
  'assets/lab/engines/steps.mjs': 'ui4vcmCizZJFpi5uN41UEnGpA30a8MGABV3/IpzK2Tc=',
  'assets/lab/engines/trap.mjs': '6YPfDt6dtdrwX7Bjvx9kxPuunhxlZPht6gGzieFuH8s=',
  'assets/lab/engines/worker-engine.mjs': 'kC/26QVyIdS5/j/bzSjkfKKH5jGHiRGCTG0RMR3BXl4=',
  'assets/lab/engines/worker-host.mjs': 'UEUvjxAiDHDhIYxvJh8AhVyLVfdjmoqt751fO3C5l0I=',
  'assets/lab/languages/arm.mjs': 'Yf32cXLaDqDxfJlbedRU+IFtJRDQcyyBngD6VsFrEr0=',
  'assets/lab/languages/assembly.mjs': '4UdYS/W3Gf7LMaHGJkhLXXYs8EYRI7jO2zoMQ3uLXrM=',
  'assets/lab/languages/cpp.mjs': 'AHnYur0HIOg8DNCtmW74lto7veQgXUZFFwGbC2DvhEg=',
  'assets/lab/languages/index.mjs': 'X4KEs1BnxCtunwrEjBKZ9yKDSvvNmb4gT0mzex4XMA8=',
  'assets/lab/languages/java.mjs': 'e0chz83XGJE2qSUbH40zkLFan4yzbS+Fgz0tlNu+ZCs=',
  'assets/lab/languages/python.mjs': 'd6+10u2xYiGzSZ7nxE3ZccrCMkZaGxkOFmPjbWvxr2k=',
  'assets/lab/languages/r.mjs': 'bcb1DYivWPNHtJ2Q5aExkyGi4vhz986yjl9oQlJjbDI=',
  'assets/lab/lens/bits.mjs': '3M9AXGsukYjCWQjmvVrQtfkPh55f2TBbaHR2+xg+ylo=',
  'assets/lab/lens/cache.mjs': 'rPch7RMYHkZG2V6K20kGqjV5J17bqZ8MNaTgBXMIma8=',
  'assets/lab/lens/calls.mjs': '8Wa87FZseBV0gCE3EDrII2Y5Nv0Xql0i2Ya0XG/Z31A=',
  'assets/lab/lens/code.mjs': 'S8C9c6VVJCf3v0tAs0c1kunuAeZOk2r8qrtg5+1cmio=',
  'assets/lab/lens/files.mjs': 'x/p8D8vgwN7/+lMcvNrKOH0XJG2X5gpkboXfksUiRmM=',
  'assets/lab/lens/lens.mjs': 'jg//WI/kfBF6k5VuL4miq+gz7guMEP1X8EMZhgvRrXM=',
  'assets/lab/lens/levels.mjs': 'a9rPwuJTxf5KhsMhQf6s4S6tOH77+ANyQc9YDIZ4pyA=',
  'assets/lab/lens/menu.mjs': 'wLI1GzYw3yAtPeJt7G2K2FqNEFnpjvXDCqfVvBa/0QA=',
  'assets/lab/lens/road.mjs': '3LM0z5ns0NDaNyVLNzQoFZG6nVwX2vMl85U4ciBLzNE=',
  'assets/lab/lens/sketch.mjs': 'eZfztpvZtk2TVwkVwYjaNHPmw3HKI+w472j+U8lBsdE=',
  'assets/lab/lens/system.mjs': 'onQo1XblvQIVDHGXBt7GbwCCNTJqJhx85o1fYO6/Ucc=',
  'assets/lab/lens/views/bits.mjs': 'Ok1dr0N96hxjkOW3Mkt9pm4m0rQ4LLYtIIziMITHkXU=',
  'assets/lab/lens/views/instructions.mjs': '/ik301nAXZod5xZJvb+7cjaNCZ9mp5JvTzV9YFyIxfg=',
  'assets/lab/lens/views/memory.mjs': 'bydSf37t+wvUXlIA2EIJJbII75oXmnyG6SpUUrefjjE=',
  'assets/lab/lens/views/pieces.mjs': '4p3/cutffOlWgH3SBQkLhL3uoYfbghKSmShDO+/U+3w=',
  'assets/lab/lens/views/system.mjs': 'l5V4JdmNN2xm10yn9RA34Ec9RdX5rpnaIKtlLtTYmyc=',
  'assets/lab/lens/views/why.mjs': 'lSncqrRLKuSLGymmhJwMOV4NpMLrkLShX1/4G2sErPE=',
  'assets/lab/lens/views/work.mjs': 'N4r8ZQ9eO899wslveL7Plh/vUl73zfVGNqDVm8bugt8=',
  'assets/lab/lens/why.mjs': '4RMCUMYC8MvsQYwYMbGanzYLqt9OaUe565ybC7igLIw=',
  'assets/lab/lens/work.mjs': 'vD1vg3m57EbVv4p8Ap4CRp38nRh8O+goi/mIGnSErgc=',
  'assets/lab/lessons/checks.mjs': 'OJiieu+W5JmtLBTwk5zhsJ9EvUSTK/2pRIWjknduvR8=',
  'assets/lab/lessons/gallery.mjs': 'SybrRjBz05l7OEMTVfbYOhETrHorvx3tSu0Qm9XPP20=',
  'assets/lab/lessons/lesson.mjs': 'wdzb9saYbsqVo49Sl5zcM592wkRT9uEBEZOCBAynSkM=',
  'assets/lab/lessons/lessons.css': 'bxwe3XttTH0K/uWI9gLTGm39rRLx8DClGgQ9Q4AOopA=',
  'assets/lab/lessons/notes.mjs': 'iebrEvMiwATTayOv6n/1UWLTEUlxsDxGfSTVe+CC8AQ=',
  'assets/lab/lessons/study.mjs': 'n46DjztyMt2Z8FklVPPdlpoU3MR6k3qwb73RsFnS7Z4=',
  'assets/lab/page/console.mjs': 'zYKVaxNulVfrD9+9+EcC9Ba5JustOfep8m1Lnsa2nqU=',
  'assets/lab/page/editor.mjs': '97KWdFGLa4g4MPS0M0DrpwVMPjfbCURsOPHBLj5KNAQ=',
  'assets/lab/page/exercises.mjs': 'gAhou2neqleYorlyZs4Bi1Ap/2KJnQmPB4/GUBs9PO4=',
  'assets/lab/page/files.mjs': 'NlkDK3xKNMD7ZWLVSF2lsZrXRrQTstd7dFJyfj+KPAI=',
  'assets/lab/page/guide.mjs': 'iSjgOqd77/7TVNeDl6/Hw/Hu2urGmw+leyUth1vj3eI=',
  'assets/lab/page/highlight.mjs': 'BBEJj31R1wjSSI+/q6eF1LusmwRMr/P4LQTibxUwoOY=',
  'assets/lab/page/lab.css': 'SbWb6Xe+nrwQxweOQHYe/q47vdBhjL1kraD9MZpiQNU=',
  'assets/lab/page/layout.mjs': '+JigKUjDv79qhca4kYycxK2BpZDGpS3YTHAwgPwOC8k=',
  'assets/lab/page/main.mjs': 'ScZ+9JPhflhgnkumxIT7P6uWlABwDOlM5ycolcaZe5o=',
  'assets/lab/page/output.mjs': 'jolA7U/eIQtw59OlSj+mT7/QeyyVZBNutirNfbcCTbk=',
  'assets/lab/page/run.mjs': 'lop16mXCnCuNqWwXuzxEU2hntX95dzSQIBiPSdANHWQ=',
  'assets/lab/page/saving.mjs': 'bP2im1D3pCra5U6uk9kjGIQcwJ9KKUKtTrnVO3wSm6c=',
  'assets/lab/page/slow-motion.mjs': 'lAk24T4VP3N4iJuS6X10nA2aCzYKZShNkTXb0bCRyis=',
  'assets/lab/page/state.mjs': '6dPeR0VrcYYh4XALltdfItZMqgCFyPC1lmOLYqlufbU=',
  'assets/lab/project/archive.mjs': 'fwj3WbQMdU9bp/furiZIxaBzufRnDMl4jAHRgOm13jQ=',
  'assets/lab/project/project.mjs': 'ujeNaRqgosnYF3s0v7nf75oiOxK1aKW9a2/wOFQFOTA=',
  'assets/lab/project/store.mjs': '4/F80dVSLAtN2Xqt6Td3VzZHauN9dBFDgvN2ngu9VFU=',
  'assets/lab/trace/board-arrows.mjs': 'O/4eJDz/dAzbYmySmL200yv0yRI6Cm152ieY4BVZN6E=',
  'assets/lab/trace/board-objects.mjs': 'nIa/Kfl9VpHiOWMpYznlNXw5yfkxNiGnbABEkH3hVUE=',
  'assets/lab/trace/board-operands.mjs': 'z8F0TFKOb52NiHMGWQi7ELLsaEJyLnwwQs2xz0l2QZg=',
  'assets/lab/trace/board-stack.mjs': 'eiwRuHqERJ+FnYq1Aoukh567sm2P2JKhKdIK/rJwX9g=',
  'assets/lab/trace/board.mjs': 'WzCXFEzc71ZnuL6f94LkxnYORd9KHjKAXCzz+GnaWhs=',
  'assets/lab/trace/plan.mjs': 'ssz5YDzOO+pRuAYTC2gqMIKnqY7Hxr5FwohZtNnpBv0=',
  'assets/lab/trace/r.mjs': 'FIlteOSuIcso/ypVlccYAjzOn3hRhrIGGOONgmwqw2c=',
  'assets/lab/trace/recording.mjs': 'nvs5NnqmcItGm1YMFxqjoBq0FpzzuvwEgVXJ2uxlNZ0=',
  'assets/lab/trace/replay.mjs': 'ODOY9OklNjlqsWYF+NouPpR8c6RLG8xr/hgz9Wu8SHw=',
  'assets/lab/trace/tale.mjs': 'XBGvwCNApLb5B1EB/yClv4T/zVEMRe79tvuLAiJJJQ4=',
  'assets/lab/trace/view.mjs': 'r42KwmFpd2Heo/5UzBBgTcwy9ywGxaise2n+HWyz2qY=',
  'assets/lab/trace/voice.mjs': 'YlZRRpVhcn68ysIKani1gCqKYEctpHAgX3qfKRX8M6s=',
  'assets/lab/x86/assembler.mjs': '559TA5qd/ewDw/0bZU1jd/ocdgHspWzrtBFflCLvAnk=',
  'assets/lab/x86/att.mjs': '54EV5pvCTAuK+89s6rNroB6UrvEkHwvKpEkb2x6H1rg=',
  'assets/lab/x86/encoder.mjs': 'cX2ljZs4RKMoQ+zoMsPU9jG+Qb5EvtJtW6GYJ1JE1aY=',
  'assets/lab/x86/isa.mjs': 'tNY81I9EJ+R4qjvKu//n9EouqXUNZWtYGCJgKhIvqp4=',
  'assets/lab/x86/machine.mjs': 'yPNYqnGc+tnz4YdU9clJRmXriGgUUiFR8E7CBjO7rZA=',
  'assets/lab/x86/processor.mjs': 'I5h4vIwq25Zf2p2TrYnG2b8hrFNdn2Id8hcsgsY/VDI=',
  'assets/lab/x86/story.mjs': 'gskvPXhgpJVQpkofHZL5qys1EY/F222pqDMpyUZQBjA=',
  'assets/lab/x86/vector-code.mjs': 'el7yOE5A4jYNSOT1e4jgSqaGLluaOOM0BG1V7EcjwDg=',
  'assets/lab/x86/vector-run.mjs': 'Snb4rz1JFPTWQvQKMQ8FynU/OSA93TaBYLhNXOKjF8s=',
  'assets/lab/x86/vector-story.mjs': 'kOWc+3Iie6QpaVOzmmPO2kFZozJ1+LFO3VMI3s7F5v0=',
  'assets/lab/x86/vector.mjs': 'MB4+RZB+QjjwXVRHwMFdYbuq1PKutRJ72I0ti1Gobe8=',
  'content/en/examples/arm/01-aritmetica.md': 'SM9A77AsP3M5E5id1yecLvlYG0gZ/HMGnHTmARTYrxk=',
  'content/en/examples/arm/02-memoria-e-testi.md': 'rlzhMilYUC1Cj3rX5YgzyKq0uo7RlttbY9LhekWAn7Q=',
  'content/en/examples/arm/03-decisioni-e-cicli.md': 'tmBzotke0t3VHUjSfBPIlp6mKewjAbzOPLRKOpToyAc=',
  'content/en/examples/arm/04-funzioni.md': 'WIU+Bqv+Ibz0uHQmHO947GS3uD4aD3PP4KZ8fdPZvuk=',
  'content/en/examples/arm/05-bit.md': 'oHddc4xmf2odsf49pgI+42T/t/oSehEnvA+MY8kYyk0=',
  'content/en/examples/arm/06-schermo-e-tastiera.md': 'JP6tteal4bUDNFB3yX02SDyQojtHgN4KUo1mcVWZuVs=',
  'content/en/examples/arm/07-algoritmi.md': 'mQ5wcJbQb6AZqRRMYReEv9JodkvHHauPjCGtdvE3J3o=',
  'content/en/examples/arm/08-codice-sicuro.md': 'npggG1XGsw5SHALd112C0OttAR2NKpxxxqZhpeCy9l8=',
  'content/en/examples/arm/09-programmi-completi.md': 'By1pTixQEj3fQWPWrdJTyHWMjxqIfLm4M9HFlc2y6tc=',
  'content/en/examples/arm/indice.json': 'iWeUPqP71RwW0wpB30zhwkNJ9a6PwBup3iAthAhYw4M=',
  'content/en/examples/assembly/01-aritmetica.md': 'DrT2P7SQ/OPcCWOYkaOxtbsKLcCtQB2g6fao2l5cxEs=',
  'content/en/examples/assembly/02-memoria-e-testi.md': '7p8VqzoUqzGERxXlDTCZlwfpRfqg9Mrbb5OEGilWfKA=',
  'content/en/examples/assembly/03-decisioni-e-cicli.md': '+Vgijnsue7aiE1yjxc82OqlElicxA927QQlqAcKnb8A=',
  'content/en/examples/assembly/04-funzioni.md': '65OdJ9FdFMS54IcjeHOCTG0wkewPQhKzJd2AFiE5AkM=',
  'content/en/examples/assembly/05-bit.md': 'jFwutZrNHCcALRxxk9V9+tAhie33TnGpcOU19ivuohw=',
  'content/en/examples/assembly/06-schermo-e-tastiera.md': 'gHh0uKp6ODfWcYCLtGfaNVtHPXsJrqII7h1q3uJ2tfE=',
  'content/en/examples/assembly/07-algoritmi.md': 'liKLcjV3n2jzcrc+8oQVUBPGDYBivIofAVF2eKeN8GM=',
  'content/en/examples/assembly/08-codice-sicuro.md': '+aU58qm0Lp5S9O+slSHZBFlT2hFmUd+ZF3CJgnH7f88=',
  'content/en/examples/assembly/09-programmi-completi.md': 'K+HUWi4OQ21nqkTMS+Hbrx2hABAuIYTuX4uzucy4Txk=',
  'content/en/examples/assembly/indice.json': 'FyBJtEUclJUXYW7O0594kW/FiBhsD15ohCfgL7jALTU=',
  'content/en/examples/cpp/01-calcoli.md': 'Xw6f2Ll7Ah2w9laqClLzplaA+tDYh+pakH82rchKwbw=',
  'content/en/examples/cpp/02-decisioni-e-cicli.md': '9upX0lr7g5Tj4kCQU9Km8akQetje4JuFG/DVZJ2Aj3o=',
  'content/en/examples/cpp/03-vettori-e-testi.md': 'jqg3AzI7E0qx+uTq60n3s4V9Irbb0TtvR4SykluRDCs=',
  'content/en/examples/cpp/04-funzioni.md': 'WgiWoRz3vPRhY+tNbqERV9btwmTMgKYyquG0ldjL7ZQ=',
  'content/en/examples/cpp/05-memoria.md': 'RVLddx/you1W3+25Eu8cJnpKn0LOguhcyoC8oNJiVk0=',
  'content/en/examples/cpp/06-classi.md': 'Ztzyhn1Eh8rhu0w3W/nDc4TI07sHVTWBvaoNZHNH6LA=',
  'content/en/examples/cpp/07-libreria.md': 'b+eyNtvP/7ibEhXBE7jYWTqVCR/+pBk2HxBOeK9hv5Y=',
  'content/en/examples/cpp/08-algoritmi.md': 'vrfc+s+jmMiCEZEnoxTiCUa548sOPQgNQOA7nkKXHQk=',
  'content/en/examples/cpp/09-codice-sicuro.md': 'dN4eMNYdUJUUzU4apeZCfKEDMU8EnXUai+xo/u1QfF4=',
  'content/en/examples/cpp/10-calcolatore.md': 'YOlBe2ft4smwxYr2DZO3nLTr+TcNy/mvn2R9dwhxpFo=',
  'content/en/examples/cpp/11-programmi-completi.md': 'GI5qYGEg0ecSuQoPdDc04zpis8MXhW1Kw4fJMaVLxLk=',
  'content/en/examples/cpp/12-dentro-le-strutture.md': 'RBCpxDXPpgmAeucC8HasbnAkpEfGYXn4z9TEHj3rtnk=',
  'content/en/examples/cpp/indice.json': 'CXfn3NtR720nOw5W8Iyy0M3+rFD7iiNY7Z9uW9T/OgM=',
  'content/en/examples/java/01-calcoli.md': 'GYcVGI3pgWFS8lYovUUlznvnAYY8SRK1LMjGbSvqHtA=',
  'content/en/examples/java/02-decisioni-e-cicli.md': 'bociDoWQeh6iNIYtUZSc9LyUocBIRNs3O6ED7TAoVFQ=',
  'content/en/examples/java/03-array-e-testi.md': '1hXXj6tdo40Np4vycseZ+cbJK12hmZXE6NMN6PJeuNA=',
  'content/en/examples/java/04-metodi.md': 'MR8iRRhWeRZdhAvOD8Cxp/x9qQIREkDviP0CtilORsY=',
  'content/en/examples/java/05-classi.md': 'RUImq0IW4qZhk1wPpPezt9Up80oa2+4SpCBDBamYujM=',
  'content/en/examples/java/06-raccolte.md': 'YHPmh8AQ2csxW8ja+vgOy7bFY8zdHbtjkdpXsTzvx3w=',
  'content/en/examples/java/07-errori-e-file.md': 'EwIsjPWF13/5x24wHavxN9TtxNAHQJnGrOhcK93H4SY=',
  'content/en/examples/java/08-lambda-e-stream.md': 'xKCKSTVIaCrKFD+xrpJRgd/X11rEiOlIzj9t+4sMYI0=',
  'content/en/examples/java/09-algoritmi.md': '6+Bui++Pmt9fO54jShgfPugdSknYJIdfUnRNTAS9ueU=',
  'content/en/examples/java/10-calcolatore-e-sicurezza.md': 'bpRTeOzN43nUKohImnJdbljFm3J0+rIXY2UE7oEGNj8=',
  'content/en/examples/java/11-programmi-completi.md': 'KBwK/wApoSP7CM8/bhJH6AHgfGex2O/LcJ/OITkoFSA=',
  'content/en/examples/java/12-dentro-la-macchina.md': '9xBbuowTor9cx06YQEgBny9N5nHwndiokz+mOVz/ZIo=',
  'content/en/examples/java/indice.json': 'boRkJ8oX8+aK9PN0hlux7i6GMh6cr1DHOeH5L7q8W1s=',
  'content/en/examples/python/01-numeri.md': 'hlVq8TO2+GoBbGxQ3a9/D0ISr5uGVwqPvrNQ1hLOMpQ=',
  'content/en/examples/python/02-testi.md': 'p1UPrSOi2AAP6hbujJNTMWoje+xfS6jPLHfpzMjCXmI=',
  'content/en/examples/python/03-decisioni-e-cicli.md': 'I9FbDXG8kCIDxLcLjjeOw/p1+6Zgro0EnwO4iy9D+6c=',
  'content/en/examples/python/04-liste-e-tuple.md': 'zdR7lCMAgRZzijVov5tOSBRct23RO/k5cUwjI5zq/JA=',
  'content/en/examples/python/05-dizionari-e-insiemi.md': 'rFy1DENPlS2xIo+oyepOdjomeUhovKEqYYuomIiR/a4=',
  'content/en/examples/python/06-funzioni.md': 'QVm7wpLJTH64MI4Oae+OixkTpmGPCceIrYoXpIKRM5w=',
  'content/en/examples/python/07-classi.md': 'TJrFhpJ8Tbve/gFx3v9Xp5ZSr/j3+2JS0V55kOVcWpA=',
  'content/en/examples/python/08-file-ed-errori.md': 'UDxG3jlH/UtqpDQwUjMGxAb3XaKbPWpyKoVpcak+udI=',
  'content/en/examples/python/09-algoritmi.md': 'jphNSV/BUC/ORnYjp/SG3gSaycXdS1h1twG5FhRQGv4=',
  'content/en/examples/python/10-libreria.md': 'msVIrsgl8GXXcgR1qi2WoxfkO+CopdhXXd3qxiAtYmo=',
  'content/en/examples/python/11-numpy.md': 'XTJ/d0HbWxgZl5S7FfHQDpM6/0faWycYH5gvuMJy+tQ=',
  'content/en/examples/python/12-sicurezza.md': 'fXXDTKtz3ckJc+56GUHSA9v/+19RT/9/Soc2ExOHey8=',
  'content/en/examples/python/13-calcolatore.md': 'TWTQ7s5MmCbBRaWQlJ+X642RD6SecHeDm7Rqg/cyApQ=',
  'content/en/examples/python/14-programmi-completi.md': 'Q/LBflF2dPwXIjbsYYEj6yKk8gQ7ZOu71uDB54/Dy6s=',
  'content/en/examples/python/15-simulatori.md': 'doSq1+agoA5HKZVJuVMqPn6zvyym+OhrfXjeCWSzyHk=',
  'content/en/examples/python/16-dati-e-modelli.md': 'O2QLdF9rt88y+312M9y/nHYoZlipxL4W1Ghd78TI1S4=',
  'content/en/examples/python/indice.json': '7+TwSzQzVt1aNjK1oUt7LqnQlthzR0bPJxB0eqcU+gg=',
  'content/en/examples/r/01-vettori.md': '/dax3+6PX/1muobPp38jKtLhuvj0zN5+jctFJbEPtFA=',
  'content/en/examples/r/02-statistica.md': '74Scw6ExqHLVhrnw1vRMxUVcv8VBtfWAF7XdSCqWII0=',
  'content/en/examples/r/03-tabelle.md': 'iXfL+k5tIKHa2fDdqgWWUr16qirigVXafu7G6Mxfqwo=',
  'content/en/examples/r/04-funzioni.md': 'MBMgCFxLUhW6IiaU04XmMbHSQLecyUBq6v5LF8+/hE4=',
  'content/en/examples/r/05-grafici.md': 'imGv564RP2avGgoCtSBI/JlJzGsjPjDyhR8drDy8Fmc=',
  'content/en/examples/r/06-modelli.md': 'vSU3nJ5H1VHPItM19TpEavhbuwJVCahcJNY/rCYTGkk=',
  'content/en/examples/r/07-testi-e-date.md': 'qbEz2wHPwBhyDF70jJ6FacE2gdch1pjfwph8Nn9O+hM=',
  'content/en/examples/r/08-matrici-e-liste.md': '6zP2Bg9BSmQT3Xu04rNgzsVZApUFjLFBeGml/pJQ/qw=',
  'content/en/examples/r/09-simulazioni.md': 'InoTH00evUq6JntDNKj67FBhbnwOsoEVQC0pTn1T8iw=',
  'content/en/examples/r/10-calcolatore-e-sicurezza.md': 'g+t7tHqxEtj5xsR7oIoDP5EWxdqPA2uZZ1T3jLuTwqg=',
  'content/en/examples/r/11-analisi-complete.md': 'pwWBPfx9bfUk8DK5uifo8443jlvfx4OBDu7i+7iDPx4=',
  'content/en/examples/r/12-programmi-completi.md': '/3hdjKOEZMY8mx6muv0H1tBq5TeC/rAgeMACSJwYlZc=',
  'content/en/examples/r/13-preparare-i-dati.md': 'RXNY0cXiQxml0DcU+5gfgsquIr9V4gOwBZDrewPs7tc=',
  'content/en/examples/r/14-modelli-e-previsioni.md': '9NY4f6BZlFfI7fJLMDdPx3gZO1pCM7S2osCa/oiG4Jw=',
  'content/en/examples/r/indice.json': 'YXjajSddDDRD35RvItvYhCxbrzoBbzcKLqR6y6p+Grs=',
  'content/en/lessons/arm/01-registri.md': 'BhRR1BC6N/YdQ0KG3WDvMgvsZDSdouo8cuULJF41UzI=',
  'content/en/lessons/arm/02-memoria.md': 'Q5Q85KjGfa89mXY6nrc6KBKjHf6yY3dCniHbOnZOSoU=',
  'content/en/lessons/arm/03-aritmetica.md': 'pNBoLyhlkqja06VSq5dEY09voWyJ8JnJkVcsIRWJTN0=',
  'content/en/lessons/arm/04-salti.md': 'zM/mLIyY1R7FoOtHPLUEo/YZvCbY9rGI2711pWidC8E=',
  'content/en/lessons/arm/05-cicli-e-array.md': 'aAYQUvasPM+WEgGSvSdRvf/Yd2UKoTlqMJh0SxzNXNQ=',
  'content/en/lessons/arm/06-funzioni-e-stack.md': 'mrpMLELQbUEOb7zqifSPZ9zc2h3Uc9vOl8pqWDb+XIM=',
  'content/en/lessons/arm/07-ingresso-e-uscita.md': '4zMd1mGT8phxPizixNfHmOcMvfNXHYEXVBs4bevZ0f4=',
  'content/en/lessons/arm/08-bit.md': '8GPV59huUbrhpQ7vPYgrgDCLREoBjTrfQAEGm1PIuRk=',
  'content/en/lessons/arm/indice.json': 'mUcVH3snm5g8ubfKGwVSAnEPHuE8zE/PF5hlPp0QCgw=',
  'content/en/lessons/assembly/01-registri.md': '5zcO9FSzJLMi6BkCIDi/SALEq2ZEUI7gP1xkamg36Qc=',
  'content/en/lessons/assembly/02-memoria.md': 'nXaagIoi4HBs7gVAa9gAYLXWTo771bXrlTHBSwoWU1c=',
  'content/en/lessons/assembly/03-aritmetica.md': 'ikzzxUUBK9D1ynKU+ouuSURlaUAPBVrDI5LCoieOdK0=',
  'content/en/lessons/assembly/04-salti.md': '16vSmh7KISZ3qLVeC+iJIzZjiO6fgRSbByTXK79REVg=',
  'content/en/lessons/assembly/05-cicli-e-array.md': 'nRq9536LvXcQsF99vRF+PdtMKkRh9NyKuEY2/rl25L4=',
  'content/en/lessons/assembly/06-funzioni-e-stack.md': '7ziPG1E81W9fGBJwCsnhCmn+8/oAn2BXcrf7faSZMho=',
  'content/en/lessons/assembly/07-ingresso-e-uscita.md': 'P8t1q061+Gc3mtfFIiZpIoFHl95fYPQ4A525rdqYbfA=',
  'content/en/lessons/assembly/08-bit.md': 'KQMXI9qcJE+BVr8fG4tXRoT5HXBnjckbGzCW7DDtKdE=',
  'content/en/lessons/assembly/indice.json': 'eKf5uJeEEoJTxXCeW8qhZWL7djam4OjT0O+xGCHxx3g=',
  'content/en/lessons/calcolatore/01-macchina.md': 'HS8p9r0UXy9/Clc23YwYnseQuKOLPJAXWBmVw3BUIbs=',
  'content/en/lessons/calcolatore/02-dal-testo-all-esecuzione.md': 'njAAyBvBUH6F4ga/fn6h3RbLtKKr0n0zUj+agxvFtgo=',
  'content/en/lessons/calcolatore/03-numeri-e-testi.md': 'pPFkJPqDciW2uXboQ0wSdLpLBisl70oM+gIuy1cbexA=',
  'content/en/lessons/calcolatore/04-memoria.md': 'zudKal/+m0XWXFLEOv4SzNUxv7gZ/Y/YQpWXxHBF7YE=',
  'content/en/lessons/calcolatore/05-livelli-della-memoria.md': 'YclYIYN+Rkp/iWRDxLxwo0q4S+UZyPL+qMG/7C5XzyE=',
  'content/en/lessons/calcolatore/06-sistema-operativo.md': '1u5av0g96iFxm/BnbVDQc03sKMn7CXVR/Y29yQWFwKU=',
  'content/en/lessons/calcolatore/07-costo.md': 'e/vS1BoJqSgC6VODpVSD6cSqEnIAjHaZE0sDtVSxVN0=',
  'content/en/lessons/calcolatore/08-porte-logiche.md': '5D2pPfFmoV0uICftZ/yL61BEIsinBzQRlWii4/IhCzY=',
  'content/en/lessons/calcolatore/09-molte-istruzioni-insieme.md': 'WPWqzNWmwkKI9wkmzZbvqBRnQQZsmoRPOiGslAMW5G4=',
  'content/en/lessons/calcolatore/10-processi-e-memoria-virtuale.md': '9URjqDsKau5iZoGTJdXH7ZkkUBeNrXzuplObkI/DSHY=',
  'content/en/lessons/calcolatore/11-piu-lavori-insieme.md': 'kue0yRehPpWPrIWI6x8M9OM0cY/j7uTf25dIz++WA7Q=',
  'content/en/lessons/calcolatore/12-dischi-e-file.md': 'jXngSBY+zRMImGk8RTbcL6xpMTicGL3szbEX1symPlw=',
  'content/en/lessons/calcolatore/13-dall-accensione-al-programma.md': 'rhm/5UEEErPe4QCoUM9+pVPm86ToTueGwvZoDxlTdI0=',
  'content/en/lessons/calcolatore/14-dal-sorgente-all-eseguibile.md': 'RChTYYMvC0sOb7hfcQTdHcN7JY74DbGY1XgrsUdsN4g=',
  'content/en/lessons/calcolatore/15-due-famiglie-di-processori.md': 'gJfHR645nH/0JA3Juda8VWHUZVfCr1besJRq8SDSXuI=',
  'content/en/lessons/calcolatore/16-un-messaggio-in-rete.md': 'v3GgbleVEhdl2r2yQRWPGZkKfaMH4RlSwGaCI6O+BHc=',
  'content/en/lessons/calcolatore/17-la-scheda-madre.md': 'FvoeuVpu5DGbIUKufA/WyIDPXoL2dAeLjHYcQEakhYo=',
  'content/en/lessons/calcolatore/18-dentro-la-ram.md': 'DdDRlxpn5LdwQFZDlfX/tOWcvVve1DPYlRYLfLTlgx4=',
  'content/en/lessons/calcolatore/19-dentro-un-disco.md': 'n9jP84yc8Czs7uOHji1zrQ6eOzQ1r9YuR641tKSLj+4=',
  'content/en/lessons/calcolatore/20-dai-numeri-ai-punti.md': 'q49qUOU9GcQQFA38XnWeJRZCSZivaSFhFJwG4RM2JCk=',
  'content/en/lessons/calcolatore/21-corrente-e-calore.md': 'g9lJFxkYEpgNKqgdl/GmN56ZN111+FXgQts6o5omXwY=',
  'content/en/lessons/calcolatore/indice.json': 'vqnXVyK0cMwETzFRa043+RknLEfCKvAC5qHQA29T45U=',
  'content/en/lessons/cpp/01-struttura.md': 'DeHfSnvDoXxl8t2qLCxgYaJx5DORUyCyRSY73oGzmbQ=',
  'content/en/lessons/cpp/02-tipi-e-ingresso.md': 'gBOodQCFssDsrUwr5S2IVAIW5dJn2I996H8AXKfNzmo=',
  'content/en/lessons/cpp/03-decisioni.md': 'IFUClIFLNFuNGDgvK3AoSmVTmLSIq68oYCo8tp6BBaI=',
  'content/en/lessons/cpp/04-cicli.md': 'JN87VxITiba9xvZmAyhusucD5YM9Pu8qSQzywf9BveE=',
  'content/en/lessons/cpp/05-vettori-e-stringhe.md': 'dA734g6wqSrx2sNncEwvcrh+LQpqX9L+1oBXYYFshIg=',
  'content/en/lessons/cpp/06-funzioni.md': 'ihWfilj09QvKxZCfI51Dk9T6Zeq6FlJ6PMP/RxsnhL0=',
  'content/en/lessons/cpp/07-puntatori.md': 'FLjfFDsqT9WNIXBxNiDbLdlfK3/5w8Kshj8BRADns4M=',
  'content/en/lessons/cpp/08-classi.md': 'aAgrqmgo+VBkZWn0Wdw5QInZtztaakl7Blx7tbO1LGo=',
  'content/en/lessons/cpp/09-libreria-standard.md': 'WTMcGOzyrHyMMhS2dXXrp/3HrUhRrKa2CWzpOrwR4Hw=',
  'content/en/lessons/cpp/indice.json': 'su5nR/Ut/EJ1YmqBUJgC5wANN8Po+I+uI+E9ZJDwLFo=',
  'content/en/lessons/java/01-struttura.md': 'dUpuJc+O49kpNeckduYbyBuhei1LBC66+LgSC7V3dS0=',
  'content/en/lessons/java/02-tipi-e-ingresso.md': 'khW5uTC0f37e+AVG+diG556Vv95j36YyYivVwRQu/XU=',
  'content/en/lessons/java/03-decisioni.md': 'MnEHq3QrXxs9s0/dcEGBIqlHeb6BjYiVQ7ISyMBQow4=',
  'content/en/lessons/java/04-cicli.md': 'eIlrCzJP/SpfI/CHWzGzih2zU6Smg9862yDlFO1KVK4=',
  'content/en/lessons/java/05-array-e-liste.md': 'MUIRYnOiC/Ew65swLST5EEpDOpRRITgCUCKBEuj0SsA=',
  'content/en/lessons/java/06-metodi.md': 'ErnUBXqmHGb7nKWVxhSW98TTWD2HbHD079jjVZfewZA=',
  'content/en/lessons/java/07-classi.md': 'NiUE/6Emvz0VoxnG98TeHoT+Nl00OTW+R/pi8BsQ+4I=',
  'content/en/lessons/java/08-interfacce.md': 'tLIIGVTgoyuo8bksYItoj9KUMFCJXp+Tw9wlYSe2JLc=',
  'content/en/lessons/java/09-raccolte-ed-eccezioni.md': '7liL21d01973uzD8e1Seda/BHFyu0fSW1Ii4wc2pXIE=',
  'content/en/lessons/java/indice.json': 'iZyiQ0N4BkSJEo7tsiLZQNimNPob69BE/kE/FgMktjI=',
  'content/en/lessons/python/01-primi-passi.md': 'bL4wk+5iHoyXK7XoZ6FMSI6shxvuVRI0PYz6ihQV3p8=',
  'content/en/lessons/python/02-variabili.md': '0BYVDN5UZJt+Grh1luqa89cSAYi0raC4y8pSX8z/PIU=',
  'content/en/lessons/python/03-decisioni.md': 'MqzW6+Brd0lAH59M6ySJMPK2kKsAh558INObVvzI/z4=',
  'content/en/lessons/python/04-cicli.md': 'mdSZbGXyq3DK5sfyZSooWhvPP3sG4P5+3lfZaEyw3gI=',
  'content/en/lessons/python/05-liste.md': 'lNvcjXEmWvlLkA6jxXsEANX0ivzkrReeYY+PyjQvU7M=',
  'content/en/lessons/python/06-funzioni.md': 'BXb0jYm9Gm/uWzE9DONzd2KOcVLyoU4zSRNmpdEqwAU=',
  'content/en/lessons/python/07-testi-e-dizionari.md': 'qrAZbvO+QH9ZYS0ayaFMfOtVbwdOmNTaT7AAxDHe91o=',
  'content/en/lessons/python/08-file-ed-errori.md': 'J4gVZYXzjDJaWJaSwsbHgtJ7TmwL5mBYyJJC/eGUUJc=',
  'content/en/lessons/python/09-numpy.md': 'wKr8d2tR5lkmsIZm5RywPkT6FZ3BfO5dz4n1zCQ88tY=',
  'content/en/lessons/python/indice.json': 'ieW4e3RJOheDb4l6w5d6bqoh5MzbLvO5iaA1+CebxYQ=',
  'content/en/lessons/r/01-primi-passi.md': 'QjuzsojpT5xTDMwbqiSdqUdpIa7dv7C/IVoqsfySU6A=',
  'content/en/lessons/r/02-nomi-e-valori.md': 'RBsbgFXaNED7wq8WKCx40pfT6GauOUAJALYIyEKL6xc=',
  'content/en/lessons/r/03-vettori.md': 'bq1Dmc6/aP/h8CfLGnFLcAdLZR9v+jQETUoy1OQhgqQ=',
  'content/en/lessons/r/04-decisioni.md': 'u7bH1OtLqBXo/2bodxJPy+dx7IBW8Tk4/fFnp3Z0IAI=',
  'content/en/lessons/r/05-cicli.md': 'ZEfxqgfOOeLQzXjIHk7+kWNOccRw76MWH80eUF0I+qg=',
  'content/en/lessons/r/06-funzioni.md': 'NkHGG4DRdkxHeJ+VSBxIBKeR2Jz+4iEEcp6V8lE2vzI=',
  'content/en/lessons/r/07-tabelle.md': '20vLTMyx8y6RquBomqrJHILNz2QO9xwlN8xG7EcyykY=',
  'content/en/lessons/r/08-testi-e-liste.md': 'GMmHdw5vRTxwVckhyjGoS/sb8xhujhQW8k3ezwp88nE=',
  'content/en/lessons/r/09-file-e-dati-mancanti.md': 'Bnf6ql8ErimZY3pGSygjL/UGWPlz3qLAteOB6oDb6Z4=',
  'content/en/lessons/r/10-grafici-e-modelli.md': 'QBxlHBL90/FqHK9WMg6bOw3qf4JgYXCQ9aUmKOPrTgw=',
  'content/en/lessons/r/indice.json': 'SCDVT7kGx6rtJTDlz5N15vo3SaX2UphwbRlrNOnQgpk=',
  'content/en/lessons/sicurezza/01-di-chi-ci-si-fida.md': 'jOuAlaQfy+7VFB+txzJYwoYVrEOHnXuA2LZrJpQPD74=',
  'content/en/lessons/sicurezza/02-oltre-il-confine.md': '+arPtTqzV3Wab0HlnRd9Q419biRpm5kxGnxEDYAhyno=',
  'content/en/lessons/sicurezza/03-numeri-che-traboccano.md': 'pbHTnmEne9fPV0JtOdgSsivBRmTPYERcEB2fH4LkIsE=',
  'content/en/lessons/sicurezza/04-quando-un-dato-diventa-un-comando.md': 'a9ikjyjpDrlRYJjE5tyYGkocIFdZX/13R0Th9dJIfz8=',
  'content/en/lessons/sicurezza/05-password-e-impronte.md': 'gqqeICMCTsvlgvWm8NQcjIz28YRNFr9VnqdjKRr0ggs=',
  'content/en/lessons/sicurezza/06-caso-e-cifratura.md': 'wn+KWF/FYWTLsv+faRxHrh9RgDT+b/KkBtx/gwtLFdw=',
  'content/en/lessons/sicurezza/07-fra-il-controllo-e-l-uso.md': '28noKDPvc7Ho12UgVlAKs1PNPHIDB+WW2CBknyPSe5U=',
  'content/en/lessons/sicurezza/08-quando-qualcosa-va-storto.md': '0AJRHk9GGaYByRsx5anz0eu56trHmtBCO4XfRwz8eJM=',
  'content/en/lessons/sicurezza/indice.json': '5JNNZZwBsqcLICK6jn6P0ud5cyhMNBMwfjIs/SohdyA=',
  'content/it/examples/arm/01-aritmetica.md': 'Cng/fPKkNzvA62k00Dk+wl2eU7gBiotHh6mzIV9Js7w=',
  'content/it/examples/arm/02-memoria-e-testi.md': 'kQFmD4URXRPFslFyk+Zmwze9JWHnL/d9UozxJSg+Pww=',
  'content/it/examples/arm/03-decisioni-e-cicli.md': 'QZo+fNq68Hi/Af9BV23dxV1NOf9p/z+G2JVSRrB/vYg=',
  'content/it/examples/arm/04-funzioni.md': 'Qr+mVdvts1KYCyHgPuCdOKIkZbM/+JnWMDJQ7b5EvHI=',
  'content/it/examples/arm/05-bit.md': 'XqOnm7MBbvnpwig1zDWu5XK1ChVIOBUDo48F4YiIxlI=',
  'content/it/examples/arm/06-schermo-e-tastiera.md': 'yXZB8Z3lLPPDnqrOoYpgobx0kmOg+a7g0rAaEW5ek/o=',
  'content/it/examples/arm/07-algoritmi.md': 'V4EmWDS/DqqUyiCci6Z0IBtydpRsSCSTdlXU7mC/fVw=',
  'content/it/examples/arm/08-codice-sicuro.md': 'W2azociWqvns7+QBgyvqef1OU44jpEiU0jIoqZHBMP8=',
  'content/it/examples/arm/09-programmi-completi.md': 'jcaaeGrh9NtoVSani2fysOBuNBslg3KhbtB05BQxoKU=',
  'content/it/examples/arm/indice.json': 'JWZGjAm31NF71NP9eUaDJ16apukrbFx2QXbKsXmIADU=',
  'content/it/examples/assembly/01-aritmetica.md': 'GVcf6fa+YdpoUkr9DvrC1i/t4e0aBipJT6VnH30nwTk=',
  'content/it/examples/assembly/02-memoria-e-testi.md': 'bDYYWNUljFLeSxBBNcFJU15wOc90xvMcXgb2Phb+Jt8=',
  'content/it/examples/assembly/03-decisioni-e-cicli.md': 'nAyxgFqhBQoan3MewBhJiETksGaw6koD1NZlnW3g8vM=',
  'content/it/examples/assembly/04-funzioni.md': 'ZydKd0AIrqRXakO1yREhuFsz77Nm1qLsAdOEkSAfp3Y=',
  'content/it/examples/assembly/05-bit.md': 'E45WVwoLT7iRo8+2P/dX/HCzAwuhRrmlVv2DlI1ncSg=',
  'content/it/examples/assembly/06-schermo-e-tastiera.md': 'hlWfyWwS3PsRJsDwx/gBQDXjQYmdu/cLfOs+XWJwf6M=',
  'content/it/examples/assembly/07-algoritmi.md': 'tLg3r5DveGpZW/I6eaR0HYj6aB9Mq7k/O+NzsbDsMgc=',
  'content/it/examples/assembly/08-codice-sicuro.md': 'mYS1Hgf7KhmLfWk3VsPuDnyIgMe9dgOcwS7yrmUXKtc=',
  'content/it/examples/assembly/09-programmi-completi.md': 'laCrgS99w2ZOwbs2OxJ2SyNln7KB/JrmsYlZkO2/i+E=',
  'content/it/examples/assembly/indice.json': 'y9FmEbsVLnfbHXbDEyW6LjsUphHbUa6GiWX289+K6Gw=',
  'content/it/examples/cpp/01-calcoli.md': 'XxEbOMmjlyXJ9/4ZMYoLnHZe9l7ZpPUpXBjhw4wgk60=',
  'content/it/examples/cpp/02-decisioni-e-cicli.md': 'KxGPVLYqK2bjjFGKL8AOeYQuePZw0la5sOclDaHyMnc=',
  'content/it/examples/cpp/03-vettori-e-testi.md': '3oCESjzeISbpO0CmyHVgSyLhB2Jc1zxaQG8uWse6wfw=',
  'content/it/examples/cpp/04-funzioni.md': 'YJ3mKgOkzRAbXAbon3erJB6yHGYS5Silh45YK1RNcHw=',
  'content/it/examples/cpp/05-memoria.md': 'YDr2IIUy4C3+AjhgCwb5wKNwCRWGQDTevE0iR5SQr8Q=',
  'content/it/examples/cpp/06-classi.md': 'B0qyDtu7d7EU9N2phqWOl/r3DKh7aBMENxhkBySb71Q=',
  'content/it/examples/cpp/07-libreria.md': '08NrtHAoAXUoe+TOJCmy7Lvts1lz0zoxCoiJwmlfgT4=',
  'content/it/examples/cpp/08-algoritmi.md': 'MgzAXT3dqq2QzBisamiUx/lRtTcyylLYzJThhjJnYUY=',
  'content/it/examples/cpp/09-codice-sicuro.md': 'IGafgdO8eyEqSWotJe8XYAd2kLubOSegbe7ViCIrzHA=',
  'content/it/examples/cpp/10-calcolatore.md': '2Pku282+8q8ObTqF+90OVDGcEepGldbov2Tgw8qNEEM=',
  'content/it/examples/cpp/11-programmi-completi.md': 'r7WJXaMfhLdGRfz+dM0bL7HEilDfmiY1iVQhaXOaUUc=',
  'content/it/examples/cpp/12-dentro-le-strutture.md': 'SwzrnkeNlubxy6hzxCb+OcuZAK8nH8p7P9AmOnw/a50=',
  'content/it/examples/cpp/indice.json': 'AcH+RTajFi/GZHDR2aDFaUT/UWw5+i52Bv/dpjc5L0c=',
  'content/it/examples/java/01-calcoli.md': 'sJvTirKGnZWgf2Cl/hH33/Q3FF8bcoNcArjOurARO/U=',
  'content/it/examples/java/02-decisioni-e-cicli.md': 'i9D5vD2gnUYzBm3wDY8+iWtab0uqe38pnDZ+Lk24hmk=',
  'content/it/examples/java/03-array-e-testi.md': '/aPpKyjCScPXBxa/Vvt50DvwIsWhbM0+JR0TzauYD8k=',
  'content/it/examples/java/04-metodi.md': 'TYvXgJSBfLXnBnMYnmdEsacr7VaFO52oFQzRKcX+B9M=',
  'content/it/examples/java/05-classi.md': 'iVa2kroB0lDgDB2nOnw+wsVbpfHIcLqW9Zs8ePTeHKM=',
  'content/it/examples/java/06-raccolte.md': 'ABND1ZP+CS64qrue1OpZ5JG3eGZO7Pl7hOjI9sV1/Jk=',
  'content/it/examples/java/07-errori-e-file.md': 'o8HFtY/4Wwt/tQLzEdbCGijxkysEVbgAIzG1Tvo94eg=',
  'content/it/examples/java/08-lambda-e-stream.md': 'tFkvvA+kleqGH1yCko1jiMq7ibD3tOiNr628b/VKFLk=',
  'content/it/examples/java/09-algoritmi.md': 'ly9BUze4LZRYMayWL3tcn9sRgi9Tmx5E4NWlmXy3Gdc=',
  'content/it/examples/java/10-calcolatore-e-sicurezza.md': 'EDZ2WWISzG77s6ptx+Q0KqJStBvxCNKkyR0oqS8Wen8=',
  'content/it/examples/java/11-programmi-completi.md': 'WNv5V7m4l3j8ePwYoMN6SktEgNxM4pctkAvLa3EVbFM=',
  'content/it/examples/java/12-dentro-la-macchina.md': 'na4jkoukB4W/35n8hPRWUDtTw286ytB77uG6Kbe1o8k=',
  'content/it/examples/java/indice.json': 'O5WAwU71oul/6+8vmFn7RKEtsRwIPvBSv8No3UqGHeo=',
  'content/it/examples/python/01-numeri.md': 'lkouQawAxjXiDngcyrmAh0Uv7NetN31m0NPs12ATZ/g=',
  'content/it/examples/python/02-testi.md': 'Q3/2sMXsFabCcTCdIufmjHZTAi+p47c72jp3vrz8TgA=',
  'content/it/examples/python/03-decisioni-e-cicli.md': '1UJRuOplVAqmqdT9mYClfAgMnNFxWNXDDufGzqejca8=',
  'content/it/examples/python/04-liste-e-tuple.md': 'BNAop+fVLyw6IKj4LbQ8r/E3Rlm46AIJSA7rjDRm1QI=',
  'content/it/examples/python/05-dizionari-e-insiemi.md': 'urgVnIrSRj4JUV6q/fVHkS/kk9CAtXmrFdoz8ENNVDQ=',
  'content/it/examples/python/06-funzioni.md': 'PjHkBmnIs/k3GS+crsRxGxxZQr1buVsM6K9E4NFa9vI=',
  'content/it/examples/python/07-classi.md': 'JPUiUThlc8hjnftdN1DrT5xBzlb6eSaTfCU9g/5ZV2U=',
  'content/it/examples/python/08-file-ed-errori.md': 'xRIS+gAnCIQoMOEQfFyJig3vSNkx5N46ESYJHXWcfhg=',
  'content/it/examples/python/09-algoritmi.md': '5fCbYomIfEXgI/AEozWSz6EfLSxukd5ga7OHk+vnGd4=',
  'content/it/examples/python/10-libreria.md': '2UlE8i4+2oGgTCxY3q1uApT6u67YFNliSGBrE2bcHmE=',
  'content/it/examples/python/11-numpy.md': 'QRaFW2mX1GEqt3YJxAjZAi7Q75VTNnQfignOABGdpIU=',
  'content/it/examples/python/12-sicurezza.md': 'Ret/QmZ3lVvm+9C7+Otl6HlhactlCOa0AFUexds77mw=',
  'content/it/examples/python/13-calcolatore.md': '6cb79rSRJ2NFKfM7QOFmGiiTyLHK5FlbnKLgCY7w8Ws=',
  'content/it/examples/python/14-programmi-completi.md': 'R2WHHqXCB9YwrRjdiUkRX5YqUt751cEaQnC0p5GTLE8=',
  'content/it/examples/python/15-simulatori.md': 'Ub037tqqK1vsPms+1UCYW9Fl3uLJCpZ6XzRofwXuzNA=',
  'content/it/examples/python/16-dati-e-modelli.md': 'newXShQ7VHFIbB96C69lmXSbnDZn/Vg1HOE2vwkIAbU=',
  'content/it/examples/python/indice.json': 'ONq8pdVjhCkueT+sswZx7/vOLayIDqt3Xifr1SSr208=',
  'content/it/examples/r/01-vettori.md': 'Yc8szKU2lYDX28e8Dt1yIx4WlwLqCnCsObk0m43E2LM=',
  'content/it/examples/r/02-statistica.md': 'Z76Pp6tcEGOt2SvTG4ag2X8I2FnHFhSJhE+ypxbXL9A=',
  'content/it/examples/r/03-tabelle.md': 'Oeb3PdEX63KA0K6sOJJFsewSyk0iBv5gr84pJ/DLL3k=',
  'content/it/examples/r/04-funzioni.md': 'IHM2HgGK2lT5jktcJX5d8IjamQ6IKbxbNPnVOyY6nao=',
  'content/it/examples/r/05-grafici.md': 'vMsCegrugrxHdgaOLqnCiDU2xlmSGZ2hVOzPZZLxgbk=',
  'content/it/examples/r/06-modelli.md': 'CkVc51XpFUSQ4UfplTbbetFRIRtssYQUs0pQn4fOo/I=',
  'content/it/examples/r/07-testi-e-date.md': 'Y8zayLvSbURrcFppDdECHExIMkmsNRs4MuotJ6lXXhs=',
  'content/it/examples/r/08-matrici-e-liste.md': 'vLj6fPsLeUN18P1VoqfnQSJCW/GybrA3+wSlpmyAfTQ=',
  'content/it/examples/r/09-simulazioni.md': 'R0QLB/MZEn8/0IWGf+3DIJ6kTjpzlHEjoyuJMsZcMhg=',
  'content/it/examples/r/10-calcolatore-e-sicurezza.md': 'YbfOGZOqzUUWqh14OIy7EC1x6xtZsUUC3wXA06/t2/c=',
  'content/it/examples/r/11-analisi-complete.md': '8z9KxF9AiNN4ZDN0l1BSqeTgteblZZqd20+pxWuSCVc=',
  'content/it/examples/r/12-programmi-completi.md': 'DTLI54b2rufHEBbO4uwZ6Tct7OasJSe+XwsJ7jYADeI=',
  'content/it/examples/r/13-preparare-i-dati.md': 'VV0JKh61HsDAWMxlymv5S0o86Uc2MFHjVk9536L99wI=',
  'content/it/examples/r/14-modelli-e-previsioni.md': 'ElptTNyuOelaq3Z6KPYPCyNYfxeKsg1uqzWRm7hB+EQ=',
  'content/it/examples/r/indice.json': 'yvBpZ1t/Wqy2B6cUtbsgSVY+TCGXhej1zn5gW/p+hxQ=',
  'content/it/lessons/arm/01-registri.md': 'T58tuKfugvTvnKUQQbVp2qrpwnPmCAyyjcLVDrgI2OQ=',
  'content/it/lessons/arm/02-memoria.md': 's/0hq/3YuvvZhfm2B0UPwAHD4z7K1HLSvKJnBqHt8lc=',
  'content/it/lessons/arm/03-aritmetica.md': 'gUs+ES1goBDBMb+ek2zRb/m6zuzgiyNawP6/IxQwmgQ=',
  'content/it/lessons/arm/04-salti.md': 'xQRwOIfytFfTwBGJM15Ww6QLlWOR8juQrf7FOi/m92A=',
  'content/it/lessons/arm/05-cicli-e-array.md': 'LvVlnYhS57goAp34ZNEPUqmX+8/1zZMDkbEqMBtRyzc=',
  'content/it/lessons/arm/06-funzioni-e-stack.md': 'qWnemVWyCv8DaZRbdZdeU4DOJr1cHfkgnEnCImRL93U=',
  'content/it/lessons/arm/07-ingresso-e-uscita.md': '7v++F2GfBTjBdjbtyR4O26i69PFmJP+bAR6XgGJYQwU=',
  'content/it/lessons/arm/08-bit.md': '1mXv+B8MNWHDykw2KGwtKl3Csp5XnU/0GuI8VQF4G+8=',
  'content/it/lessons/arm/indice.json': '+mewB/eH6ATFP5KNt3uazaerVvvk2ICgLtFK3ghzb9Q=',
  'content/it/lessons/assembly/01-registri.md': 'JlrIvA0fPUsHJ8xiuRdm8sC3k8+Rrh8438sTaa9HSeA=',
  'content/it/lessons/assembly/02-memoria.md': 'tYOMDyh6k6VWvvidCkDDgADNXp4ufVOEgguhHgVePOo=',
  'content/it/lessons/assembly/03-aritmetica.md': 'vMjNK/0FjznWYqHfEWHEVugcfyEy2/2JlNVtH0CyDk8=',
  'content/it/lessons/assembly/04-salti.md': 'QJHc0oZKZLTvwwT8iOk6dOfIv2+3f2DaWtXXCVi0zLE=',
  'content/it/lessons/assembly/05-cicli-e-array.md': 'ckwTWMItzFH+VKr5jzfcjIOlqv5VkuK8euJeQrhZFt4=',
  'content/it/lessons/assembly/06-funzioni-e-stack.md': 'U/PpVco6cHq2Z0xi9Wvfej7wmQDmHS1rBdrkqkgATlo=',
  'content/it/lessons/assembly/07-ingresso-e-uscita.md': 'fFkXKBUp/qiAWcueFSIiriiZjZSFRxBVXywlOkM4TO0=',
  'content/it/lessons/assembly/08-bit.md': 'oAmsDfoSFi+g3gn0vCpL3DPP4q9xyOLyDcl7nXdoe+w=',
  'content/it/lessons/assembly/indice.json': 'SNU5ZUEm/kQqeK4O8pVW3ayYJLRzRF2S8JYeBMw/HRs=',
  'content/it/lessons/calcolatore/01-macchina.md': 'OT7+Nan1huh0TjDv+mKuRBKLoxsTb/uVf2M0IPH7UME=',
  'content/it/lessons/calcolatore/02-dal-testo-all-esecuzione.md': 'R4tUJqqxlCH79n0ubaioWd0+WPGppaV8C3fejfWy7NM=',
  'content/it/lessons/calcolatore/03-numeri-e-testi.md': '2cxNhk8kK3g+OdITz5lVxyZSPSL8NYKEowTUScRul0s=',
  'content/it/lessons/calcolatore/04-memoria.md': 'YzEQgp5uPvB4N5fHr56AsIAingOENYy/Yp6fGdbrEaU=',
  'content/it/lessons/calcolatore/05-livelli-della-memoria.md': 'mzjvL5Ev3gyME4t2dMru1q6W+0bPVKzlopAo5KKRv3w=',
  'content/it/lessons/calcolatore/06-sistema-operativo.md': 'yAqm21I5y+//LYgpLNZXw7r6KNvR8MNEK8ZGL9DMkNo=',
  'content/it/lessons/calcolatore/07-costo.md': 'XGP3w2I2sTai6cw+2DO+ML2R0mVQQ6FaRHkzDgcHiW4=',
  'content/it/lessons/calcolatore/08-porte-logiche.md': 'rj1dd5Hrr1x6136Qd7z4hdb3cTcDZ1wEJgF+o/vPmEI=',
  'content/it/lessons/calcolatore/09-molte-istruzioni-insieme.md': 'ESzJPhVzt3XA0qPz6AuMc3VI5csy5LPwslzI2kgLteI=',
  'content/it/lessons/calcolatore/10-processi-e-memoria-virtuale.md': 'QQvhwC14Q12sOwmmH4P//JdU212vBVm9/qpi80AiS0U=',
  'content/it/lessons/calcolatore/11-piu-lavori-insieme.md': '/PPr9lcR0xnWR574JgxamK/Q6JcMR4iw/t8qH4ntPP8=',
  'content/it/lessons/calcolatore/12-dischi-e-file.md': 'qxnleO5w5ezwggiUQxhwwWALSmRLuA5lnoxhxpeD6/A=',
  'content/it/lessons/calcolatore/13-dall-accensione-al-programma.md': 'HmdzUHTXtQFz1mtyOtkOOkEx3hGfyDVBwFSE9wU17wg=',
  'content/it/lessons/calcolatore/14-dal-sorgente-all-eseguibile.md': 'BecB3+oQkdTV1PkHJrWCk/Of87l27Tw/xj0pk0v9GfM=',
  'content/it/lessons/calcolatore/15-due-famiglie-di-processori.md': 'WxO/SuuCzWBrC5A6fqtRc65rhHuYLXx3QqvxbXJLrSY=',
  'content/it/lessons/calcolatore/16-un-messaggio-in-rete.md': 'dzAjpvYToJ2OwW2iaRqxBYfg/dZ88lnZzdfk+hoxAd4=',
  'content/it/lessons/calcolatore/17-la-scheda-madre.md': 'FukcdHIAZPzWRDCMgRL+UtyezbCgkNImnV1C75q4iPk=',
  'content/it/lessons/calcolatore/18-dentro-la-ram.md': 'PF2lkGdhhwTmrmMokJnQgjAAZ7bKpMtgYvtyh2x3qAs=',
  'content/it/lessons/calcolatore/19-dentro-un-disco.md': 'vdtCiyw1ljIeqYRFARraTisRE4dQzdFi3xRnTbfgAKU=',
  'content/it/lessons/calcolatore/20-dai-numeri-ai-punti.md': 'VjiwTl6HRIk60FtPiQW28hY5EDrcWzD/tgfFopOpHSo=',
  'content/it/lessons/calcolatore/21-corrente-e-calore.md': '+K3E2WN3uV5USPKK8OSKlE09oz1QFYPZOG/diY1Rgdo=',
  'content/it/lessons/calcolatore/indice.json': 'gEwjQYNRBhne5hg732A1enAn+1atf8poejZywMKHEF4=',
  'content/it/lessons/cpp/01-struttura.md': 'HCmMZx4PVN4OrUqGL2de1Dg2hLPI/VwObnbsv9ZNNTE=',
  'content/it/lessons/cpp/02-tipi-e-ingresso.md': 'dfcuU8im2VYgsdLgk3Lk8TZHruA2sHylVRq8z8OV4b0=',
  'content/it/lessons/cpp/03-decisioni.md': 'RTCU43zR/lCnG4TNFaQwzp2S2AvJjSN0gv0i/tOzeNg=',
  'content/it/lessons/cpp/04-cicli.md': '3dqL75ikYV9Y5uYmEWKF2K18qUUT7374YWQd/IGPpy4=',
  'content/it/lessons/cpp/05-vettori-e-stringhe.md': 'JgivwTYuUPXoIrrWbNjEhvtjshtL3O69LQVgpvyEU9Y=',
  'content/it/lessons/cpp/06-funzioni.md': 'vMrW7bB/ASdUF/qGuxjpsv9yrEMM3Tt1hQNOqO0u65Q=',
  'content/it/lessons/cpp/07-puntatori.md': 'j0K5cRaYZT58UD1eVOZzlV6MStbJDKClXA/2zxwhQaE=',
  'content/it/lessons/cpp/08-classi.md': 'faD+jV3X5Hhdj/QYoBgD2A3prxAPmtQ/vEPW2mCdnn0=',
  'content/it/lessons/cpp/09-libreria-standard.md': 'ICWpDyBMSbDxpPyTlPy5ojKoNEHMR527pRpysnaR/eI=',
  'content/it/lessons/cpp/indice.json': '1TVdcpYWtdttJPKrJuZfwgbUC5S736jP+//c8AEg36c=',
  'content/it/lessons/java/01-struttura.md': 'yed+n5y08hrMLbRu+7vnUfUSiAGHqXpQiVVstDLwsUk=',
  'content/it/lessons/java/02-tipi-e-ingresso.md': '+nC9MqrpNn9r5+Lh9wERurmJ0CUPN1MTCSgS4T5WLgs=',
  'content/it/lessons/java/03-decisioni.md': 'v6lIeqWjAEP7pfQbdbtUnBsllmvZvok7hql0/+gML+c=',
  'content/it/lessons/java/04-cicli.md': 'vYxb0lwKt2zmtc2X7q7piezBTqui0azKPooKltDtyFk=',
  'content/it/lessons/java/05-array-e-liste.md': '1/LkkcPm25hOU/gkaVfTugAN51Ey9EA/CfQ2IeL/ItA=',
  'content/it/lessons/java/06-metodi.md': '/YdcxxwllqTv8O3tk9RPLn0nOHRti4vAj8ae+HbkWVI=',
  'content/it/lessons/java/07-classi.md': 'dVJ/3p2svFvmyapKvobw6+5eMSm6LR1uQujVRHxIQ0o=',
  'content/it/lessons/java/08-interfacce.md': 'pVyXUYPHaVvawVrHjlULN4y4yb+x0mQ9pAyS5Q9yRlI=',
  'content/it/lessons/java/09-raccolte-ed-eccezioni.md': 'lMkWfb33n1g4BquZWR5TZZnPdpWp561idbfKthYW9a0=',
  'content/it/lessons/java/indice.json': '8OECMKBPPtcgkfU3AkiFBEe4cloq2wby1lZD1IYV6bI=',
  'content/it/lessons/python/01-primi-passi.md': 'DdtU3vZrpIz4UTU9MsPKhPSzg9ej7eN5w7ZxNI6ie0Q=',
  'content/it/lessons/python/02-variabili.md': 'vLhwCpRJDaYSpsLRIX6P+UzRLaWfP5r0DVSxL6EXN2U=',
  'content/it/lessons/python/03-decisioni.md': '20yYeVlhhw/VyiHRe1jsABsM38x4RahCUL0s7LaCCGk=',
  'content/it/lessons/python/04-cicli.md': 'qIsnOTErGPCvyCrihTs9zj+fR4A2NvM3pbt03df6fRM=',
  'content/it/lessons/python/05-liste.md': '13STDJDBaVv1z6iX4dXqlY+lTlD/Jhwijqqd8AfXa4g=',
  'content/it/lessons/python/06-funzioni.md': '7HvUltW+Aa+7/5FqwCpUk0mfnH+wX/eKk+cKviVYKRU=',
  'content/it/lessons/python/07-testi-e-dizionari.md': 'pxrNn6jZJeLiFS95gCerzlmlYmnrl5aXAX7gL1mGmXc=',
  'content/it/lessons/python/08-file-ed-errori.md': 'ZAzlH58lf+hUx5c5/wnn87TVHaJ19uNKev/Nu4v48n8=',
  'content/it/lessons/python/09-numpy.md': 'xSJDbjoTEPEY0AZJ3zEIg2vlBCNshEYOPEzNqKFVNC0=',
  'content/it/lessons/python/indice.json': 'ZhtdI9kaPx9s+bJwwYWJG15Tf+8B63CU8wYpv6utt+Q=',
  'content/it/lessons/r/01-primi-passi.md': 'EuMunyjuaNDjIurggtoqSaSBbw4dfxp2p4qMVG5XemI=',
  'content/it/lessons/r/02-nomi-e-valori.md': 'mMM/EPt/qLn01mbvCT0nUuar32wHx5MBJQ6FZn2dVSo=',
  'content/it/lessons/r/03-vettori.md': '+oxS94cIS3FhJVGnUlT8flJb6k4TBiARTSmwKIM+aOc=',
  'content/it/lessons/r/04-decisioni.md': 'WoBLEzHhbtHhbpcCfZE6XMj2kbGm3pX4AXGkDFiA4Wk=',
  'content/it/lessons/r/05-cicli.md': 'tlpZz/pUCyLEiVNtJbZXDHqNh246CqPZ2THrg9LtVW8=',
  'content/it/lessons/r/06-funzioni.md': 'HbaUTC1+KX7vLq4qivHf/WM60pz8WGM38/gOPU3VTaQ=',
  'content/it/lessons/r/07-tabelle.md': 'jszAYs6g02h+sTnHaTvRqVdpm4RuHa19DYAfHiVgCJ8=',
  'content/it/lessons/r/08-testi-e-liste.md': 'gcKRNggAc4J0Iu8L7wpG662xFxUDKPzb10Dn1jxP50I=',
  'content/it/lessons/r/09-file-e-dati-mancanti.md': '6mtEsK4+dAEzOLJpTZ3p51EJNG+jD/R1UU9po77Fu+E=',
  'content/it/lessons/r/10-grafici-e-modelli.md': 'gOu4mM1Wl7J3W6RlRyE1nzzV3BShAq3cx6EHvh6NBkU=',
  'content/it/lessons/r/indice.json': 'mGb0MKumPGbLbpOwO1nhmvQ93SSf7b7+Lndfwnej7D4=',
  'content/it/lessons/sicurezza/01-di-chi-ci-si-fida.md': 'bb+S6wL6HVehXvY/8Py071o+yjb9mJB3n788Josjh4k=',
  'content/it/lessons/sicurezza/02-oltre-il-confine.md': 's7qz0qQqAh1t6ZYITp9GjFxviVQ+qZXvBbqBiy5Im08=',
  'content/it/lessons/sicurezza/03-numeri-che-traboccano.md': '+DhDKNffJM0D4bPnm3ZogD8Zq/2/QI3Vo+WaG5m1ADQ=',
  'content/it/lessons/sicurezza/04-quando-un-dato-diventa-un-comando.md': 'a2jEj/TR02GbUv6z6wKRL03SaXw0yJPjPeQcyEDYeQo=',
  'content/it/lessons/sicurezza/05-password-e-impronte.md': '9/WjY4bhxZFYuvTR4fKv/erHxIVEEfeV8CH7uay4+vw=',
  'content/it/lessons/sicurezza/06-caso-e-cifratura.md': '6vQdikpoH/OmXlqGZUD6nNXfUkx8LDB9X4pd8kCd6XM=',
  'content/it/lessons/sicurezza/07-fra-il-controllo-e-l-uso.md': '6kR9bbRXnNCR8+VoEa0ZVkzYJUS5J+ZLcUnY+pOfGtM=',
  'content/it/lessons/sicurezza/08-quando-qualcosa-va-storto.md': 'ycTMjTd73L3857hHVgUVemDVTaMKKhja63JBUEMNh/U=',
  'content/it/lessons/sicurezza/indice.json': 'RGmC+05QFLlLWBXj7QLDzcaNrVAXaH7kkDSLKpo+9ak=',
  'crediti.html': 'bStUpHJoAt5B6XQfR90JARDcqASY1dScBJZcDtWZuAg=',
  'en/credits.html': 'bYWgwgI5kgxOWb9yCEO8ghWL6FWb9ujA4Jw71vEC4pU=',
  'en/index.html': 'cHU2E3r/WqOH59+gwr1Me4sS7VfWVSeZrOCfVlDKM4M=',
  'en/lab.html': 'giM1gsqfPp02rGALwAZvDoDdegosVJ53wzHzVTMYRws=',
  'en/manifest.webmanifest': 'n/OMXexHvpVuAymr9hGR44qqxewhCfggyNY0EA7eLqI=',
  'en/r.html': 'Pder58ELhpohitD+AOzzZBP4ON1xn0eTmCOwMlNJPBg=',
  'index.html': 'q9zLnZ8vxFEdg91oHBsubnVIbxgRP3+OBSuGC6YWnv8=',
  'lab.html': 'Et/veyg4zFxh6DeyBttXDQB62uZufWNAaWqWIiFYJSY=',
  'manifest.webmanifest': 'CoVWL6crTzJMHi9sArYoORSxjnYuI9CQl387w9T7ikU=',
  'r.html': 'sIBU7y3ZXQ8pYh1DU6vTNm+PSJUA/kb46LvNaT6tME0=',
  'vendor/clang/README.md': 'f4LiE8P1Ygyg4US2FY549BJNUtnur++WdswXQ7yKvu4=',
  'vendor/clang/bundle.js': 'Lp+m7QkHRs/W/H/Dh2ORDr0BTl1OleBPSYMIEUizoos=',
  'vendor/clang/lab-runtime.o.gz': 'SQHpo5jJp6ZBKNnpQ1CKAeEOsI9qea0QNk0KANiOQA0=',
  'vendor/clang/lab.h': '2B1X/GnUkWx/nluKMP+648nMgmTzG73XbGMtMxTauPk=',
  'vendor/clang/lab.pch.gz': 'a/0H+HYDdUOeOc+U8PAJxa7wNW9tbYQPFR+QDWCtotM=',
  'vendor/clang/libc++.a.gz': 'h4nhrJnWwD0XueR1nrEKYJIubFZrqJiGl0eqRFu1xNU=',
  'vendor/clang/libc++abi.a.gz': '4aIlndlJUDQ2Idb3gfn1HJHg9eWgDcKNHCo530BT+ws=',
  'vendor/clang/llvm-resources.tar.gz': 'cxJqFXCzAfgWcdHLJbfP7/erV/eWP/uKQRLp6igNmw8=',
  'vendor/clang/llvm.core.wasm.gz': '76ycUpDPgV+CaM8dx5qycZECnXTChSwg+L8VsMFfvVM=',
  'vendor/clang/llvm.core2.wasm.gz': 'FU8/OFe9KmRymAgyi2WCODS258v1o/LfLBTeREy/vy0=',
  'vendor/clang/llvm.core3.wasm.gz': 'qC72dS3bGsVuU622BHAwXCH50q9ckoZd50ZuRlfC23A=',
  'vendor/clang/llvm.core4.wasm.gz': '/tKhvJLcv08lAiyMj0a//bP7gJg9/i5Cy15vhkN6f7M=',
  'vendor/java/LICENSE': 'z8d0m5b2O9McPEK1xHG/dWgUBT6EfBDz6wA0F7xSPTA=',
  'vendor/java/README.md': 'Rq4Fafmcx8O6YgcslPrAKoMrK3At6sXI/lzFJgvgzmE=',
  'vendor/java/THIRD-PARTY-NOTICES.md': 'YIprPE8p+LH1AgmtGx26sPlJLWyE4ap2gQhSyseCc1I=',
  'vendor/java/compile-classlib-teavm.bin': 'IUjwPR/1VMgRTUNMuCbUxKutnYmN+C+RFdqmrBvhbbo=',
  'vendor/java/compiler.wasm': 'utK5hW4mPRhdCbs3faqF8loJWY2osoVBEePbU1jcPcg=',
  'vendor/java/compiler.wasm-deobfuscator.wasm': 'qqjAtv7DlNu/il+QCmaCTlVMcVfMnopALzekp98UTHM=',
  'vendor/java/lezer-java.mjs': 'IAaszfEz7MWhYbw58gWdU+DGd1a8ZqAfkdX8D1X87tA=',
  'vendor/java/runtime-classlib-teavm.bin': '9nel9qLp2qlKFDiYJzfnd4d3zyPsk+yjA+Saqd7kWhY=',
  'vendor/pyodide/README.md': 'DozvqC9N/WDhcB8zdvH0SnNEzU/OYo8+6b7OpHb8t6c=',
  'vendor/pyodide/numpy-2.6.0rc1-cp314-cp314-pyemscripten_2026_0_wasm32.whl': '5xbeinJM8Se4oKzPIA0TzB+YUCHfqZiUCF6mDBZ1Xag=',
  'vendor/pyodide/pyodide-lock.json': 'XcL8EZEIvBSMdFfchudnW1yH4cr9QgucNMHq73s2wBA=',
  'vendor/pyodide/pyodide.asm.mjs': 'IlFLi+aYDiigLIsdY4fOjf5mb8Tt+NVHz/Xc4p/02XI=',
  'vendor/pyodide/pyodide.asm.wasm': '4U1JzsqbSg4nTqkY86iY3i04gLblVzps/hoiZ+zHAyk=',
  'vendor/pyodide/pyodide.mjs': 'G7jMFPlAWqp81OAMEu3QqFOd6cwCZhjW7lqWY/Nn3HA=',
  'vendor/pyodide/python_stdlib.zip': 'K9M5ShRb+75bvJ2darkTaru5hsb+9sFCs6KWIieqXCg=',
};
