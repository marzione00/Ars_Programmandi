// Before 3.0 this address opened the R workbench. Links to one of its parts, such as ./#guida, or to its
// notebook, ./?notebook=1, still arrive there: this script runs before the page is drawn.
(() => {
  'use strict';
  const part = location.hash.slice(1);
  if (new URLSearchParams(location.search).has('notebook') || (part && !part.startsWith('scelta')))
    location.replace('r.html' + location.search + location.hash);
})();
