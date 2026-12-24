// What is needed to repeat an analysis: versions, fingerprints, earlier copies of a script.
import { hashBytes } from '../common/fingerprint.mjs';
import { it } from '../common/i18n.mjs';
import { VERSION } from '../common/webr.mjs';
import { versions } from './catalog.mjs';
import { fileOperation } from './controls.mjs';
import { button, download, empty, resource } from './elements.mjs';
import { inner } from './engine.mjs';
import { putLocalFile, refreshFiles } from './files.mjs';
import { errText, status } from './messages.mjs';
import { snapshotFiles } from './projects.mjs';
import { cleanIde } from './record.mjs';
import { persistFiles } from './saving.mjs';
import { openTab, rememberTab, saveIde } from './scripts.mjs';
import { $, bench, editor, enc } from './state.mjs';

export function invalidateRepro() {
  $('repro-output').textContent = '';
}
export async function reproManifest(files, metadata) {
  const hashes = [];
  for (const [path, bytes] of files)
    hashes.push({ path, bytes: bytes.length, sha256: await hashBytes(bytes) });
  const scripts = [];
  for (const tab of metadata.tabs)
    scripts.push({ name: tab.name, sha256: await hashBytes(enc.encode(tab.code)) });
  let session = null;
  let seed = null;
  if (bench.ready) {
    session = await bench.webR.evalRString(
      inner("paste(utils::capture.output(utils::sessionInfo()),collapse='\\n')"),
    );
    seed = await bench.webR.evalRString(
      inner(
        "if(exists('.Random.seed',envir=.GlobalEnv,inherits=FALSE)) paste(utils::head(get('.Random.seed',envir=.GlobalEnv),10000),collapse=',') else ''",
      ),
    );
  }
  return {
    format: 'Lab_R-repro',
    version: 1,
    created: new Date().toISOString(),
    project: metadata.title,
    engine: VERSION,
    r: bench.ready ? $('version').textContent : null,
    packages: versions(bench.installed),
    requestedPackages: [...bench.restoredPackages],
    sessionInfo: session,
    randomSeed: seed,
    files: hashes,
    scripts,
    notes: it`Versioni rilevate al momento della generazione; seed corrente.`,
  };
}
async function buildRepro(action = 'show') {
  rememberTab();
  const files = await snapshotFiles();
  const target = 'lab-r-repro.json';
  if (action === 'save') {
    if (files.has(target) && !confirm(it`Sovrascrivere ` + target + it` con il nuovo manifesto?`)) return;
    files.delete(target);
  }
  const result = await reproManifest(files, cleanIde(bench.ide));
  const text = JSON.stringify(result, null, 2);
  if (action === 'save') {
    await putLocalFile(target, enc.encode(text));
    await persistFiles();
    await refreshFiles();
  }
  $('repro-output').textContent = text;
  if (action === 'download') download(text, target, 'application/json');
}

export function connect() {
  $('checkpoint').onclick = () => {
    try {
      rememberTab();
      bench.ide.history = cleanIde({
        ...bench.ide,
        history: [
          ...bench.ide.history,
          { name: bench.activeScript, code: editor.value, time: new Date().toISOString() },
        ],
      }).history;
      saveIde();
      status(it`Checkpoint creato.`);
    } catch (e) {
      status(errText(e), true);
    }
  };
  $('history-list').onclick = () => {
    const el = $('checkpoints');
    el.replaceChildren();
    for (const h of [...bench.ide.history].reverse())
      resource(el, h.name, h.time, [button(it`Ripristina`, () => openTab(h.code, h.name), false)]);
    if (!bench.ide.history.length) empty(el, it`Nessun checkpoint.`);
  };
  $('repro-build').onclick = () => fileOperation(it`Calcolo SHA-256 e sessionInfo…`, () => buildRepro());
  $('repro-save').onclick = () => fileOperation(it`Salvataggio manifesto…`, () => buildRepro('save'));
  $('repro-download').onclick = () =>
    fileOperation(it`Preparazione manifesto…`, () => buildRepro('download'));
}
