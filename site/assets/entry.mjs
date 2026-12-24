// The entry page: it works without scripts; this module adds the theme and the language used last time.
import { EN, it } from './i18n.mjs';
import { LANGUAGES, LAST_KEY } from './lab/languages/index.mjs';
import { themeButton } from './lab/theme.mjs';
import { offline } from './worker.mjs';

themeButton(document.getElementById('theme'));
let last = null;
try {
  last = localStorage.getItem(LAST_KEY);
} catch {
  /* storage not available */
}
const language = LANGUAGES.find(({ id }) => id === last);
if (language) {
  const link = document.getElementById('again-link');
  link.href = language.href;
  link.textContent = it`Riprendi con ` + language.name;
  document.getElementById('again').hidden = false;
}
// Who reads other languages finds the way to the English pages.
const english = document.getElementById('english');
if (!EN && !(navigator.languages ?? []).some(name => /^it\b/i.test(name))) english.hidden = false;
offline({ keep: EN }).catch(() => {});
