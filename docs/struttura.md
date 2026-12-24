# Struttura del progetto

```
README.md               presentazione
LICENSE, LICENSES/      testi delle licenze; REUSE.toml dice quale vale per ogni file
CITATION.cff            dati per la citazione
.github/                controlli automatici, pubblicazione, segnalazioni di sicurezza
site/                   il sito: tutto ciò che viene pubblicato, e soltanto questo
docs/                   documentazione
tests/                  prove automatiche, con i loro dati in fixtures/
tools/                  comandi per controllare, aggiornare e ricostruire
```

`site/` è una cartella di file statici: si può copiare su qualunque server senza costruire niente. Documenti, prove e strumenti restano nella repository e non arrivano sul sito.

## Il sito

```
site/index.html                 scelta del linguaggio
site/crediti.html               licenza, attribuzioni, componenti di terzi
site/lab.html                   laboratorio dei sei linguaggi
site/r.html                     banco di analisi di R: notebook, progetti, pacchetti (assets/app.mjs e moduli collegati)
site/en/                        le stesse pagine in inglese, ricavate da quelle italiane
site/assets/i18n.mjs            le due lingue: segno dei testi, traduzione, forme dei numeri
site/assets/en/                 testi del codice, lezioni ed esempi in inglese
site/assets/guard.js            regole del browser sui contenuti inseriti nelle pagine (Trusted Types)
site/assets/signature.css       autore e licenza in fondo a ogni pagina
site/assets/theme.css           colori, caratteri e comandi comuni
site/assets/lab/app.mjs         pagina: collega file, editor, motore e lezioni
site/assets/lab/project.mjs     file del progetto
site/assets/lab/archive.mjs     apertura degli archivi ZIP
site/assets/lab/store.mjs       salvataggio nel browser
site/assets/lab/editor.mjs      editor
site/assets/lab/highlight.mjs   evidenziazione
site/assets/lab/output.mjs      uscita e spiegazioni degli errori
site/assets/lab/player.mjs      comandi, tempo e fasi comuni ai disegni dell’esecuzione
site/assets/lab/draw.mjs        solidi, colori delle fasi e valori in movimento
site/assets/lab/inspector.mjs   processore e tabella delle variabili
site/assets/lab/scene.mjs       disegno di RAM, CPU e schermo
site/assets/lab/trace/          esecuzione registrata: passaggi, racconto, disegno di nomi e oggetti
site/assets/lab/lens/           fascia e viste accanto al disegno: perché, istruzioni, bit, cache, sistema operativo, lavoro
site/assets/lab/notes.mjs       commenti dei programmi accanto alle righe che spiegano
site/assets/lab/lesson.mjs      lettura delle lezioni
site/assets/lab/study.mjs       percorso ed esercizi
site/assets/lab/gallery.mjs     raccolta di esempi: temi, ricerca, apertura nell’editor
site/assets/lab/checks.mjs      verifica degli esercizi
site/assets/lab/session.mjs     esecuzione con ingresso dalla tastiera
site/assets/lab/languages/      un file per linguaggio: comandi, messaggi spiegati, guida
site/assets/lab/engines/        un motore per linguaggio, dietro la stessa interfaccia
site/assets/lab/asm/            parti comuni ai due simulatori: sorgente e macro, memoria, servizi di Linux, funzioni della libreria C, racconto delle fasi
site/assets/lab/x86/            x86-64: assemblatore, codice macchina, esecuzione, racconto (story.mjs), descrizione (processor.mjs)
site/assets/lab/arm/            AArch64: le stesse parti
site/assets/lab/lessons/        lezioni, divise per linguaggio; calcolatore/ e sicurezza/ contengono quelle comuni
site/assets/lab/examples/       raccolte di esempi, una cartella per linguaggio
site/vendor/                    motori, ciascuno con provenienza e licenza
```

Le lezioni sono file Markdown in `site/assets/lab/lessons/`: [Scrivere le lezioni](scrivere-le-lezioni.md) spiega come correggerle o aggiungerne. Il controllo automatico esegue ogni esempio, ogni soluzione e ogni risposta sbagliata.

Il disegno dell’esecuzione segue i programmi scritti da chi usa il laboratorio, non soltanto gli esempi. `tests/corpus.py` segue raccolte pubbliche di programmi scritti da altri e conta quelli che non si riescono a seguire: gli esiti sono nel [rapporto di collaudo](collaudo/rapporto.md). Se il compilatore rifiuta una funzione con gli annunci aggiunti, quella sola funzione viene eseguita tutta insieme, e la pagina lo dice (`site/assets/lab/engines/gently.mjs`).

## Le due lingue

La struttura di una pagina e il codice esistono una volta sola; in inglese cambiano i testi.

| Che cosa | Italiano | Inglese |
|---|---|---|
| Pagine | `site/*.html` | `site/en/*.html`, scritte da `tools/english_pages.mjs` con le traduzioni di `tools/english_pages.json` |
| Testi del codice | nel codice, segnati con `` it`…` `` | `site/assets/en/texts.mjs`: testo italiano, traduzione |
| Parole scritte dai registratori | nei file di `engines/` | `site/assets/lab/engines/words.mjs` |
| Lezioni ed esempi | `site/assets/lab/lessons/`, `examples/` | `site/assets/en/lessons/`, `examples/`, con gli stessi nomi di file |

Dopo aver cambiato una pagina italiana si esegue `node tools/english_pages.mjs`, che si ferma se una frase non ha traduzione. Un testo nuovo nel codice va segnato con `` it`…` `` e aggiunto a `texts.mjs`; `{0}`, `{1}` indicano i valori. Una lezione corretta in italiano va corretta anche nella copia inglese. `tests/i18n.test.mjs` trova ciò che manca, le traduzioni che nessuno usa e le differenze di struttura fra i testi delle due lingue.

La scelta della lingua porta alla pagina corrispondente, con lo stesso linguaggio di programmazione. Il lavoro salvato è lo stesso per tutte e due, perché l’origine è una sola.

## Gli strumenti

| Comando | Effetto |
|---|---|
| `python3 tools/check.py` | prove Node e controllo dell’integrità; con `--browser` anche le prove nel browser |
| `python3 tools/verify_release.py --refresh` | riscrive `site/SHA256SUMS`, gli attributi `integrity` e le impronte in `site/sw.js` dopo una modifica |
| `node tools/example_index.mjs` | ricava gli indici delle raccolte di esempi, e quelli delle lezioni in inglese, dai loro testi |
| `node tools/english_pages.mjs` | riscrive le pagine in inglese a partire da quelle italiane |
| `python3 tools/vendor_runtime.py` | verifica o ripristina il motore di R dalla distribuzione originale |
| `node tools/cpp/build.mjs` | ricostruisce le librerie del C++ dai sorgenti pubblici |

## Nomi che restano

Alcuni nomi interni conservano quello originario del progetto, Lab_R: il formato degli archivi di R e i database del browser. Cambiarli renderebbe illeggibili i lavori già salvati.

## Aggiungere un linguaggio

Per aggiungere un linguaggio servono una definizione in `languages/`, un motore che accetti la stessa richiesta degli altri, una cartella di lezioni e una di esempi. Per un altro processore basta un descrittore come `arm/processor.mjs`: disegno, viste e comandi lo leggono da lì.
