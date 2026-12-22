# 3.0.0 · Stato delle verifiche

Verifica del 22 dicembre 2026. La versione aggiunge la scelta iniziale del linguaggio, i laboratori di Python, C++, Java e assembly x86-64 e il nuovo aspetto. Il laboratorio di R conserva funzioni, motore e confinamento della [2.3.3](REPORT-2.3.3.md) e si trova in `r.html`.

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 162 test Node superati con Node 22 e con Node 20, versione dei runner di GitHub; 17 sono nuovi: `x86.test.mjs` e `laboratory.test.mjs`. |
| Chromium, motori reali | Chrome for Testing 158. Le undici suite di `python3 tools/check.py --browser` superate, con 105 controlli. Due suite sono nuove. |
| `tests/languages.py` | 13 controlli: scelta del linguaggio e vecchi indirizzi; per ciascun linguaggio esecuzione, arresto, errore spiegato e lavoro ritrovato dopo la ricarica; ingresso dalla tastiera; file e ZIP; esercizi; console di Python; passi, ritorni e punti di arresto dell'assembly; due schede; telefono da 375 pixel; uso senza rete e cancellazione dei dati. |
| `tests/lessons.py` | 35 lezioni: 115 esempi danno l'uscita scritta nel testo, 66 soluzioni sono accettate, 149 risposte sbagliate o incomplete sono respinte. |
| WebKitGTK 2.52.6, famiglia di Safari | `tests/languages_webkit.py`, facoltativo: le stesse 35 lezioni, l'ingresso dalla tastiera e l'arresto di un programma senza fine, con gli stessi esiti. |
| Accessibilità | axe-core sulla pagina iniziale e sulle viste dei quattro laboratori nei due temi, sulla vista da telefono e sul laboratorio di R nel tema scuro: nessuna violazione aperta. |
| Integrità | SHA-256 di tutti i file e SRI delle 19 risorse locali rigenerati e verificati. `vendor/webr/` invariato. |

## Confronti con strumenti esterni

- **Assembly.** 13.800 sequenze casuali di istruzioni eseguite dal simulatore e da un processore x86-64 reale: nessuna differenza nei registri, nei flag definiti e nella memoria. `tests/x86_real.mjs` ripete il confronto; 60 sequenze registrate sono nei test Node. Anche i 24 esempi delle lezioni danno gli stessi risultati sul processore.
- **C++, Java, Python.** Gli esempi delle lezioni producono la stessa uscita con g++, con la JVM e con CPython, esclusi quelli che mostrano di proposito un errore.

## Difetti trovati e corretti durante il collaudo

- Gli angoli decorativi del nuovo aspetto aggiungevano una pagina vuota alla stampa di un notebook breve.
- Sul telefono i comandi per avanzare di un'istruzione sparivano quando si apriva il pannello del processore: ora sono ripetuti accanto ai registri.
- Gli archivi ZIP creati fuori dal laboratorio venivano rifiutati.

## Non verificati

- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo.
- Lo scaricamento dei pacchetti di Python da jsDelivr: l'ambiente di prova non lo raggiunge. Sono verificati la richiesta di conferma e il messaggio in caso di rete assente. Le figure di matplotlib sono state provate soltanto con Python per computer.
- Il sito pubblicato e i tempi di primo avvio su rete mobile. I motori pesano circa 26 MB per R, 14 MB per Python, 40 MB per C++ e 9 MB per Java.

Il protocollo per le prove manuali è in [COLLAUDO.md](COLLAUDO.md). Risultati storici: [2.3.3](REPORT-2.3.3.md), [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
