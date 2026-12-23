// Cache only the fixed shell. R, packages and user files have their own lifecycles.
const scope = self.registration.scope;
const prefix = 'lab-r-shell-' + new URL(scope).pathname + ':';
const cacheName = prefix + '3.8.1';
// Keep aggiorna.html and its script outside the shell, including for future updates.
const paths = [
  './', 'index.html', 'crediti.html', 'assets/entry.js', 'assets/entry.mjs', 'assets/entry.css', 'assets/theme.js', 'assets/theme.css', 'assets/background.js', 'assets/symbols.svg', 'assets/fonts.css',
  'assets/fonts/chakra-petch-600.woff2', 'assets/fonts/chakra-petch-700.woff2', 'assets/fonts/ibm-plex-sans-400.woff2', 'assets/fonts/ibm-plex-sans-600.woff2',
  'assets/fonts/ibm-plex-mono-400.woff2', 'assets/fonts/ibm-plex-mono-500.woff2', 'assets/fonts/ibm-plex-mono-600.woff2',
  'assets/lab/theme.mjs', 'assets/lab/languages/index.mjs',
  'r.html', 'manifest.webmanifest', 'assets/app.mjs', 'assets/core.mjs', 'assets/editing.mjs',
  'assets/security.mjs', 'assets/storage.mjs', 'assets/zip.mjs', 'assets/advanced.mjs',
  'assets/workbench.css', 'assets/workspace.css', 'assets/workspace.mjs', 'assets/rmd.mjs', 'assets/notebook-csv.mjs', 'assets/r-worker.js', 'assets/recover.js', 'assets/mark.svg', 'assets/icon-192.png', 'assets/icon-512.png',
];
const shellURLs = new Set(paths.map(path => new URL(path, scope).href));
// The laboratories of the other languages always come from the network, so that a page and its engine
// belong to the same release. A copy is kept for when the network is missing.
const laboratories = prefix + 'laboratori';
const LABORATORY = /^(?:lab\.html$|assets\/lab\/|vendor\/(?:clang|java|pyodide)\/)/;
let loadingShell;

function populateShell(cache) {
  if (!loadingShell) {
    const fresh = [...shellURLs].map(url => new Request(url, {cache: 'reload'}));
    loadingShell = cache.addAll(fresh).finally(() => { loadingShell = undefined; });
  }
  return loadingShell;
}

self.addEventListener('install', event => {
  // Switch only after all assets are present. Do not navigate clients or restart R
  // in other tabs, which can still contain unsaved analyses.
  event.waitUntil(caches.open(cacheName).then(populateShell).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== cacheName && key !== laboratories).map(key => caches.delete(key))
  )));
});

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
  await Promise.all(urls.filter(url => typeof url === 'string').slice(0, 200).map(async url => {
    const address = new URL(url);
    address.hash = '';
    if (address.pathname === new URL('lab.html', scope).pathname) address.search = '';
    if (!address.href.startsWith(scope) || await cache.match(address.href)) return;
    const answer = await fetch(address.href);
    if (answer.status === 200) await cache.put(address.href, answer);
  }));
}
self.addEventListener('message', event => {
  if (event.data?.type !== 'lab-r:keep' || !Array.isArray(event.data.urls) || !event.source?.url?.startsWith(new URL('lab.html', scope).href)) return;
  event.waitUntil(keepLaboratory(event.data.urls).catch(() => {}));
});

// The address in the shell: without the fragment and, for the page itself, without the query. A link
// such as R_Lab/#guida or R_Lab/?utm_source=... opens the same shell as R_Lab/, online and offline,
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
    const stored = await cache.match(address);
    if (stored) return stored;
    // An explicit local purge or browser eviction may remove the cache of an active worker.
    await populateShell(cache);
    const restored = await cache.match(address);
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
      const stored = await cache.match(address), mark = response => response?.headers.get('etag') ?? response?.headers.get('last-modified');
      // The engines weigh tens of megabytes: the copy is written again only when the file has changed.
      if (!stored || !mark(answer) || mark(stored) !== mark(answer)) await cache.put(address, answer.clone()).catch(() => {});
    }
    return answer;
  } catch (error) {
    const stored = await cache?.match(address);
    if (stored) return stored;
    throw error;
  }
}

// A laboratory also uses some modules of the shell: it receives them from the network like the others.
async function serve(event, address) {
  const inside = new URL(address).pathname.slice(new URL(scope).pathname.length);
  if (LABORATORY.test(inside) && !shellURLs.has(address)) return serveLaboratory(event.request, address);
  const client = event.request.mode === 'navigate' ? null : await self.clients.get(event.clientId).catch(() => null);
  if (client && new URL(client.url).pathname === new URL('lab.html', scope).pathname) return serveLaboratory(event.request, address);
  return serveShell(event.request, address);
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const address = request.method === 'GET' ? shellAddress(request) : '';
  if (shellURLs.has(address) || address.startsWith(scope) && LABORATORY.test(address.slice(scope.length))) {
    event.respondWith(serve(event, address));
  }
});
