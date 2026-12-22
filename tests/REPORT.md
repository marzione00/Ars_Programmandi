# 3.8.0 · Stato delle verifiche

Verifica del 22 dicembre 2026. La versione mostra, per qualunque programma e in tutti e cinque i linguaggi, che cosa accade sotto le righe: traduzione, istruzioni, bit, cache, sistema operativo. Aggiunge un percorso di sette lezioni sul funzionamento di un calcolatore. Le altre funzioni sono quelle della [3.7.0](REPORT-3.7.0.md).

## Che cosa cambia

- **Script e programmi.** Una fascia sopra il disegno segue la strada di ogni riga. In Python e in R l’interprete la prende, la interpreta e la esegue; in C++, Java e assembly il compilatore ha già finito prima della partenza e lavorano soltanto le istruzioni prodotte.
- **Guarda anche.** Sei viste ricavate dal passaggio in corso: il motivo di ogni fase; le istruzioni prodotte dalla riga (bytecode di Python, Java e R, WebAssembly per C++, byte x86-64); un valore bit per bit; il percorso dei dati fra L1, L2, L3 e RAM; le chiamate di sistema e le eccezioni; il conto del lavoro.
- **Come funziona un calcolatore.** Sette lezioni comuni, con esempi in ciascun linguaggio, che si aprono al rallentatore con la vista adatta. Nella pagina di R si trovano nella scheda **Lezioni**.
- In assembly gli indirizzi delle istruzioni e le distanze dei salti dipendono dalla lunghezza reale del codice macchina.
- In C++ il disegno mostra da quale elemento di un array o di un contenitore arriva un valore, anche nei cicli sugli elementi.

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 196 test Node superati. Fra i nuovi: codice macchina di 65 istruzioni confrontato con quello di NASM, bit dei numeri, espulsione dai livelli della cache, chiamate di sistema, percorso delle eccezioni. |
| Codice macchina | Confronto con NASM fuori dal repository: 580 istruzioni delle lezioni, 19.147 casuali, 2.820 della prova sul processore reale, 2.217 salti. Nessuna differenza. |
| Confronto con l’esecuzione ordinaria | `tests/execution.py`: Python 107 programmi e 5.560 passaggi; C++ 92 programmi e 7.078 passaggi; Java 82 programmi e 8.201 passaggi; R 84 script e 2.928 passaggi; assembly 52 programmi e 5.443 istruzioni. Stesso esito e stesso testo con e senza osservazione. A ogni programma vengono aperte tutte le viste, con il loro movimento. |
| Lezioni | `tests/lessons.py`: tutti gli esempi, le soluzioni e le risposte da respingere dei quattro linguaggi; gli esempi di R sono in `tests/execution.py`. |
| Accessibilità | axe-core sulle viste nuove, sulle lezioni e sull’ingresso, tema scuro e chiaro, computer e telefono emulato: nessuna violazione WCAG 2.1 A e AA. |
| Chromium, motori reali | Le quattordici suite di `python3 tools/check.py --browser` superate. |
| Integrità | SHA-256 di tutti i file e SRI delle risorse locali rigenerati e verificati. `vendor/` è invariata. |

## Limiti noti

- Le cache sono in miniatura (8, 32 e 96 blocchi) perché anche un programma breve le riempia. In Python, Java e R, che non mostrano gli indirizzi, la posizione degli oggetti è ricostruita con le dimensioni usate da CPython, HotSpot e GNU R. Gli accessi compiuti dentro le funzioni di libreria non si vedono.
- Le chiamate di sistema sono quelle che lo stesso programma compirebbe su Linux; nel laboratorio il browser svolge il ruolo del kernel. L’apertura di un file si riconosce dalla riga che la chiede.
- Le istruzioni del C++ sono WebAssembly, il codice che il browser esegue; il compilatore incluso non produce x86-64.
- Il compilatore Java incluso non scrive i nomi delle variabili nel bytecode: la vista **Istruzioni** li ricava dal testo. Su 79 programmi, 1.299 nomi coincidono con quelli di `javac -g` e 8 no, in programmi con molte istruzioni sulla stessa riga; le variabili ausiliarie del compilatore e i casi dubbi restano indicati con il numero.
- Restano i limiti della registrazione descritti nella 3.7.0.

## Non verificati

- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo.

Il protocollo per le prove manuali è in [COLLAUDO.md](COLLAUDO.md). Risultati storici: [3.7.0](REPORT-3.7.0.md), [3.6.0](REPORT-3.6.0.md), [3.5.0](REPORT-3.5.0.md), [3.4.0](REPORT-3.4.0.md), [3.3.0](REPORT-3.3.0.md), [3.2.0](REPORT-3.2.0.md), [3.1.0](REPORT-3.1.0.md), [3.0.0](REPORT-3.0.0.md), [2.3.3](REPORT-2.3.3.md), [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
