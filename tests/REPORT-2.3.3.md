# Lab_R 2.3.3 · Stato delle verifiche

Verifica del 22 dicembre 2026. La revisione contiene soltanto correzioni: nessuna funzione nuova del laboratorio, motore R e confinamento invariati.

## Perdite di lavoro corrette

Ogni caso è stato riprodotto sulla 2.3.2 con due script indipendenti prima della correzione. La colonna a destra indica il controllo che lo ripete a ogni verifica.

| Difetto nella 2.3.2 | Correzione | Controllo |
|---|---|---|
| Due schede sullo stesso progetto: un comando nella prima rimuoveva i file salvati dalla seconda. | Salva una sola scheda (Web Locks). Le altre lo segnalano e possono subentrare: la prima scrive ciò che ha in sospeso, la seconda si ricarica con l’ultima copia. | `work_kept.py`, `two_tabs` |
| Il tasto Tab con del testo selezionato lo cancellava e Ctrl+Z non lo recuperava. L’annullamento si fermava anche alle parentesi inserite in automatico e a «Sostituisci tutto». | Tab e Maiusc+Tab spostano le righe; ogni modifica passa dalla cronologia di annullamento del browser. | `work_kept.py`, `editor` |
| Una funzione dell’utente con il nome di una di R (`paste`, `c`, `lapply`) interrompeva l’aggiornamento dei pannelli e il salvataggio dei file, mentre l’indicatore restava su «Salvato nel browser». | Il codice interno non passa dai nomi definiti dall’utente; ogni pannello si aggiorna per conto proprio. | `work_kept.py`, `names_and_sizes` |
| Un solo file oltre 32 MiB impediva il salvataggio di tutti gli altri. | Il file è segnalato accanto all’editor e nella console, gli altri vengono salvati. | `work_kept.py`, `names_and_sizes` |
| Il testo scritto in una cella mentre il notebook era in esecuzione andava perso alla fine di ogni blocco. | I risultati si scrivono nelle celle già presenti, che non vengono più ricostruite. | `work_kept.py`, `notebook` |
| Caricando la nuova edizione di una lezione si rileggeva soltanto il primo documento: una scheda aperta con il testo vecchio, salvata in seguito, sovrascriveva il nuovo. | Si rileggono tutti i documenti sostituiti e già aperti. | `work_kept.py`, `notebook` |

## Altre correzioni

- Ctrl/⌘+Invio esegue l’istruzione intera e passa alla successiva, anche se più in basso il codice contiene un errore. L’istruzione è individuata dal parser di R, senza valutare il codice: 21 casi provati (pipe, catene ggplot2 con commenti, funzioni, `if`/`else`, stringhe su più righe, parentesi mai chiuse, 1600 righe).
- `q()` e `quit()` restituiscono un errore che rimanda a «Reset sessione»; prima lasciavano la pagina con un motore spento e l’indicazione «R / ATTIVO».
- `readline()`, `menu()`, `scan()` e `readLines()` da tastiera non possono attendere una risposta: ora il laboratorio lo spiega.
- `?mean` e `help(mean)` aprono la documentazione, senza i caratteri di controllo che comparivano nei titoli.
- Errori e avvisi si riconoscono dal testo («Errore:», «Avviso:») e non soltanto dal colore. Nei notebook l’errore è l’ultima riga e non viene più tagliato.
- Sul telefono il primo comando avvia R, esegue lo script e porta ai risultati.
- Dalla tastiera si esce dall’editor con Esc e poi Tab; il fuoco resta sul comando appena usato; il pulsante Notebook non è più dichiarato fra le schede dei risultati.
- Dopo un comando si rileggono dal motore soltanto i file cambiati.

## Verifiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 145 test Node superati con Node 22 e con Node 20, versione presente nei runner di GitHub. Sei sono nuovi (`tests/editing.test.mjs`). |
| Chromium, R reale | Chrome for Testing 158, Playwright 1.63. Le nove suite di `python3 tools/check.py --browser` superate: 92 controlli complessivi, dieci dei quali in `tests/work_kept.py`. |
| Integrità | SHA-256 di tutti i file e SRI delle quattro risorse locali rigenerati e verificati. `vendor/webr/` invariato. |
| GitHub Actions | `.github/workflows/verifica.yml` esegue i test Node e il controllo dell’integrità; `actions/checkout` è fissata al commit della versione 7.0.1. |

NON verificati: telefoni e tablet reali, Safari, Firefox, lettori di schermo reali, i pacchetti del repository webR sotto confinamento, il sito pubblicato.

Versione successiva: [3.0.0](REPORT.md). Risultati storici: [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
