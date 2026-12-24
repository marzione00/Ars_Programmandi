// Exercises prepared by a teacher.
import { it } from '../common/i18n.mjs';
import { boundedText } from '../common/text.mjs';
import { rQuote } from '../common/webr.mjs';
import { checkScript } from './checks.mjs';
import { exclusive, fileOperation } from './controls.mjs';
import { download } from './elements.mjs';
import { errText, status } from './messages.mjs';
import { downloadProject, projectSnapshot } from './projects.mjs';
import { availableArchiveName } from './record.mjs';
import { reproManifest } from './reproducibility.mjs';
import { openTab } from './scripts.mjs';
import { $, bench, enc } from './state.mjs';

const exercises = {
  descriptive: {
    text: it`Statistica descrittiva. Calcola media, deviazione standard e istogramma di x. Salva la media in m.`,
    code: it`x <- c(12, 15, 18, 21, 24)\n# Completa qui\n`,
    test: `if (!exists("m")) stop("${it`m non esiste ancora: completa lo script ed eseguilo`}") else isTRUE(all.equal(m, 18))`,
  },
  regression: {
    text: it`Stima la regressione lineare mpg ~ wt su mtcars. Conserva il modello in fit e interpreta il coefficiente.`,
    code: 'data(mtcars)\n# fit <- ...\n',
    test: `if (!exists("fit")) stop("${it`fit non esiste ancora: completa lo script ed eseguilo`}") else inherits(fit, "lm") && isTRUE(all.equal(unname(coef(fit)[2]), unname(coef(lm(mpg ~ wt, data=mtcars))[2])))`,
  },
  custom: { text: '', code: '', test: '' },
};
export function loadExercise(key) {
  const x = exercises[key] ?? exercises.custom;
  $('exercise-text').value = x.text;
  $('exercise-code').value = x.code;
  $('exercise-test').value = x.test;
  $('exercise-result').textContent = '';
}
function exerciseSnapshot() {
  return {
    format: 'Lab_R-exercise',
    version: 1,
    text: $('exercise-text').value.slice(0, 12000),
    code: checkScript($('exercise-code').value.slice(0, 50000)),
    test: checkScript($('exercise-test').value.slice(0, 10000)),
  };
}

export function connect() {
  $('exercise-submit').onclick = () =>
    fileOperation(it`Preparazione consegna ZIP…`, async () => {
      const snapshot = await projectSnapshot();
      const exerciseFile = availableArchiveName(snapshot.files, it`esercizio.json`);
      snapshot.files.set(exerciseFile, enc.encode(JSON.stringify(exerciseSnapshot())));
      const reproFile = availableArchiveName(snapshot.files, 'lab-r-repro.json');
      const result = await reproManifest(snapshot.files, snapshot.metadata);
      snapshot.files.set(reproFile, enc.encode(JSON.stringify(result, null, 2)));
      snapshot.manifest.exerciseFile = exerciseFile;
      snapshot.manifest.reproFile = reproFile;
      downloadProject(snapshot);
    });
  $('exercise-select').onchange = e => loadExercise(e.target.value);
  $('exercise-start').onclick = () => openTab($('exercise-code').value, it`esercizio.R`);
  $('exercise-check').onclick = () => {
    const t = $('exercise-test').value;
    if (!t.trim()) return;
    if (!confirm(it`Eseguire il test R? Usa solo esercizi fidati.`)) return;
    exclusive(it`Autovalutazione locale…`, async () => {
      const result = await bench.webR.evalRString(
        `base::tryCatch(if(base::isTRUE(base::eval(base::parse(text=${rQuote(t)}),envir=.GlobalEnv))) '${it`PASS — criterio soddisfatto`}' else '${it`Rivedi il criterio`}',error=function(e) paste('${it`Errore:`}',conditionMessage(e)))`,
      );
      $('exercise-result').textContent = boundedText(result, 4000);
    });
  };
  $('exercise-export').onclick = () =>
    download(JSON.stringify(exerciseSnapshot(), null, 2), it`esercizio.json`, 'application/json');
  $('exercise-import').onclick = () => $('exercise-picker').click();
  $('exercise-picker').onchange = async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      if (f.size > 262144) throw Error(it`Esercizio troppo grande.`);
      const x = JSON.parse(await f.text());
      if (
        x.format !== 'Lab_R-exercise' ||
        x.version !== 1 ||
        typeof x.text !== 'string' ||
        x.text.length > 12000 ||
        typeof x.code !== 'string' ||
        x.code.length > 50000 ||
        typeof x.test !== 'string' ||
        x.test.length > 10000
      )
        throw Error(it`Esercizio non valido.`);
      $('exercise-select').value = 'custom';
      $('exercise-text').value = x.text;
      $('exercise-code').value = checkScript(x.code);
      $('exercise-test').value = checkScript(x.test);
      $('exercise-result').textContent = it`Esercizio caricato, nessun codice eseguito.`;
    } catch (e) {
      status(errText(e), true);
    }
  };
}
