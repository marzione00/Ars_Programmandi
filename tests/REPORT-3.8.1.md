# 3.8.1 · Stato delle verifiche

Verifica del 23 dicembre 2026. La versione è la revisione didattica della [3.8.0](REPORT-3.8.0.md): lezioni comuni, spiegazioni delle viste e documenti sono stati riletti e confrontati con programmi veri.

## Che cosa cambia

- **File.** La vista **Sistema operativo** segue ogni file aperto: la libreria chiede un blocco alla prima lettura, tiene nel proprio buffer ciò che si scrive e lo consegna alla chiusura. Prima mostrava soltanto l’apertura, e in Java e in C++ una lettura da file poteva apparire come lettura dalla tastiera.
- **File che non esistono.** Il kernel risponde con un numero negativo e la libreria ne fa un’eccezione del linguaggio, oppure in C++ una variabile che vale falso. Prima la vista affermava che il kernel non fosse intervenuto.
- **Java.** Si seguono un passaggio alla volta anche i metodi che contengono `return` dentro un `try` con risorse. Prima il laboratorio li eseguiva in modo ordinario, senza disegno.
- **Lezioni comuni.** Corretti: il buffer dell’uscita, diverso in Python, C++, Java e R; la divisione per zero, che ferma un processore x86-64 e su ARM dà 0; i byte di UTF-8 per alfabeti come il greco; la cifra implicita della mantissa; l’errore di Java quando manca una classe; la posizione dell’indirizzo di ritorno rispetto a `rbp`; le righe più frequenti nella vista **Lavoro**; la differenza fra chi traduce un testo e chi lo interpreta.
- **Spiegazioni.** La vista **Perché** indica gli stessi duecento cicli per la RAM della vista **Cache** e rimanda alla lezione sui livelli della memoria quando parla di indirizzi e di dati vicini.

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 197 test Node superati. Fra i nuovi: apertura, lettura, scrittura e chiusura dei file. |
| Chiamate di sistema | Sequenze confrontate fuori dal repository con `strace` su Linux x86-64, per programmi in Python, C++ e Java che scrivono e rileggono file: stesso ordine di aperture, letture, scritture e chiusure, con le semplificazioni indicate sotto. |
| Buffer dell’uscita | Misurato su un terminale: Python e C++ consegnano il testo alla fine della riga, Java alla fine di ogni istruzione. |
| Confronto con l’esecuzione ordinaria | `tests/execution.py`: Python 108 programmi e 5.594 passaggi; C++ 93 programmi e 7.101 passaggi; Java 83 programmi e 8.244 passaggi; R 84 script e 2.928 passaggi; assembly 52 programmi e 5.443 istruzioni. Stesso esito e stesso testo con e senza osservazione. A ogni programma vengono aperte tutte le viste, con il loro movimento. |
| Lezioni | `tests/lessons.py`: tutti gli esempi, le soluzioni e le risposte da respingere dei quattro linguaggi; gli esempi di R sono in `tests/execution.py`. |
| Chromium, motori reali | Le quattordici suite di `python3 tools/check.py --browser` superate. |
| Integrità | SHA-256 di tutti i file e SRI delle risorse locali rigenerati e verificati. `vendor/` è invariata. |

## Limiti noti

- Un file si riconosce dalla variabile che lo contiene. Quando passa a una funzione con un altro nome la vista ne mostra apertura e chiusura; letture e scritture compiute là dentro possono mancare.
- Le chiamate di sistema sono semplificate: un programma vero ne compie altre per preparare la memoria e le librerie, legge fino a ricevere zero byte e in Python può dividere una stampa in più scritture. Il comportamento di R sul terminale non è stato misurato.
- Il compilatore Java incluso non traduce un `try` con due risorse che contiene `return` ed è seguito da `catch`: compare un messaggio che invita a semplificare. Il problema non si presenta se il risultato va in una variabile e `return` sta dopo il `try`.
- Restano i limiti descritti nella 3.8.0.

## Non verificati

- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo.

Il protocollo per le prove manuali è in [COLLAUDO.md](COLLAUDO.md). Risultati storici: [3.8.0](REPORT-3.8.0.md), [3.7.0](REPORT-3.7.0.md), [3.6.0](REPORT-3.6.0.md), [3.5.0](REPORT-3.5.0.md), [3.4.0](REPORT-3.4.0.md), [3.3.0](REPORT-3.3.0.md), [3.2.0](REPORT-3.2.0.md), [3.1.0](REPORT-3.1.0.md), [3.0.0](REPORT-3.0.0.md), [2.3.3](REPORT-2.3.3.md), [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
