# Lab_R 2.3.0 · Stato delle verifiche

Verifica del 12 dicembre 2026. La revisione confina il motore R (`assets/r-worker.js`) e conserva il comportamento della 2.2.0 per notebook, progetti e interfaccia.

## Esposizione misurata prima della modifica

Chrome for Testing 158 su origine locale, R reale, un secondo server locale nel ruolo di sito estraneo. Sulla 2.2.0:

| Prova | Esito sulla 2.2.0 |
|---|---|
| `readLines()` verso il sito estraneo | risposta letta da R; richiesta registrata dal sito estraneo |
| `webr::eval_js()` | JavaScript eseguito nel worker, con accesso a `fetch`, `caches` e `indexedDB` |
| `fetch` da quel JavaScript | richiesta registrata dal sito estraneo |
| Cache Storage dell’origine | voce creata da R e visibile alla pagina (stessa cache da cui il service worker serve lo shell) |
| IndexedDB | elenco comprensivo del database dei progetti `GeoStat-Lab-R-v1` |

La causa è strutturale: un worker caricato dalla rete non eredita la CSP del documento e GitHub Pages non consente intestazioni proprie.

## Difetto trovato e corretto durante il collaudo

La prima stesura del confinamento rispondeva a un download rifiutato sollevando un errore R dall’interno dello snippet. Nelle connessioni `url()` webR imposta il buffer della risposta soltanto dopo il ritorno dello snippet e lo libera alla chiusura: con l’errore R liberava un puntatore non inizializzato. La prima lettura rifiutata di una sessione arrestava il motore («memory access out of bounds»); le successive potevano corrompere la memoria senza segnalarlo. Il difetto è emerso ripetendo la suite in WebKitGTK ed è stato riprodotto in Chromium. Ora il rifiuto è la risposta di una richiesta non riuscita, nella forma che il codice C di webR si aspetta, e la pagina ne è informata con un messaggio. La verifica «endurance» copre il caso: lettura rifiutata come primo comando della sessione, poi 1800 rifiuti di sei tipi.

## Verifiche sulla 2.3.0

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 119 test Node superati: i 104 precedenti e 15 nuovi (13 sul confinamento, 1 sulle opzioni dei chunk, 1 sui caratteri di direzione del testo). |
| Elenco dei frammenti | Confronto statico con i 5 moduli WebAssembly del bundle (`R.wasm`, `libRblas.so`, `libRlapack.so`, `cairo.so`, `parallel.so`): il testo JavaScript che contengono coincide con i 62 frammenti dell’elenco (58 ammessi, 4 riservati), con la chiamata di `webr::eval_js()` e con le due forme di download; nessun testo ignoto, nessuna voce superflua. Un frammento tolto dall’elenco impedisce l’avvio di R (provato). |
| Forme di download | 28 richieste costruite per uscire dal letterale (accento grave, `${`, barra rovesciata, testo aggiunto o sostituito) rifiutate senza effetti. 4000 mutazioni deterministiche di richieste valide: 251 ancora valide ed eseguite verso un sito consentito, 3749 rifiutate; in nessun caso è stato eseguito testo diverso dalle due forme. |
| Chromium, R reale, attacchi | `tests/security_runtime.py`, 10 verifiche superate. 19 tentativi di raggiungere il sito estraneo o indirizzi non ammessi (`readLines`, `download.file`, `url`, `read.csv`, `source`, `load`, `available.packages`, `webr::install`, `install.packages`, `webr::mount`, intestazioni, indirizzi con accento grave o `${`, `ftp:`, `file:`, socket): nessuna richiesta registrata dal sito estraneo. `webr::eval_js()` con 8 carichi diversi e 5 simboli Emscripten richiamati con `.C()`: rifiutati; Cache Storage e IndexedDB invariati. Montaggio IDBFS e `syncfs` da R: errore R, nessun database creato. La pagina rifiuta 5 indirizzi di worker diversi dal motore. Dopo gli attacchi lettura dalla stessa origine, grafico, file e sessione funzionano. |
| Consenso | Rifiuto: nessuna richiesta parte e la domanda non viene riproposta nella sessione. Assenso: il sito risponde a R dopo la riesecuzione, un secondo sito e JavaScript restano rifiutati; dopo il riavvio di R il primo sito è di nuovo rifiutato. |
| Pacchetti | Un pacchetto reale in solo codice R (`tests/fixtures/repo`, costruito con l’R 4.6.0 incluso dallo script `BUILD.R` della stessa cartella) si installa da un repository con la struttura di quello webR posto sulla stessa origine, con `webr::install()` e con `install.packages()`, e si carica; lo stesso repository sul sito estraneo è rifiutato. Sotto confinamento funzionano il montaggio di un’immagine di file system dalla stessa origine, `library(parallel)`, `svg()` e `cairo_pdf()` (moduli WebAssembly secondari), `lm`, `nls`, `solve`, `svd`. |
| Interfaccia del motore | Un secondo motore avviato dalla pagina passa dallo stesso confinamento; il percorso con cui il laboratorio monta e sincronizza la cache dei pacchetti (IDBFS, schema 21) crea il proprio database e lo cancella. |
| Origine HTTPS dedicata | `tests/https_origin.py`, 4 verifiche superate su HTTPS locale con certificato temporaneo: cache dei pacchetti abilitata e salvata attraverso il confinamento; dopo il ricaricamento il pacchetto arriva dalla cache ripristinata e il codice R continua a non poter montare o sincronizzare da solo; un sito HTTP non viene mai proposto, un sito HTTPS si apre soltanto dopo il consenso; la cancellazione svuota la cache. |
| WebKitGTK | `tests/security_webkit.py` (facoltativa, WebDriver): le stesse 10 verifiche di `security_runtime.py` superate in WebKitGTK 2.52.6, motore della famiglia di Safari. In aggiunta, fuori dalle suite: apertura, esecuzione e salvataggio byte per byte di un documento `.Rmd`. WebDriver non espone i messaggi della console: i controlli sugli errori di console non sono significativi in questo motore. |
| Aggiornamento da 2.1.0 | Prova fuori dalle suite, stessa origine HTTPS servita prima con la 2.1.0 e poi con la 2.3.0. Tre ricaricamenti lasciano in uso la 2.1.0 con il nuovo service worker in attesa; dopo la chiusura della scheda entra in funzione la 2.3.0 con la sola cache `2.3.0-confinamento`, che contiene `assets/r-worker.js`. Script, file del progetto e cella di notebook scritti dalla 2.1.0 sono intatti; il motore è confinato; a rete assente lo shell si apre. |
| Regressioni, R reale | Chrome for Testing 158.0.8127.107 headless su Linux, Playwright 1.63.0, R 4.6.0 / webR 0.6.0 inclusi. `notebook_rmd.py` (15), `ui_regressions.py` (5), `runtime.test.py` (3, con service worker e riapertura senza rete), `project_restore.test.py` (3): superate. |
| Regressioni, R simulato | `tests/browser.test.py`: 26 scenari superati, comprese le verifiche CSP del documento. |
| Integrità | SHA-256 di tutti i file e SRI delle tre risorse locali rigenerati e verificati. I 149 file di `vendor/webr/` sono invariati. |
| Pacchetti da `repo.r-wasm.org` | NON verificato. L’ambiente di prova non raggiunge il repository. Resta da confermare sul sito pubblicato che i pacchetti d’uso comune (`ggplot2`, `dplyr`, `readxl`, `knitr`) si installino e si carichino: un pacchetto che porta frammenti JavaScript propri viene rifiutato finché l’elenco non è aggiornato. |
| Altri browser e dispositivi | NON verificati: Safari su macOS e iOS (WebKitGTK ne condivide il motore, non il resto), Firefox, tablet Android. Il confinamento ridefinisce proprietà dell’ambiente del worker; se un browser non lo consente, R non parte. |
| Sito pubblicato | NON verificato: comportamento su GitHub Pages, compresi tempi di propagazione e cache intermedie. |

## Limiti dichiarati

Il confinamento opera in JavaScript nello stesso ambiente del motore e non equivale a una sandbox del browser. Dentro la sessione il codice R resta arbitrario: può alterare i file e gli oggetti del progetto aperto e consumare risorse. Un sito autorizzato dall’utente riceve ciò che il codice invia. Chi tiene aperta una scheda del laboratorio continua a usare la versione precedente finché non la chiude. Il dettaglio è in `docs/THREAT_MODEL.md`, Delta 2.3.0.

Le prove Node con DOM e R simulati verificano il comportamento delle funzioni, non il rendering. Le prove nel browser usano Chromium e WebKitGTK su origini locali.

Comandi: `python3 tools/check.py`; suite Chromium: `python3 tools/check.py --browser`.

Risultati storici: [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
