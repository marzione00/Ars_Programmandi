# 3.1.0 · Stato delle verifiche

Verifica del 22 dicembre 2026. La versione corregge 74 difetti trovati usando in modo sistematico la [3.0.0](REPORT-3.0.0.md) pubblicata. Ogni difetto è stato riprodotto prima della correzione e ripetuto dopo.

## Correzioni

| Gruppo | Che cosa cambia |
|---|---|
| Lavoro conservato (4) | Aprire due esempi, eliminare da programma il file aperto, creare `./programma.py` e ricaricare subito dopo una modifica non sostituiscono e non cancellano più il testo dello studente. |
| Java (11) | `printf` e `String.format`, arrotondamenti, `Locale`, `Random` con ingresso, `Thread.sleep`, divisione costante per zero, `File`, `PrintWriter`, `StringJoiner`, `split("")`, `println(char[])`, eccezioni nate nella libreria e tutte le forme di `main` seguono il JDK. |
| C++ (4) | I distruttori non vengono eseguiti durante l’attesa di un valore o con `exit()`; `main(` in un commento non esclude un file; la domanda scritta con `printf` compare prima della risposta; la spiegazione distingue la ricorsione senza fine da quella troppo profonda per il browser. |
| Python (7) | L’ingresso conserva i numeri casuali, le variabili della console e le cartelle; `except:` senza tipo non intercetta la richiesta; `__getattr__`, `sys.stdout` e file lasciati aperti non alterano il risultato. |
| R (4) | Un grafico cresce un’istruzione alla volta; `par()` e `pdf()` valgono fino alla loro chiusura; l’uscita lunga conserva l’inizio e la fine; il notebook conserva le figure; un pacchetto inesistente ferma il programma. |
| Assembly e parti comuni (6) | Etichetta `.zero`, modifica del testo durante l’attesa, punto di arresto sulla prima istruzione, cambio di file durante l’avvio, ingresso separato per programma, **Ferma** durante il primo avvio. |
| Blocchi e attese (5) | `__str__` ricorsivo, `std::println` (da 64 a 4 secondi nella macchina di prova), uscita ed errori alternati, 2.000 scritture in assembly, rientro di 300 righe. |
| Esercizi (7) | Tre controlli più severi, tre regole meno rigide, verifica indipendente dai punti di arresto. |
| Spiegazioni (11) | Riga e file corretti; gli errori vengono distinti dal testo stampato; messaggi per `main` assente, `std::` mancante, virgolette non chiuse, virgola mancante, `int 0x80`; accettati `len: equ`, `~` e `%define`. |
| Interfaccia (15) | Finestre basse e telefono orizzontale, **Ferma** accanto al risultato, uscita che segue il programma, collegamento alla riga nel file giusto, nuovi file nella cartella dell’esercizio, seconda scheda che riprende il salvataggio, uso senza rete, primo comando di R su dominio condiviso, console visibile a 1366×768, conteggio dei grafici, nomi delle righe, graffe riallineate. |

Durante le prove sono stati corretti altri due difetti: la console di Python riprendeva il cursore dopo che l’utente era passato all’editor; Ctrl+Invio premuto più volte in rapida successione perdeva istruzioni di R.

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 166 test Node superati. |
| Chromium, motori reali | Chrome for Testing 158. Le tredici suite di `python3 tools/check.py --browser` superate; due sono nuove. |
| `tests/navigation.py` | Otto gruppi: lavoro conservato, esecuzione, un gruppo per linguaggio, schermi, uso senza rete. |
| `tests/workbench.py` | Laboratorio di R: grafici, uscita, pacchetti, tabelle, notebook, scrittura, primo comando su dominio condiviso. |
| `tests/lessons.py` | 35 lezioni: 115 esempi danno l’uscita scritta nel testo, 66 soluzioni sono accettate, 153 risposte sbagliate o incomplete sono respinte. |
| WebKitGTK 2.52.6, famiglia di Safari | `tests/languages_webkit.py`, facoltativo: le stesse 35 lezioni, l’ingresso dalla tastiera e l’arresto di un programma senza fine, con gli stessi esiti. |
| Integrità | SHA-256 di tutti i file e SRI delle 19 risorse locali rigenerati e verificati. `vendor/webr/` invariato. |

## Confronti con strumenti esterni

- **Java.** Formattazione, arrotondamenti, lettura di numeri e `split` confrontati con la JVM 21 su 868.463 casi: 12 differenze, relative a caratteri Unicode non validi in `%c`, a `% f` di un infinito e a messaggi di eccezione. Su 30 programmi realistici 26 danno la stessa uscita; negli altri cambiano l’ordine di `HashMap`, il testo di `Optional` e quello di un’eccezione sugli `enum`.
- **C++.** `lab-runtime.o` pubblicato con la 3.0.0 è stato ricostruito dai sorgenti con esito identico prima della modifica.

## Limiti che restano

- Una ricorsione corretta di molte migliaia di livelli in C++ viene interrotta dal browser; il messaggio lo spiega.
- L’autovalutazione di R controlla il valore dell’oggetto, quindi accetta un risultato scritto a mano.
- La verifica degli esercizi di assembly non controlla l’intera convenzione di chiamata.

## Non verificati

- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo, connessioni lente.
- Lo scaricamento dei pacchetti di Python da jsDelivr e dei pacchetti di R da `repo.r-wasm.org`: l’ambiente di prova non li raggiunge. Per R è verificato il percorso con un repository locale.

Il protocollo per le prove manuali è in [COLLAUDO.md](COLLAUDO.md). Risultati storici: [3.0.0](REPORT-3.0.0.md), [2.3.3](REPORT-2.3.3.md), [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
