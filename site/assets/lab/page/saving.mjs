// The project is kept by the browser, by one tab at a time.
import { $ } from '../../common/dom.mjs';
import { LANG, it } from '../../common/i18n.mjs';
import { Saver, read } from '../project/store.mjs';
import { untouched } from './exercises.mjs';
import { keep } from './files.mjs';
import { info, lab, message, say, state } from './state.mjs';

// The other tab has been closed. Without changes on its side saving goes on from here; otherwise two copies
// exist and the user chooses one.
let freed = false;
async function myTurn() {
  const last = await read(info.id).catch(() => null);
  if (last && last.stamp !== lab.saver.stamp) {
    freed = true;
    $('elsewhere-text').textContent =
      it`L’altra scheda è stata chiusa dopo aver salvato modifiche che qui non ci sono.`;
    $('save-here').textContent = it`Apri l’ultima copia salvata`;
    $('keep-here').hidden = false;
    return;
  }
  $('elsewhere').hidden = true;
  lab.saver.resume();
  say(it`L’altra scheda è stata chiusa: il salvataggio riprende da qui.`);
}

// What is saved says when it is still the program of the first visit, in the language of the page.
const first = () => {
  keep();
  return untouched() ? { template: LANG } : {};
};

export function connect() {
  $('save-here').onclick = async () => {
    if (freed) {
      lab.saver.closed = true;
      location.reload();
      return;
    }
    if (
      !confirm(
        it`Salvare da questa scheda? La pagina si ricarica con l’ultima copia salvata: le modifiche fatte qui andranno perse. Scarica prima il progetto se vuoi conservarle.`,
      )
    )
      return;
    if (await lab.saver.takeOver()) {
      lab.saver.closed = true;
      location.reload();
    } else {
      say(it`L’altra scheda non risponde. Chiudila e riprova.`, true);
    }
  };
  $('keep-here').onclick = () => {
    freed = false;
    $('elsewhere').hidden = true;
    keep();
    lab.saver.resume();
    say(it`È stata conservata la copia di questa scheda.`);
  };
  lab.saver = new Saver(info.id, {
    state: () => {
      const mark = first();
      return { ...lab.project.saved(), ...mark };
    },
    draft: () => ({ path: state.binary ? '' : state.shown, text: lab.editor.value, ...first() }),
    changed: event => {
      if (event.erased) {
        location.replace('./');
        return;
      }
      if (event.free) {
        myTurn();
        return;
      }
      if (event.elsewhere) $('elsewhere').hidden = false;
      $('saved').textContent = lab.saver.elsewhere
        ? it`Salvataggio sospeso`
        : event.error
          ? it`Non salvato: scarica il progetto`
          : it`Salvato nel browser`;
      $('saved').dataset.error = String(Boolean(event.error));
      if (event.error)
        say(
          it`Il browser non ha salvato le modifiche: ` +
            message(event.error) +
            it` Scarica il progetto per conservarle.`,
          true,
        );
    },
  });
}
