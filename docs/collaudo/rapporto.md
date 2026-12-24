# 4.4.0 · Stato delle verifiche

Verifica del 24 dicembre 2026.

## Che cosa cambia

Il progetto passa dalla repository `R_Lab` a `Ars_Programmandi` e prende una struttura ordinata. Le pagine, le lezioni, gli esempi e i motori sono quelli della 4.3.0: valgono i risultati del [collaudo precedente](storico/4.3.0.md).

- Il sito sta in `site/`, la documentazione in `docs/`, le prove in `tests/`, i comandi in `tools/`. Le prove del browser vedono `site/` come lo vede chi visita il sito.
- Viene pubblicata soltanto `site/`. Prove e strumenti, prima raggiungibili dall’indirizzo del sito, restano nella repository.
- La pubblicazione parte da `.github/workflows/pubblica.yml`, che ripete le prove Node e il controllo dell’integrità e si ferma se una fallisce.
- `site/SHA256SUMS` elenca i file pubblicati.

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 281 test Node superati. I nuovi controllano che ogni collegamento fra i documenti porti a un file esistente, che la cartella principale contenga soltanto ciò che le spetta e che si pubblichi soltanto `site/`. |
| Lezioni ed esempi | `tests/lessons.py`: 1.104 programmi eseguiti nei sei linguaggi, ciascuno con l’uscita scritta nella pagina; 102 soluzioni accettate e 239 risposte respinte. |
| Confronto con l’esecuzione ordinaria | `tests/execution.py`: Python 306 programmi e 32.454 passaggi; C++ 236 e 27.089; Java 229 e 23.252; R 318 e 11.534; banco di analisi 299 e 11.412; assembly x86 157 e 23.245; assembly ARM 158 e 20.586. Stesso esito con e senza osservazione. |
| Chromium, motori reali | Le quindici suite di `python3 tools/check.py --browser` superate su una copia pulita, servita come la serve GitHub Pages. `tests/runtime.test.py` cercava un file di prova nella vecchia posizione: corretto e ripetuto. |
| Lavori già salvati | `tests/upgrade.py`: progetti e bozze lasciati dalle versioni 2.1.0, 2.3.0, 2.3.1 e 3.2.0 si ritrovano. |
| Integrità | SHA-256 di tutti i file pubblicati e SRI delle risorse locali verificati. I file di `site/vendor/` sono quelli della 4.3.0. |

## Limiti noti e punti non verificati

Quelli della [4.3.0](storico/4.3.0.md). La prima pubblicazione dal nuovo indirizzo va controllata a mano con il [protocollo](protocollo.md).
