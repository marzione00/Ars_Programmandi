# 3.7.0 · Stato delle verifiche

Verifica del 22 dicembre 2026. La versione rende visibile l’esecuzione dei programmi Java: ora tutti e cinque i linguaggi del laboratorio si possono seguire un passaggio alla volta. Le altre funzioni sono quelle della [3.6.0](REPORT-3.6.0.md).

## Che cosa cambia

- **Al rallentatore**, **Passo**, **Indietro**, **Riprendi**, barra del tempo e punti di arresto sono disponibili in Java. Il disegno mostra lo stack dei metodi e lo heap con oggetti, array e raccolte; una freccia è un riferimento. Le frasi raccontano riferimenti condivisi, costruttori, metodi scelti dalla classe dell’oggetto, eccezioni che risalgono da un metodo all’altro, oggetti che nessuna variabile raggiunge più.
- Un analizzatore sintattico (Lezer, licenza MIT, aggiunto in `vendor/java/`) dà la posizione di istruzioni ed espressioni. Le chiamate di osservazione entrano fra i caratteri del sorgente senza aggiungere righe; messaggi ed errori di compilazione sono quelli del programma originale.
- Un programma con più thread, o che non può essere preparato, viene eseguito in modo ordinario con un avviso.

## Difetti corretti

- **Eccezioni rilanciate.** Con il generatore TeaVM 0.14.1 un’eccezione lanciata dentro un blocco `catch` non raggiungeva il `try` che lo racchiude nello stesso metodo, e il programma si interrompeva. Ora viene raccolta come in un Java ordinario.
- **Cicli senza fine.** Un ciclo `while (true)` senza uscita, dentro un metodo che restituisce un valore, impediva la compilazione dell’intero programma.
- Il riquadro ridotto di una chiamata in attesa mostrava una riga sovrapposta al nome.

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 183 test Node superati. |
| Confronto con l’esecuzione ordinaria | `tests/execution.py`: Java 67 programmi e 7.236 passaggi; R 69 script e 2.809 passaggi; C++ 77 programmi e 6.076 passaggi; Python 91 programmi e 5.409 passaggi. Stesso esito e stesso testo con e senza osservazione. Fra i programmi Java: classi interne e anonime, record, interfacce sigillate, modelli nelle condizioni, generici, lambda, eccezioni, risorse chiuse da `try`, più file, ingresso dalla tastiera, `main` senza classe. |
| Eccezioni rilanciate | `tests/navigation.py`: stesse righe di OpenJDK. |
| Chromium, motori reali | Le quattordici suite di `python3 tools/check.py --browser` superate. |
| Integrità | SHA-256 di tutti i file e SRI delle risorse locali rigenerati e verificati. In `vendor/` si aggiunge `java/lezer-java.mjs`; i file già presenti sono invariati. |

## Limiti noti

- Il primo **Passo** richiede una seconda compilazione: nelle prove in Node, circa tre secondi in tutto.
- Le lambda formate da una sola espressione e i metodi della libreria vengono eseguiti in un passaggio solo; le lambda con un blocco vengono seguite.
- I testi sono scritti accanto al nome, senza una freccia verso il loro oggetto.
- Un metodo che riceve sempre e soltanto `null` interrompe il programma con `NullPointerException` anche quando un `catch` dovrebbe raccoglierla: è un limite del generatore, presente anche nell’esecuzione ordinaria.

## Non verificati

- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo.

Il protocollo per le prove manuali è in [COLLAUDO.md](COLLAUDO.md). Risultati storici: [3.6.0](REPORT-3.6.0.md), [3.5.0](REPORT-3.5.0.md), [3.4.0](REPORT-3.4.0.md), [3.3.0](REPORT-3.3.0.md), [3.2.0](REPORT-3.2.0.md), [3.1.0](REPORT-3.1.0.md), [3.0.0](REPORT-3.0.0.md), [2.3.3](REPORT-2.3.3.md), [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
