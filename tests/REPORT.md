# 4.3.0 · Stato delle verifiche

Verifica del 23 dicembre 2026.

## Che cosa cambia

R entra nella stessa pagina degli altri linguaggi, gli esempi diventano 653 e ogni programma è spiegato riga per riga.

- **R come Python.** `lab.html?linguaggio=r` ha percorso, esempi, file, guida, uscita, ingresso, console, punti di arresto e **Passo passo** con le sedici viste in sei livelli, scheda madre compresa. Un programma più lungo di mille passaggi prosegue da dove si è arrivati. La pagina di prima resta come **Banco di analisi**, con notebook, progetti e pacchetti.
- **Lezioni di R.** Dieci lezioni sul linguaggio, con esercizi controllati dalla pagina, oltre a quelle comuni sul calcolatore e sul codice sicuro.
- **Esempi commentati.** Ogni programma comincia dicendo che cosa fa; poi ogni istruzione ha una frase che la spiega a chi non conosce il linguaggio. Nella galleria e nelle lezioni la spiegazione sta sopra la riga a cui si riferisce, nell’editor diventa un commento che segue la larghezza dello schermo, al rallentatore compare accanto alla riga in corso. Lo stesso vale per i programmi delle lezioni e per quello con cui si apre ogni laboratorio.
- **Programmi completi.** Cento programmi nuovi e più lunghi, nei sei linguaggi: analisi di dati, giochi, simulatori, archivi, piccoli interpreti, strutture di dati, routine in assembly.

| Linguaggio | Esempi |
|---|---|
| R | 141 |
| Python | 163 |
| C++ | 107 |
| Java | 98 |
| Assembly x86 | 72 |
| Assembly ARM | 72 |

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 280 test Node superati. I nuovi controllano che ogni programma di esempi e lezioni abbia l’introduzione e che nessuna istruzione resti senza spiegazione, l’adattamento dei commenti alla larghezza, la ripresa delle registrazioni lunghe, il ritmo dei disegni di R. |
| Lezioni ed esempi | `tests/lessons.py`: 1.104 programmi eseguiti nei sei linguaggi, ciascuno con l’uscita scritta nella pagina; 102 soluzioni accettate e 239 risposte da respingere. |
| Confronto con l’esecuzione ordinaria | `tests/execution.py`: Python 306 programmi e 32.454 passaggi; C++ 236 programmi e 27.089; Java 229 programmi e 23.248; R 318 programmi e 11.534; assembly x86 157 programmi e 23.245; assembly ARM 158 programmi e 20.586; banco di analisi 299 programmi e 11.412. Stesso esito, stesso testo e, in R, stesse variabili e stessi disegni con e senza osservazione. Un programma su tre viene registrato anche da metà in avanti. |
| Programmi scritti da altri | Duecento programmi pubblici in R (`tests/corpus.py`) con il motore del nuovo laboratorio: 165 si eseguono e 162 vengono seguiti con tutte le viste. Degli altri tre uno misura tempi, uno chiede cinque miliardi di divisioni, uno cerca di proposito il limite della ricorsione. Ventidue chiedono un pacchetto o un servizio che manca, tredici non sono programmi interi. |
| Codice nativo | I programmi completi in assembly x86 danno la stessa uscita anche fuori dal simulatore; quelli ARM sono accettati da clang; quelli C++ si compilano con `-Wall -Wextra` senza avvisi. Prova eseguita fuori dal repository. |
| Accessibilità | axe-core su percorso, esempi, file e guida in R, Python e C++, e su tutte le viste di R, da computer e da telefono, nei due temi: nessuna violazione. Prova eseguita fuori dal repository. |
| Chromium, motori reali | Le quindici suite di `python3 tools/check.py --browser` superate, con i sei laboratori, in più passate. Python, C++ e assembly al rallentatore sono stati seguiti prima degli ultimi ritocchi, che riguardano il motore di R e il livello dei titoli nelle sue viste; tutto ciò che usa R è stato ripetuto dopo. |
| Integrità | SHA-256 di tutti i file e SRI delle risorse locali rigenerati e verificati. I file di `vendor/` sono invariati. |

## Difetti trovati e corretti

- Un programma R che disegna in un ciclo, per esempio tremila punti uno alla volta, esauriva la memoria del browser: ogni comando spediva alla pagina un’immagine intera. Ora i disegni partono a un ritmo limitato e l’ultimo arriva sempre; il risultato è uguale a quello di un solo comando.
- Un programma R che cambiava cartella con `setwd()` poteva interrompere il motore, e i file temporanei restavano per l’esecuzione successiva.
- Le registrazioni di R oltre i mille passaggi non proseguivano, e il racconto si fermava con un errore se cominciava a metà di un ciclo.
- Senza rete il laboratorio di R restava in attesa. Ora dice che cosa manca.
- Un avviso nato in una funzione seguita al rallentatore nominava una copia interna; ora nomina la chiamata scritta nel programma.
- Una ricorsione arrivava meno a fondo al rallentatore che in un’esecuzione ordinaria.
- Un programma R che scrive senza fine veniva fermato con il messaggio sbagliato e, con righe molto corte, solo dopo minuti. In ogni linguaggio la prova ora comprende un programma di questo tipo.
- Sul telefono i titoli delle viste di R saltavano due livelli per chi usa un lettore di schermo.

## Limiti noti

- **R ha bisogno della rete.** Gli altri cinque laboratori, una volta aperti, funzionano anche senza. Il motore di R legge i propri file mentre lavora con richieste che non passano dalla copia conservata dal browser.
- **Ricorsione in R.** Una funzione che richiama sé stessa arriva a circa cento livelli; oltre, R nel browser si ferma con il messaggio «evaluation nested too deeply».
- **Banco di analisi.** Notebook, progetti e pacchetti di R restano nella pagina di prima.
- Restano gli altri limiti descritti nella [4.2.0](REPORT-4.2.0.md).

## Non verificati

- Scaricamento di un pacchetto R da `repo.r-wasm.org` nel nuovo laboratorio: da qui il sito non è raggiungibile.
- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo.

Il protocollo per le prove manuali è in [COLLAUDO.md](COLLAUDO.md). Risultati storici: [4.2.0](REPORT-4.2.0.md), [4.1.0](REPORT-4.1.0.md), [4.0.0](REPORT-4.0.0.md), [3.8.1](REPORT-3.8.1.md), [3.8.0](REPORT-3.8.0.md), [3.7.0](REPORT-3.7.0.md), [3.6.0](REPORT-3.6.0.md), [3.5.0](REPORT-3.5.0.md), [3.4.0](REPORT-3.4.0.md), [3.3.0](REPORT-3.3.0.md), [3.2.0](REPORT-3.2.0.md), [3.1.0](REPORT-3.1.0.md), [3.0.0](REPORT-3.0.0.md), [2.3.3](REPORT-2.3.3.md), [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
