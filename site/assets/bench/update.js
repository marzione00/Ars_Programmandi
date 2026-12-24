// Standalone entry point for browsers still controlled by an older Ars Programmandi shell.
// No unregistration, storage deletion, or navigation of other windows.
(() => {
  'use strict';
  if (window.self !== window.top) return;
  const scope = new URL('./', location.href).href;
  const script = new URL('sw.js', scope).href;
  const open = () => location.replace(document.getElementById('notebook').href);
  if (!('serviceWorker' in navigator)) {
    open();
    return;
  }

  async function upgrade() {
    const registration = await navigator.serviceWorker.register(script, { scope, updateViaCache: 'none' });
    if (registration.scope !== scope) throw Error();
    // register() can return an existing registration without checking the network.
    await registration.update();
    return new Promise((resolve, reject) => {
      function check() {
        const worker = registration.installing || registration.waiting || registration.active;
        if (!worker || worker.scriptURL !== script || worker.state === 'redundant') {
          reject();
        } else if (worker.state !== 'activated') {
          worker.addEventListener('statechange', check, { once: true });
        } else {
          const channel = new MessageChannel();
          channel.port1.onmessage = event => {
            channel.port1.close();
            if (event.data === scope) resolve();
            else reject();
          };
          worker.postMessage('lab-r:notebook-ready', [channel.port2]);
        }
      }
      check();
    });
  }

  // A stale worker or a network failure must never cause a reload loop.
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(reject, 20000);
  });
  Promise.race([upgrade(), deadline])
    .then(open, () => {
      document.getElementById('status').textContent =
        'Aggiornamento non completato. Verifica la connessione e riprova. Se compare ancora la versione precedente, salva il lavoro e chiudi le altre schede del laboratorio.';
      document.getElementById('retry').hidden = false;
    })
    .finally(() => clearTimeout(timer));
})();
