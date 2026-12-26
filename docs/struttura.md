# Struttura del progetto

```
README.md               presentazione
LICENSE, LICENSES/      testi delle licenze; REUSE.toml dice quale vale per ogni file
CITATION.cff            dati per la citazione
.github/                controlli automatici, pubblicazione, segnalazioni di sicurezza
site/                   il sito: tutto ciò che viene pubblicato, e soltanto questo
docs/                   documentazione
tests/                  prove automatiche
tools/                  comandi per controllare, aggiornare e ricostruire
package.json, *.toml    strumenti di chi modifica il codice: il sito non ne dipende
```

`site/` è una cartella di file statici: si può copiare su qualunque server senza costruire niente. Il codice che si legge nella repository è quello che arriva al browser, con gli stessi nomi e gli stessi commenti.

Come si modifica il progetto è spiegato in [Sviluppo](sviluppo.md).

## Il sito

```
site/*.html             le pagine: scelta del linguaggio (index), laboratorio (lab), banco di analisi di R (r),
                        licenza e crediti, aggiornamento
site/en/                le stesse pagine in inglese, scritte da uno strumento
site/content/it/, en/   lezioni ed esempi nelle due lingue: lessons/ ed examples/, una cartella per linguaggio
site/assets/            il codice delle pagine
site/vendor/            motori scritti da altri, ciascuno con provenienza e licenza
site/sw.js              uso senza rete e impronte dei file conservati
site/SHA256SUMS         impronte di tutti i file pubblicati
```

Il codice è diviso in quattro parti. Ognuna conosce soltanto quelle elencate dopo di lei, e una prova lo controlla (`tests/unit/modules.test.mjs`).

| Cartella di `site/assets/` | Contenuto | Può usare |
|---|---|---|
| `bench/` | banco di analisi di R | `lab/`, `common/` |
| `lab/` | laboratori dei sei linguaggi | `common/` |
| `home/` | pagina di ingresso | `common/`, l’elenco dei linguaggi |
| `common/` | ciò che serve a tutte le pagine | nient’altro |

### `common/`

Lingue (`i18n.mjs`, `texts-en.mjs`), elementi della pagina (`dom.mjs`), testi che arrivano da fuori (`text.mjs`, `markdown.mjs`, `math.mjs`), nomi di file e archivi (`paths.mjs`, `zip.mjs`), limiti (`limits.mjs`), regola sulle pagine che possono mostrare un laboratorio (`portal.mjs`), lettura del codice R (`r-code.mjs`), avvio confinato del motore di R (`r-worker.js`), colori e caratteri (`theme.css`, `fonts.css`).

### `lab/`

```
page/          la pagina di un linguaggio: main.mjs collega file, editor, esecuzione, esercizi, guida, salvataggio
project/       i file del progetto, gli archivi, la copia nel browser
lessons/       lettura delle lezioni, percorso, raccolta di esempi, commenti riga per riga, verifica degli esercizi
languages/     un file per linguaggio: comandi, messaggi spiegati, guida
engines/       un motore per linguaggio, in un worker, dietro la stessa interfaccia
asm/           parti comuni ai due simulatori di processore
x86/, arm/     istruzioni, codice macchina, esecuzione e racconto dei due processori
trace/         programmi registrati: passaggi, racconto, disegno di nomi e oggetti
drawing/       comandi del rallentatore, disegno del processore, movimenti
lens/          le viste accanto al disegno: motivo, istruzioni, bit, cache, sistema operativo, lavoro
computer/      la scheda madre e i dispositivi
```

Dentro `engines/` ogni linguaggio ha la propria cartella. I file che il motore esegue sono scritti nella loro lingua e si leggono come tali: `python/observe.py`, `r/session.R`, `cpp/observe.h`, `java/observe.java` e le classi di `java/sources/`.

### `bench/`

`main.mjs` collega le parti e apre il progetto salvato. `state.mjs` contiene lo stato condiviso, con la spiegazione di ogni voce. Gli altri moduli hanno il nome di ciò che fanno: editor, script, file, notebook, pacchetti, grafici, tabelle, progetti, salvataggio, confinamento del motore.

## Che cosa succede quando si esegue un programma

1. `lab/page/run.mjs` prepara una richiesta: i file, quello da eseguire, i valori già scritti.
2. `lab/engines/session.mjs` la passa al motore, che lavora in un worker (`worker-engine.mjs` nella pagina, `worker-host.mjs` nel worker). Quando il programma aspetta un valore, la sessione lo chiede e lo fa ripartire con le risposte già date.
3. L’uscita arriva a `lab/page/output.mjs`; gli errori vengono spiegati con le regole del linguaggio.

Al rallentatore il programma viene prima preparato, perché dica che cosa fa senza cambiare risultato: `observe.*` di ciascun linguaggio aggiunge le chiamate o segue l’interprete. Ne esce una registrazione (`trace/recording.mjs`) con lo stato dopo ogni passaggio. `trace/tale.mjs` divide il passaggio in scene, `trace/board.mjs` le disegna, `lens/` e `computer/` mostrano lo stesso passaggio ai livelli più bassi. Per i due assembly non serve registrare: il simulatore dà lo stato a ogni istruzione, e `x86/story.mjs` e `arm/story.mjs` ne ricavano le scene.

Il disegno segue i programmi scritti da chi usa il laboratorio, non soltanto gli esempi. `tests/browser/corpus.py` segue raccolte pubbliche di programmi scritti da altri e conta quelli che non si riescono a seguire: gli esiti sono nel [rapporto di collaudo](collaudo/rapporto.md). Se il compilatore rifiuta una funzione con gli annunci aggiunti, quella sola funzione viene eseguita tutta insieme, e la pagina lo dice (`lab/engines/gently.mjs`).

## Le due lingue

La struttura di una pagina e il codice esistono una volta sola; in inglese cambiano i testi.

| Che cosa | Italiano | Inglese |
|---|---|---|
| Pagine | `site/*.html` | `site/en/*.html`, scritte da `tools/english_pages.mjs` con le traduzioni di `tools/english_pages.json` |
| Testi del codice | nel codice, segnati con `` it`…` `` | `site/assets/common/texts-en.mjs` |
| Parole scritte dai registratori | nei file di `engines/` | `site/assets/lab/engines/engine-files.mjs` |
| Lezioni ed esempi | `site/content/it/` | `site/content/en/`, con gli stessi nomi di file |

La scelta della lingua porta alla pagina corrispondente, con lo stesso linguaggio di programmazione. Il lavoro salvato è lo stesso per tutte e due, perché l’origine è una sola.

## Nomi che restano

Alcuni nomi interni conservano quello originario del progetto, Lab_R: il formato degli archivi di R e i database del browser. Cambiarli renderebbe illeggibili i lavori già salvati.
