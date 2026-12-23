# Ars Programmandi 4.3.0

Laboratorio per imparare a programmare e per lavorare direttamente nel browser, su computer, tablet e telefono, in **R, Python, C++, Java, assembly x86 e assembly ARM**. La pagina iniziale chiede quale linguaggio usare. I programmi vengono eseguiti sul dispositivo: non servono account, installazioni o server di calcolo.

Sito: <https://marzione00.github.io/R_Lab/>. Autore: Marzio De Corato, 2026. Licenza: [CC BY-NC-SA 4.0](LICENSE.md).

| Linguaggio | Pagina | Motore | Primo avvio |
|---|---|---|---|
| R | `lab.html?linguaggio=r` e, per notebook e progetti, `r.html` | webR 0.6.0, R 4.6.0 | circa 26 MB |
| Python | `lab.html?linguaggio=python` | Pyodide 314.0.8, Python 3.14.2, NumPy | circa 14 MB |
| C++ | `lab.html?linguaggio=cpp` | Clang 22, standard C++23 | circa 40 MB |
| Java | `lab.html?linguaggio=java` | javac 25 e TeaVM 0.14.1 | circa 9 MB |
| Assembly x86-64 | `lab.html?linguaggio=assembly` | simulatore del laboratorio | nessuno |
| Assembly ARM (AArch64) | `lab.html?linguaggio=arm` | simulatore del laboratorio | nessuno |

## I sei laboratori

I sei laboratori hanno la stessa pagina e gli stessi comandi. R ha in più un banco di analisi, descritto più avanti in «Laboratorio di R».

- **Percorso.** 53 lezioni in italiano con esempi da aprire nell’editor e 102 esercizi. A queste si aggiungono due percorsi comuni a tutti i laboratori, con esempi in ciascun linguaggio. «Come funziona un calcolatore», ventuno lezioni: parti e ciclo, traduzione, bit, memoria, cache, sistema operativo, costo, porte logiche, pipeline, memoria virtuale, concorrenza, dischi, avvio, compilazione, confronto fra x86 e ARM, rete, scheda madre, interno della RAM e del disco, punti dello schermo, corrente e calore. «Codice sicuro», otto lezioni: controllo dei dati, scritture oltre un array, traboccamento, iniezioni, password, cifratura, corse critiche, errori. **Verifica** esegue il programma dello studente con dati diversi, oppure ne chiama le funzioni, e mostra il risultato atteso accanto a quello ottenuto. Suggerimenti e soluzione compaiono su richiesta.
- **Esempi.** 653 programmi divisi per tema, nella scheda **Esempi** di ogni laboratorio: 163 in Python, 141 in R, 107 in C++, 98 in Java, 72 in assembly x86 e 72 in assembly ARM. Cento sono programmi completi, dal problema al risultato. Ogni programma comincia con una spiegazione di ciò che fa e ha un commento per ogni riga; nella pagina i commenti stanno accanto al codice, al rallentatore compaiono insieme alla riga in corso. Lo stesso vale per i programmi di tutte le lezioni. Si cercano con una parola, si aprono nell’editor come file a parte e si seguono al rallentatore. L’uscita mostrata accanto a ciascuno viene confrontata con quella del motore dal controllo automatico.
- **Editor.** Evidenziazione, rientri, commenti con Ctrl/⌘+/, annullamento di ogni modifica, segni sulle righe con errori. Esc e poi Tab portano fuori dall’editor.
- **Ingresso.** Quando il programma legge dalla tastiera il laboratorio chiede il valore. I valori si possono anche preparare nella scheda **Ingresso**.
- **Errori.** Sotto il messaggio originale compare una spiegazione in italiano, con il collegamento alla riga. In C++ vengono controllati durante l’esecuzione indici, puntatori nulli, divisioni per zero e traboccamenti; in Java le eccezioni riportano classe, messaggio e riga.
- **File.** Più file per programma, cartelle con ingresso proprio, caricamento dal dispositivo, anteprima dei file di dati, file scritti dal programma, progetto in ZIP. Si aprono anche gli archivi creati da altri programmi.
- **Python.** Console interattiva e pannello delle variabili. Il comando **Al rallentatore** disegna, per qualunque programma, i nomi e gli oggetti che indicano, le funzioni in corso, le espressioni con i loro valori e lo schermo, una fase alla volta (Legge, Valuta, Chiama, Crea, Assegna, Stampa). La barra del tempo riporta a ogni passaggio; i punti di arresto valgono anche nei moduli del progetto. NumPy è incluso; matplotlib, pandas e gli altri pacchetti di Pyodide si scaricano dopo una conferma.
- **C++.** Lo stesso comando mostra la memoria: variabili dello stack con il loro indirizzo, array e contenitori, blocchi chiesti con `new`, puntatori, riferimenti, costruttori e distruttori.
- **Java.** Il disegno mostra lo stack dei metodi e lo heap: oggetti con i loro campi, array e raccolte, riferimenti condivisi, il metodo scelto dalla classe dell’oggetto, le eccezioni che risalgono da un metodo all’altro, gli oggetti che nessuno indica più, il passaggio da un thread all’altro.
- **R.** Lo stesso disegno, con i punti di arresto, le domande alla tastiera e i grafici al loro posto nell’uscita. Il racconto segue ciò che è proprio di R: operazioni su interi vettori elemento per elemento, riciclo, filtri, riassunti, copie fatte solo quando servono, liste e tabelle, funzioni con gli argomenti calcolati al momento dell’uso.
- **Assembly.** Il comando **Al rallentatore** disegna, per qualunque programma, ciò che si muove fra RAM, CPU, ALU, registri, stack e schermo, una fase alla volta e ciascuna con un colore proprio (Fetch, Decode, Execute, Memory, Write back, PC); una barra del tempo riporta a ogni istruzione già eseguita. Restano l’esecuzione passo per passo, avanti e indietro, e i punti di arresto. Per x86-64 la sintassi è quella Intel, nella forma di NASM e in quella dell’assembler GNU, oppure AT&T; per ARM quella dell’assembler GNU. Si può incollare ciò che producono gcc e clang: macro, file inclusi, numeri con la virgola, funzioni della libreria C e servizi di Linux sono compresi. I due simulatori condividono disegno, viste e comandi, così lo stesso calcolo si può confrontare sulle due famiglie.
- **Sotto il programma.** In tutti i linguaggi, e per qualunque programma, una fascia mostra la differenza fra uno script, che un interprete esegue una riga alla volta, e un programma tradotto prima della partenza. Le viste sono ordinate in sei livelli, dal testo alla macchina. *Programma*: **Disegno**, **Perché** (il motivo di ogni fase), **Lavoro**. *Processore*: **Istruzioni** (bytecode di Python, Java e R, WebAssembly per C++, byte x86-64, parole di 32 bit ARM), **Bit**, **Nucleo**. *Memoria*: **Cache** (L1, L2, L3 e RAM), **RAM** (canale, banco, riga, colonna). *Sistema*: **Sistema operativo** (chiamate di sistema, kernel, eccezioni). *Dispositivi*: **Disco**, **Schermo**, **Tastiera**. *Calcolatore*: **Scheda madre**, **Corrente**, **Tempi**, **Accensione**.
- **Tutto il calcolatore.** La scheda madre si accende a ogni passaggio secondo ciò che il programma fa: quali dati escono dalle cache, quale chiamata raggiunge il disco, la grafica o la tastiera, quanto dura il viaggio. Nell’assembly il percorso segue le fasi di ogni istruzione. I programmi in assembly ARM hanno un altro disegno, un calcolatore su una sola scheda. È un modello, con tempi tipici e cache in miniatura: il browser non può leggere i componenti di chi guarda.

Le lezioni sono file Markdown in `assets/lab/lessons/`. [LEGGIMI.md](assets/lab/lessons/LEGGIMI.md) spiega come correggerle o aggiungerne; il controllo automatico esegue ogni esempio, ogni soluzione e ogni risposta sbagliata.

Il disegno segue i programmi scritti da chi usa il laboratorio, non soltanto gli esempi. `tests/corpus.py` segue raccolte pubbliche di programmi scritti da altri e conta quelli che non si riescono a seguire: gli esiti sono in [REPORT.md](tests/REPORT.md). Se il compilatore rifiuta una funzione con gli annunci aggiunti, quella sola funzione viene eseguita tutta insieme, e la pagina lo dice (`assets/lab/engines/gently.mjs`).

Limiti: un solo processo, senza socket e librerie native esterne. I thread, da soli o in un `ExecutorService`, funzionano e si seguono in Java; Python, C++ e R hanno un solo filo di esecuzione. Java richiede un browser con WebAssembly GC (Chrome 119, Firefox 120, Safari 18.2 o successivi) e non ha tutte le classi di un JDK: quelle di `java.util.concurrent` e `MessageDigest` vengono da `assets/lab/engines/java-library.mjs`, mentre mancano le finestre grafiche, i processi e la serializzazione. I simulatori di assembly non eseguono programmi a 32 bit, programmi per Windows e DOS, istruzioni x87 e AVX e, su ARM, quelle che lavorano su più numeri insieme.

## Struttura

```
index.html                  scelta del linguaggio
crediti.html                licenza, attribuzioni, componenti di terzi
lab.html                    laboratorio dei sei linguaggi
r.html                      banco di analisi di R: notebook, progetti, pacchetti (assets/app.mjs e moduli collegati)
assets/guard.js             regole del browser sui contenuti inseriti nelle pagine (Trusted Types)
assets/signature.css        autore e licenza in fondo a ogni pagina
assets/theme.css            colori, caratteri e comandi comuni
assets/lab/app.mjs          pagina: collega file, editor, motore e lezioni
assets/lab/project.mjs      file del progetto
assets/lab/archive.mjs      apertura degli archivi ZIP
assets/lab/store.mjs        salvataggio nel browser
assets/lab/editor.mjs       editor
assets/lab/highlight.mjs    evidenziazione
assets/lab/output.mjs       uscita e spiegazioni degli errori
assets/lab/player.mjs       comandi, tempo e fasi comuni ai disegni dell’esecuzione
assets/lab/draw.mjs         solidi, colori delle fasi e valori in movimento
assets/lab/inspector.mjs    processore e tabella delle variabili
assets/lab/scene.mjs        disegno di RAM, CPU e schermo
assets/lab/trace/           esecuzione registrata: passaggi, racconto, disegno di nomi e oggetti
assets/lab/lens/            fascia e viste accanto al disegno: perché, istruzioni, bit, cache, sistema operativo, lavoro
assets/lab/notes.mjs        commenti dei programmi accanto alle righe che spiegano
assets/lab/lesson.mjs       lettura delle lezioni
assets/lab/study.mjs        percorso ed esercizi
assets/lab/gallery.mjs      raccolta di esempi: temi, ricerca, apertura nell’editor
assets/lab/checks.mjs       verifica degli esercizi
assets/lab/session.mjs      esecuzione con ingresso dalla tastiera
assets/lab/languages/       un file per linguaggio: comandi, messaggi spiegati, guida
assets/lab/engines/         un motore per linguaggio, dietro la stessa interfaccia
assets/lab/asm/             parti comuni ai due simulatori: sorgente e macro, memoria, servizi di Linux, funzioni della libreria C, racconto delle fasi
assets/lab/x86/             x86-64: assemblatore, codice macchina, esecuzione, racconto (story.mjs), descrizione (processor.mjs)
assets/lab/arm/             AArch64: le stesse parti
assets/lab/lessons/         lezioni, divise per linguaggio; calcolatore/ e sicurezza/ contengono quelle comuni
assets/lab/examples/        raccolte di esempi, una cartella per linguaggio
tools/example_index.mjs     ricava gli indici delle raccolte dai loro testi
vendor/                     motori, ciascuno con provenienza e licenza
```

Alcuni nomi interni conservano quello originario del progetto, Lab_R: il formato degli archivi di R, i database del browser e l’indirizzo della repository. Cambiarli renderebbe illeggibili i lavori già salvati o interromperebbe i collegamenti pubblicati.

Per aggiungere un linguaggio servono una definizione in `languages/`, un motore che accetti la stessa richiesta degli altri, una cartella di lezioni e una di esempi. Per un altro processore basta un descrittore come `arm/processor.mjs`: disegno, viste e comandi lo leggono da lì.

# Laboratorio di R

## Aprire una lezione

Apri il [Notebook](https://marzione00.github.io/R_Lab/aggiorna.html) nello stesso browser in cui hai salvato i file. Il collegamento aggiorna l’interfaccia e apre il documento attivo. Se il progetto contiene soltanto i file caricati e nessuna bozza, si apre il primo notebook in ordine di nome. Puoi cominciare a leggere senza avviare R.

Per aprire una nuova lezione scegli **Apri .Rmd**, trascina un file R Markdown o Quarto nell’area centrale oppure selezionalo in **Esplora**. **Carica cartella** importa insieme il documento e le sottocartelle con dati e funzioni. Se hai già aperto la lezione e manca la cartella dei dati, scegli **Carica dati/** e seleziona la cartella corrispondente sul dispositivo.

**Carica CSV** consente di selezionare uno o più file direttamente dal notebook. Se un blocco contiene ad esempio `read.csv("dati/censura_esempio.csv")`, seleziona `censura_esempio.csv`. Il laboratorio crea la cartella `dati/` accanto al documento e vi salva il file. Se il CSV è già nella cartella principale del progetto, scegli **Usa CSV già caricato** per copiarlo nel percorso richiesto. Dopo un errore puoi usare **Riesegui blocco** sotto il messaggio di R.

Il laboratorio riconosce i percorsi relativi espliciti e alcune espressioni semplici come `file.path()`. Se lo stesso nome compare in più cartelle, puoi scegliere la destinazione. Gli altri CSV vengono salvati accanto al notebook. Per percorsi determinati da script esterni o calcolati durante l’esecuzione, usa **Carica cartella** per conservare la struttura del progetto.

Ogni notebook ha una scheda accanto agli script R. Usa le schede o il selettore dei documenti per passare da una lezione all’altra. Le bozze e i risultati rimangono nel progetto locale se il salvataggio è attivo. **Salva nel progetto** scrive le modifiche nel file del progetto. **Scarica .Rmd** salva il sorgente sul dispositivo. **Allarga** nasconde temporaneamente i pannelli laterali.

Scegli **Avvia R ed esegui** per eseguire il documento o **Esegui** accanto a un singolo blocco. I risultati appaiono sotto il codice. Con il cursore in un blocco, Ctrl/⌘ + Invio invia alla console la selezione oppure l’istruzione intera, anche su più righe, e porta il cursore alla successiva; Ctrl/⌘ + Maiusc + Invio esegue il blocco intero. I blocchi partono dalla cartella del documento e condividono la sessione R. La cartella iniziale viene ripristinata alla fine di ciascun blocco.

Le anteprime si limitano alle risorse locali. Markdown e LaTeX sono interpretati in parte. Le espressioni R nel testo, i linguaggi diversi da R e i componenti specifici di knitr, Pandoc e Quarto richiedono l’ambiente di origine per la compilazione. I documenti oltre i limiti della vista a celle restano leggibili come sorgente paginato.

## Workspace

- **Editor:** fino a 24 script, evidenziazione, esecuzione per istruzioni, rientro di più righe con Tab e Maiusc+Tab, annullamento di ogni modifica, ricerca/sostituzione, ricerca nelle schede aperte, vai a riga, controllo della sintassi e checkpoint. Il completamento esplicito (Ctrl+Spazio) interroga R per colonne, argomenti di chiamate semplici e funzioni dei namespace già caricati. Non è un language server.
- **Dati:** pagine da 100 righe e 30 colonne, navigazione anche nelle colonne successive, tipi e conteggio dei valori mancanti. Filtro letterale senza distinzione di maiuscole e ordinamento vengono applicati in R all’intero oggetto. Le celle a video sono limitate a 500 caratteri. Si può scaricare la pagina o il CSV completo filtrato; le formule testuali vengono neutralizzate per i fogli di calcolo.
- **Grafici e notebook:** galleria PNG e vista ingrandita. Le celle R conservano testo e figure PNG, inclusi nel backup del progetto e nell’HTML esportato. Sono ammessi dodici grafici per cella, 1 MiB per immagine e 6 MiB complessivi; sotto la cella compare il numero delle figure non conservate, che restano nella galleria nei limiti del profilo. Nella console e con **Istruzione** `lines()`, `abline()` e `par()` proseguono il grafico precedente, come in RStudio; l’esecuzione dello script intero riparte da una pagina vuota. Le modifiche al codice, il riordino e nuove esecuzioni segnalano gli output da aggiornare. L’indicatore è conservativo, non analizza le dipendenze R.
- **Notebook R Markdown e Quarto:** il notebook apre file `.Rmd` e `.qmd` dal dispositivo o dal progetto, esegue i chunk R e li salva di nuovo. Ogni parte non modificata viene riscritta identica all’originale, byte per byte, compresi fine riga Windows, rientri e intestazione YAML; cambiano soltanto i chunk e i paragrafi modificati. Fa eccezione il marcatore BOM che alcuni editor Windows scrivono all’inizio dei file UTF-8: non viene conservato, senza effetti per R, knitr e Quarto. Output e figure restano nel progetto e non entrano nel file, come avviene in RStudio. Ogni chunk mostra etichetta e opzioni modificabili; `eval=FALSE` (anche nella forma `#| eval: false`) esclude il chunk da «Esegui tutte» e da «Precedenti», `echo=FALSE` e `include=FALSE` valgono nel report HTML. Chunk di altri linguaggi e blocchi di codice restano testo e non vengono eseguiti. Ctrl/⌘+Shift+Invio esegue il chunk, Ctrl/⌘+Alt+I ne inserisce uno. Un notebook nato nel workbench si esporta come R Notebook con intestazione `output: html_notebook`. Aprire un documento non esegue alcun codice.
- **Progetti:** fino a 20 archivi locali, albero delle cartelle, importazione multipla, file rinominabili, backup ZIP con bozze e notebook, ripristino opzionale degli oggetti R. Le richieste di conferma precedono sostituzioni o cancellazioni.
- **Interfaccia:** comandi secondari raggruppati, palette Ctrl/⌘ K, divisore editor/risultati trascinabile e accessibile da tastiera su desktop. La proporzione viene ricordata nel progetto. Tablet e finestre strette usano il layout adattivo esistente.
- **Pacchetti:** catalogo della versione R in esecuzione, profili disciplinari, dipendenze JSON e cache IDBFS sperimentale, esplicitamente attivabile solo su origine dedicata.
- **Riproducibilità:** manifesto con SHA-256, versioni, `sessionInfo()` e seed; esportazione del notebook come script o HTML e stampa PDF.

Le esercitazioni già presenti restano disponibili come funzione secondaria. Il corso di statistica con la guida formativa e l’atlante è un progetto distinto, [GeoStat Lab](https://marzione00.github.io/Lab_Geo/).

# Pubblicazione, dati e verifiche

## Uso e pubblicazione

Pubblicare la radice della repository `R_Lab` con GitHub Pages, includendo `assets/`, `vendor/`, `sw.js`, `manifest.webmanifest` e `.nojekyll`. Per l’isolamento tra applicazioni è preferibile un hostname dedicato. Su un percorso `github.io` condiviso l’avvio di R è manuale e richiede conferma.

Per lo sviluppo locale:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Aprire `http://localhost:8000/`. Non usare `file://`. Per PWA e hash usare HTTPS o localhost; il service worker dell’app si registra solo su HTTPS.

## Salvataggio e limiti del laboratorio di R

Script, file e notebook vengono salvati in IndexedDB quando disponibile. Una copia di emergenza dello script attivo è associata al progetto in localStorage; un’altra conserva lo script della scheda appena lasciata finché le schede non sono state scritte in IndexedDB. Un file che supera i limiti resta disponibile fino alla chiusura della pagina, viene segnalato e non impedisce il salvataggio degli altri. Gli errori di salvataggio restano visibili fino al successivo salvataggio riuscito della risorsa interessata. Il browser può eliminare questi dati: esportare regolarmente il progetto.

Limiti: 32 MiB per file (16 MiB per import nel profilo Lite), 96 MiB complessivi, 1000 file, 24 notebook con 200 celle ciascuno e 9 MiB complessivi per i metadati esportati. Un documento `.Rmd` o `.qmd` è accettato fino a 500.000 caratteri, con chunk e paragrafi fino a 50.000 caratteri ciascuno. Lo ZIP usa il formato STORE del workbench; archivi compressi generici non sono supportati. Il cambio progetto riavvia la sessione: gli oggetti R in RAM non vengono trasferiti.

I pacchetti devono essere compilati per WebAssembly. Non sono incluse compatibilità completa con CRAN, compilazione di pacchetti nativi, debugger R, language server, editor multicursore, pannelli statistici guidati, wizard Excel avanzato o visualizzatore cartografico dedicato. L’export vettoriale usa i device R compatibili (`pdf()`, `svg()`) e il pannello File. Il notebook esporta output testuali e figure; non implementa tabelle HTML interattive né la resa di R Markdown e Quarto (Knit, Render): il report HTML usa gli output salvati. L’anteprima Markdown copre titoli, enfasi, elenchi, citazioni, tabelle, blocchi di codice e formule; link e immagini restano testo inerte. Le opzioni globali di `knitr::opts_chunk$set()` non modificano l’esecuzione, il codice in linea `` `r ...` `` è mostrato e non valutato, e la cartella di lavoro resta la radice del progetto. knitr non fa parte del motore incluso: quando un chunk richiede un pacchetto assente, il notebook propone di scaricarlo dal repository WebAssembly.

I controlli del visualizzatore limitano il trasferimento al frontend, non la memoria impiegata da R per filtrare e ordinare. Il canale PostMessage non garantisce un’interruzione immediata: Reset ricarica la pagina e perde gli oggetti non esportati. I laboratori funzionano senza rete dopo il primo uso, tranne quello di R: lezioni ed esempi si leggono, mentre il motore chiede i propri file al sito a mano a mano che servono, e senza rete la pagina lo dice.

## Sicurezza e riservatezza

I motori di Python, C++ e Java lavorano in processi separati dalla pagina, che ne ereditano la politica di sicurezza: nessun codice costruito da testo e nessuna connessione, tranne la distribuzione di Pyodide per i pacchetti di Python. I programmi non raggiungono la pagina, l’archivio del browser o altri siti. I file di ciascun linguaggio restano nel browser, nel database `Laboratorio-linguaggi-v1`, e si cancellano dalla scheda **File**.

Per il laboratorio di R valgono le indicazioni seguenti. L’app non invia intenzionalmente script o dataset a GitHub. Il motore R è confinato da `assets/r-worker.js`, caricato prima di webR: il codice R contatta soltanto il sito del laboratorio e `repo.r-wasm.org`, non esegue JavaScript (`webr::eval_js()` restituisce un errore), non raggiunge i progetti salvati nel browser né la cache dell’applicazione e non rende persistenti archivi di propria iniziativa. Quando il codice chiede un altro sito, per esempio per leggere un CSV, R riceve l’esito di un download non riuscito e il laboratorio mostra il nome del sito e chiede conferma; l’autorizzazione vale per quel sito fino al riavvio di R. Un sito autorizzato può ricevere ciò che il codice decide di inviare, compresi i file e gli oggetti del progetto aperto: eseguire soltanto codice fidato e non usare dati sensibili. La libreria compilata di un pacchetto può portare con sé testo JavaScript proprio: si carica soltanto se quel testo è stato letto e iscritto nell’elenco `LIBRARIES` di `assets/r-worker.js`. L’elenco comprende i testi di `s2` (richiesto da `sf`, `gstat`, `stars`, `spdep` e `tmap`), di `later` (richiesto da `shiny`, `plotly` e `DT`) e di `sodium`. Negli altri casi R segnala che la libreria non può essere caricata; i pacchetti che servono a eseguire JavaScript, come `V8`, restano esclusi. Prima di eseguire codice che contiene caratteri invisibili di direzione del testo il laboratorio chiede conferma. Le anteprime testuali sono inerti; HTML e SVG importati non vengono eseguiti. Le figure dei notebook accettano solo PNG incorporati con limiti di dimensione e pixel. Nessun programma R viene avviato automaticamente da un progetto importato; gli RData richiedono conferma separata.

Sospendere il salvataggio non elimina dati precedenti. Per un dispositivo condiviso scaricare il lavoro, cancellare i dati locali e chiudere le altre schede. Se il laboratorio è aperto in più schede ne salva una sola; le altre lo segnalano e possono prendere il suo posto. La CSP, il confinamento del motore e i limiti UI non costituiscono una sandbox inviolabile.

[Privacy](PRIVACY.md) · [Segnalazioni di sicurezza](SECURITY.md) · [Modello delle minacce](docs/THREAT_MODEL.md) · [Configurazione](docs/SECURITY_CONFIGURATION.md)

## Verifiche

```sh
python3 tools/check.py
```

Il controllo esegue test Node e verifica SHA-256/SRI. Per le quindici suite browser, installare le dipendenze di `tests/requirements.txt` e Chromium in un ambiente di test, quindi usare `python3 tools/check.py --browser`. Servono anche OpenSSL e `pdftotext`. Il comando segnala errore se il browser manca; non installa software automaticamente.

[Esiti e limiti del collaudo](tests/REPORT.md) · [Protocollo manuale](tests/COLLAUDO.md) · [Revisione correttiva 2.0.2](REVISIONE_2.0.2.md)

La 4.3.0 porta R nella stessa pagina degli altri linguaggi e rende didattici gli esempi. `assets/lab/engines/r.mjs` guida webR attraverso il worker confinato già usato dal banco di analisi; `session.R` prepara ogni esecuzione, `observe.R` registra a tratti anche gli script lunghi. Dieci lezioni insegnano il linguaggio R, con venti esercizi. `assets/lab/notes.mjs` legge i commenti di un programma, qualunque ne sia l’autore, e li mostra accanto al codice e durante il rallentatore. `tests/notes.test.mjs` controlla che ogni esempio abbia una spiegazione iniziale e che nessuna riga ne sia priva.

La 4.2.0 porta l’esecuzione al rallentatore dentro tutto il calcolatore. `assets/lab/computer/journey.mjs` trasforma gli accessi alla memoria e le richieste al kernel di un passaggio in un percorso sulla scheda madre; `tower.mjs` e `single.mjs` disegnano i due calcolatori, quello da tavolo e quello su una sola scheda dei programmi ARM; `insides.mjs` e `chip.mjs` l’interno dei componenti; `dram.mjs` trova canale, banco, riga e colonna di un indirizzo; `times.mjs` e `boot.mjs` i tempi e l’accensione. Le viste sono riunite in sei livelli da `assets/lab/lens/menu.mjs`. Cinque nuove lezioni completano «Come funziona un calcolatore».

La 4.1.0 estende l’esecuzione al rallentatore a programmi scritti da chiunque. È nata da una prova su più di quattromila programmi di raccolte pubbliche, con la correzione dei difetti trovati in tutti i linguaggi. `assets/lab/asm/lines.mjs` legge macro e file inclusi, `library.mjs` contiene le funzioni della libreria C, `system.mjs` i servizi di Linux, `x86/att.mjs` la sintassi AT&T, `x86/vector.mjs` e `arm/vector.mjs` i numeri con la virgola. `engines/java-library.mjs` aggiunge le classi di Java che TeaVM non ha, scritte in Java e tradotte la prima volta che un programma le nomina. Per i programmi C++ scritti per GCC ci sono `<bits/stdc++.h>` e i nomi che lo standard ha tolto. `tests/java_real.py` confronta le eccezioni di Java con un JDK, `tests/x86_points.mjs` i numeri con la virgola con un processore reale.

La 4.0.0 porta l’autore e la licenza in fondo a ogni pagina, irrobustisce il sito e ne moltiplica i contenuti. Ogni pagina ammette soltanto testo passato dalle regole di `assets/guard.js`; il service worker consegna una copia conservata soltanto se la sua impronta è quella pubblicata; la console dimostrativa di webR, che eseguiva codice ricevuto da un collegamento, non viene più pubblicata. Nuovi sono il laboratorio di assembly ARM, nove lezioni di «Come funziona un calcolatore», il percorso «Codice sicuro» e le raccolte di esempi. `tests/arm_real.py` confronta il simulatore ARM con Keystone e Unicorn.

La 3.8.1 è la revisione didattica della 3.8.0: spiegazioni e lezioni sono state confrontate con ciò che fanno Linux, i compilatori e le macchine virtuali. `assets/lab/lens/files.mjs` segue ogni file aperto fino alla chiusura.

La 3.8.0 mostra che cosa accade sotto il programma. `assets/lab/lens/` contiene la fascia (`road.mjs`) e le sei viste; i modelli sono separati dai disegni: `levels.mjs` per le cache, `calls.mjs` per chiamate di sistema ed eccezioni, `bits.mjs` per la rappresentazione dei valori, `code.mjs` per le istruzioni. Tutto si ricava dal passaggio registrato, senza esempi preparati. `assets/lab/x86/encoder.mjs` produce il codice macchina di ogni istruzione, identico a quello di NASM.

La 3.7.0 rende visibile l’esecuzione dei programmi Java. Un piccolo analizzatore (Lezer, in `vendor/java/`) trova istruzioni ed espressioni con la loro posizione; `assets/lab/engines/java-observe.mjs` vi aggiunge le chiamate che raccontano i passaggi, `observe.java` descrive stack e heap durante l’esecuzione, `java-trace.mjs` ne fa la registrazione.

La 3.6.0 rende visibile l’esecuzione degli script di R. `assets/lab/engines/observe.R` esegue lo script nell’ambiente di lavoro e annota le variabili prima di ogni istruzione; `assets/lab/trace/r.mjs` traduce le annotazioni in scene e `replay.mjs` offre i comandi nella pagina di R. Gli stili comuni al disegno sono in `assets/lab/trace.css`.

La 3.5.0 rende visibile l’esecuzione dei programmi C++. Clang descrive il programma come albero sintattico; `assets/lab/engines/cpp-observe.mjs` vi aggiunge gli annunci di istruzioni e valori, `observe.h` descrive la memoria mentre il programma viene eseguito, `cpp-state.mjs` traduce gli indirizzi in frecce.

La 3.4.0 rende visibile l’esecuzione dei programmi Python. `assets/lab/engines/observe.py` registra lo stato del programma a ogni passaggio, senza chiamare i metodi delle classi dello studente; `assets/lab/trace/` lo racconta e lo disegna. `tests/execution.py` controlla che ogni esempio, ogni soluzione e una serie di programmi difficili si comportino come in un’esecuzione ordinaria.

La 3.3.0 dà al progetto un nome proprio, Ars Programmandi, un marchio e una sola licenza, CC BY-NC-SA 4.0, e assegna un colore a ogni fase del ciclo di von Neumann nel disegno della macchina. Il file `LICENSE` conteneva ancora la licenza MIT, in contrasto con `LICENSE.md`.

La 3.2.0 rende visibile l’esecuzione dei programmi assembly (`assets/lab/scene.mjs`, `assets/lab/x86/story.mjs`). Le fasi sono quelle del corso di architettura dei sistemi; ogni valore proviene dal simulatore.

La 3.1.0 corregge 74 difetti trovati usando il sito pubblicato: lavoro perso cambiando file o chiudendo la pagina, programmi corretti con un risultato diverso da quello di Python, g++, JVM e NASM, esercizi giudicati in modo errato, spiegazioni riferite alla riga sbagliata, grafici di R costruiti per passi. L’elenco è in `tests/REPORT-3.1.0.md`; `tests/navigation.py` e `tests/workbench.py` ripetono i casi.

La 3.0.0 aggiunge i laboratori di Python, C++, Java e assembly, la scelta iniziale del linguaggio e il nuovo aspetto. Il laboratorio di R si trova in `r.html`; i collegamenti alle sue parti e al notebook, pubblicati con il vecchio indirizzo, vi conducono ancora.

La 2.3.3 corregge sei casi in cui il lavoro andava perso senza avviso e il comportamento dell’editor, della tastiera e dei messaggi (`assets/editing.mjs`, `tests/editing.test.mjs`, `tests/work_kept.py`). L’elenco è in `tests/REPORT-2.3.3.md`. A ogni pull request GitHub esegue i test Node e il controllo dell’integrità (`.github/workflows/verifica.yml`); non esegue codice R.

La 2.3.0 confina il motore R (`assets/r-worker.js`, `tests/confinement.test.mjs`, `tests/security_runtime.py`, `tests/https_origin.py`; `tests/security_webkit.py` ripete gli attacchi in WebKitGTK ed è facoltativa). Prima della modifica il codice R raggiungeva qualunque sito, eseguiva JavaScript nel worker, scriveva nella cache dell’applicazione e vedeva l’archivio dei progetti, perché un worker caricato dalla rete non eredita la CSP della pagina; le misure e i limiti residui sono in `tests/REPORT-2.3.0.md` e nel modello delle minacce.

La 2.2.0 aggiunge il notebook R Markdown e Quarto (`assets/rmd.mjs`), l’anteprima Markdown estesa e due correzioni: un chunk eseguito senza output testuale non compare più come «Non eseguita», e l’esecuzione non lascia più un file `Rplots.pdf` tra i file del progetto. Lo stato delle verifiche di quella versione è in `tests/REPORT-2.2.0.md`.

La 2.1.0 include le correzioni 2.0.2 per rinomina dei progetti, concorrenza del notebook, tokenizer e salvataggio. CSS del template, icone, manifesto PWA e runtime originari restano invariati; i nuovi controlli usano un foglio di stile separato che eredita il tema.

## Provenienza e licenze

Il motore di R proviene da [webR v0.6.0](https://github.com/r-wasm/webr/releases/tag/v0.6.0). SHA-256 dell’archivio upstream: `04c56d16c3ad29265a2c4ffcb800ee0b72ab6dd64dd678c9c8fec81a832cb8cc`. Il motore è conservato senza modifiche, con il manifesto originale `VERIFIED_SHA256SUMS`; la console dimostrativa di webR, che eseguirebbe codice ricevuto da un collegamento, non viene pubblicata (`CONSOLE` in `tools/vendor_runtime.py`). Provenienza e licenze degli altri motori sono nei file `README.md` di `vendor/pyodide/`, `vendor/clang/` e `vendor/java/`.

[Licenza](LICENSE.md) · [Provenienza e componenti di terzi](NOTICE.md). I testi delle licenze di terzi sono in `vendor/notices/`.
