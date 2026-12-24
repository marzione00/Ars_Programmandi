# 3.6.0 · Stato delle verifiche

Verifica del 22 dicembre 2026. La versione rende visibile l’esecuzione degli script di R. Le altre funzioni sono quelle della [3.5.0](REPORT-3.5.0.md).

## Che cosa cambia

- **Al rallentatore**, nella pagina di R, esegue lo script o la parte selezionata e apre la scheda **Passo passo**: disegno, frasi, barra del tempo, **Passo**, **Indietro**, **Inizio**, **Fine**, riga evidenziata nell’editor.
- Il banco mostra le operazioni su interi vettori con gli operandi uno sopra l’altro: elementi ripetuti dal riciclo, elementi scartati da un filtro, riassunti in un solo valore. Sotto ci sono l’ambiente globale, gli ambienti delle funzioni in corso, vettori, liste, matrici e tabelle con le frecce dei nomi.
- Lo script viene eseguito una volta sola, nell’ambiente di lavoro della sessione. Console, grafici, oggetti e salvataggio restano quelli di un’esecuzione ordinaria; muoversi nel tempo non riesegue nulla.
- I valori intermedi vengono ricalcolati su copie, soltanto per le operazioni prive di effetti (operatori, indici, funzioni come `mean` o `length`). Le funzioni definite dallo script vengono seguite in una copia creata al momento della chiamata; quelle conservate nell’ambiente di lavoro restano intatte. Un argomento non ancora calcolato compare come `…` e non viene anticipato.
- Fra gli esempi si aggiunge «Vettori, filtri e tabelle».

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 181 test Node superati. |
| Confronto con l’esecuzione ordinaria | `tests/execution.py`: R 69 script e 2.809 passaggi, con la stessa console, le stesse variabili, gli stessi numeri casuali e lo stesso numero di grafici; C++ 77 programmi e 6.076 passaggi; Python 91 programmi e 5.409 passaggi. Fra gli script di R: argomenti pigri con effetti, ricorsione senza fine, condizioni, classi S3, S4 e di riferimento, `sink`, modelli, grafici. |
| Chromium, motori reali | Le quattordici suite di `python3 tools/check.py --browser` superate. |
| Integrità | SHA-256 di tutti i file e SRI delle risorse locali rigenerati e verificati. `vendor/` invariato. |

## Limiti noti

- La registrazione si ferma dopo 1000 passaggi o 12 secondi; lo script prosegue fino alla fine senza registrazione.
- Vengono seguite le chiamate dirette alle funzioni definite nello stesso script, fino a dodici una dentro l’altra. Le funzioni date a `sapply` o `lapply`, quelle dei pacchetti e quelle che esaminano la propria chiamata (`match.call`, `substitute`, `on.exit`) vengono eseguite in un passaggio solo.
- Una chiamata dentro una funzione che legge il testo dei suoi argomenti, per esempio `data.frame(f(x))` o `subset`, non viene seguita all’interno.
- I messaggi di R sono in inglese.

## Non verificati

- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo.

Il protocollo per le prove manuali è in [COLLAUDO.md](COLLAUDO.md). Risultati storici: [3.5.0](REPORT-3.5.0.md), [3.4.0](REPORT-3.4.0.md), [3.3.0](REPORT-3.3.0.md), [3.2.0](REPORT-3.2.0.md), [3.1.0](REPORT-3.1.0.md), [3.0.0](REPORT-3.0.0.md), [2.3.3](REPORT-2.3.3.md), [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
