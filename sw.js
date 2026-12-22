// Cache only the fixed shell. R, packages and user files have their own lifecycles.
const scope = self.registration.scope;
const prefix = 'lab-r-shell-' + new URL(scope).pathname + ':';
const cacheName = prefix + '2.3.3-notebook';
// Keep aggiorna.html and its script outside the shell, including for future updates.
const paths = [
  './', 'index.html', 'manifest.webmanifest', 'assets/app.mjs', 'assets/core.mjs', 'assets/editing.mjs',
  'assets/security.mjs', 'assets/storage.mjs', 'assets/zip.mjs', 'assets/advanced.mjs',
  'assets/workbench.css', 'assets/workspace.css', 'assets/workspace.mjs', 'assets/rmd.mjs', 'assets/notebook-csv.mjs', 'assets/r-worker.js', 'assets/recover.js', 'assets/mark.svg', 'assets/icon-192.png', 'assets/icon-512.png',
];
const shellURLs = new Set(paths.map(path => new URL(path, scope).href));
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
    keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key))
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

self.addEventListener('fetch', event => {
  const request = event.request;
  const address = request.method === 'GET' ? shellAddress(request) : '';
  if (shellURLs.has(address)) {
    event.respondWith(serveShell(request, address));
  }
});
