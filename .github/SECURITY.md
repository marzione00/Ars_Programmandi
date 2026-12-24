# Politica di sicurezza

La versione verificata e i risultati sono in `docs/collaudo/rapporto.md`. Non è un servizio di esecuzione remota né una sandbox per contenuti non fidati. I laboratori di R, Python, C++, Java e assembly (x86 e ARM) sono un ambiente didattico per programmi e pacchetti scelti consapevolmente dagli studenti; non impiegarlo per dati sensibili o come servizio multi-tenant isolato.

## Versioni corrette

Riceve correzioni soltanto la versione pubblicata sul sito. Le versioni fino alla 3.8.1 pubblicavano la pagina dimostrativa di webR, che eseguiva codice R ricevuto da un collegamento: chi ha copiato una di esse deve eliminare `site/vendor/webr/index.html` e i file `site/vendor/webr/repl.*`, oppure passare alla 4.0.0.

## Segnalazioni

Usare la funzione privata **Security → Report a vulnerability** di GitHub, se il titolare l’ha abilitata; altrimenti scrivere al responsabile didattico ai recapiti istituzionali. Non pubblicare credenziali, dataset, exploit funzionanti o dettagli di una vulnerabilità non corretta nelle issue pubbliche. Indicare versione/commit, browser e sistema, impatto, riproduzione minima con dati sintetici e comportamento atteso. Non effettuare test di carico o attacchi contro GitHub, CDN o dispositivi di terzi.

## Gestione

Riprodurre in ambiente locale con dati sintetici; valutare il rischio e correggere su branch separato; eseguire suite di regressione e collaudo WebR; pubblicare la correzione con tag e hash aggiornati. In caso di compromissione del codice o di una dipendenza, sospendere Pages, revocare eventuali credenziali interessate, verificare commit e release, ripristinare una versione fidata e informare gli utenti. Nessun tempo di risposta è promesso.

Vedi `docs/sicurezza/minacce.md` e `docs/sicurezza/configurazione.md` per controlli e rischi residui.
