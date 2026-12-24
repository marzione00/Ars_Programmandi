// The views on the parts of the computer. Each is made from the same step as the others: the accesses to the
// memory, the requests to the kernel, what is written on the screen. Nothing here is prepared for an example.
import { button, el } from '../../common/dom.mjs';
import { LOCALE, SHUT, both, it, word } from '../../common/i18n.mjs';
import { facts } from '../lens/views/pieces.mjs';
import { ComputerDrawing } from './board.mjs';
import { boot } from './boot.mjs';
import { CoreDrawing, PowerDrawing } from './chip.mjs';
import { TIMES as ROWS, locate, physical } from './dram.mjs';
import { DiskDrawing, KeyDrawing, RamDrawing, ScreenDrawing, usage } from './insides.mjs';
import { TIMES, called, journey } from './journey.mjs';
import { TimesDrawing, human, real, scale, uses } from './times.mjs';

const cut = (text, length) => (text.length > length ? text.slice(0, length - 1) + '…' : text);
const number = n => n.toLocaleString(LOCALE);
const upper = text => text[0].toUpperCase() + text.slice(1);
const INSIDE = {
  cpu: 'nucleo',
  ram: 'ram',
  gpu: 'schermo',
  monitor: 'schermo',
  ssd: 'disco',
  chipset: 'tastiera',
  keyboard: 'tastiera',
  flash: 'accensione',
  vrm: 'corrente',
  psu: 'corrente',
};
const CALLED = {
  nucleo: it`il nucleo`,
  cache: it`le cache`,
  ram: it`la RAM`,
  disco: it`il disco`,
  schermo: it`lo schermo`,
  tastiera: it`la tastiera`,
  sistema: it`il sistema operativo`,
  corrente: it`l’alimentazione`,
  tempi: it`i tempi`,
};
const seedOf = text => [...text].reduce((sum, char) => (sum * 31 + char.codePointAt(0)) % 9973, 7);
const FLOAT =
  /^(?:cvt|ucomi|comis|sqrt|f[a-z]|[su]cvtf|v?(?:add|sub|mul|div|mov|max|min|and|xor|or)\w*(?:ss|sd|ps|pd)$)/;
const JUMP = /^(?:j[a-z]+|call|ret|loop\w*|bl?|br|blr|b\.\w+|cbn?z|tbn?z|syscall|svc|int)$/;

export class ComputerViews {
  // lens: the panel that shows them. small: the program is for a computer with a single board.
  constructor(lens, small) {
    Object.assign(this, { lens, small });
    const touch = { onpart: id => lens.go(INSIDE[id]) };
    this.drawings = {
      nucleo: new CoreDrawing(),
      ram: new RamDrawing(),
      disco: new DiskDrawing(),
      schermo: new ScreenDrawing(),
      tastiera: new KeyDrawing(),
      corrente: new PowerDrawing(),
      tempi: new TimesDrawing(),
      scheda: new ComputerDrawing({
        ...touch,
        onleg: (index, guided) => {
          this.mark(this.legs, index);
          this.legs[0]?.parentNode?.classList.toggle('alone', guided);
        },
      }),
      accensione: new ComputerDrawing({ ...touch, onleg: index => this.stage(index) }),
    };
    this.legs = [];
    this.stages = [];
  }
  get events() {
    return this.lens.called.events;
  }
  // The event that concerns a device, the last one if there are many.
  event(...devices) {
    return this.events.findLast(
      ({ type, device, name }) => type === 'chiamata' && (devices.includes(device) || devices.includes(name)),
    );
  }
  // The views that this step has something to say about, beside the one of the operating system.
  working() {
    const found = new Set();
    for (const { type, device, name, refused } of this.events)
      if (type === 'chiamata') {
        if (device === 'schermo' || device === 'tastiera') found.add(device);
        if ((device === 'file' && name !== 'close' && !refused) || name === 'execve') found.add('disco');
      }
    return found;
  }
  mark(items, index) {
    for (const [k, node] of items.entries()) {
      node.classList.toggle('now', k === index);
      node.querySelector('button')?.setAttribute('aria-pressed', String(k === index));
    }
  }
  // The stage of the start that is on the drawing, told under it.
  stage(index) {
    this.mark(this.stages, index);
    const leg = this.start?.[Math.max(0, index)];
    if (leg) this.caption.replaceChildren(el('strong', {}, leg.title + '. '), leg.words);
  }
  text(title, ...children) {
    return el('div', { class: 'lens-text' }, this.lens.title(title), ...children.flat().filter(Boolean));
  }
  note(...children) {
    return el('p', { class: 'lens-note' }, ...children);
  }
  // The last lines on the screen, before and after the step.
  lines(width = 13, rows = 3) {
    const after = this.lens.output();
    const text = this.events
      .filter(({ device, type }) => type === 'chiamata' && device === 'schermo')
      .map(({ text }) => text ?? '')
      .join('');
    const before = text && after.endsWith(text) ? after.slice(0, -text.length) : after;
    const tail = text =>
      text
        .replace(/\n$/, '')
        .split('\n')
        .slice(-rows)
        .map(row => cut(row.replaceAll('\t', '  '), width));
    return { before: tail(before), after: tail(after) };
  }

  // from: when each scene of the step begins, between 0 and 1.
  pace(from) {
    const { phases } = this;
    if (phases?.every((at, k) => at in from && (!k || at > phases[k - 1])))
      this.drawings.scheda.starts = phases.map(at => from[at]);
  }

  // ---- The whole computer
  scheda() {
    const { step } = this.lens.accesses();
    const legs = journey({
      accesses: step,
      events: this.events,
      small: this.small,
      known: this.lens.known,
      lines: this.lines(),
    });
    const drawing = this.drawings.scheda;
    const total = legs.reduce((sum, { cycles }) => sum + cycles, 0);
    const ghz = this.small ? 2.4 : 4;
    this.legs = legs.map(({ title, words, cycles, opens }, k) =>
      el(
        'li',
        {},
        button(title, () => drawing.play(k, k + 1), { 'aria-pressed': 'false' }),
        el('span', { class: 'leg-time' }, real(cycles / ghz)),
        el('p', {}, words),
        opens ? button(it`Guarda ` + CALLED[opens], () => this.lens.go(opens), { class: 'quiet' }) : null,
      ),
    );
    // The legs of an instruction of the processor begin with their phase.
    this.phases = this.lens.machine
      ? legs.map(({ when }) =>
          Math.max(
            0,
            this.lens.view.scenes.findIndex(({ phase }) => phase === when),
          ),
        )
      : null;
    drawing.show(legs, this.small, legs.map(({ title, words }) => `${title}. ${words}`).join(' '));
    return [
      drawing.node,
      this.text(
        it`In questo passaggio`,
        el('ol', { class: 'legs' }, ...this.legs),
        el(
          'p',
          {},
          it`In tutto ${total < 2e3 ? `${number(total)} ${total === 1 ? it`ciclo` : it`cicli`}, ` : ''}${real(total / ghz)}. Se un ciclo durasse un secondo sarebbe${total < 2 ? '' : both('ro', '')} ${human(total)}.`,
        ),
        button(it`Confronta i tempi`, () => this.lens.go('tempi'), { class: 'quiet' }),
        this.note(
          this.small
            ? it`È un calcolatore di esempio, con processore, grafica e memoria riuniti su una sola scheda, e tempi tipici.`
            : it`È un calcolatore di esempio, con tempi tipici e cache in miniatura.`,
          it` Il browser non può leggere i componenti del tuo. Tocca una parte del disegno per guardarci dentro.`,
        ),
        this.lens.link('scheda'),
      ),
    ];
  }

  // ---- The core
  nucleo() {
    const { lens } = this;
    const { step } = lens.accesses();
    const { scenes } = lens.view;
    const data = step.filter(({ code }) => !code);
    const load = data.some(({ write }) => !write);
    const store = data.some(({ write }) => write);
    const far = step.some(({ level }) => level > 0);
    let float;
    let alu;
    let jump;
    if (lens.machine) {
      const op = (lens.machine.last?.instruction?.op ?? '').toLowerCase();
      float = FLOAT.test(op);
      jump = JUMP.test(op);
      alu = !float && !jump && scenes.some(({ phase }) => phase === 'Execute');
    } else {
      float =
        scenes.some(({ phase }) => phase === 'Valuta') &&
        (lens.language === 'r' || (lens.step?.values ?? []).some(({ text }) => /^-?\d+\.\d/.test(text)));
      alu = !float && scenes.some(({ phase }) => ['Valuta', 'Filtra', 'Ricicla'].includes(phase));
      jump = scenes.some(({ phase }) => ['Chiama', 'Ritorna', 'Cambia', 'Valuta'].includes(phase));
    }
    this.drawings.nucleo.show({ float, alu, jump, load, store, far }, it`Il nucleo e i suoi reparti.`);
    const does = [
      [it`L1 istruzioni e decodifica`, it`Prelevano l’istruzione e la scompongono in operazioni semplici.`],
      [
        it`Coda e riordino`,
        it`Le operazioni aspettano i propri dati; quella che li ha passa avanti, anche se è scritta dopo.`,
      ],
      jump && [
        it`Salti previsti`,
        lens.machine
          ? it`Il nucleo scommette sulla prossima istruzione prima di conoscere l’esito del salto.`
          : it`Una chiamata o una scelta cambia strada: il nucleo scommette prima di conoscerla.`,
      ],
      float
        ? [it`Virgola mobile`, it`Calcola con segno, esponente e mantissa.`]
        : alu && ['ALU', it`Somma, confronta, combina i bit.`],
      (load || store) && [
        it`Letture e scritture`,
        far
          ? it`Cercano il dato in L1; se manca lo chiedono a L2 e poi più lontano.`
          : it`Trovano il dato nella cache L1.`,
      ],
      [it`Registri`, it`Ricevono il risultato.`],
    ].filter(Boolean);
    return [
      this.drawings.nucleo.node,
      this.text(
        it`I reparti del nucleo`,
        lens.machine
          ? null
          : el(
              'p',
              {},
              it`Un passaggio come questo richiede molte istruzioni: qui si vedono i reparti che usano.`,
            ),
        el(
          'dl',
          { class: 'parts' },
          ...does.flatMap(([name, what]) => [el('dt', {}, name), el('dd', {}, what)]),
        ),
        this.note(
          it`Un nucleo attuale tiene in corso centinaia di istruzioni insieme e ne completa più di una per ciclo. Qui se ne segue una alla volta.`,
        ),
        lens.link('nucleo'),
      ),
    ];
  }

  // ---- The RAM
  ram() {
    const { lens, small } = this;
    const { memory, step } = lens.accesses();
    const blocks = step.flatMap(({ blocks, what, write }) =>
      blocks.filter(({ level }) => level === 3).map(item => ({ ...item, what, write })),
    );
    const last = blocks.at(-1);
    const block = last?.block ?? memory.rows.last;
    const { rows } = memory;
    const live = Boolean(last);
    const total = rows.found.aperta + rows.found.chiusa + rows.found.altra;
    if (block === null)
      return [
        el(
          'div',
          { class: 'lens-text' },
          lens.title(it`Dentro la RAM`),
          el('p', {}, it`Il programma non ha ancora chiesto niente alla RAM. Premi Passo o Al rallentatore.`),
        ),
      ];
    const address = physical(lens.first(last) ?? block * 64n);
    const place = locate(address);
    const row = last?.row ?? 'aperta';
    this.drawings.ram.show(
      { place, row, small, live },
      it`Canale ${place.canale}, banco ${place.banco}, riga ${place.riga}, colonna ${place.colonna}.`,
    );
    const said = {
      aperta: it`La riga era già aperta: gli amplificatori la tenevano dalla lettura precedente, e il blocco parte subito.`,
      chiusa: it`Il banco era a riposo. Prima si apre la riga: tutti i suoi 4096 byte passano negli amplificatori. Poi si sceglie la colonna.`,
      altra: it`Negli amplificatori c’era un’altra riga. Il banco la richiude, apre quella giusta e solo allora risponde: è il caso più lento.`,
    }[row];
    return [
      this.drawings.ram.node,
      this.text(
        it`Dentro la RAM`,
        live
          ? [
              el(
                'p',
                {},
                el('strong', {}, upper(called(last.what))),
                ` ${blocks.length > 1 ? it`è l’ultimo di ${blocks.length} blocchi richiesti` : it`arriva dalla RAM`}. `,
                said,
              ),
              facts([
                [it`Attesa nel banco`, `${ROWS[row]} ns`],
                [it`Indirizzo`, '0x' + address.toString(16)],
                [it`Righe trovate aperte`, it`${number(rows.found.aperta)} su ${number(total)}`],
              ]),
            ]
          : [
              el(
                'p',
                {},
                it`In questo passaggio la RAM non viene letta: ciò che serve è nelle cache o nei registri. Il disegno mostra l’ultimo blocco arrivato.`,
              ),
              facts([
                [it`Indirizzo`, '0x' + address.toString(16)],
                [it`Letture dalla RAM fin qui`, number(total)],
              ]),
            ],
        el(
          'p',
          {},
          it`Ogni bit è una carica minuscola, che si disperde: il controllore fa rileggere e riscrivere tutte le righe ogni poche decine di millisecondi. Senza corrente il contenuto svanisce.`,
        ),
        this.note(
          it`Ogni controllore distribuisce gli indirizzi a modo suo; qui i bit sono presi in ordine, e l’indirizzo fisico coincide con quello del programma.`,
          lens.known
            ? ''
            : it` Il linguaggio non mostra gli indirizzi: sono quelli del modello usato nella vista Cache.`,
        ),
        lens.link('ram'),
      ),
    ];
  }

  // ---- The disk
  disco() {
    const { small, lens } = this;
    const event = this.event('file', 'execve');
    const { name = '', refused, file = '' } = event ?? {};
    const writing = name === 'write' || name === 'pwrite64';
    const asks = !event || refused || name === 'close' ? '' : writing ? 'scrivi' : 'leggi';
    const disk = small ? it`La scheda microSD` : it`Il disco`;
    const shown = file || it`il file`;
    this.drawings.disco.show(
      { asks, name: cut(file || it`blocco`, 9), small, seed: seedOf(file + name) },
      event ? `${disk}: ${asks ? word(asks) : it`nessun dato`} ${file}` : it`Il disco non lavora.`,
    );
    const said = !event
      ? it`In questo passaggio nessuno chiede nulla al disco: ${small ? it`la scheda resta` : it`resta`} in attesa e consuma pochissimo.`
      : refused
        ? it`Il kernel non ha trovato ${shown} nella cartella: al disco non viene chiesto nessun dato.`
        : name === 'close'
          ? it`${upper(shown)} si chiude. ${event.writing ? it`I dati scritti sono ancora nella RAM del kernel, che li consegnerà al disco fra poco.` : it`Il disco non viene chiamato.`}`
          : writing
            ? it`I byte sono già nella RAM del kernel e il programma prosegue. Il disegno mostra ciò che accade più tardi: il controllore li scrive in una pagina vuota e aggiorna la tabella.`
            : name === 'execve'
              ? it`Il kernel chiede le pagine di ${shown} che servono per cominciare. Le altre arriveranno quando il programma le toccherà.`
              : name === 'openat' || name === 'open'
                ? it`Per aprire ${shown} il kernel legge l’elenco della cartella e la scheda del file: proprietario, permessi, dove stanno i blocchi. Se li ha già nella RAM il disco resta fermo.`
                : it`Il kernel chiede i blocchi di ${shown}. Il controllore cerca nella propria tabella dove sono, legge le pagine e le deposita nella RAM da solo.`;
    return [
      this.drawings.disco.node,
      this.text(
        small ? it`Dentro la scheda microSD` : it`Dentro il disco`,
        el('p', {}, said),
        facts([
          [it`Una lettura`, it`circa ` + real(small ? TIMES.scheda : TIMES.disco)],
          [
            it`Rispetto alla RAM`,
            it`${number((small ? TIMES.scheda : TIMES.disco) / (small ? 83 : 50))} volte`,
          ],
        ]),
        el(
          'p',
          {},
          it`Una pagina scritta non si può riscrivere: prima va cancellata, e si cancella solo un blocco intero di molte pagine. Per questo il controllore scrive sempre altrove e annota il nuovo posto.`,
        ),
        this.note(it`Le posizioni sono di esempio: un disco non dice a nessuno dove mette davvero i dati.`),
        lens.link('disco'),
      ),
    ];
  }

  // ---- The screen
  schermo() {
    const { lens, small } = this;
    const event = this.event('schermo');
    const { after } = this.lines(11, 2);
    const rows = after.length > 1 ? after : ['', after[0] ?? ''];
    const empty = !rows[1] && !rows[0];
    const char = [...rows[1]].find(char => char.trim()) ?? '';
    this.drawings.schermo.show(
      { small, rows: empty ? ['', ''] : rows, fresh: Boolean(event) },
      event ? it`Compare ${rows[1]}` : it`Lo schermo ridisegna la stessa immagine.`,
    );
    return [
      this.drawings.schermo.node,
      this.text(
        it`Dalle lettere ai punti`,
        el(
          'p',
          {},
          event
            ? it`Il programma ha consegnato numeri, non disegni: ${char ? it`«${char}» è il codice ${char.codePointAt(0)}. ` : ''}Il terminale cerca per ogni codice la forma nel carattere tipografico, e la scheda grafica scrive i punti nell’immagine.`
            : empty
              ? it`Il programma non ha ancora scritto niente. Lo schermo ridisegna comunque la stessa immagine 60 volte al secondo.`
              : it`In questo passaggio il testo non cambia. Lo schermo ridisegna comunque la stessa immagine 60 volte al secondo.`,
        ),
        facts([
          [it`Un punto`, it`tre numeri da 0 a 255: rosso, verde, blu`],
          [it`Un’immagine`, it`6,2 milioni di byte`],
          [it`Attesa`, it`fino a ` + real(TIMES.schermo)],
        ]),
        el(
          'p',
          {},
          small
            ? it`La parte grafica è nello stesso chip dei nuclei e usa la stessa RAM.`
            : it`La scheda grafica ha migliaia di unità semplici, che calcolano molti punti insieme, e una memoria propria.`,
        ),
        this.note(
          it`L’ingrandimento mostra un angolo della finestra con lettere di cinque punti per sette; quelle vere ne hanno molti di più.`,
        ),
        lens.link('schermo'),
      ),
    ];
  }

  // ---- The keyboard
  tastiera() {
    const { lens, small } = this;
    const event = this.event('tastiera');
    const typed = event?.typed ?? '';
    const first = [...typed][0];
    this.drawings.tastiera.show(
      { typed },
      event ? it`Dalla tastiera arriva ${typed}` : it`Nessuno legge la tastiera.`,
    );
    const code = first ? usage(first) : null;
    return [
      this.drawings.tastiera.node,
      this.text(
        it`Dal tasto al carattere`,
        el(
          'p',
          {},
          event
            ? typed
              ? it`Il programma riceve «${cut(typed, 24)}». Nel frattempo ogni tasto ha fatto questa strada, uno alla volta, e il kernel ha tenuto da parte i caratteri fino a Invio.`
              : it`Il programma aspetta una riga dalla tastiera. Ogni tasto farà questa strada, e il kernel terrà da parte i caratteri fino a Invio.`
            : it`In questo passaggio il programma non legge la tastiera. I tasti premuti arrivano ugualmente al kernel, che li consegna alla finestra attiva.`,
        ),
        facts([
          [it`Il tasto`, it`un contatto fra una riga e una colonna`],
          ...(code !== null && first
            ? [
                [
                  it`Codice di «` + first + SHUT,
                  it`${code} sulla linea USB, ${first.codePointAt(0)} come carattere`,
                ],
              ]
            : []),
          [it`Tempo`, it`da 1 a 10 ms`],
        ]),
        el(
          'p',
          {},
          it`La tastiera non sa che lettera c’è stampata sul tasto: manda la posizione. Il kernel la traduce secondo la disposizione scelta, italiana o americana.`,
        ),
        this.note(
          small
            ? it`Il controllore USB è un chip separato, collegato al processore.`
            : it`Il controllore USB sta nel chipset, collegato al processore.`,
        ),
        lens.link('tastiera'),
      ),
    ];
  }

  // ---- The current
  corrente() {
    const { lens, small } = this;
    const rests = this.events.some(
      ({ device, name, type }) =>
        type === 'chiamata' && (device === 'tastiera' || /nanosleep/.test(name ?? '')),
    );
    const disk = Boolean(this.event('file', 'execve'));
    const screen = Boolean(this.event('schermo'));
    const watts = small
      ? [
          [it`Processore e grafica`, rests ? 1.5 : 5, 8],
          ['RAM', rests ? 0.3 : 0.8, 8],
          [it`Scheda microSD`, disk ? 0.4 : 0.1, 8],
          [it`USB e rete`, 1, 8],
        ]
      : [
          [it`Processore`, rests ? 12 : 65, 125],
          ['RAM', rests ? 3 : 6, 125],
          [it`Disco`, disk ? 6 : 0.1, 125],
          [it`Scheda grafica`, screen ? 18 : 12, 125],
        ];
    this.drawings.corrente.show(
      { rests, small, watts },
      rests ? it`Il nucleo riposa.` : it`Il nucleo lavora.`,
    );
    return [
      this.drawings.corrente.node,
      this.text(
        it`Corrente e calore`,
        el(
          'p',
          {},
          rests
            ? it`Il programma aspetta. Se nessun altro ha lavoro il kernel ferma il nucleo: il clock si spegne, la tensione scende e il consumo cala di molto. Un’interruzione lo risveglia in milionesimi di secondo.`
            : it`Il nucleo lavora. A ogni ciclo milioni di interruttori si caricano e si scaricano: l’energia non si accumula, diventa tutta calore e deve uscire.`,
        ),
        facts([
          [it`Consumo`, 'C · V² · f'],
          [it`Tensione`, small ? (rests ? it`0,6 V` : it`0,9 V`) : rests ? it`0,7 V` : it`1,1 V`],
          [it`Frequenza`, rests ? it`ferma` : small ? it`2,4 GHz` : '4 GHz'],
        ]),
        el(
          'p',
          {},
          it`La tensione conta al quadrato: abbassarla di un quinto fa risparmiare più di un terzo. Se il chip si scalda troppo il processore rallenta da solo.`,
        ),
        this.note(
          it`I valori sono tipici, non misurati: il browser non può leggere quelli del tuo calcolatore. Le barre crescono con la radice del consumo, per mostrare anche quelli piccoli.`,
        ),
        lens.link('corrente'),
      ),
    ];
  }

  // ---- The times
  tempi() {
    const { lens, small } = this;
    const { step } = lens.accesses();
    const rows = scale(small);
    const used = uses(step, this.events);
    const named = rows.filter(({ id }) => used.has(id));
    this.drawings.tempi.show(
      rows,
      used,
      it`In questo passaggio: ${named.map(({ name }) => name).join(', ')}.`,
    );
    return [
      this.drawings.tempi.node,
      this.text(
        it`Se un ciclo durasse un secondo`,
        el(
          'table',
          { class: 'data under times-table' },
          el(
            'thead',
            {},
            el(
              'tr',
              {},
              ...[it`Che cosa`, it`Dura`, it`Sarebbe`].map(text => el('th', { scope: 'col' }, text)),
            ),
          ),
          el(
            'tbody',
            {},
            ...rows.map(({ id, name, cycles, ns }) =>
              el(
                'tr',
                { class: used.has(id) ? 'now' : '' },
                el(
                  'th',
                  { scope: 'row' },
                  name,
                  used.has(id) ? el('span', { class: 'used' }, ` ×${number(used.get(id))}`) : null,
                ),
                el('td', { class: 'value' }, real(ns)),
                el('td', { class: 'value' }, human(cycles)),
              ),
            ),
          ),
        ),
        el(
          'p',
          {},
          it`Le righe accese sono quelle che il passaggio ha usato. Un programma lento quasi sempre aspetta: la memoria, il disco, una persona.`,
        ),
        this.note(it`Valori tipici, con un processore a ${small ? '2,4' : '4'} GHz.`),
        lens.link('tempi'),
      ),
    ];
  }

  // ---- From the button to the program
  accensione() {
    const { lens, small } = this;
    const drawing = this.drawings.accensione;
    const legs = boot(small, lens.machine ? 'processore' : lens.language);
    this.start = legs;
    this.caption = el('p', { class: 'stage-text', 'aria-live': 'polite' });
    this.stages = legs.map(({ title, time }, k) =>
      el(
        'li',
        {},
        button(title, () => drawing.play(k, k + 1), { 'aria-pressed': 'false' }),
        el('span', { class: 'leg-time' }, time),
      ),
    );
    // The drawing stays as it is when only the step changes.
    if (drawing.legs.length) {
      drawing.legs = legs;
    } else {
      drawing.show(legs, small, legs.map(({ title, words }) => `${title}. ${words}`).join(' '));
      drawing.at(0);
    }
    this.stage(drawing.index);
    return [
      drawing.node,
      this.text(
        it`Dal pulsante al programma`,
        this.caption,
        button(it`Accendi`, () => drawing.play(0, legs.length), { class: 'primary' }),
        el('ol', { class: 'legs stages' }, ...this.stages),
        this.note(it`I tempi sono indicativi: cambiano molto da un calcolatore all’altro.`),
        lens.link('accensione'),
      ),
    ];
  }
}
