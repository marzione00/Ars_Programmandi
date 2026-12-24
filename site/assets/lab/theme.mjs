// The button that changes the theme. theme.js applies the choice before the page is drawn.
import { it } from '../i18n.mjs';
export function themeButton(control) {
  const root = document.documentElement;
  const light = () => root.dataset.theme === 'chiaro';
  const label = () => {
    control.textContent = light() ? it`Tema scuro` : it`Tema chiaro`;
  };
  control.onclick = () => {
    const next = light() ? 'scuro' : 'chiaro';
    if (next === 'chiaro') root.dataset.theme = next;
    else delete root.dataset.theme;
    try {
      localStorage.setItem('lab-tema', next);
    } catch {
      /* the choice lasts until the page is closed */
    }
    label();
  };
  label();
}
