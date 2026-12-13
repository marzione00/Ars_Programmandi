# Lab_R 2.2.0 · Stato delle verifiche

Verifica del 12 dicembre 2026. La revisione aggiunge al notebook la lettura, l’esecuzione e la scrittura di documenti R Markdown e Quarto e conserva il comportamento della 2.1.0.

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 104 test Node superati: i 69 precedenti e 35 nuovi (17 sul formato dei documenti, 9 sull’anteprima Markdown, 7 sul flusso del notebook, 2 sulla validazione e sul report). |
| Andata e ritorno | Tre documenti di prova (`tests/fixtures/`) in quattro varianti ciascuno (LF, CRLF, BOM, fine riga misti) e 2000 documenti generati: lettura e scrittura restituiscono lo stesso testo, byte per byte, anche dopo validazione e salvataggio JSON. |
| Anteprima Markdown | 4000 ingressi casuali e 13 ingressi ostili da circa 50.000 caratteri: markup sempre bilanciato, solo elementi dell’elenco ammesso, testo sempre con escape, tempi limitati. |
| Browser, R reale | Chrome for Testing 158.0.8127.107 headless su Linux, Playwright 1.63.0, R 4.6.0 / webR 0.6.0 inclusi. `tests/notebook_rmd.py`: 15 verifiche superate (apertura, download identico, esecuzione con figure, report HTML, modifica di chunk e intestazioni, scorciatoie, salvataggio nel progetto con MD5 letto da R, ricarica, Quarto, CRLF, pacchetto mancante). Superate anche `ui_regressions.py` (5), `runtime.test.py` (3) e `project_restore.test.py` (3). |
| Browser, R simulato | `tests/browser.test.py`: 26 scenari superati, comprese le verifiche CSP. La suite non partiva dalla 2.1.0 per una collisione di nomi tra `workspace.mjs` e `app.mjs` nel pacchetto di prova; l’harness ora isola i moduli. |
| Integrità | SHA-256 di tutti i file e SRI delle tre risorse locali rigenerati e verificati. CSS originale, marchio, icone e manifesto PWA invariati. |
| Pacchetti dalla rete | NON verificato. L’ambiente di prova non raggiunge `repo.r-wasm.org`: la proposta di download di un pacchetto mancante è stata provata fino al fallimento pulito, non fino all’installazione. Resta da confermare sul sito pubblicato che `knitr` sia disponibile e che il chunk `setup` tipico di RStudio venga rieseguito dopo il download. |
| RStudio | NON verificato in questa revisione. I file prodotti non sono stati aperti in RStudio Desktop; per i documenti non modificati la compatibilità discende dall’identità del testo. |
| Dispositivi e altri browser | NON verificati: Safari, Firefox, iPad e tablet Android reali, selezione di file `.Rmd` dal selettore di iPadOS, sito pubblicato. |

Le prove Node con DOM e R simulati verificano il comportamento delle funzioni, non il rendering. Le prove nel browser usano Chromium su un’origine locale.

Comandi: `python3 tools/check.py`; suite Chromium: `python3 tools/check.py --browser`.

Risultati storici: [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
