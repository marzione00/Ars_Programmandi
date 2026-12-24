# Ars Programmandi 5.0.1

**Sito: <https://marzione00.github.io/Ars_Programmandi/>** · **In English: <https://marzione00.github.io/Ars_Programmandi/en/>**

Laboratorio per imparare a programmare e per lavorare direttamente nel browser, su computer, tablet e telefono, in **R, Python, C++, Java, assembly x86 e assembly ARM**. La pagina iniziale chiede quale linguaggio usare. I programmi vengono eseguiti sul dispositivo: non servono account, installazioni o server di calcolo. Il sito è in italiano e in inglese: pagine, lezioni, programmi e commenti.

*Ars Programmandi is a laboratory for learning to program in the browser, in R, Python, C++, Java, x86 assembly and ARM assembly. The whole site is available in Italian and in English: pages, lessons, programs and comments. The documents of the project are in Italian.*

| Linguaggio | Pagina | Motore | Primo avvio |
|---|---|---|---|
| R | `lab.html?linguaggio=r` e, per notebook e progetti, `r.html` | webR 0.6.0, R 4.6.0 | circa 26 MB |
| Python | `lab.html?linguaggio=python` | Pyodide 314.0.8, Python 3.14.2, NumPy | circa 14 MB |
| C++ | `lab.html?linguaggio=cpp` | Clang 22, standard C++23 | circa 40 MB |
| Java | `lab.html?linguaggio=java` | javac 25 e TeaVM 0.14.1 | circa 9 MB |
| Assembly x86-64 | `lab.html?linguaggio=assembly` | simulatore del laboratorio | nessuno |
| Assembly ARM (AArch64) | `lab.html?linguaggio=arm` | simulatore del laboratorio | nessuno |

- **Lezioni.** 53 lezioni sui linguaggi con 102 esercizi, ventuno su «Come funziona un calcolatore», otto sul «Codice sicuro».
- **Esempi.** 653 programmi divisi per tema, ciascuno con una spiegazione iniziale e un commento per ogni riga.
- **Al rallentatore.** Qualunque programma, anche scritto da chi usa il sito, si può seguire un passaggio alla volta: nomi e memoria, processore, cache, RAM, sistema operativo, dischi, scheda madre.
- **Banco di analisi di R.** Notebook R Markdown e Quarto, progetti, pacchetti, tabelle e grafici.

Che cosa contiene ogni laboratorio, comando per comando, è in [Che cosa fanno i laboratori](docs/laboratori.md).

## Struttura

| Cartella | Contenuto |
|---|---|
| [`site/`](site) | il sito, cioè tutto ciò che viene pubblicato |
| [`docs/`](docs) | documentazione |
| [`tests/`](tests) | prove automatiche |
| [`tools/`](tools) | comandi per controllare, aggiornare e ricostruire |

[Struttura del codice](docs/struttura.md) · [Guida allo sviluppo](docs/sviluppo.md) · [Pubblicazione e controlli](docs/pubblicazione.md) · [Scrivere le lezioni](docs/scrivere-le-lezioni.md) · [Cronologia](docs/cronologia.md) · [Collaudo](docs/collaudo/rapporto.md)

Per provarlo sul proprio computer:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

## Dati e sicurezza

I programmi vengono eseguiti nel browser e i file restano sul dispositivo. [Privacy](docs/privacy.md) · [Come è protetto](docs/sicurezza/protezioni.md) · [Modello delle minacce](docs/sicurezza/minacce.md) · [Configurazione](docs/sicurezza/configurazione.md) · [Segnalare una vulnerabilità](.github/SECURITY.md)

## Autore e licenza

Marzio De Corato, 2026. Testi, lezioni, disegni e codice originale sono distribuiti con licenza [CC BY-NC-SA 4.0](LICENSE): si possono riprodurre e modificare citando l’autore, senza scopi commerciali e con la stessa licenza. [Condizioni e casi particolari](docs/licenza.md) · [Componenti di terzi](docs/componenti-di-terzi.md) · [Come citare](CITATION.cff)
