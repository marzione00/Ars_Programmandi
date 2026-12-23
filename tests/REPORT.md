# 4.0.0 · Stato delle verifiche

Verifica del 23 dicembre 2026.

## Che cosa cambia

- **Autore e licenza.** In fondo a ogni pagina compaiono Marzio De Corato e la licenza CC BY-NC-SA 4.0. `crediti.html` dice che cosa copre ogni licenza, quali usi sono permessi e come citare il lavoro; `REUSE.toml`, `LICENSES/` e `CITATION.cff` lo dicono anche ai programmi.
- **Sicurezza.** Tolta la pagina dimostrativa di webR, che eseguiva codice R ricevuto da un collegamento nell’origine del sito. Ogni pagina rifiuta testo che diventerebbe codice o marcatura (Trusted Types); le copie conservate dal browser vengono confrontate con la loro impronta prima dell’uso; i lettori di file e di testi reggono contenuti costruiti per rallentarli. Il quadro completo è nel [modello delle minacce](../docs/THREAT_MODEL.md).
- **Assembly ARM.** Nuovo laboratorio per AArch64: assemblatore con la sintassi GNU, codice macchina, esecuzione avanti e indietro, disegno, sei viste, otto lezioni e sedici esercizi. Il disegno e le viste sono gli stessi del laboratorio x86, guidati da un descrittore del processore.
- **Architettura.** «Come funziona un calcolatore» passa da sette a sedici lezioni: porte logiche, pipeline, memoria virtuale, concorrenza, dischi, avvio, compilazione, x86 e ARM a confronto, rete.
- **Codice sicuro.** Nuovo percorso di otto lezioni, con esempi in tutti e sei i linguaggi.
- **Esempi.** 553 programmi divisi per tema: Python 141, R 105, C++ 94, Java 85, assembly x86 64, assembly ARM 64. Si cercano con una parola, si aprono nell’editor e si seguono al rallentatore.

- **Java al rallentatore.** Si seguono anche i programmi con un tipo dentro un altro, come `Map<String, List<Integer>>` o `<T extends Comparable<T>>`. Prima venivano eseguiti in modo ordinario, senza disegno.
- **Testi molto lunghi.** Migliaia di righe vuote rallentavano di secondi l’assemblatore x86 e la lettura di un programma C++: il tempo ora cresce in proporzione al testo.

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 238 test Node superati. Fra i nuovi: assemblatore, codifica ed esecuzione ARM, politica di ogni pagina, lettori sottoposti a testi casuali e ostili, accordo fra le raccolte e i loro indici, quantità dichiarate nella pagina iniziale. |
| Codice macchina ARM | Confronto fuori dal repository con Keystone: oltre 90.000 istruzioni generate a caso, nessuna differenza. 599 istruzioni restano in `tests/fixtures/arm-real.json` e vengono ricontrollate a ogni esecuzione dei test. |
| Esecuzione ARM | Confronto con Unicorn su circa 88.000 istruzioni con registri, flag e memoria casuali: nessuna differenza. `tests/arm_real.py` ripete la prova. |
| Programmi ARM | 140 programmi di lezioni ed esempi tradotti dall’assembler e dal linker LLVM ed eseguiti in Unicorn: stessa uscita, stesso codice di uscita. |
| Programmi x86 | 120 programmi di lezioni ed esempi tradotti con NASM ed eseguiti dal processore: una differenza attesa, un esempio che legge due volte dalla tastiera e riceve qui l’ingresso da un file. |
| Confronto con l’esecuzione ordinaria | `tests/execution.py`: Python 273 programmi e 18.548 passaggi; C++ 211 e 20.678; Java 192 e 17.160; R 213 e 5.961; assembly x86 140 e 17.680; assembly ARM 142 e 15.215. Stesso esito e stesso testo con e senza osservazione. Le viste vengono aperte in passaggi scelti lungo ogni programma; per Python, C++ e Java si controlla che ogni istruzione tradotta abbia una spiegazione. |
| Lezioni ed esempi | `tests/lessons.py`: 781 esecuzioni di esempi in Python, C++, Java e nei due assembly, 82 soluzioni e 192 risposte da respingere, con l’uscita confrontata con quella scritta nel testo. Gli esempi di R sono in `tests/execution.py`. |
| Accessibilità | axe-core su 23 schermate, da computer e da telefono (inizio, crediti, aggiornamento, lezioni, esempi, ricerca, temi): nessuna violazione. Prova eseguita fuori dal repository. |
| Attacchi | `tests/attack.py`: marcatura e codice inseriti da testo, collegamenti, archivio del browser alterato, copie conservate modificate, programmi ostili, pagine incorniciate. `tests/security_runtime.py` ripete quelli contro il motore di R. |
| Chromium, motori reali | Le quindici suite di `python3 tools/check.py --browser` superate. |
| Integrità | SHA-256 di tutti i file e SRI delle risorse locali rigenerati e verificati. In `vendor/` mancano soltanto i file della pagina dimostrativa di webR; gli altri sono invariati. |

## Limiti noti

- Il simulatore ARM comprende le istruzioni intere di uso comune. Virgola mobile, istruzioni vettoriali, accesso esclusivo e istruzioni di sistema non sono comprese; un messaggio lo dice.
- Le lezioni sulla concorrenza e sulla rete ne riproducono i meccanismi con un programma ordinario: nel browser i laboratori hanno un solo thread e nessun socket.
- Una pagina dello stesso dominio `marzione00.github.io` può leggere e modificare i progetti salvati nel browser. Li separa soltanto un dominio dedicato.
- Il compilatore Java incluso non traduce un `try` con due risorse che contiene `return` ed è seguito da `catch`.
- Restano i limiti descritti nella [3.8.1](REPORT-3.8.1.md).

## Non verificati

- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo.

Il protocollo per le prove manuali è in [COLLAUDO.md](COLLAUDO.md). Risultati storici: [3.8.1](REPORT-3.8.1.md), [3.8.0](REPORT-3.8.0.md), [3.7.0](REPORT-3.7.0.md), [3.6.0](REPORT-3.6.0.md), [3.5.0](REPORT-3.5.0.md), [3.4.0](REPORT-3.4.0.md), [3.3.0](REPORT-3.3.0.md), [3.2.0](REPORT-3.2.0.md), [3.1.0](REPORT-3.1.0.md), [3.0.0](REPORT-3.0.0.md), [2.3.3](REPORT-2.3.3.md), [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
