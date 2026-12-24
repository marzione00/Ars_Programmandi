// The reason of a phase of the step.
import { el } from '../../../common/dom.mjs';
import { it } from '../../../common/i18n.mjs';
import { colour } from '../../drawing/draw.mjs';
import { LESSONS, reason } from '../why.mjs';

const ORDER = [
  'Errore',
  'Cambia',
  'Chiama',
  'Ritorna',
  'Libera',
  'Crea',
  'Assegna',
  'Filtra',
  'Ricicla',
  'Valuta',
  'Stampa',
  'Disegna',
  'Legge',
];

export function whyView(lens) {
  const { scenes } = lens.view;
  const scene =
    scenes[lens.index] ?? [...scenes].sort((a, b) => ORDER.indexOf(a.phase) - ORDER.indexOf(b.phase))[0];
  if (!scene)
    return el(
      'p',
      { class: 'lens-note' },
      it`Premi Passo o Al rallentatore: qui compare il motivo di ciò che accade a ogni fase.`,
    );
  let told;
  if (lens.machine) {
    const last =
      lens.machine.status === 'errore' ? { instruction: lens.machine.instruction } : lens.machine.last;
    const chosen =
      lens.index < 0
        ? (scenes.find(({ phase }) => phase === 'Errore') ??
          scenes.find(({ phase }) => phase === 'Memory') ??
          scenes.find(({ phase }) => phase === 'Execute') ??
          scene)
        : scene;
    told = [chosen, lens.processor.reason(chosen.phase, last)];
  } else {
    const { recording, n } = lens.view;
    const { statement } = lens;
    const before = recording.state(n - 1);
    const after = recording.state(n);
    told = [
      scene,
      reason({
        language: lens.language,
        scene,
        step: lens.step,
        statement,
        before,
        after,
        printed: recording.printed(before.out, after.out),
        source: statement ? recording.source(statement) : '',
      }),
    ];
  }
  const [at, why] = told;
  if (!why) return null;
  const file = LESSONS[why.lesson];
  return [
    el('div', { class: 'why ' + colour(at.phase) }, lens.title(why.title), el('p', {}, why.text)),
    file ? lens.link(why.lesson) : null,
  ];
}
