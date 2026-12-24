// The theme chosen by the user, applied before the page is drawn. The first visit is dark.
(() => {
  'use strict';
  let theme = null;
  try {
    theme = localStorage.getItem('lab-tema');
  } catch {
    /* storage not available: system theme */
  }
  if (theme === 'chiaro') document.documentElement.dataset.theme = theme;
})();
