// The entry page: it works without scripts; this module adds the theme and the language used last time.
import { EN, it } from '../common/i18n.mjs';
import { offline } from '../common/offline.mjs';
import { themeButton } from '../common/theme-button.mjs';
import { LANGUAGES, LAST_KEY } from '../lab/languages/index.mjs';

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
  // The common lessons and the examples open in the same language, which is marked among the six.
  for (const section of document.querySelectorAll('.machine-path')) {
    const usual = section.querySelector(`li a[href^="${language.href}&"]`);
    section.querySelector('.usual').classList.remove('usual');
    usual.classList.add('usual');
    section.querySelector('h2 a').href = usual.href;
  }
}
// Who reads other languages finds the way to the English pages.
const english = document.getElementById('english');
if (!EN && !(navigator.languages ?? []).some(name => /^it\b/i.test(name))) english.hidden = false;
offline({ keep: EN }).catch(() => {});
