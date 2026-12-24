# Lab_R 2.3.0 · Stato delle verifiche

Verifica del 12 dicembre 2026, aggiornata il 13 dicembre con il censimento dei pacchetti del repository reale e con la verifica condotta da agenti. La revisione confina il motore R (`assets/r-worker.js`) e conserva il comportamento della 2.2.0 per notebook, progetti e interfaccia.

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

## Secondo difetto: librerie di pacchetti con testo JavaScript proprio

Emerso il 12 dicembre provando il sito pubblicato (2.1.0) in un browser con accesso a `repo.r-wasm.org` e leggendo le librerie compilate dei pacchetti installati. La libreria di `s2` 1.1.7 contiene una costante `EM_ASM`, che il motore valuta mentre la carica; il confinamento ammetteva soltanto il testo del motore incluso, quindi nella 2.3.0 `s2` non si sarebbe caricato e con esso `sf`. Riprodotto in locale con una libreria minima che porta lo stesso testo: sulla 2.1.0 si carica, sulla 2.3.0 senza correzione `dyn.load()` falliva con il messaggio del confinamento.

Censimento, eseguito nel browser sugli archivi serviti dal repository per R 4.6 (24.640 pacchetti nell’indice): 479 pacchetti esaminati, cioè le dipendenze di 43 pacchetti di statistica, geostatistica e grafica e un gruppo di pacchetti con molto codice compilato, per 238 librerie compilate. Quattro pacchetti contengono testo JavaScript:

| Pacchetto | Testo | Decisione |
|---|---|---|
| `s2` 1.1.7 | 1 costante: chiede se il build dispone di un convertitore di indirizzi | ammesso |
| `later` 1.4.2.9000 | 1 costante: timer di webR che richiama una funzione della libreria | ammesso |
| `sodium` 1.4.0 | 2 costanti: sorgente di numeri casuali di libsodium | ammesso |
| `V8` 8.2.0 | 5 funzioni: avviano un worker ed eseguono JavaScript | escluso |

Fra i 43 pacchetti di partenza dipendono da `s2` `sf`, `gstat`, `stars`, `spdep`, `tmap`, `leaflet`, `automap`, `lwgeom`, `exactextractr`, `mapview`, `tidyterra`, `ggspatial` e `spatialreg`; da `later` dipendono `tmap`, `mapview`, `plotly`, `DT`, `shiny`, `factoextra` e `FactoMineR`. Senza la correzione nessuno di questi si sarebbe caricato nella 2.3.0.

Correzione: l’elenco `LIBRARIES` di `assets/r-worker.js` ammette i quattro testi di `s2`, `later` e `sodium`, confrontati come testo esatto; un test ne fissa le impronte SHA-256, calcolate sui binari del repository. Una libreria con altro testo è rifiutata con un messaggio proprio e R resta utilizzabile.

## Verifica con agenti, 13 dicembre

Cinque verifiche indipendenti sulla 2.3.0 (uso ordinario, notebook, interfaccia, sicurezza, coerenza statica), interrotte prima del resoconto finale; i risultati salvati sono stati riletti e ogni difetto riportato qui è stato riprodotto in isolamento e confrontato con la 2.1.0.

Terzo difetto, corretto. Il service worker della 2.1.0 riconosce soltanto l’indirizzo esatto della pagina. Dopo la pubblicazione, chi ha la 2.1.0 installata e apre il laboratorio da un collegamento con frammento o parametri (`#guida` è nel menu del sito; `?utm_source=…` nei collegamenti condivisi) riceve dalla rete la pagina nuova e dalla vecchia copia script e fogli di stile: i controlli di integrità li rifiutano e il laboratorio resta su «Caricamento del laboratorio…». Riprodotto 4 volte su 4 con lo script della verifica statica e confermato con un secondo script, su HTTPS locale senza cache HTTP; con la cache di 10 minuti di GitHub Pages il difetto compare alla scadenza della cache. A rete assente gli stessi collegamenti non aprivano lo shell, nella 2.1.0 come nella 2.3.0. Correzione: `sw.js` ignora frammento e parametri della pagina; `assets/recover.js`, caricato per primo e protetto da SRI, rimuove il service worker del laboratorio e ricarica una volta dalla rete quando una risorsa protetta viene rifiutata sotto service worker. Prova del passaggio reale dalla 2.1.0: con e senza cache HTTP il primo accesso da `#guida` o da `?utm_source=…` si ripara con un ricaricamento automatico, R parte e resta soltanto la cache `2.3.0-confinamento`.

Correzioni minori del notebook (2.2.0): l’esportazione `.R` commenta i chunk con `eval=FALSE`, come `knitr::purl()`, invece di renderli eseguibili; il titolo del report HTML legge le virgolette con escape e i titoli YAML su più righe (`>` e `|`), che prima comparivano come `\"` e come `>`. Il BOM iniziale dei file UTF-8 non viene conservato al salvataggio: comportamento ora dichiarato nel README.

Esiti senza difetti nuovi. Sicurezza, 2.3.0: 103 tentativi di rete da R, nessuno arrivato al sito estraneo (sulla 2.1.0 45 su 103); 36 tentativi di eseguire JavaScript, nessuno riuscito; 16 librerie WebAssembly ostili scritte da R e caricate con `dyn.load()`, nessun effetto (sulla 2.1.0 effetti in 9 su 16); i 4 testi ammessi in `LIBRARIES` si caricano. Statica: 26 collegamenti interni e 84 riferimenti a file risolti, `vendor/webr/` identico alla versione pubblicata, sintassi corretta in tutti gli script. Notebook: 218 controlli di andata e ritorno superati su 224 (i 6 restanti sono il BOM), apertura senza esecuzione 20 su 20, esecuzione 53 su 60, modifica 50 su 53, esportazione 20 su 24, nomi di file 25 su 26.

Difetti presenti già nella 2.1.0. I primi due sono corretti nella revisione del 13 dicembre, gli altri no:

| Difetto | Effetto |
|---|---|
| Una modifica seguita subito dal cambio di scheda e dalla chiusura o dal ricaricamento della pagina | La modifica poteva andare persa: 0 su 6 conservate prima della correzione, 1 su 6 nella 2.1.0. Corretto: una copia in localStorage della scheda appena lasciata resta finché le schede non sono scritte in IndexedDB; dopo la correzione 6 su 6 conservate, e `tests/ui_regressions.py` lo verifica interrompendo la scrittura in IndexedDB. |
| Nomi di file con accenti in forma scomposta (Unicode NFD, frequente su macOS) | Erano rifiutati come «Nome del file non valido» da `validPath` in `assets/core.mjs`. Corretto: i nomi dei file scelti sul dispositivo passano alla forma composta (NFC) prima del controllo, per dati, script e notebook. |
| Accessibilità | Pulsanti delle colonne del visualizzatore dati di 15 × 32 px su telefono; segnaposto della console con contrasto 4,21:1; i pulsanti del catalogo hanno per nome soltanto una freccia; ordine di tabulazione non sempre visivo. |
| Script salvati in Latin-1 | Il messaggio riporta l’errore tecnico di `TextDecoder` invece di indicare la codifica. |
| Notebook | Avvisi ed errori delle celle non distinti visivamente dall’output; nel report HTML non contano `results`, `message`, `warning`, `error` e `fig.width`, che il README non promette. |

## Verifiche sulla 2.3.0

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 124 test Node superati: i 104 precedenti e 20 nuovi (14 sul confinamento, 4 sul ripristino di `assets/recover.js`, 1 sulle opzioni dei chunk, 1 sui caratteri di direzione del testo). |
| Elenco dei frammenti | Confronto statico con i 5 moduli WebAssembly del bundle (`R.wasm`, `libRblas.so`, `libRlapack.so`, `cairo.so`, `parallel.so`): il testo JavaScript che contengono coincide con i 62 frammenti dell’elenco (58 ammessi, 4 riservati), con la chiamata di `webr::eval_js()` e con le due forme di download; nessun testo ignoto, nessuna voce superflua. Un frammento tolto dall’elenco impedisce l’avvio di R (provato). |
| Forme di download | 28 richieste costruite per uscire dal letterale (accento grave, `${`, barra rovesciata, testo aggiunto o sostituito) rifiutate senza effetti. 4000 mutazioni deterministiche di richieste valide: 251 ancora valide ed eseguite verso un sito consentito, 3749 rifiutate; in nessun caso è stato eseguito testo diverso dalle due forme. |
| Chromium, R reale, attacchi | `tests/security_runtime.py`, 12 verifiche superate. 19 tentativi di raggiungere il sito estraneo o indirizzi non ammessi (`readLines`, `download.file`, `url`, `read.csv`, `source`, `load`, `available.packages`, `webr::install`, `install.packages`, `webr::mount`, intestazioni, indirizzi con accento grave o `${`, `ftp:`, `file:`, socket): nessuna richiesta registrata dal sito estraneo. `webr::eval_js()` con 8 carichi diversi e 5 simboli Emscripten richiamati con `.C()`: rifiutati; Cache Storage e IndexedDB invariati. Montaggio IDBFS e `syncfs` da R: errore R, nessun database creato. La pagina rifiuta 5 indirizzi di worker diversi dal motore. Dopo gli attacchi lettura dalla stessa origine, grafico, file e sessione funzionano. |
| Consenso | Rifiuto: nessuna richiesta parte e la domanda non viene riproposta nella sessione. Assenso: il sito risponde a R dopo la riesecuzione, un secondo sito e JavaScript restano rifiutati; dopo il riavvio di R il primo sito è di nuovo rifiutato. |
| Pacchetti | Un pacchetto reale in solo codice R (`tests/fixtures/repo`, costruito con l’R 4.6.0 incluso dallo script `BUILD.R` della stessa cartella) si installa da un repository con la struttura di quello webR posto sulla stessa origine, con `webr::install()` e con `install.packages()`, e si carica; lo stesso repository sul sito estraneo è rifiutato. Sotto confinamento funzionano il montaggio di un’immagine di file system dalla stessa origine, `library(parallel)`, `svg()` e `cairo_pdf()` (moduli WebAssembly secondari), `lm`, `nls`, `solve`, `svd`. |
| Librerie dei pacchetti | Scenario `libraries` di `tests/security_runtime.py`. Un archivio nel formato del repository webR, che è anche un’immagine di file system, viene montato da `webr::install()` senza ricorrere all’estrazione e il pacchetto si carica. Quattro librerie minime, una per ciascun testo dell’elenco `LIBRARIES`, si caricano con `dyn.load()`: il testo che il motore ricostruisce coincide con quello ammesso. Una libreria con un testo diverso, che tenterebbe una richiesta al sito estraneo, è rifiutata, nessuna richiesta parte e R continua a funzionare. |
| Interfaccia del motore | Un secondo motore avviato dalla pagina passa dallo stesso confinamento; il percorso con cui il laboratorio monta e sincronizza la cache dei pacchetti (IDBFS, schema 21) crea il proprio database e lo cancella. |
| Origine HTTPS dedicata | `tests/https_origin.py`, 6 verifiche superate su HTTPS locale con certificato temporaneo: collegamenti con frammento o parametri aprono lo shell anche senza rete; una copia dello shell che non corrisponde alla pagina viene sostituita con un solo ricaricamento, senza perdita dei dati del progetto; cache dei pacchetti abilitata e salvata attraverso il confinamento; dopo il ricaricamento il pacchetto arriva dalla cache ripristinata e il codice R continua a non poter montare o sincronizzare da solo; un sito HTTP non viene mai proposto, un sito HTTPS si apre soltanto dopo il consenso; la cancellazione svuota la cache. |
| WebKitGTK | `tests/security_webkit.py` (facoltativa, WebDriver): le stesse 12 verifiche di `security_runtime.py` superate in WebKitGTK 2.52.6, motore della famiglia di Safari. In aggiunta, fuori dalle suite: apertura, esecuzione e salvataggio byte per byte di un documento `.Rmd`. WebDriver non espone i messaggi della console: i controlli sugli errori di console non sono significativi in questo motore. |
| Aggiornamento da 2.1.0 | Prova fuori dalle suite, stessa origine HTTPS servita prima con la 2.1.0 e poi con la 2.3.0. Tre ricaricamenti lasciano in uso la 2.1.0 con il nuovo service worker in attesa; dopo la chiusura della scheda entra in funzione la 2.3.0 con la sola cache `2.3.0-confinamento`, che contiene `assets/r-worker.js`. Script, file del progetto e cella di notebook scritti dalla 2.1.0 sono intatti; il motore è confinato; a rete assente lo shell si apre. |
| Regressioni, R reale | Chrome for Testing 158.0.8127.107 headless su Linux, Playwright 1.63.0, R 4.6.0 / webR 0.6.0 inclusi. `notebook_rmd.py` (16, compresa l’esportazione `.R` con i chunk `eval=FALSE` commentati), `ui_regressions.py` (7, comprese la scheda lasciata prima della chiusura della pagina e i nomi con accenti scomposti), `runtime.test.py` (3, con service worker e riapertura senza rete), `project_restore.test.py` (3): superate. |
| Regressioni, R simulato | `tests/browser.test.py`: 26 scenari superati, comprese le verifiche CSP del documento. |
| Integrità | SHA-256 di tutti i file e SRI delle quattro risorse locali rigenerati e verificati. I 149 file di `vendor/webr/` sono invariati. |
| Pacchetti da `repo.r-wasm.org` | Verificato in parte. Sulla 2.1.0 pubblicata `ggplot2` 4.0.3, `dplyr` 1.2.1, `readxl` 1.5.0.1 con `writexl`, `knitr` 1.52 con `rmarkdown` 2.32, `gstat` 2.1.6, `sf` 1.1.3, `terra` 1.9.50 e `randomForest` 4.7.1.2 si installano e calcolano i risultati attesi. Per la 2.3.0 sono verificati il testo JavaScript delle librerie (censimento qui sopra) e, in locale, il montaggio di un archivio nel formato del repository. NON verificato: installazione e caricamento degli stessi pacchetti dal repository reale sotto confinamento, perché l’ambiente di prova non raggiunge il repository e la 2.3.0 non è pubblicata. |
| Altri browser e dispositivi | NON verificati: Safari su macOS e iOS (WebKitGTK ne condivide il motore, non il resto), Firefox, tablet Android. Il confinamento ridefinisce proprietà dell’ambiente del worker; se un browser non lo consente, R non parte. |
| Sito pubblicato | Verificata la 2.1.0 il 12 dicembre 2026 nel browser integrato dell’app Claude per Windows (Chromium 156): avviso di origine condivisa e avvio manuale di R, sessione pronta in circa 5 secondi, coefficienti di `lm(mpg ~ wt, mtcars)` corretti, pacchetti della riga precedente, nessuno scorrimento orizzontale a 375 px, collegamenti interni raggiungibili. In quel browser la registrazione del service worker non riesce benché `sw.js` sia servito correttamente: lo shell offline va riprovato in Chrome. NON verificata la 2.3.0 su GitHub Pages, compresi tempi di propagazione e cache intermedie. |

## Limiti dichiarati

Il confinamento opera in JavaScript nello stesso ambiente del motore e non equivale a una sandbox del browser. Dentro la sessione il codice R resta arbitrario: può alterare i file e gli oggetti del progetto aperto e consumare risorse. Un sito autorizzato dall’utente riceve ciò che il codice invia. Chi tiene aperta una scheda del laboratorio continua a usare la versione precedente finché non la chiude. Il dettaglio è in `docs/THREAT_MODEL.md`, Delta 2.3.0.

Le prove Node con DOM e R simulati verificano il comportamento delle funzioni, non il rendering. Le prove nel browser usano Chromium e WebKitGTK su origini locali.

Comandi: `python3 tools/check.py`; suite Chromium: `python3 tools/check.py --browser`.

Risultati storici: [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
