# Provenienza e licenze di Ars Programmandi

## Aspetto

Dalla versione 3.0.0 l’aspetto segue **SistemiLab**, il sito del corso di architettura dei sistemi di Marzio De Corato e Danilo Bruschi, 2026, <https://github.com/marzione00/Archittetura_PUB_>. Colori, forme e caratteri sono ripresi in `assets/theme.css`, `assets/entry.css`, `assets/lab/lab.css`, `assets/workbench.css` e `assets/workspace.css`. Due file sono copie, distribuite con licenza [CC BY-NC-SA 4.0](LICENSE) come l’originale:

- `assets/symbols.svg`, 25 simboli di `sl/js/simboli.js`, con gli stili riscritti come attributi;
- `assets/background.js`, da `sl/js/sfondo.js`, con il rinvio al foglio di stile aggiornato.

Il marchio in `assets/mark.svg` e le icone che ne derivano sono originali.

I caratteri in `assets/fonts/` (Chakra Petch, IBM Plex Sans, IBM Plex Mono) sono distribuiti con licenza SIL Open Font License 1.1; i testi si trovano nella stessa cartella.

La struttura del laboratorio di R deriva da **GeoStat Lab**, Marzio De Corato, 2026, <https://github.com/marzione00/Lab_Geo>, in particolare `src/code-terminal.css`, `src/solution-terminal.css` e `src/space.css`. Adattamenti: editor modificabile, toolbar, pannelli indipendenti, colori e stati, layout touch, rimozione dell’animazione planetaria. Non sono stati copiati materiali delle lezioni, immagini, texture o caratteri. In Ars Programmandi queste parti sono distribuite dal loro autore con licenza CC BY-NC-SA 4.0, come il resto del progetto: l’ambito è descritto in [LICENSE.md](LICENSE.md).

## Motori

| Cartella | Contenuto | Licenza |
|---|---|---|
| `vendor/webr/` | webR 0.6.0, R 4.6.0 | GNU GPL 3, licenze di R |
| [`vendor/pyodide/`](vendor/pyodide/README.md) | Pyodide 314.0.8, Python 3.14.2, NumPy 2.6.0rc1 | MPL 2.0, PSF, BSD |
| [`vendor/clang/`](vendor/clang/README.md) | Clang e LLD 22, libc++ | Apache 2.0 con eccezioni LLVM, MIT per la libreria C |
| [`vendor/java/`](vendor/java/README.md) | javac 25, TeaVM 0.14.1, Lezer | GNU GPL 2 con Classpath Exception, Apache 2.0, MIT |

I simulatori x86-64 in `assets/lab/x86/` e AArch64 in `assets/lab/arm/` sono codice originale di Ars Programmandi.

Il motore webR e R sono inclusi nella directory `vendor/webr/`, senza la console dimostrativa della distribuzione originale (`index.html`, `repl.*` e le loro immagini). La versione webR 0.6.0 contiene R 4.6.0 per WebAssembly. Il testo delle licenze distribuito dal progetto webR e le copie di AUTHORS, COPYING e COPYRIGHTS della distribuzione R sono in `vendor/notices/`. I pacchetti aggiunti dall’utente mantengono le licenze indicate nei loro file DESCRIPTION.

Distribuzione e sorgenti upstream:

- [webR 0.6.0, archivio ufficiale](https://github.com/r-wasm/webr/releases/tag/v0.6.0)
- [Sorgenti webR, ricette di build e patch della versione inclusa](https://github.com/r-wasm/webr/tree/v0.6.0)
- [Sorgenti R 4.6.0](https://cran.r-project.org/src/base/R-4/R-4.6.0.tar.gz)
