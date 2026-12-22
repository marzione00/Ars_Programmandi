# 3.3.0 · Stato delle verifiche

Verifica del 22 dicembre 2026. La versione dà al progetto il nome **Ars Programmandi**, un marchio, la pagina `crediti.html` e una sola licenza, CC BY-NC-SA 4.0. Nel laboratorio di assembly ogni fase del ciclo di von Neumann ha un colore proprio. Le altre funzioni sono quelle della [3.2.0](REPORT-3.2.0.md).

## Che cosa cambia

- Nome, titolo delle schede del browser, icone, piè di pagina, messaggi di R, archivi scaricati e documentazione usano lo stesso nome. Le attribuzioni a SistemiLab e a GeoStat Lab si trovano in `crediti.html`, `LICENSE.md` e `NOTICE.md`.
- `LICENSE` contiene il testo di CC BY-NC-SA 4.0 al posto della licenza MIT. La cartella `LICENSES/` è stata tolta. Le licenze dei motori in `vendor/` sono invariate.
- Le fasi Fetch, Decode, Execute, Memory, Write back e PC hanno colori distinti nei nomi, nei percorsi e nei componenti. La distanza fra i colori è stata calcolata anche simulando deuteranopia e protanopia; il nome della fase resta sempre scritto. A istruzione conclusa il disegno conserva i percorsi di tutte le fasi, e quelle non usate restano tratteggiate.
- Restano con il nome originario i formati degli archivi (`Lab_R`), i database e le cache del browser, perché i lavori salvati con le versioni precedenti si aprano ancora.

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 169 test Node superati. Uno controlla che pagine, manifesto e licenze usino un solo nome e una sola licenza. |
| Chromium, motori reali | Le tredici suite di `python3 tools/check.py --browser` superate, compreso l’aggiornamento dalla 3.2.0 con le bozze conservate. |
| Integrità | SHA-256 di tutti i file e SRI delle risorse locali rigenerati e verificati. `vendor/` invariato. |

## Non verificati

- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo.
- Chi ha installato il sito come applicazione vede nome e icona nuovi quando il browser aggiorna il manifesto.

Il protocollo per le prove manuali è in [COLLAUDO.md](COLLAUDO.md). Risultati storici: [3.2.0](REPORT-3.2.0.md), [3.1.0](REPORT-3.1.0.md), [3.0.0](REPORT-3.0.0.md), [2.3.3](REPORT-2.3.3.md), [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
