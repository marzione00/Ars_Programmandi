# 3.4.0 · Stato delle verifiche

Verifica del 22 dicembre 2026. La versione rende visibile l’esecuzione dei programmi Python, con gli stessi comandi del laboratorio di assembly. Le altre funzioni sono quelle della [3.3.0](REPORT-3.3.0.md).

## Che cosa cambia

- **Al rallentatore**, **Passo**, **Indietro**, **Riprendi** e i punti di arresto sono disponibili in Python. Il disegno mostra nomi, oggetti, chiamate in corso, espressioni con i valori del programma e schermo. Ogni fase (Legge, Valuta, Chiama, Crea, Assegna, Stampa) ha il colore della fase corrispondente del processore.
- Lo stato proviene dall’interprete: `assets/lab/engines/observe.py` aggiunge all’albero sintattico del programma gli annunci di istruzioni ed espressioni, mantenendo le posizioni del sorgente. Traceback e messaggi restano quelli di un’esecuzione ordinaria.
- La descrizione di un oggetto non chiama metodi scritti dallo studente (`__repr__`, `__len__`, `__getattr__`, `__iter__`), che potrebbero avere effetti propri.
- Si registrano 2000 passaggi per volta. Oltre quel punto il programma viene rieseguito con gli stessi valori di orologio, numeri casuali e risposte dell’utente, e la registrazione riprende.
- I comandi, i colori e i valori in movimento del disegno di assembly sono stati separati in `player.mjs` e `draw.mjs`, comuni ai due laboratori.

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 174 test Node superati, cinque dei quali sulla registrazione e sul racconto dei passaggi. |
| Confronto con l’esecuzione ordinaria | `tests/execution.py`: 91 programmi, 5409 passaggi. Stesso esito e stesso testo con e senza registrazione; ogni passaggio ha una frase, e il disegno viene costruito sullo schermo largo e sul telefono. |
| Chromium, motori reali | Le quattordici suite di `python3 tools/check.py --browser` superate. |
| Integrità | SHA-256 di tutti i file e SRI delle risorse locali rigenerati e verificati. `vendor/` invariato. |

## Limiti noti

- Una ricorsione senza fine si interrompe con lo stesso errore dopo qualche chiamata in meno, perché anche l’osservazione occupa spazio nella pila.
- Se un programma alterna `print(..., end="")` e scritture su `sys.stderr`, durante l’osservazione i due testi compaiono nell’ordine di scrittura; in un’esecuzione ordinaria il primo aspetta la fine della riga.
- Le espressioni dentro comprensioni, generatori e `lambda` compaiono con il risultato complessivo.

## Non verificati

- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo. Sotto il disegno, nomi e oggetti compaiono anche come tabelle di testo.

Il protocollo per le prove manuali è in [COLLAUDO.md](COLLAUDO.md). Risultati storici: [3.3.0](REPORT-3.3.0.md), [3.2.0](REPORT-3.2.0.md), [3.1.0](REPORT-3.1.0.md), [3.0.0](REPORT-3.0.0.md), [2.3.3](REPORT-2.3.3.md), [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
