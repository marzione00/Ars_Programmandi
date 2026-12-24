# Collaudo pre-distribuzione — Ars Programmandi 2.0.2

La verifica automatica comprende test JavaScript, prove Chromium con simulazione e prove del runtime incluso su HTTPS locale. Prima di distribuire il link, completare su un'origine HTTPS dedicata e browser reali. Registrare data, modello dispositivo, OS, versione browser, versione R, versione WebR, operazioni ed esito; non convertire una mancata verifica in PASS.

## Deployment e sicurezza

- Caricare i contenuti ZIP, `.nojekyll` compreso; verificare HTTPS, console browser senza violazioni inattese della CSP, SRI e MIME dei moduli; verificare URL e scope di `site/sw.js`. Testare prima senza service worker e poi dopo attivazione; una nuova release deve aggiornare il nome cache e non miscelare risorse.
- Attivare protezioni account/repo documentate. Su percorso GitHub condiviso verificare avviso/avvio manuale; su hostname dedicato verificare separazione da Lab_Geo. Nessuna credenziale nelle risorse, nessuna scrittura GitHub dalle pagine degli studenti, nessuna Action attivata da R.
- Verificare che CSP blocchi script inline/handler/richieste non consentite nel documento e che non blocchi WebR valido. Non equiparare CSP a isolamento dei worker. Verificare cancellazione dati e chiusura schede, anche con cache libreria; se la cancellazione fallisce, usare impostazioni del browser.

## Motore WebR reale

1. Avviare R e controllare R.version.string, `sessionInfo()`, output console, errori/warning, grafici. Eseguire `tests/fixtures/smoke.R`, scaricare CSV/RDS prodotti e verificare contenuto. Provare codice errato e reset in caso di blocco; verificare watchdog senza aspettarsi interruzione immediata.
2. Nel Package Manager caricare catalogo, confrontare con `webr_pkg_repos` e versione R; installare almeno ggplot2, dplyr, readxl, writexl e provare i blocchi commentati nello smoke test. Testare a parte sf, terra, gstat e randomForest se disponibili; se assenti registrare non disponibile, se presenti ma l'installazione fallisce registrare errore reale. Eseguire anche `install.packages()` da console. Esportare JSON e ripristinare, confrontare versioni.
3. Cache pacchetti opt-in su HTTPS dedicato: abilitare cache, installare un pacchetto compatibile tramite gestore, salvare cache, reset, ripristinare cache e usare `library()`. Misurare spazio. Provare fallimento quota, modalità senza salvataggio, cancellazione cache e dati locali. Non distribuire questa funzione se il percorso o il tipo di DB non sono confermati sul browser target.

## Dati, progetti e notebook

- CSV/Excel/TXT/RDS caricamento multiplo da file OS, download singolo/ZIP, rinomina e cartelle, output R. Wizard italiano (punto e virgola, decimale virgola); Data Viewer filtro e ordinamento; confrontare CSV esportato. Verificare archivi grandi, percorsi invalidi, HTML/SVG come testo, conferme di sovrascrittura.
- Creare progetto A, due script, file, notebook. Cambiare in B e controllare che oggetti R e file A siano assenti; tornare ad A, controllare bozze e file. Rinominare, duplicare, eliminare archivio. Riaprire dopo chiusura browser e crash. Verificare reset, salvataggio attivo/disattivo, altri tab. Verificare backup/restore ZIP senza runtime e backup RData con consenso separato. Non aprire contemporaneamente due schede per lavoro produttivo.
- Notebook: Markdown, MathML, due celle R, errore nella seconda, esecuzione sequenziale, salvataggio JSON, HTML offline inerte, stampa PDF; grafico salvato separatamente. Verificare esercizio JSON con test locale e consegna ZIP. Manifesto: confrontare SHA-256 dei file con strumento locale, sessionInfo e versioni.

## Device matrix

| Ambiente | Verifiche da effettuare |
|---|---|
| Windows/Linux Chrome e Firefox | layout desktop, tastiera, shortcut, focus, più schede, export |
| macOS Safari/Chrome | download, tastiera, CSP, WebR |
| iPad Safari verticale/orizzontale, Split View | touch, selezione, tastiera virtuale, barra simboli, file iPadOS, cambio orientamento |
| Android Chrome su tablet base e recente | memoria Lite/Standard, sospensione, tastiera, download |
| PWA installata (iPad/Android/desktop) | aggiunta Home, avvio, aggiornamento cache, offline shell e backup; non aspettarsi R offline |
| Accessibilità | navigazione tastiera, zoom 200%, focus visibile, lettori VoiceOver/TalkBack/NVDA, contrasto, controlli touch 44px |

Accettazione: studente completa un'esercitazione con soli browser e tablet, e con PC senza sacrificare il layout professionale. Ogni fallimento bloccante del motore, persistenza o CSP va risolto prima della distribuzione.

## Regressioni specifiche 2.0.2

- Con storage rallentato, rinominare il progetto e verificare che notebook e schede restino intatti; durante l’operazione i controlli del laboratorio sono temporaneamente inerti. Ripetere simulando un errore di scrittura: nome precedente conservato e controlli nuovamente disponibili.
- Eseguire un notebook con prima cella lenta: aggiunta, riordino ed eliminazione devono restare disabilitati fino alla fine. Le celle devono essere eseguite una sola volta nell’ordine iniziale. Verificare anche l’arresto su errore.
- Importare uno script di 50.000 lettere e provare parentesi/virgolette dopo un prefisso lungo: l’interfaccia deve restare utilizzabile. Confrontare anche evidenziazione e inserimento di parentesi su codice R normale.
- Simulare quota IndexedDB esaurita per i file, poi salvare solo lo script: l’avviso sui file non salvati deve rimanere. Dopo un salvataggio file riuscito deve scomparire. Controllare i messaggi con tastiera, tablet e lettore di schermo.
- Eseguire `python3 tools/check.py --browser` e registrare browser, sistema e risultati prima della distribuzione della nuova versione.

## Workbench 2.1.0

1. Aprire «Script e progetto» per i comandi secondari, «Gestisci progetto» per backup e gestione, «Preferenze e sessione» per la sospensione salvataggi.
2. Ctrl/⌘ K: cercare «Notebook», eseguire il comando e chiudere con Escape. Verificare che il focus torni al controllo precedente e che i comandi R siano disabilitati durante un calcolo.
3. Aprire due script e usare «Cerca negli script»: la selezione deve saltare alla riga e al file corretti. Verificare completamento di `mtcars$`, `lm(mpg ~ wt, da`, `stats::` con R attivo; verificare il fallback offline.
4. Sul desktop trascinare il divisore editor/risultati, poi usare frecce/Home/End da tastiera. Ricaricare e verificare la proporzione salvata. A 390 px e in modalità tablet il divisore deve sparire e i comandi restare accessibili.
5. Creare un data.frame con 251 righe e 35 colonne e un valore cercato alla riga 230. Verificare filtro case-insensitive, azzeramento del filtro, paginazione e navigazione delle colonne; ordinare numeri, fattori e date con NA in coda. Verificare CSV completo e CSV della sola pagina.
6. In una cella notebook eseguire `plot(1:10)`, salvare, ricaricare ed esportare HTML. La stessa figura deve comparire nel report; nessuna immagine remota deve essere caricata. Modificare la cella e verificare l’avviso di risultato da aggiornare; riordinarla e verificare l’invalidazione degli altri risultati.
7. Con un notebook in esecuzione provare riordino, eliminazione e cambio progetto: devono restare bloccati. Superare il budget delle figure: il messaggio deve spiegare l’omissione senza impedire il salvataggio delle celle.
8. Verificare zoom dei grafici, chiusura del dialogo e stampa del notebook con figure. Controllare il footer compatto e i link a licenze/attribuzioni.

Per ripetere le regressioni R con le espressioni generate dal workbench, aprire `tests/fixtures/workspace-smoke.R` nell’editor ed eseguire tutto in una sessione di prova. L’ultima riga deve stampare `PASS`.


## Notebook R Markdown e Quarto 2.2.0

1. In RStudio Desktop creare un R Notebook dal modello predefinito e un documento Quarto con un chunk `#| eval: false`. Calcolare l’hash dei due file.
2. In «Notebook» usare «Apri .Rmd / .qmd»: nessun codice deve partire. Scaricare subito con «.Rmd ↓» e confrontare l’hash con l’originale: deve coincidere. Ripetere con un file salvato da Windows (CRLF).
3. «Esegui tutte le celle R»: il chunk `setup` con `knitr::opts_chunk$set()` deve proporre il download di knitr; accettare e verificare che il chunk venga rieseguito e che la sequenza prosegua. Rifiutare in una seconda prova: l’errore di R resta nella cella e la sequenza si ferma.
4. Modificare un solo chunk e l’etichetta di un altro, salvare con «Salva .Rmd nel progetto», scaricare il file e confrontarlo con l’originale (`diff`): devono cambiare soltanto quelle righe. Riaprire il file in RStudio ed eseguirlo.
5. Verificare «Precedenti», Ctrl/⌘+Shift+Invio e Ctrl/⌘+Alt+I, anche con tastiera esterna su tablet. Un chunk con `eval=FALSE` deve restare escluso da «Esegui tutte» e partire dal proprio pulsante.
6. Ricaricare la pagina: documento, output e figure devono tornare. Cambiare progetto e rientrare. Includere il notebook in un backup ZIP e ripristinarlo.
7. Report HTML: il titolo viene dall’intestazione YAML, i chunk `include=FALSE` mancano, quelli `echo=FALSE` mostrano solo il risultato, tabelle ed elenchi sono resi. Stampare in PDF.
8. Su iPad e Android scegliere un file `.Rmd` dal selettore di sistema; se il sistema non lo consente, caricarlo dal pannello File e usare «Apri notebook».
9. Dopo alcune esecuzioni il pannello File non deve contenere `Rplots.pdf`. Un `pdf("grafico.pdf")` esplicito deve continuare a creare il proprio file.
10. Eseguire `python3 tools/check.py --browser` e registrare browser, sistema e risultati.

## Confinamento del motore R 2.3.0

Da eseguire sul sito pubblicato, con gli strumenti di sviluppo aperti sulla scheda Rete, in Chrome, Safari e Firefox e su iPad e Android.

1. Avvio: R deve partire e disegnare `hist(rnorm(100))`. Un errore «Ars Programmandi: il motore R non può eseguire JavaScript» all’avvio indica un frammento del motore assente dall’elenco di `site/assets/common/r-worker.js`: annotare il testo riportato nella console del worker.
2. Pacchetti: installare `ggplot2`, `readxl`, `dplyr`, `knitr`, `sf`, `gstat`, `terra` e `plotly` dal Package Manager e caricarli con `library()`; con `sf` trasformare un punto (`st_transform(st_sfc(st_point(c(9.19, 45.46)), crs = 4326), 32632)`), con `gstat` stimare un variogramma. Se un pacchetto non si carica con il messaggio «Ars Programmandi: il motore R non può caricare questa libreria: contiene JavaScript che il laboratorio non ha verificato», annotare pacchetto, versione e testo riportato nella console del worker e seguire `docs/sicurezza/configurazione.md`, «Librerie dei pacchetti». Sulla 2.1.0 pubblicata sono stati provati `ggplot2`, `dplyr`, `readxl`, `knitr`, `sf`, `gstat`, `terra` e `randomForest`; per la 2.3.0 la prova con il repository reale resta da fare dopo la pubblicazione.
3. Sito esterno: `dati <- read.csv("https://raw.githubusercontent.com/mwaskom/seaborn-data/master/iris.csv")`. R deve segnalare che la connessione non si apre e deve comparire la richiesta con il nome del sito. Rifiutare: nella scheda Rete non deve partire alcuna richiesta verso quel sito e il comando ripetuto non deve riproporre la domanda. Riavviare R, ripetere e accettare: dopo «Esegui di nuovo il codice» i dati devono arrivare. Dopo un nuovo riavvio il sito deve tornare non autorizzato.
4. JavaScript: `webr::eval_js("1 + 1")` deve restituire l’errore R del laboratorio e la sessione deve restare utilizzabile.
5. Persistenza: `webr::mount("/x", type = "IDBFS")` e `webr::syncfs(FALSE)` devono restituire un errore R. In Applicazione → IndexedDB devono comparire soltanto il database dei progetti e, su origine dedicata con cache attiva, quello della cache dei pacchetti.
6. Cache dei pacchetti (solo origine dedicata): abilitare, installare un pacchetto, «Salva cache», ricaricare, ripristinare. Il percorso passa dal confinamento e non è stato provato su HTTPS.
7. Aggiornamento: con la versione precedente già visitata, il ricaricamento non basta. Finché una scheda del laboratorio resta aperta il browser continua a servire la versione precedente; chiudere tutte le schede e riaprire il sito. Deve comparire «2.3.0» nell’intestazione e il service worker deve servire `site/assets/common/r-worker.js` dalla nuova cache `2.3.0-confinamento`; a rete assente lo shell deve aprirsi. Provato in locale da 2.1.0 a 2.3.0: script, file del progetto e notebook salvati dalla 2.1.0 restano intatti. Ripetere aprendo il laboratorio da un collegamento con frammento o parametri, per esempio `…/Ars_Programmandi/#guida` o `…/Ars_Programmandi/?utm_source=prova`, con la 2.1.0 ancora installata: la pagina può ricaricarsi da sola una volta («Aggiornamento del laboratorio in corso…») e poi R deve partire.
8. Eseguire `python3 tools/check.py --browser` e registrare browser, sistema e risultati di tutte le suite. Dove possibile eseguire anche `tests/browser/bench_webkit.py`.

## Laboratori 3.0.0

Su Chrome, Firefox e Safari per computer, su un iPhone, un iPad e un telefono Android reali:

1. Aprire il sito: devono comparire i sei linguaggi. Aprirne uno, tornare all'inizio e verificare **Riprendi con**. Provare un vecchio collegamento, per esempio `…/Ars_Programmandi/#guida`.
2. Per ciascun linguaggio aprire il primo esempio ed eseguirlo. Annotare i secondi del primo avvio su rete mobile e quelli del secondo.
3. Eseguire il programma iniziale, che chiede il nome: la tastiera deve comparire e la risposta deve proseguire il programma.
4. Risolvere un esercizio, prima con un errore e poi correttamente. Ricaricare la pagina: il codice deve essere ancora presente.
5. Avviare un ciclo senza fine e premere **Ferma**.
6. In Python eseguire `import matplotlib.pyplot as plt; plt.plot([1, 4, 9]); plt.show()`, confermare lo scaricamento e controllare la figura. Ripetere con `import pandas`.
7. In assembly eseguire dieci passi avanti e tornare indietro; sul telefono usare i comandi accanto ai registri.
8. Aprire il laboratorio in due schede: soltanto una deve salvare.
9. Attivare la modalità aereo dopo il primo uso: il laboratorio deve aprirsi ed eseguire un programma.
10. Con VoiceOver, TalkBack o NVDA verificare che l'uscita, lo stato e l'esito degli esercizi vengano letti.

## Correzioni 3.1.0

1. In ciascun laboratorio scrivere qualche riga nel file principale, aprire due esempi di seguito e tornare al file: il testo deve essere quello scritto. Ricaricare la pagina subito dopo una modifica: la modifica deve essere presente.
2. In Python, C++ e Java eseguire un programma che estrae un numero casuale e poi chiede tre valori: il numero deve restare lo stesso.
3. In R eseguire con Ctrl/⌘ + Invio `plot(1:10)`, `lines(1:10)` e `title("prova")`: il grafico deve restare uno e completarsi. Installare `ggplot2` ed eseguire riga per riga un grafico con `ggplot()`.
4. In R eseguire `library(ggplot2)` senza averlo installato, con la rete attiva: il pacchetto deve essere scaricato e caricato.
5. Girare il telefono in orizzontale e passare da **Codice** a **Risultato** durante un programma: **Ferma** deve essere raggiungibile.
6. Aprire due schede, chiudere la prima: la seconda deve tornare a salvare.

## Esecuzione al rallentatore 3.2.0

1. In assembly premere **Al rallentatore** sul programma iniziale. Le fasi si devono susseguire con il disegno; `Ciao!` compare sullo schermo disegnato e, una sola volta, in **Uscita**.
2. Premere **Pausa**, poi il nome di una fase: la scena si ripete. Provare le cinque velocità.
3. Dopo **Esegui** spostare la barra del tempo indietro e avanti: registri, stack, dati e riga evidenziata devono seguirla.
4. Ripetere su un telefono, in verticale e in orizzontale, e con «Riduci movimento» attivo nel sistema: i pacchetti non si muovono e le scene cambiano comunque.

## Esecuzione al rallentatore di Python 3.4.0

1. In Python aprire un esempio delle lezioni sulle liste e premere **Al rallentatore**: nomi, frecce, oggetti e schermo devono seguire il programma dell’editor.
2. Scrivere `a = [1]`, `b = a`, `b.append(2)`: le due frecce raggiungono lo stesso oggetto e la frase dice che la modifica si vede da entrambi.
3. Usare un programma con `input()`: il disegno si ferma, la domanda compare in **Uscita** e l’esecuzione riprende dallo stesso passaggio.
4. Mettere un punto di arresto con F9 e premere **Esegui**, poi **Passo** e **Riprendi**.
5. Ripetere su un telefono, in verticale e in orizzontale.

## Esecuzione al rallentatore di C++ 3.5.0

1. Aprire gli esempi delle lezioni su puntatori e memoria e premere **Al rallentatore**: indirizzi, frecce continue dei puntatori e tratteggiate dei riferimenti devono corrispondere al programma.
2. Con `int* p = new int(5); delete p;` il blocco compare nello heap e poi sparisce; la frase dice che `p` conserva un indirizzo non più valido.
3. Provocare un indice fuori da un array: il disegno si ferma alla riga dell’errore e la spiegazione compare in **Uscita**.
4. Usare un programma con `std::cin` e un punto di arresto dentro il ciclo di lettura.

## Esecuzione al rallentatore di R 3.6.0

1. Nella pagina di R scegliere l’esempio «Vettori, filtri e tabelle» e premere **Al rallentatore**: la scheda **Passo passo** parte da sola e nell’editor si evidenzia la riga che sta per essere eseguita.
2. Controllare sul banco gli elementi ripetuti dal riciclo e quelli scartati dal filtro; con `copia[1] <- 18` nasce un secondo vettore e `voti` resta com’era.
3. Selezionare alcune righe e ripetere: vengono eseguite soltanto quelle, con i loro numeri di riga.
4. Alla fine usare la console: gli oggetti creati dallo script sono disponibili.
5. Ripetere su un telefono, in verticale e in orizzontale.

## Esecuzione al rallentatore di Java 3.7.0

1. Aprire gli esempi della lezione sulle classi e premere **Al rallentatore**: con `b = a` due frecce arrivano allo stesso oggetto, e una modifica si vede da entrambi i nomi.
2. Con una sottoclasse che ridefinisce un metodo, controllare che il riquadro aperto sia quello della classe dell’oggetto.
3. Lanciare un’eccezione da un metodo chiamato da un altro: i riquadri si chiudono uno dopo l’altro finché un `catch` la raccoglie.
4. Assegnare `null` all’unica variabile che indica un oggetto: l’oggetto sparisce dallo heap e la frase nomina il garbage collector.
5. Usare un programma con `Scanner` e un punto di arresto dentro il ciclo di lettura.

## Sotto il programma 3.8.0 e 3.8.1

1. In Python e in C++ premere **Al rallentatore** sullo stesso calcolo. In Python la fascia accende le righe dello script una alla volta; in C++ il compilatore ha già finito e lavora soltanto l’eseguibile. Un nome sbagliato nell’ultima riga ferma lo script dopo le righe precedenti e impedisce la compilazione del programma.
2. Aprire **Sistema operativo** e seguire un programma che stampa, legge dalla tastiera, apre un file e termina: ogni richiesta attraversa il confine e la risposta torna indietro. In Python e in C++ un testo senza a capo resta nel buffer.
3. Lanciare un’eccezione in una funzione chiamata da un’altra: nella stessa vista risale le funzioni in corso e il kernel non interviene. In assembly `idiv` con divisore zero passa invece dal kernel, con il segnale SIGFPE.
4. Aprire **Cache** su un ciclo che percorre un array: il primo elemento arriva dalla RAM, i seguenti si trovano in L1. Nella lezione «I livelli della memoria» scambiare righe e colonne e confrontare i conti finali.
5. Con **Sistema operativo** aperto scrivere un file e rileggerlo: l’apertura, una sola scrittura alla chiusura, una sola lettura anche per più righe. Aprire un file che non esiste: il kernel risponde −1 e solo dopo nasce l’eccezione del linguaggio.
6. Ripetere con «riduci movimento» attivo: ogni vista mostra subito lo stato finale del passaggio.
7. Ripetere su un telefono, in verticale e in orizzontale, e nella scheda **Passo passo** di R.

## Autore, ARM, esempi e sicurezza 4.0.0

1. In fondo a ogni pagina (inizio, R, ciascun laboratorio, crediti) devono comparire «Marzio De Corato» e la licenza; sul telefono la riga non deve coprire i comandi.
2. In **Assembly ARM** premere **Al rallentatore** sul programma iniziale: le fasi si susseguono, `Ciao!` compare sullo schermo disegnato. Aprire la vista **Bit** e controllare i campi della parola di 32 bit.
3. Aprire lo stesso esempio di «Due famiglie di processori» in **Assembly x86** e in **Assembly ARM** e confrontare registri e numero di istruzioni.
4. In ogni laboratorio aprire **Esempi**, cercare una parola con e senza accento, aprire un risultato, eseguirlo e seguirlo al rallentatore. In R l'esempio si apre in uno script a parte.
5. Nella scheda delle lezioni raggiungere «Come funziona un calcolatore» e «Codice sicuro» con i pulsanti in alto e aprire una lezione di ciascun percorso.
6. Aprire `…/Ars_Programmandi/vendor/webr/index.html`: GitHub deve rispondere che la pagina non esiste.
7. Con la 3.8.1 già visitata aprire il sito aggiornato: programmi, progetti e tema devono essere ancora presenti.

## Programmi di chiunque 4.1.0

1. In **Java** aprire «Più lavori insieme», caricare il programma con due thread e premere **Al rallentatore**: quando il lavoro passa da uno all’altro compare la fase **Cambia** e il riquadro dello stack porta il nome del thread. Il contatore vale 11; con `synchronized` vale 12.
2. In **Assembly x86** incollare l’uscita di `gcc -S -O1` di un piccolo programma con `printf`: si esegue e si segue. `call printf` è un passaggio solo, con il testo che arriva sullo schermo.
3. In **Assembly ARM** ripetere con l’uscita di `clang --target=aarch64-linux-gnu -S -O1`.
4. In entrambi scrivere una macro e metterla in un secondo file, incluso con `%include` o `.include`; togliere il file e controllare il messaggio.
5. In **Python** eseguire e seguire un programma con `asyncio.run` e due attività che aspettano: si alternano nell’ordine delle attese.
6. In **R** seguire uno script con `write.csv`, un vettore di testi con `NA` e una funzione che riceve un blocco fra graffe.
7. In **C++** e **Java** usare nomi con lettere accentate, anche in un metodo che lancia un’eccezione: il messaggio li riporta.
8. In **Java** seguire un programma con `Executors.newFixedThreadPool(2)`: ogni compito compare nel riquadro del suo thread. Togliere `shutdown()`: alla fine la pagina spiega che i thread rimasti aspettano altri compiti. Con due thread che chiudono due oggetti in ordine opposto il messaggio nomina il deadlock.
9. In **C++** scrivere un programma con un oggetto globale: si vedono il suo costruttore, poi `main` fino alla fine. Provare anche `#include <bits/stdc++.h>`.
10. Cercare un programma che il laboratorio esegue e non riesce a seguire: la pagina deve dirlo e l’uscita deve essere la stessa.

## Tutto il calcolatore 4.2.0

1. In **Assembly x86** premere **Al rallentatore**, poi **Calcolatore** e **Scheda madre**. La prima istruzione arriva dalla RAM, le seguenti si trovano in L1 e la scheda resta ferma; `mov rax, [conto]` raggiunge la RAM nella fase **Memory**; `syscall` con 1 in `rax` passa da RAM, scheda grafica e schermo, dove compare il testo.
2. Toccare un componente del disegno: si apre la vista che lo riguarda. **Vista intera** mostra tutto il calcolatore, un secondo tocco torna a seguire il dato.
3. In **Assembly ARM** il disegno è quello di un calcolatore su una sola scheda, con la grafica dentro il processore e la microSD al posto del disco.
4. In **Python**, **C++**, **Java** e **R** seguire un programma che scrive e rilegge un file, legge dalla tastiera e si mette in pausa. Il quadratino verde compare su **Sistema** e **Dispositivi** solo nei passaggi che li usano; **Dispositivi** si apre sul componente in uso.
5. In **RAM** controllare che riga, banco, colonna, canale e byte ricompongano l’indirizzo scritto a fianco, e che due letture vicine trovino la riga aperta.
6. In **Tempi** le torri accese corrispondono ai componenti usati dal passaggio.
7. In **Accensione** premere **Accendi**: sette tappe, con il testo di ciascuna sotto il disegno. Una tappa si rivede toccandone il nome. L’ultima nomina il comando del linguaggio in uso.
8. Passare da un livello all’altro: la barra dei livelli resta ferma. Tornando a un livello si ritrova l’ultima vista aperta.
9. Ripetere con «riduci movimento» attivo, nei due temi e su un telefono in verticale e in orizzontale.
10. Seguire un programma con la velocità **Media**, su un telefono: ogni frase resta il tempo di leggerla, i movimenti partono e arrivano dolcemente, la barra dei livelli non si sposta quando cambia la frase. **Lenta** concede di più, **Veloce** torna a un ritmo rapido.

## R come gli altri linguaggi 4.3.0

1. Dalla pagina iniziale aprire **R**: la pagina ha **Percorso**, **Esempi**, **File** e **Guida** come le altre. «Banco di analisi», nella scheda **File**, apre notebook e progetti; quelli salvati prima dell'aggiornamento ci sono ancora.
2. In **Esempi**, tema «Analisi complete», aprire «Chi si salvò sul Titanic» e premere **Al rallentatore**: accanto al racconto compare «Il commento» della riga in corso, e il grafico arriva quando l'istruzione che lo disegna viene eseguita.
3. Scrivere un programma con `readline` e uno con `scan(file = "stdin")`: la pagina chiede i valori, e i numeri casuali estratti prima della domanda non cambiano.
4. Mettere un punto di arresto dentro un ciclo di tremila giri e premere **Esegui**; poi proseguire con **Passo** oltre il millesimo passaggio.
5. Scrivere `library(ggplot2)`: compare «Pacchetto da scaricare». Dopo la conferma il programma funziona.
6. In ogni laboratorio aprire un esempio dal tema «Programmi completi» su un telefono: i commenti si leggono per intero, senza spostare la pagina di lato, sia nella scheda sia nell'editor.
7. Aprire R, togliere la rete, ricaricare la pagina ed eseguire: lezioni ed esempi si aprono, e al posto del risultato compare l'avviso che il motore ha bisogno della rete.
