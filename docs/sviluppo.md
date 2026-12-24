# Sviluppo

Guida per chi modifica il codice. Dove si trova ogni cosa è in [Struttura del progetto](struttura.md).

## Preparazione

Servono Node.js 22.22.2 o successivo e Python 3.12 o successivo.

```sh
npm ci
python3 -m pip install -r tests/requirements.txt
python3 -m playwright install chromium
```

Le ultime due righe servono per le prove nel browser e per controllare il codice Python. Il sito si apre senza installare niente:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

## Comandi

| Comando | Effetto |
|---|---|
| `npm run format` | mette in ordine JavaScript, CSS e Python |
| `npm run refresh` | riscrive ciò che si ricava da altro: traduzioni in ordine, indici degli esempi, pagine inglesi, impronte |
| `npm run check` | controlla forma, regole, prove unitarie e impronte: è ciò che fa GitHub a ogni proposta |
| `npm test` | soltanto prove unitarie e impronte |
| `python3 tools/check.py --browser` | anche le prove in Chromium con i motori veri, circa due ore |
| `python3 tools/check.py --browser laboratories offline` | soltanto le prove indicate |

`npm run refresh` chiama quattro strumenti, che si possono usare anche da soli.

| Strumento | Effetto |
|---|---|
| `node tools/translations.mjs` | mette in ordine `texts-en.mjs`, toglie le traduzioni inutili, elenca quelle che mancano |
| `node tools/example_index.mjs` | ricava dai testi gli indici degli esempi, e quelli delle lezioni in inglese |
| `node tools/english_pages.mjs` | riscrive le pagine in inglese; si ferma se una frase non ha traduzione |
| `python3 tools/verify_release.py --refresh` | riscrive `site/SHA256SUMS`, gli attributi `integrity` e la tabella in fondo a `site/sw.js` |

L’ultimo passaggio serve dopo **ogni** modifica a `site/`: senza, il browser rifiuta i file cambiati. Due strumenti ricostruiscono i motori: `python3 tools/vendor_runtime.py` per R e `node tools/cpp/build.mjs` per le librerie del C++.

## Modifiche frequenti

**Una frase del codice.** Si scrive in italiano, segnata con `` it`…` ``; `${…}` indica un valore. In `texts-en.mjs` la chiave è il testo italiano, con `{0}`, `{1}` al posto dei valori. `npm run refresh` dice quali traduzioni mancano.

**Una pagina.** Si corregge quella italiana, poi la traduzione in `tools/english_pages.json`, poi `npm run refresh`. Le pagine non contengono né script né stili nel testo: la politica di sicurezza li rifiuta.

**Una lezione o un esempio.** Si corregge in `site/content/it/` e nella copia inglese: [Scrivere le lezioni](scrivere-le-lezioni.md).

**La spiegazione di un errore.** È una riga dell’elenco `errors` nel file del linguaggio, in `lab/languages/`: un’espressione regolare, un titolo, una spiegazione. Vale la prima che corrisponde.

**Una classe di Java che manca.** Il sorgente va in `lab/engines/java/sources/library/`, nella cartella del suo pacchetto, e il nome nell’elenco `CLASSES` di `lab/engines/java/library.mjs`.

**Un’istruzione di assembly.** Il nome, il gruppo e la descrizione stanno in `isa.mjs`, gli operandi in `assembler.mjs`, il codice macchina in `encoder.mjs`, l’effetto in `machine.mjs`, il racconto in `story.mjs`. Le istruzioni in virgola mobile hanno la tabella in `vector.mjs` e le stesse parti in `vector-code.mjs`, `vector-run.mjs` e `vector-story.mjs`.

**Una vista accanto al disegno.** Il nome e il livello stanno in `lab/lens/menu.mjs`; la funzione che la disegna in `lab/lens/views/`, collegata in `VIEWS` di `lab/lens/lens.mjs`. Riceve l’oggetto `Lens`, dal quale legge il passaggio in corso.

**Un linguaggio.** Servono:

1. una voce in `LANGUAGES` e un modulo accanto, in `lab/languages/`; i campi sono descritti in testa a `index.mjs`;
2. un motore in `lab/engines/`, con un `worker.mjs` che chiami `serve()` di `worker-host.mjs` con `start` e `run`; richieste e risposte sono descritte in `worker-engine.mjs`;
3. la grammatica dei colori in `lab/page/highlight.mjs`;
4. lezioni ed esempi in `site/content/it/` e `site/content/en/`;
5. per il rallentatore, un metodo `trace` del worker che produca una registrazione (`lab/trace/recording.mjs`) e le frasi del linguaggio in `lab/trace/voice.mjs`.

Per un altro processore bastano una cartella accanto a `x86/` e `arm/` e un descrittore come `arm/processor.mjs`: disegno, viste e comandi lo leggono da lì.

## Convenzioni

- Nomi e commenti sono in inglese; le frasi per chi usa il sito, i documenti e i messaggi degli strumenti in italiano.
- Ogni file comincia con un commento che dice a che cosa serve. Gli altri commenti spiegano un motivo, non ripetono il codice.
- Nessun modulo aspetta con `await` al primo livello, tranne `i18n.mjs`, che carica le traduzioni, e i `main.mjs`: importare un modulo non avvia niente.
- Un modulo della pagina che ha dei comandi esporta `connect()`, che li collega; `main.mjs` chiama tutte le `connect()` una volta, nell’ordine scritto lì.
- Lo stato condiviso sta in un solo oggetto, `bench` in `bench/state.mjs` e `lab` con `state` in `lab/page/state.mjs`. Un valore che un solo modulo modifica resta in quel modulo.
- Le funzioni che lavorano su un oggetto grande lo ricevono come primo argomento, con lo stesso nome dappertutto: `lens`, `board`, `scene`, `writer`, `walker`.
- Un testo entra nella pagina come testo, con `el()` di `common/dom.mjs`. `innerHTML` ed `eval` non si usano, e il browser li rifiuta.
- La forma del codice la decidono Prettier, ESLint, Ruff, clang-format (Java, C++) e air (R): la configurazione è nella radice. `npm run check` controlla i primi tre. Le pagine HTML si scrivono a mano, con un elemento per riga.

### Parole italiane nel codice

Alcuni valori interni sono in italiano perché nascono come nomi della pagina, o perché stanno nei file delle lezioni e nei lavori già salvati.

| Dove | Valori |
|---|---|
| Fasi di un passaggio | `Legge`, `Valuta`, `Chiama`, `Crea`, `Cambia`, `Assegna`, `Stampa`, `Ritorna`, `Libera`, `Ricicla` (operazioni su vettori), `Filtra`, `Disegna`, `Errore`; per i processori `Fetch`, `Decode`, `Execute`, `Memory`, `Write back`, `PC` |
| Eventi di una registrazione | `riga` (un’istruzione), `giro` (un ciclo che ricomincia), `entra` e `torna` (una funzione), `cede` (un generatore), `esce` (una funzione interrotta da un errore), `passa` (un altro thread) |
| Stato di un programma al rallentatore | `pronto`, `ingresso` (aspetta la tastiera), `pausa` (un punto di arresto), `finito`, `errore`, `limite`, `oltre` (la registrazione è piena, il programma continua) |
| Luoghi del disegno | `nome:…`, `riquadro:…`, `oggetto:…`, `parte:…`, `conto`, `schermo`, `controllo`, `porta` |
| Viste | `disegno`, `perche`, `lavoro`, `istruzioni`, `bit`, `nucleo`, `cache`, `ram`, `sistema`, `disco`, `schermo`, `tastiera`, `scheda`, `corrente`, `tempi`, `accensione` |
| File `indice.json` e blocchi delle lezioni | `titolo`, `obiettivo`, `simbolo`, `esempi`; `esempio`, `uscita`, `esercizio`, `soluzione`, `prova`: vedi [Scrivere le lezioni](scrivere-le-lezioni.md) |

## Prove

```
tests/unit/       funzioni e moduli, in Node: pochi secondi
tests/browser/    le pagine pubblicate, in Chromium con i motori veri; pages/ contiene i moduli aperti dentro la pagina
tests/native/     confronti con processori, assembler e JDK veri: servono programmi non sempre disponibili
tests/fixtures/   dati delle prove, alcuni registrati da macchine vere
tests/support/    parti comuni: bench.mjs apre in Node il banco di R, con la sua pagina e i suoi moduli
```

Le prove del banco cominciano con `bench_`: `bench_doubles.py` usa sostituti di R e dell’archivio, le altre il motore vero. `lessons.py` esegue tutti i programmi delle lezioni e degli esempi, `recordings.py` li segue al rallentatore e confronta l’esito con quello normale. Dopo una modifica a un motore bastano spesso le prove di quel linguaggio:

```sh
python3 tests/browser/lessons.py java
python3 tests/browser/recordings.py java en/java
```

Prima di proporre una versione si eseguono tutte e si aggiorna il [rapporto di collaudo](collaudo/rapporto.md): i passi sono in [Pubblicazione e controlli](pubblicazione.md).
