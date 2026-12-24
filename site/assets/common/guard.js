// Runs before every other script of the page, after recover.js. The policy of the page (trusted-types) refuses any text that would become
// code or markup, unless it passes from here: only the workers of the site can start, and text can only be
// read by a parser that runs nothing. No other script can create a policy of its own.
(() => {
  'use strict';
  if (!window.trustedTypes?.createPolicy) return;
  const base = new URL('../../', document.currentScript.src).href;
  const workers = new Set(['sw.js', 'assets/common/r-worker.js'].map(path => new URL(path, base).href));
  // The engines of the laboratories start from a blob made by the page, so that they inherit its policy.
  const engines = location.pathname.endsWith('/lab.html') ? `blob:${location.origin}/` : null;
  window.trustedTypes.createPolicy('default', {
    createScriptURL(text) {
      if (engines && text.startsWith(engines)) return text;
      const address = new URL(text, document.baseURI).href;
      return workers.has(address) ? address : null;
    },
    createHTML: (text, type, sink) => (sink === 'DOMParser parseFromString' ? text : null),
  });
})();
