// Ars Programmandi: recovery from an offline copy that does not match the page.
// The service worker of an earlier release keeps its own copy of the scripts and style sheets. When
// the page arrives from the network while that worker still serves its copy (a link with a query or a
// fragment, after a new release), the integrity attributes refuse the older files and the laboratory
// cannot start. This script runs first: in that case it removes the worker of this laboratory and
// loads the page once more from the network. Projects, files and settings are not touched.
(() => {
  'use strict';
  const KEY = 'lab-r-recovery';
  const PAUSE = 60000;
  const say = text => {
    const show = () => {
      const status = document.getElementById('status');
      if (status) status.textContent = text;
    };
    if (document.readyState === 'loading')
      document.addEventListener('DOMContentLoaded', show, { once: true });
    else show();
  };
  const english = document.documentElement.lang === 'en';
  let started = false;
  addEventListener(
    'error',
    event => {
      const element = event.target;
      // Only the resources protected by an integrity attribute, and only under a service worker.
      if (
        started ||
        !(element instanceof HTMLScriptElement || element instanceof HTMLLinkElement) ||
        !element.integrity
      )
        return;
      const workers = navigator.serviceWorker;
      if (!workers || !workers.controller) return;
      started = true;
      let last = Date.now();
      try {
        last = Number(sessionStorage.getItem(KEY)) || 0;
      } catch {
        /* without session storage there is no second attempt */
      }
      if (Date.now() - last < PAUSE) {
        say(
          english
            ? 'The laboratory did not load completely. Close all its tabs and open it again.'
            : 'Il laboratorio non si è caricato completamente. Chiudi tutte le schede del laboratorio e riaprilo.',
        );
        return;
      }
      try {
        sessionStorage.setItem(KEY, String(Date.now()));
      } catch {
        /* the reload below happens once anyway */
      }
      say(english ? 'Updating the laboratory…' : 'Aggiornamento del laboratorio in corso…');
      const reload = () => location.reload();
      // The registration of this page only: other sites of the same origin keep their workers.
      workers
        .getRegistration()
        .then(registration => registration && registration.unregister())
        .then(reload, reload);
    },
    true,
  );
})();
