// The arrangement of the page: tabs, panels, preferences, full screen, installation.
import { it } from '../common/i18n.mjs';
import { goNotebook, notebookActive, selectSource, syncDocumentView } from './documents.mjs';
import { formatSize } from './elements.mjs';
import { errText, status } from './messages.mjs';
import { runNotebook, withNotebookR } from './notebook-run.mjs';
import { renderPlot, trimPlots } from './plots.mjs';
import { cleanIde } from './record.mjs';
import { runAll, runSelected } from './run.mjs';
import { saveIde } from './scripts.mjs';
import { $, bench, editor } from './state.mjs';

let activeTab = 'console';
export function showTab(tab) {
  activeTab = tab;
  document.body.dataset.tab = tab;
  for (const t of $('tabs').querySelectorAll('[role=tab]')) {
    const active = t.id === 'tab-' + tab;
    t.setAttribute('aria-selected', String(active));
    t.tabIndex = active ? 0 : -1;
    const panel = $(t.getAttribute('aria-controls'));
    panel.hidden = !active && !panel.classList.contains('desktop-console');
  }
}
let installPrompt = null;
export function applyPreferences() {
  document.body.dataset.layout = bench.ide.layout;
  applySplit();
  if (!document.body.dataset.workspace && matchMedia('(min-width:1180px)').matches) {
    document.body.dataset.workspace = 'compact';
    $('work-mode').setAttribute('aria-pressed', 'true');
    $('work-mode').textContent = it`Vista completa`;
  }
  updateWorkbenchLayout();
  document.body.dataset.editorFont = String(bench.ide.font);
  document.body.dataset.width = bench.ide.width;
  $('layout-mode').value = bench.ide.layout;
  $('performance-profile').value = bench.ide.profile;
  $('editor-font').value = String(bench.ide.font);
  $('panel-width').value = bench.ide.width;
}
export function updateWorkbenchLayout() {
  const desktop =
    !notebookActive &&
    !document.body.dataset.focus &&
    bench.ide.layout !== 'tablet' &&
    matchMedia('(min-width:1180px)').matches;
  const consolePanel = $('panel-console');
  const inspector = document.querySelector('.inspection-panel');
  const grid = document.querySelector('.workbench-grid');
  if (desktop) {
    if (consolePanel.parentNode !== grid) grid.append(consolePanel);
    consolePanel.classList.add('desktop-console');
  } else {
    if (consolePanel.parentNode !== inspector)
      inspector.insertBefore(consolePanel, inspector.querySelector('.tab-panel'));
    consolePanel.classList.remove('desktop-console');
  }
  showTab(activeTab === 'console' && desktop ? 'env' : activeTab);
}
export function toggleFocus(which) {
  const v = document.body.dataset.focus === which ? '' : which;
  document.body.dataset.focus = v;
  updateWorkbenchLayout();
  syncDocumentView();
  $('focus-editor').setAttribute('aria-pressed', String(v === 'editor'));
  $('focus-results').setAttribute('aria-pressed', String(v === 'results'));
}
function applySplit() {
  if (bench.ide.split !== 57 || dragging || document.body.style.getPropertyValue('--notebook-share')) {
    document.body.style.setProperty('--notebook-share', bench.ide.split + 'fr');
    document.body.style.setProperty('--notebook-side', 100 - bench.ide.split + 'fr');
  }
  document.body.style.setProperty('--editor-share', bench.ide.split + 'fr');
  document.body.style.setProperty('--results-share', 100 - bench.ide.split + 'fr');
  $('workspace-divider').setAttribute('aria-valuenow', String(bench.ide.split));
}
const divider = $('workspace-divider');
let dragging = false;
function moveDivider(event) {
  if (!dragging) return;
  const rect = document.querySelector('.workbench-grid').getBoundingClientRect();
  const width = document.querySelector('.explorer-panel').getBoundingClientRect().width;
  bench.ide.split = Math.max(
    30,
    Math.min(70, Math.round(((event.clientX - rect.left - width) / (rect.width - width - 10)) * 100)),
  );
  applySplit();
}

// ---- Commands
function connectTabs() {
  $('tabs').addEventListener('click', e => {
    const t = e.target.closest('[role=tab]');
    if (t) showTab(t.id.slice(4));
  });
  $('tabs').addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const tabs = [...$('tabs').querySelectorAll('[role=tab]')];
    const i = tabs.findIndex(t => t.id === 'tab-' + activeTab);
    const n =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? tabs.length - 1
          : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    showTab(tabs[n].id.slice(4));
    tabs[n].focus();
  });
}
function connectModes() {
  // A compact workspace preserves the site identity but keeps the coding area accessible.
  $('work-mode').onclick = () => {
    const v = document.body.dataset.workspace === 'compact' ? 'full' : 'compact';
    document.body.dataset.workspace = v;
    $('work-mode').setAttribute('aria-pressed', String(v === 'compact'));
    $('work-mode').textContent = v === 'compact' ? it`Vista completa` : it`Modalità lavoro`;
  };
  $('focus-editor').onclick = () => toggleFocus('editor');
  $('focus-results').onclick = () => toggleFocus('results');
  $('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else status(it`Schermo intero non supportato: su iPad usa Aggiungi alla schermata Home.`);
    } catch (e) {
      status(errText(e), true);
    }
  };
}
// The bar at the bottom of a phone.
function connectQuickBar() {
  $('quick-editor').onclick = () => {
    selectSource(false);
    if (document.body.dataset.focus === 'results') toggleFocus('results');
    document.querySelector('.source-panel').scrollIntoView({ block: 'start' });
    editor.focus({ preventScroll: true });
  };
  $('quick-results').onclick = () => {
    if (document.body.dataset.focus === 'editor') toggleFocus('editor');
    document.querySelector('.inspection-panel').scrollIntoView({ block: 'start' });
  };
  $('quick-run').onclick = () => (notebookActive ? withNotebookR(() => runNotebook()) : runAll());
  $('quick-line').onclick = runSelected;
  $('quick-files').onclick = () => {
    showTab('files');
    $('quick-results').click();
  };
  $('quick-notebook').onclick = goNotebook;
  // The keyboard of the phone takes the place of the bar.
  if (window.visualViewport) {
    const check = () => {
      document.body.dataset.keyboard = String(window.innerHeight - window.visualViewport.height > 130);
    };
    window.visualViewport.addEventListener('resize', check);
    check();
  }
}
function connectPreferences() {
  for (const [id, key] of [
    ['layout-mode', 'layout'],
    ['performance-profile', 'profile'],
    ['editor-font', 'font'],
    ['panel-width', 'width'],
  ])
    $(id).onchange = e => {
      bench.ide[key] = cleanIde({
        ...bench.ide,
        [key]: key === 'font' ? Number(e.target.value) : e.target.value,
      })[key];
      if (key === 'width')
        bench.ide.split = bench.ide.width === 'editor' ? 65 : bench.ide.width === 'results' ? 40 : 57;
      applyPreferences();
      if (key === 'profile') {
        trimPlots();
        renderPlot();
      }
      saveIde();
    };
  $('storage-check').onclick = async () => {
    try {
      const s = await navigator.storage.estimate();
      $('project-note').textContent =
        it`Origine: ${formatSize(s.usage ?? 0)} utilizzati / ${formatSize(s.quota ?? 0)} stimati. Non è una quota garantita.`;
    } catch {
      $('project-note').textContent = it`Stima storage non disponibile. Esporta regolarmente i progetti.`;
    }
  };
}
function connectInstallation() {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    installPrompt = e;
    $('install-app').hidden = false;
  });
  $('install-app').onclick = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      installPrompt = null;
      $('install-app').hidden = true;
    }
  };
}
function connectDivider() {
  divider.addEventListener('pointerdown', e => {
    if (bench.purging || bench.projectChanging) return;
    dragging = true;
    divider.setPointerCapture(e.pointerId);
    moveDivider(e);
  });
  divider.addEventListener('pointermove', moveDivider);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    divider.addEventListener(type, () => {
      if (dragging) {
        dragging = false;
        saveIde();
      }
    });
  divider.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) || bench.purging) return;
    e.preventDefault();
    bench.ide.split =
      e.key === 'Home'
        ? 30
        : e.key === 'End'
          ? 70
          : Math.max(30, Math.min(70, bench.ide.split + (e.key === 'ArrowLeft' ? -2 : 2)));
    applySplit();
    saveIde();
  });
}

export function connect() {
  connectTabs();
  connectModes();
  connectQuickBar();
  connectPreferences();
  connectInstallation();
  connectDivider();
  window.addEventListener('resize', () => {
    if (bench.initialized && !bench.purging) updateWorkbenchLayout();
  });
}
