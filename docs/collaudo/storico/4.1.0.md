# 4.1.0 · Stato delle verifiche

Verifica del 23 dicembre 2026.

## Che cosa cambia

La domanda da cui nasce la versione è se il disegno dell’esecuzione valga per qualunque programma, e non soltanto per quelli del sito. La risposta della 4.0.0 era no: una prova con programmi scritti da altri ha trovato difetti in tutti i linguaggi. Questa versione li corregge e rende ripetibile la prova.

- **Assembly.** I due simulatori leggono macro, file inclusi, condizioni, ripetizioni e strutture; quello x86 anche la sintassi AT&T. Eseguono i numeri con la virgola, le funzioni della libreria C e i servizi di Linux più usati. Ciò che gcc e clang scrivono con `-S` si incolla e si segue.
- **Java.** Si seguono i programmi divisi in pacchetti, con array a più dimensioni, metodi vuoti, nomi accentati, classi anonime e thread. Ci sono i gruppi di thread di `java.util.concurrent`, i lock, `CompletableFuture`, `Timer`, `MessageDigest` e `HexFormat`. Il messaggio di un’eccezione costruita da un’altra è quello di Java. Quando ogni thread aspetta, il laboratorio lo riconosce e lo spiega.
- **C++.** Un oggetto globale non interrompe più la registrazione prima di `main`. Si seguono i programmi con nomi uguali a quelli della libreria. Ci sono `<bits/stdc++.h>` e i nomi che lo standard ha tolto e GCC conserva.
- **Python.** Funziona `asyncio.run`. Gli oggetti che rifiutano di farsi leggere e gli intervalli enormi non fermano la registrazione.
- **R.** I testi con `NA`, `write.csv`, `dput`, i blocchi fra graffe passati a una funzione e gli argomenti non ancora calcolati non interrompono più il racconto.
- **Quando non si può.** Se il compilatore rifiuta una funzione preparata per essere seguita, quella sola funzione viene eseguita tutta insieme e la pagina la nomina.

## Programmi scritti da altri

Raccolte pubbliche: Rosetta Code e The Algorithms. Ogni programma viene eseguito e poi seguito nella pagina. Contano come seguiti quelli in cui le due esecuzioni finiscono e scrivono allo stesso modo e in cui ogni passaggio ha una frase, un disegno e tutte le viste. La prova si ripete con `tests/corpus.py`; i programmi non fanno parte del sito.

| Raccolta | Provati | Si eseguono | Seguiti | Testo diverso |
|---|---|---|---|---|
| Java, Rosetta Code | 400 | 240 | 239 | 1 |
| C++, Rosetta Code | 300 | 215 | 211 | 4 |
| C++, The Algorithms | 250 | 235 | 230 | 5 |
| Python, Rosetta Code | 700 | 459 | 458 | 1 |
| Python, The Algorithms | 400 | 351 | 351 | 0 |
| R, Rosetta Code | 500 | 369 | 368 | 1 |
| R, The Algorithms | 165 | 121 | 120 | 1 |

I programmi che non si eseguono sono frammenti senza `main`, finestre grafiche, librerie esterne, testo che non è codice, versioni vecchie di un linguaggio (Python 2), o calcoli che non finiscono in venti secondi: 1 in Java, 2 in C++, 20 in R. Le tredici differenze di testo dipendono dal programma: numeri casuali, tempi misurati, indirizzi di memoria, letture di memoria mai scritta, testo perso da un arresto, lo stack stampato da R.

Questi programmi hanno guidato le correzioni. Altri mille, sorteggiati dalla stessa raccolta e mai guardati prima, dicono quanto ci si può aspettare da un programma nuovo:

| Programmi mai visti | Provati | Si eseguono | Seguiti al primo tentativo | Altri esiti |
|---|---|---|---|---|
| Java | 250 | 153 | 151 | una riga in più nella traccia dello stack, corretta; un programma che misura tempi |
| C++ | 250 | 144 | 144 | |
| Python | 300 | 199 | 196 | un messaggio di troppo quando la registrazione si ferma, corretto; un programma che gioca a caso; uno fatto soltanto di testi, senza passaggi |
| R | 200 | 156 | 156 | |

**Assembly.** Di 257 programmi ARM pubblici il simulatore ne accetta 219; gli altri chiedono librerie grafiche, di calcolo o di XML. Dei 219, 185 finiscono, 29 superano il tempo della prova e 5 si fermano con un errore che appartiene al programma. Dei 66 programmi della raccolta x86-64, 37 sono scritti per MASM o FASM e ricevono un messaggio che lo dice; 15 vengono accettati. Della raccolta x86, quasi tutta a 32 bit, ne vengono accettati 17 su 125. Quattro programmi C scritti per la prova, con testi, numeri con la virgola, ricorsione e memoria, sono stati tradotti in venti modi ciascuno: gcc e clang, sintassi Intel e AT&T, x86 e ARM, cinque livelli di ottimizzazione. Le ottanta versioni vengono eseguite tutte, con l’uscita e il codice attesi.

**Java, forma osservata.** 2.338 programmi pubblici che un JDK traduce sono stati preparati per essere seguiti e tradotti di nuovo, senza eseguirli: il compilatore accetta la forma preparata di tutti, nella versione più dettagliata.

## Difetti trovati e corretti

I più importanti, tutti presenti nella 4.0.0:

- C++: con un oggetto globale la registrazione finiva prima di `main`; con un `#include` di un altro sistema dentro `#ifdef` il programma non veniva seguito.
- Java: bastavano un metodo vuoto, un array a tre dimensioni, una variabile di nome `to` o un commento dopo `return` per perdere il disegno. `Files.createDirectory` e `Files.createFile` non si traducevano, una cartella svuotata non si poteva cancellare, `new RuntimeException(causa)` perdeva il messaggio, un `Timer` non partiva.
- Python: `asyncio.run` non funzionava; `range(10**12)` in una variabile fermava la registrazione.
- R: un testo `NA` interrompeva il racconto, `write.csv` perdeva l’uscita.
- Assembly: la virgola mobile, le macro e le funzioni della libreria C non c’erano; i dati scritti dopo una sezione `.bss` stavano in un ordine diverso da quello del linker.

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 252 test Node superati. Fra i nuovi: macro, file inclusi e testi costruiti per non finire; programmi C tradotti da gcc e clang; ordine delle sezioni; classi aggiunte a Java. |
| Confronto con l’esecuzione ordinaria | `tests/execution.py`: Python 279 programmi e 18.939 passaggi; C++ 218 e 20.890; Java 211 e 19.947; R 218 e 7.065; assembly x86 144 e 17.719; assembly ARM 145 e 15.251. Stesso esito e stesso testo con e senza osservazione. |
| Lezioni ed esempi | `tests/lessons.py`: 790 esecuzioni in Python, C++, Java e nei due assembly, 82 soluzioni e 192 risposte da respingere. Gli esempi di R sono in `tests/execution.py`. |
| Numeri con la virgola, x86 | 540 casi calcolati da un processore reale, in `tests/fixtures/x86-points.json`: nessuna differenza. |
| Istruzioni ARM | Circa 170.000 istruzioni con valori casuali confrontate con Keystone e Unicorn: nessuna differenza. Altri 700 casi per le conversioni che lasciano l’intero in un registro d o s. |
| Eccezioni di Java | `tests/java_real.py`: 106 esecuzioni di programmi generati a caso, confrontate con un JDK 21 nella forma ordinaria e in quella osservata: nessuna differenza. Altri programmi della stessa prova mostrano il difetto descritto fra i limiti. |
| Classi aggiunte a Java | Programmi con gruppi di thread, impronte, file, `Scanner`, radici di `BigDecimal`: stessa uscita di un JDK 21. |
| Accessibilità | axe-core sulle schermate dei laboratori, da computer e da telefono: nessuna violazione. Prova eseguita fuori dal repository. |
| Chromium, motori reali | Le quindici suite di `python3 tools/check.py --browser` superate. |
| Integrità | SHA-256 di tutti i file e SRI delle risorse locali rigenerati e verificati. I file di `vendor/` sono invariati. |

## Limiti noti

- **Assembly.** Non si eseguono i programmi a 32 bit, quelli per Windows, DOS e macOS, quelli scritti per MASM e FASM, le istruzioni x87 e AVX e, su ARM, quelle che lavorano su più numeri insieme.
- **Java.** Mancano le finestre grafiche, i processi, la rete, la serializzazione e la reflection completa. I thread si alternano quando uno aspetta: il sistema non li interrompe a metà di un calcolo, quindi una corsa critica si vede soltanto dove il programma cede il passo. Prove con programmi generati a caso, dove molte eccezioni e molti `finally` stanno uno dentro l’altro, mostrano di rado una variabile locale con il valore precedente.
- **C++.** Nessun thread. Le librerie esterne, come Boost, non sono comprese.
- **Python e R.** I pacchetti con parti native che Pyodide e webR non hanno non sono disponibili. `threading` non può creare thread.
- **Registrazione.** Si ferma dopo 2.000 passaggi e continua a richiesta.
- Una pagina dello stesso dominio `marzione00.github.io` può leggere e modificare i progetti salvati nel browser. Li separa soltanto un dominio dedicato.
- Restano gli altri limiti descritti nella [4.0.0](REPORT-4.0.0.md).

## Non verificati

- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo.

Il protocollo per le prove manuali è in [COLLAUDO.md](COLLAUDO.md). Risultati storici: [4.0.0](REPORT-4.0.0.md), [3.8.1](REPORT-3.8.1.md), [3.8.0](REPORT-3.8.0.md), [3.7.0](REPORT-3.7.0.md), [3.6.0](REPORT-3.6.0.md), [3.5.0](REPORT-3.5.0.md), [3.4.0](REPORT-3.4.0.md), [3.3.0](REPORT-3.3.0.md), [3.2.0](REPORT-3.2.0.md), [3.1.0](REPORT-3.1.0.md), [3.0.0](REPORT-3.0.0.md), [2.3.3](REPORT-2.3.3.md), [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
