# 5.0.0 · Stato delle verifiche

Verifica del 24 dicembre 2026.

## Che cosa cambia

Il sito è in italiano e in inglese: pagine, comandi, messaggi, racconto delle esecuzioni, 82 lezioni, 653 esempi, commenti, nomi e uscite dei programmi. Motori e pagine italiane sono quelli della [4.4.0](storico/4.4.0.md).

| Parte | Testi |
|---|---|
| Codice delle pagine | oltre 3.700 testi segnati, ciascuno con la sua traduzione |
| Pagine | quattro, ricavate dalle italiane |
| Lezioni ed esempi | le stesse, con gli stessi esercizi e le stesse prove |

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 288 test Node superati. I nuovi, in `tests/i18n.test.mjs`, controllano che ogni testo del codice abbia la traduzione con gli stessi valori, che nessuna traduzione sia inutile, che le due copie di ogni lezione abbiano gli stessi blocchi, che nei testi inglesi non resti italiano. |
| Lezioni ed esempi in inglese | `tests/lessons.py`: 1.104 programmi eseguiti nei sei linguaggi, ciascuno con l’uscita scritta nella pagina; 102 soluzioni accettate e 239 risposte respinte. |
| Lezioni ed esempi in italiano | La stessa prova, con gli stessi numeri. |
| Esecuzione al rallentatore in inglese | `tests/execution.py`: Python 255 programmi e 27.262 passaggi; R 245 e 7.586; C++ 199 e 21.887; Java 190 e 14.267; assembly x86 157 e 23.169; assembly ARM 158 e 20.490. Stesso esito con e senza osservazione; ogni frase di ogni vista è stata letta dalla prova, che si ferma se trova una parola italiana. |
| Esecuzione al rallentatore in italiano | La stessa prova: Python 306 programmi e 32.454 passaggi; C++ 236 e 27.089; Java 229 e 23.252; R 318 e 11.534; banco di analisi 299 e 11.412; assembly x86 157 e 23.245; assembly ARM 158 e 20.586. Sono gli stessi numeri della 4.4.0. |
| Sito in inglese | `tests/english.py`: passaggio da una lingua all’altra sulla stessa lezione, sei laboratori, esercizi, banco di analisi, telefono, uso senza rete. |
| Chromium, motori reali | Le sedici suite di `python3 tools/check.py --browser` superate con i motori reali. Due preparavano la pagina senza i nuovi file delle lingue, `tests/browser.test.py` e `tests/upgrade.py`: corrette e ripetute. |
| Accessibilità | axe-core sulle pagine inglesi, con i due temi, da computer e da telefono: nessuna violazione. Prova eseguita fuori dalla repository. |
| Integrità | SHA-256 dei 685 file pubblicati e SRI di 72 risorse locali verificati. I file di `site/vendor/` sono invariati. |

## Difetti trovati e corretti

- Il primo programma del laboratorio ARM in inglese aveva un a capo al posto di `\n` e non si traduceva. Ora la prova confronta le barre rovesciate delle due lingue ed esegue il programma iniziale di ogni laboratorio.
- Senza rete la prima pagina inglese non trovava i file comuni alle due lingue.
- Una pagina italiana chiusa subito dopo l’apertura lasciava il programma iniziale in italiano nel laboratorio inglese.
- Nella vista della cache la descrizione del blocco nella RAM toccava il numero dei cicli.

## Limiti noti

- Le uscite dei compilatori e degli interpreti restano in inglese, come le scrivono i loro autori. La spiegazione che le accompagna è nella lingua della pagina.
- I documenti della repository sono in italiano.
- `aggiorna.html`, la pagina tecnica che rinnova la copia del sito, è soltanto in italiano.
- I file delle lezioni inglesi hanno i nomi italiani: così le due copie si trovano a vicenda.
- Restano i limiti descritti nella [4.3.0](storico/4.3.0.md).

## Non verificati

- Lettura dei testi inglesi da parte di una persona madrelingua.
- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo.
- Scaricamento di un pacchetto R da `repo.r-wasm.org`: da qui il sito non è raggiungibile.

Il protocollo per le prove manuali è in [protocollo.md](protocollo.md). Il rapporto precedente è quello della [4.4.0](storico/4.4.0.md).
