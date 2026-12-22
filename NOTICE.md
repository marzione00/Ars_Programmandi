# Provenienza e licenze

## Aspetto

Dalla versione 3.0.0 l’aspetto segue **SistemiLab**, il sito del corso di architettura dei sistemi di Marzio De Corato e Danilo Bruschi, 2026, <https://github.com/marzione00/Archittetura_PUB_>. Colori, forme e caratteri sono ripresi in `assets/theme.css`, `assets/entry.css`, `assets/lab/lab.css`, `assets/workbench.css` e `assets/workspace.css`. Due file sono copie, distribuite con licenza [CC BY-NC-SA 4.0](LICENSES/CC-BY-NC-SA-4.0.txt) come l’originale:

- `assets/symbols.svg`, 25 simboli di `sl/js/simboli.js`, con gli stili riscritti come attributi;
- `assets/background.js`, da `sl/js/sfondo.js`, con il rinvio al foglio di stile aggiornato.

I caratteri in `assets/fonts/` (Chakra Petch, IBM Plex Sans, IBM Plex Mono) sono distribuiti con licenza SIL Open Font License 1.1; i testi si trovano nella stessa cartella.

La struttura del laboratorio di R deriva da **GeoStat Lab**, Marzio De Corato, 2026, <https://github.com/marzione00/Lab_Geo>, in particolare `src/code-terminal.css`, `src/solution-terminal.css` e `src/space.css`. Adattamenti: editor modificabile, toolbar, pannelli indipendenti, colori e stati, layout touch, rimozione dell'animazione planetaria.

> Required Notice: Copyright 2026 Marzio De Corato (https://github.com/marzione00/Lab_Geo)

Le porzioni di codice derivate da GeoStat Lab mantengono la [PolyForm Noncommercial License 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.txt). Il progetto di origine distribuisce i propri materiali didattici con [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Da GeoStat Lab non sono stati copiati materiali delle lezioni, immagini, texture o font. La repository distribuisce il codice originale di Lab_R sotto PolyForm Noncommercial 1.0.0 e i suoi materiali didattici originali sotto CC BY-NC-SA 4.0. L’ambito di ciascuna licenza è descritto in [LICENSE.md](LICENSE.md).

## Motori

| Cartella | Contenuto | Licenza |
|---|---|---|
| `vendor/webr/` | webR 0.6.0, R 4.6.0 | GNU GPL 3, licenze di R |
| [`vendor/pyodide/`](vendor/pyodide/README.md) | Pyodide 314.0.8, Python 3.14.2, NumPy 2.6.0rc1 | MPL 2.0, PSF, BSD |
| [`vendor/clang/`](vendor/clang/README.md) | Clang e LLD 22, libc++ | Apache 2.0 con eccezioni LLVM, MIT per la libreria C |
| [`vendor/java/`](vendor/java/README.md) | javac 25, TeaVM 0.14.1 | GNU GPL 2 con Classpath Exception, Apache 2.0 |

Il simulatore x86-64 in `assets/lab/x86/` è codice originale del laboratorio.

Il motore webR e R sono inclusi nella directory `vendor/webr/`. La versione webR 0.6.0 contiene R 4.6.0 per WebAssembly. Il testo delle licenze distribuito dal progetto webR e le copie di AUTHORS, COPYING e COPYRIGHTS della distribuzione R sono in `vendor/notices/`. I pacchetti aggiunti dall’utente mantengono le licenze indicate nei loro file DESCRIPTION.

Distribuzione e sorgenti upstream:

- [webR 0.6.0, archivio ufficiale](https://github.com/r-wasm/webr/releases/tag/v0.6.0)
- [Sorgenti webR, ricette di build e patch della versione inclusa](https://github.com/r-wasm/webr/tree/v0.6.0)
- [Sorgenti R 4.6.0](https://cran.r-project.org/src/base/R-4/R-4.6.0.tar.gz)
