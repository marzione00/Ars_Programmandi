// The scripts open in the tabs, and the record of the working environment that contains them.
import { it } from '../common/i18n.mjs';
import { MAX_SCRIPT } from '../common/limits.mjs';
import { scriptName } from '../common/paths.mjs';
import { checkScript, decodeScript } from './checks.mjs';
import { notebookActive } from './documents.mjs';
import { replaceEditor, setEditor } from './editor.mjs';
import { button, deviceName, download } from './elements.mjs';
import { importFiles } from './importing.mjs';
import { errText, status } from './messages.mjs';
import { cleanIde } from './record.mjs';
import { RMD_EXT } from './rmd.mjs';
import {
  TAB_KEY,
  dropTabCopy,
  persistState,
  queueLocalSave,
  reportSaveFailure,
  writeTabCopy,
} from './saving.mjs';
import { $, bench, editor, nameField } from './state.mjs';

export function rememberTab() {
  const n = scriptName(nameField.value);
  const code = checkScript(editor.value);
  const i = bench.ide.tabs.findIndex(t => t.name === bench.activeScript);
  if (bench.ide.tabs.some((t, j) => j !== i && t.name.toLowerCase() === n.toLowerCase()))
    throw Error(it`Esiste già una scheda con questo nome.`);
  const next = bench.ide.tabs.slice();
  if (i >= 0) next[i] = { name: n, code };
  else next.push({ name: n, code });
  bench.ide.tabs = cleanIde({ ...bench.ide, tabs: next }).tabs;
  bench.activeScript = n;
  return n;
}
export function saveIde() {
  if (bench.purging || bench.sessionOnly || bench.projectChanging || !bench.initialized)
    return Promise.resolve(false);
  let snapshot;
  try {
    rememberTab();
    snapshot = cleanIde(bench.ide);
  } catch (error) {
    reportSaveFailure('ide', error);
    return Promise.resolve(false);
  }
  let copy = null;
  try {
    copy = localStorage.getItem(TAB_KEY);
  } catch {}
  // Once the tabs are written, the copy of the tab just left is no longer needed.
  return queueLocalSave('ide', snapshot).then(saved => {
    if (saved) dropTabCopy(copy);
    return saved;
  });
}
export function renderScriptTabs() {
  const el = $('script-tabs');
  el.replaceChildren();
  for (const t of bench.ide.tabs) {
    const b = button(t.name, () => activateScript(t.name), false);
    b.setAttribute('aria-current', String(!notebookActive && t.name === bench.activeScript));
    el.append(b);
  }
}
export function activateScript(n) {
  if (bench.purging || bench.projectChanging) return;
  try {
    writeTabCopy(rememberTab());
    const t = bench.ide.tabs.find(x => x.name === n);
    if (!t) throw Error(it`Scheda non disponibile.`);
    bench.activeScript = t.name;
    setEditor(t.code, t.name);
    renderScriptTabs();
    saveIde();
  } catch (e) {
    status(errText(e), true);
  }
}
export function openTab(code, n) {
  try {
    writeTabCopy(rememberTab());
    n = scriptName(n);
    const exists = bench.ide.tabs.find(t => t.name.toLowerCase() === n.toLowerCase());
    if (exists) {
      if (exists.code !== code && !confirm(it`Sostituire il contenuto della scheda ` + exists.name + '?'))
        return;
      exists.code = checkScript(code);
      bench.activeScript = exists.name;
      setEditor(exists.code, exists.name);
    } else {
      bench.ide.tabs = cleanIde({
        ...bench.ide,
        tabs: [...bench.ide.tabs, { name: n, code: checkScript(code) }],
      }).tabs;
      bench.activeScript = n;
      setEditor(code, n);
    }
    renderScriptTabs();
    saveIde();
  } catch (e) {
    status(errText(e), true);
  }
}

export function connect() {
  $('save-script').onclick = () => {
    try {
      download(editor.value, scriptName(nameField.value).split('/').at(-1), 'text/plain;charset=utf-8');
      persistState();
      saveIde();
    } catch (e) {
      status(errText(e), true);
    }
  };
  $('open-script').onclick = () => $('script-picker').click();
  $('script-picker').onchange = async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (RMD_EXT.test(f.name)) {
      importFiles([f]);
      return;
    }
    if (f.size > MAX_SCRIPT * 4) {
      status(it`Script troppo grande.`, true);
      return;
    }
    try {
      replaceEditor(decodeScript(new Uint8Array(await f.arrayBuffer())), scriptName(deviceName(f)));
    } catch (e) {
      status(errText(e), true);
    }
  };
  $('tab-new').onclick = $('new-script').onclick = () => {
    const n = prompt(it`Nome del nuovo script`, `script-${bench.ide.tabs.length + 1}.R`);
    if (n) openTab(it`# Nuovo script R\n`, n);
  };
  $('tab-close').onclick = () => {
    try {
      rememberTab();
      if (bench.ide.tabs.length === 1) {
        status(it`Mantieni almeno una scheda aperta.`);
        return;
      }
      if (!confirm(it`Chiudere la scheda? Scarica o salva lo script nel progetto per conservarlo.`)) return;
      bench.ide.tabs = bench.ide.tabs.filter(t => t.name !== bench.activeScript);
      const t = bench.ide.tabs[0];
      bench.activeScript = t.name;
      setEditor(t.code, t.name);
      renderScriptTabs();
      saveIde();
    } catch (e) {
      status(errText(e), true);
    }
  };
  nameField.addEventListener('change', () => {
    try {
      rememberTab();
      renderScriptTabs();
      saveIde();
    } catch (e) {
      nameField.value = bench.activeScript;
      status(errText(e), true);
    }
  });
}
