# 3.2.0 · Stato delle verifiche

Verifica del 22 dicembre 2026. La versione aggiunge al laboratorio di assembly il comando **Al rallentatore**, il disegno della macchina, le fasi di ogni istruzione e la barra del tempo. Gli altri laboratori restano quelli della [3.1.0](REPORT-3.1.0.md).

## Come nasce il disegno

Il simulatore registra, per ogni istruzione, letture e scritture in memoria, registri e flag precedenti e servizio chiesto al sistema operativo. `assets/lab/x86/story.mjs` ordina questi dati nelle fasi Fetch, Decode, Execute, Memory, Write back e PC; `assets/lab/scene.mjs` li disegna. Nessun valore è predisposto per un programma particolare.

Il modello esegue un’istruzione alla volta. Pipeline, cache e memoria virtuale non sono rappresentate, e la Guida del laboratorio lo dichiara.

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 168 test Node superati. Uno percorre oltre 2.800 istruzioni, comprese le sequenze confrontate con un processore reale, e controlla che ogni registro modificato e ogni cella scritta abbiano la propria scena; uno riporta un programma a istruzioni precedenti e successive. |
| Chromium, motori reali | Le tredici suite di `python3 tools/check.py --browser` superate. |
| `tests/navigation.py machine` | Rallentatore, pausa, fasi, barra del tempo, uscita scritta una sola volta, domanda del programma, punto di arresto, errore; finestra 1366×768 con il disegno intero; telefono da 390 pixel con «Riduci movimento». |
| Integrità | SHA-256 di tutti i file e SRI delle 19 risorse locali rigenerati e verificati. `vendor/` invariato. |

## Non verificati

- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo. In WebKitGTK 2.52.6, della stessa famiglia di Safari, il rallentatore è stato provato sul programma iniziale.

Il protocollo per le prove manuali è in [COLLAUDO.md](COLLAUDO.md). Risultati storici: [3.1.0](REPORT-3.1.0.md), [3.0.0](REPORT-3.0.0.md), [2.3.3](REPORT-2.3.3.md), [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
