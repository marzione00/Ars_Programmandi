# 3.5.0 · Stato delle verifiche

Verifica del 22 dicembre 2026. La versione rende visibile l’esecuzione dei programmi C++. Le altre funzioni sono quelle della [3.4.0](REPORT-3.4.0.md).

## Che cosa cambia

- **Al rallentatore**, **Passo**, **Indietro**, **Riprendi**, barra del tempo e punti di arresto sono disponibili in C++. Il disegno mostra le variabili dello stack con il loro indirizzo, array e contenitori della libreria, blocchi chiesti con `new`, puntatori, riferimenti, oggetti in costruzione, distruttori alla fine del blocco.
- Il compilatore incluso descrive il programma come albero sintattico, con la posizione di ogni parte. `cpp-observe.mjs` inserisce gli annunci fra i caratteri del sorgente, senza aggiungere righe; il testo preparato viene compilato accanto all’originale. Gli avvisi e gli errori mostrati sono quelli dell’originale, e le colonne dei messaggi di esecuzione vengono riportate a quelle del sorgente.
- Le copie, gli spostamenti e le omissioni di copia restano quelli del programma: soltanto i valori semplici passano attraverso le funzioni di osservazione, gli oggetti per riferimento.
- Un programma che non può essere osservato, per esempio perché ridefinisce `operator new`, viene eseguito in modo ordinario, con un avviso.
- Una domanda del programma porta in primo piano la scheda **Uscita** anche quando si riprende da un punto di arresto; prima, in assembly, il campo restava nascosto dietro il disegno.

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 177 test Node superati. |
| Confronto con l’esecuzione ordinaria | `tests/execution.py`: C++ 77 programmi e 6076 passaggi; Python 91 programmi e 5409 passaggi. Stesso esito e stesso testo con e senza osservazione. Fra i programmi C++: copie e spostamenti, modelli, polimorfismo, eccezioni, ricorsione senza fine, errori di memoria, macro, più file, ingresso dalla tastiera. |
| Chromium, motori reali | Le quattordici suite di `python3 tools/check.py --browser` superate. |
| Integrità | SHA-256 di tutti i file e SRI delle risorse locali rigenerati e verificati. `vendor/` invariato. |

## Limiti noti

- Gli indirizzi sono quelli di WebAssembly a 32 bit.
- Le funzioni `constexpr`, le coroutine e le espressioni dentro i modelli vengono eseguite senza mostrarne i valori intermedi; dei modelli si seguono le istruzioni.
- Un’intestazione della libreria diversa da quelle già preparate, per esempio `<ranges>` o `<chrono>`, richiede circa due secondi in più alla prima osservazione.
- Il primo **Passo** richiede una seconda compilazione: nelle prove in Node, in media 1,6 secondi in tutto.

## Non verificati

- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo.

Il protocollo per le prove manuali è in [COLLAUDO.md](COLLAUDO.md). Risultati storici: [3.4.0](REPORT-3.4.0.md), [3.3.0](REPORT-3.3.0.md), [3.2.0](REPORT-3.2.0.md), [3.1.0](REPORT-3.1.0.md), [3.0.0](REPORT-3.0.0.md), [2.3.3](REPORT-2.3.3.md), [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
