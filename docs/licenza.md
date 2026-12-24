# Licenza di Ars Programmandi

Ars Programmandi, © 2026 Marzio De Corato.

Testi, lezioni, esempi, esercizi, soluzioni, disegni, documentazione e codice originale sono distribuiti con licenza **Creative Commons Attribuzione – Non commerciale – Condividi allo stesso modo 4.0 Internazionale (CC BY-NC-SA 4.0)**.

- [Sintesi in italiano](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.it)
- [Testo legale in italiano](https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode.it)
- Il testo legale in inglese è riportato per intero in [LICENSE](../LICENSE).

La licenza consente di riprodurre, distribuire e modificare il materiale a queste condizioni: citazione dell’autore, con l’indicazione della licenza e delle modifiche; esclusione degli usi commerciali; distribuzione delle opere derivate con la stessa licenza.

Un uso didattico, anche in una scuola o in un’università, è permesso quando non è rivolto a un vantaggio commerciale. Per vendere i materiali, inserirli in un corso o in un servizio a pagamento, o distribuirli con una licenza diversa serve il permesso dell’autore.

## Come è organizzata

| File | Contenuto |
|---|---|
| [LICENSE](../LICENSE) | testo legale della licenza principale |
| `docs/licenza.md` | questa pagina: ambito, condizioni e casi particolari |
| [REUSE.toml](../REUSE.toml) | licenza e titolare di ogni file, secondo la [specifica REUSE](https://reuse.software) |
| [LICENSES/](../LICENSES) | testi completi di tutte le licenze presenti nella repository |
| [componenti-di-terzi.md](componenti-di-terzi.md) | provenienza, versioni e modifiche dei componenti di terzi |
| [CITATION.cff](../CITATION.cff) | dati per la citazione |

La stessa sintesi si legge nel sito, alla pagina [Licenza e crediti](https://marzione00.github.io/Ars_Programmandi/crediti.html).

## Attribuzione

- In un testo: «Ars Programmandi, di Marzio De Corato, <https://marzione00.github.io/Ars_Programmandi/>, licenza CC BY-NC-SA 4.0».
- In un programma che riprende un esempio: un commento con «Da Ars Programmandi, di Marzio De Corato, CC BY-NC-SA 4.0» e l’indicazione delle modifiche.

## Materiali ripresi

I simboli in `site/assets/images/symbols.svg` e lo sfondo in `site/assets/common/background.js` provengono da SistemiLab, di Marzio De Corato e Danilo Bruschi, e conservano la licenza CC BY-NC-SA 4.0. La struttura del laboratorio di R deriva da GeoStat Lab, di Marzio De Corato, e fa parte di Ars Programmandi con la stessa licenza.

## Componenti di terzi

webR, R, Pyodide, Python, NumPy, Clang, LLVM, javac, TeaVM, i pacchetti e gli altri componenti in `site/vendor/` seguono le licenze dei rispettivi titolari, come i caratteri in `site/assets/fonts/`. La licenza CC BY-NC-SA 4.0 non si applica a queste opere e non ne limita i diritti. I binari della distribuzione webR inclusa sono distribuiti sotto GNU GPL versione 3. Gli avvisi e i riferimenti ai sorgenti sono in [Componenti di terzi](componenti-di-terzi.md) e nel [testo di licenza della distribuzione webR](../site/vendor/notices/webR-LICENSE.txt).

Per i pacchetti R installati separatamente vale la licenza dichiarata da ciascun pacchetto.

## Lavori degli utenti

File, dati, programmi e notebook creati o caricati dagli utenti conservano le condizioni scelte dai rispettivi titolari. La licenza riguarda soltanto le parti di Ars Programmandi eventualmente riutilizzate in tali lavori.

## Versioni precedenti

Fino alla versione 3.2.0 il progetto si chiamava Lab_R, poi GeoStat Lab · Laboratori. La repository conteneva un file `LICENSE` con la licenza MIT, mentre `LICENSE.md` dichiarava PolyForm Noncommercial 1.0.0 per il codice e CC BY-NC-SA 4.0 per i testi. Dalla versione 3.3.0 la licenza è una sola, indicata in questa pagina.
