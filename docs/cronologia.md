# Cronologia

I percorsi citati in ogni voce sono quelli di allora: fino alla 4.3.0 `assets/` e `vendor/` stavano nella cartella principale, dalla 5.0.0 le cartelle di `site/assets/` hanno la forma descritta in [Struttura del progetto](struttura.md). Il collaudo di ogni versione è in [collaudo/storico](collaudo/storico).

## 5.0.2

I laboratori e il banco di analisi di R si aprono anche nella finestra del sito dell’autore, Topological Manifolds, dalla quale si torna al sito senza perdere il punto di partenza. Dentro ogni altra pagina continuano a non avviarsi: `site/assets/common/portal.mjs` interroga i due soli indirizzi di quel sito e controlla l’origine della risposta.

## 5.0.1

I tre riquadri sotto i linguaggi, nella pagina iniziale, si aprono: «Come funziona un calcolatore», «Scrivere codice sicuro» e «Raccolta di esempi» avevano l’aspetto degli altri ma erano soltanto testo. Il riquadro porta alle lezioni o agli esempi nel linguaggio usato l’ultima volta, Python alla prima visita; sotto il testo si può scegliere uno dei sei. L’indirizzo di un laboratorio accetta per questo `sezione=calcolatore`, `sicurezza` o `esempi` (`section=` nelle pagine inglesi).

## 5.0.0

Il sito è in due lingue. Pagine, comandi, spiegazioni, messaggi, racconto delle esecuzioni, lezioni, esempi, commenti e uscite dei programmi esistono in italiano e in inglese; `IT` ed `EN` in alto portano alla stessa pagina nell’altra lingua. Le pagine inglesi stanno in `site/en/` e vengono ricavate da quelle italiane con `tools/english_pages.mjs`. `site/assets/common/i18n.mjs` sceglie i testi del codice, `site/assets/common/texts-en.mjs` contiene le traduzioni. Il lavoro salvato è comune alle due lingue. `tests/unit/i18n.test.mjs` controlla che non manchi nessuna traduzione e che le due versioni di ogni lezione abbiano la stessa struttura; le prove nel browser eseguono anche i programmi in inglese.

Il codice è riorganizzato, con lo stesso comportamento. Le cartelle di `site/assets/` separano le parti comuni, la pagina di ingresso, i laboratori e il banco di analisi di R; lezioni ed esempi sono in `site/content/`. I file più estesi, a cominciare da quello del banco, di oltre 5.000 righe, sono divisi in moduli con un solo compito ciascuno. Le 67 classi Java aggiunte alla libreria hanno un file per ciascuna. Una sola formattazione vale per tutto il progetto e gli strumenti la controllano a ogni proposta, insieme alle dipendenze fra i moduli. Le prove sono divise per genere. La [guida allo sviluppo](sviluppo.md) descrive preparazione, comandi, convenzioni e modifiche più frequenti.

## 4.4.0

Il progetto ha una repository propria, `Ars_Programmandi`, con lo stesso nome del sito; prima si trovava in `R_Lab`, di cui conserva la storia. Il sito sta tutto in `site/`, la documentazione in `docs/`. Sul sito arriva soltanto `site/`: prove, strumenti e documenti, prima raggiungibili dal suo indirizzo, restano nella repository. La pubblicazione parte da un flusso che prima esegue i controlli. I lavori già salvati nel browser si ritrovano, perché l’origine del sito è la stessa.

## 4.3.0

Porta R nella stessa pagina degli altri linguaggi e rende didattici gli esempi. `assets/lab/engines/r.mjs` guida webR attraverso il worker confinato già usato dal banco di analisi; `session.R` prepara ogni esecuzione, `observe.R` registra a tratti anche gli script lunghi. Dieci lezioni insegnano il linguaggio R, con venti esercizi. `assets/lab/notes.mjs` legge i commenti di un programma, qualunque ne sia l’autore, e li mostra accanto al codice e durante il rallentatore. `tests/notes.test.mjs` controlla che ogni esempio abbia una spiegazione iniziale e che nessuna riga ne sia priva.

## 4.2.0

Porta l’esecuzione al rallentatore dentro tutto il calcolatore. `assets/lab/computer/journey.mjs` trasforma gli accessi alla memoria e le richieste al kernel di un passaggio in un percorso sulla scheda madre; `tower.mjs` e `single.mjs` disegnano i due calcolatori, quello da tavolo e quello su una sola scheda dei programmi ARM; `insides.mjs` e `chip.mjs` l’interno dei componenti; `dram.mjs` trova canale, banco, riga e colonna di un indirizzo; `times.mjs` e `boot.mjs` i tempi e l’accensione. Le viste sono riunite in sei livelli da `assets/lab/lens/menu.mjs`. Cinque nuove lezioni completano «Come funziona un calcolatore».

## 4.1.0

Estende l’esecuzione al rallentatore a programmi scritti da chiunque. È nata da una prova su più di quattromila programmi di raccolte pubbliche, con la correzione dei difetti trovati in tutti i linguaggi. `assets/lab/asm/lines.mjs` legge macro e file inclusi, `library.mjs` contiene le funzioni della libreria C, `system.mjs` i servizi di Linux, `x86/att.mjs` la sintassi AT&T, `x86/vector.mjs` e `arm/vector.mjs` i numeri con la virgola. `engines/java-library.mjs` aggiunge le classi di Java che TeaVM non ha, scritte in Java e tradotte la prima volta che un programma le nomina. Per i programmi C++ scritti per GCC ci sono `<bits/stdc++.h>` e i nomi che lo standard ha tolto. `tests/java_real.py` confronta le eccezioni di Java con un JDK, `tests/x86_points.mjs` i numeri con la virgola con un processore reale.

## 4.0.0

Porta l’autore e la licenza in fondo a ogni pagina, irrobustisce il sito e ne moltiplica i contenuti. Ogni pagina ammette soltanto testo passato dalle regole di `assets/guard.js`; il service worker consegna una copia conservata soltanto se la sua impronta è quella pubblicata; la console dimostrativa di webR, che eseguiva codice ricevuto da un collegamento, non viene più pubblicata. Nuovi sono il laboratorio di assembly ARM, nove lezioni di «Come funziona un calcolatore», il percorso «Codice sicuro» e le raccolte di esempi. `tests/arm_real.py` confronta il simulatore ARM con Keystone e Unicorn.

## 3.8.1

È la revisione didattica della 3.8.0: spiegazioni e lezioni sono state confrontate con ciò che fanno Linux, i compilatori e le macchine virtuali. `assets/lab/lens/files.mjs` segue ogni file aperto fino alla chiusura.

## 3.8.0

Mostra che cosa accade sotto il programma. `assets/lab/lens/` contiene la fascia (`road.mjs`) e le sei viste; i modelli sono separati dai disegni: `levels.mjs` per le cache, `calls.mjs` per chiamate di sistema ed eccezioni, `bits.mjs` per la rappresentazione dei valori, `code.mjs` per le istruzioni. Tutto si ricava dal passaggio registrato, senza esempi preparati. `assets/lab/x86/encoder.mjs` produce il codice macchina di ogni istruzione, identico a quello di NASM.

## 3.7.0

Rende visibile l’esecuzione dei programmi Java. Un piccolo analizzatore (Lezer, in `vendor/java/`) trova istruzioni ed espressioni con la loro posizione; `assets/lab/engines/java-observe.mjs` vi aggiunge le chiamate che raccontano i passaggi, `observe.java` descrive stack e heap durante l’esecuzione, `java-trace.mjs` ne fa la registrazione.

## 3.6.0

Rende visibile l’esecuzione degli script di R. `assets/lab/engines/observe.R` esegue lo script nell’ambiente di lavoro e annota le variabili prima di ogni istruzione; `assets/lab/trace/r.mjs` traduce le annotazioni in scene e `replay.mjs` offre i comandi nella pagina di R. Gli stili comuni al disegno sono in `assets/lab/trace.css`.

## 3.5.0

Rende visibile l’esecuzione dei programmi C++. Clang descrive il programma come albero sintattico; `assets/lab/engines/cpp-observe.mjs` vi aggiunge gli annunci di istruzioni e valori, `observe.h` descrive la memoria mentre il programma viene eseguito, `cpp-state.mjs` traduce gli indirizzi in frecce.

## 3.4.0

Rende visibile l’esecuzione dei programmi Python. `assets/lab/engines/observe.py` registra lo stato del programma a ogni passaggio, senza chiamare i metodi delle classi dello studente; `assets/lab/trace/` lo racconta e lo disegna. `tests/execution.py` controlla che ogni esempio, ogni soluzione e una serie di programmi difficili si comportino come in un’esecuzione ordinaria.

## 3.3.0

Dà al progetto un nome proprio, Ars Programmandi, un marchio e una sola licenza, CC BY-NC-SA 4.0, e assegna un colore a ogni fase del ciclo di von Neumann nel disegno della macchina. Il file `LICENSE` conteneva ancora la licenza MIT, in contrasto con `LICENSE.md`.

## 3.2.0

Rende visibile l’esecuzione dei programmi assembly (`assets/lab/scene.mjs`, `assets/lab/x86/story.mjs`). Le fasi sono quelle del corso di architettura dei sistemi; ogni valore proviene dal simulatore.

## 3.1.0

Corregge 74 difetti trovati usando il sito pubblicato: lavoro perso cambiando file o chiudendo la pagina, programmi corretti con un risultato diverso da quello di Python, g++, JVM e NASM, esercizi giudicati in modo errato, spiegazioni riferite alla riga sbagliata, grafici di R costruiti per passi. L’elenco è in [rapporto 3.1.0](collaudo/storico/3.1.0.md); `tests/navigation.py` e `tests/workbench.py` ripetono i casi.

## 3.0.0

Aggiunge i laboratori di Python, C++, Java e assembly, la scelta iniziale del linguaggio e il nuovo aspetto. Il laboratorio di R si trova in `r.html`; i collegamenti alle sue parti e al notebook, pubblicati con il vecchio indirizzo, vi conducono ancora.

## 2.3.3

Corregge sei casi in cui il lavoro andava perso senza avviso e il comportamento dell’editor, della tastiera e dei messaggi (`assets/editing.mjs`, `tests/editing.test.mjs`, `tests/work_kept.py`). L’elenco è in [rapporto 2.3.3](collaudo/storico/2.3.3.md). A ogni pull request GitHub esegue i test Node e il controllo dell’integrità (`.github/workflows/verifica.yml`); non esegue codice R.

## 2.3.0

Confina il motore R (`assets/r-worker.js`, `tests/confinement.test.mjs`, `tests/security_runtime.py`, `tests/https_origin.py`; `tests/security_webkit.py` ripete gli attacchi in WebKitGTK ed è facoltativa). Prima della modifica il codice R raggiungeva qualunque sito, eseguiva JavaScript nel worker, scriveva nella cache dell’applicazione e vedeva l’archivio dei progetti, perché un worker caricato dalla rete non eredita la CSP della pagina; le misure e i limiti residui sono in [rapporto 2.3.0](collaudo/storico/2.3.0.md) e nel modello delle minacce.

## 2.2.0

Aggiunge il notebook R Markdown e Quarto (`assets/rmd.mjs`), l’anteprima Markdown estesa e due correzioni: un chunk eseguito senza output testuale non compare più come «Non eseguita», e l’esecuzione non lascia più un file `Rplots.pdf` tra i file del progetto. Lo stato delle verifiche di quella versione è in [rapporto 2.2.0](collaudo/storico/2.2.0.md).

## 2.1.0

Include le correzioni 2.0.2 per rinomina dei progetti, concorrenza del notebook, tokenizer e salvataggio. CSS del template, icone, manifesto PWA e runtime originari restano invariati; i nuovi controlli usano un foglio di stile separato che eredita il tema.
