# Configurazione GitHub e pubblicazione sicura — checklist del titolare

Le seguenti impostazioni NON possono essere abilitate inserendo un file nella repository: vanno configurate dal proprietario nell'account GitHub. Non sono attive né verificate in questa consegna.

## 1. Separazione dell'origine

Per la classe, raccomandazione: creare un'organizzazione GitHub Free dedicata al laboratorio con un nome disponibile, poi una repository pubblica `<nome-organizzazione>.github.io`, pubblicando alla radice. L'URL sarà `https://<nome-organizzazione>.github.io/`. Non riutilizzare l'origine per altri siti con dati o accessi importanti. Non serve acquistare un dominio. Se si sceglie `marzione00.github.io/Ars_Programmandi/` per una prova, GeoStat Lab e Ars Programmandi hanno la stessa origine: il sito presenta un avviso e richiede un avvio manuale di R. Non trattare dati riservati. Non modificare la repository Lab_Geo.

## 2. Account e permessi

- [ ] Account protetto da 2FA/passkey e recovery codes custoditi offline; abilitare 2FA obbligatoria nell'organizzazione se possibile.
- [ ] Repository pubblica; scrittura limitata ai manutentori fidati. Studenti senza accesso in scrittura, nessun token o segreto nel frontend.
- [ ] Ridurre GitHub App, PAT e chiavi SSH ai permessi minimi; revocare quelli inutilizzati. Nessuna credenziale necessaria per l'app.
- [ ] Settings → Pages: Source **GitHub Actions**, così il sito parte dal flusso `pubblica.yml` dopo i controlli; **Enforce HTTPS** se disponibile. Controllare URL e commit effettivamente pubblicati.

## 3. Regole dei branch e analisi

Dopo il primo commit, Settings → Rules → Rulesets / Branches: creare una regola attiva per `main`. Bloccare force push e cancellazione del branch; richiedere PR prima del merge quando il gruppo ha almeno un revisore indipendente. Limitare i bypass; non configurare requisiti che blocchino l'unico titolare senza un percorso di recupero. Valutare commit firmati e regole sui tag di release. Richiedere il controllo `verifica` prima del merge. Testare la regola con un branch innocuo prima di procedere. Non accettare o eseguire automaticamente codice proposto da terzi.

- [ ] Settings → Security and quality: abilitare secret scanning/push protection e gli avvisi di dipendenza disponibili per repository pubbliche; private vulnerability reporting se disponibile.
- [ ] Valutare CodeQL/code scanning per JS (workflow opzionale: non presente nella release), senza workflow che eseguano il codice R degli studenti. Se si abilitano scansioni, controllare le policy di utilizzo/costi GitHub.
- [ ] Dependabot non segue automaticamente URL CDN hardcoded o tutti i pacchetti R scaricati dagli studenti: monitorare manualmente gli aggiornamenti di WebR, R, browser e servizi CDN.
- [ ] Issues, wiki, discussions: disabilitare ciò che non serve, moderare segnalazioni e contributi. Non usare `pull_request_target` per eseguire codice non fidato; eventuali workflow futuri con permessi di sola lettura salvo necessità documentata.

## 4. Integrità e release

Prima di pubblicare: `python3 tools/verify_release.py`, `npm test` e `python3 tests/browser/bench_doubles.py` (Playwright/Chromium già installati o disponibili in un ambiente di test). Conservare il ZIP e il suo SHA-256 in un luogo fidato, separato dalla repository. Creare un tag con il numero della versione e registrare il commit. Se si modificano i file, ricalcolare SRI per CSS/entrypoint e manifesto SHA-256 con `python3 tools/verify_release.py --refresh` solo dopo revisione. Il manifesto non è una firma e non autentica i CDN.

Il runtime verificato è incluso in `site/vendor/webr/` e va pubblicato sotto la stessa origine di `r.html`. Il repository dei pacchetti è esterno. Identità dell’archivio upstream, hash e licenze sono in `docs/componenti-di-terzi.md`.

## 5. Collaudo e incidenti

Prima della distribuzione eseguire tutta la tabella in `docs/collaudo/protocollo.md` con dati sintetici. Verificare assenza di errori CSP bloccanti, avvio reale, installazione pacchetti, download, persistenza, cancellazione su due schede, reset dopo calcolo lungo e comportamento da iPad/Android. Se CSP blocca una risorsa necessaria, identificare la sorgente ufficiale e restringere l'eventuale modifica al minimo; non aggiungere `unsafe-inline`, `unsafe-eval` o domini wildcard per aggirare un errore.

In caso di compromissione, sospendere Pages e seguire `.github/SECURITY.md`. Non fare test di carico o attacchi sulle infrastrutture pubbliche. Usare solo fixture locali.

## 6. Costi e limiti

I due flussi inclusi sono `.github/workflows/verifica.yml`, che esegue i test Node e il controllo dell’integrità con permessi di sola lettura, e `pubblica.yml`, che ripete gli stessi controlli e pubblica `site/`; nessuno dei due esegue codice R. Le attività R degli studenti non attivano Actions. Il deploy Pages può utilizzare il workflow gestito da GitHub; per repository pubblica e runner standard non si prevedono costi di elaborazione ordinaria, ferme restando policy e quote. Non abilitare runner a pagamento o servizi proxy. GitHub Pages può limitare il traffico e la disponibilità; la sicurezza non è un SLA.

Documentazione ufficiale: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches ; https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-security-and-analysis-settings-for-your-repository ; https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits ; https://docs.github.com/en/billing/concepts/product-billing/github-actions .

## Distribuzione 2.0.2

Pubblicare anche `manifest.webmanifest`, `site/sw.js` e icone. Controllare che lo scope del service worker sia soltanto la directory del laboratorio. Incrementare il nome della cache dello shell per ogni release; non cacheare risposte arbitrarie o dati degli studenti. Preferire origine HTTPS dedicata; la cache libreria IDBFS è sperimentale e non si abilita su percorsi GitHub Pages condivisi. Verificarne cancellazione e compatibilità prima di proporla agli studenti.

## Confinamento del motore R (2.3.0)

`site/assets/common/r-worker.js` è legato al motore incluso. A ogni aggiornamento di webR o di R:

- [ ] sostituire `site/vendor/webr/` e rieseguire `node --test tests/unit/confinement.test.mjs`: il test «the allow-list is exactly the JavaScript text carried by the pinned engine» elenca i frammenti del nuovo motore assenti dall’elenco e quelli dell’elenco non più presenti;
- [ ] leggere ogni frammento nuovo prima di aggiungerlo a `TRUSTED`; un frammento che monta archivi persistenti o li sincronizza va in `RESERVED`. Il testo rifiutato compare anche nella console del worker con il prefisso «Ars Programmandi: JavaScript rifiutato al motore R»;
- [ ] controllare che le due forme di download (`HEAD`, `READ_*`, `SAVE_*`) coincidano con quelle del nuovo motore e che la versione dello schema IDBFS (`IDBFS_SCHEMA`) sia ancora 21;
- [ ] controllare nella patch dei download di webR (`patches/R-*/emscripten-xhr-download.diff`, funzione `xhr_open`) che la risposta attesa dallo snippet sia ancora il record «stato, lunghezza, dati»: il confinamento risponde con quel record a un download rifiutato;
- [ ] eseguire `python3 tools/check.py --browser`: `tests/browser/bench_attacks.py` ripete gli attacchi con R reale e un sito estraneo locale, `tests/browser/offline.py` prova la cache dei pacchetti su HTTPS. Dove sono disponibili WebKitGTK e Selenium, `tests/browser/bench_webkit.py` ripete gli attacchi nel motore della famiglia di Safari.

L’elenco dei siti predefiniti (`NETWORK`) deve coincidere con `connect-src` in `r.html`. Non aggiungere caratteri jolly, domini di terzi o un’autorizzazione permanente: i siti ulteriori passano dalla conferma dell’utente.

Librerie dei pacchetti. La libreria compilata di un pacchetto può contenere testo JavaScript (costanti `EM_ASM` o funzioni `EM_JS` di Emscripten) che il motore valuta mentre la carica. `LIBRARIES` in `site/assets/common/r-worker.js` elenca i testi ammessi; ogni altra libreria con testo proprio è rifiutata e R riporta «Ars Programmandi: il motore R non può caricare questa libreria: contiene JavaScript che il laboratorio non ha verificato». Quando uno studente o un docente segnala quel messaggio:

- [ ] ripetere `library(pacchetto)` con la console del browser aperta: il worker scrive il testo rifiutato dopo «Ars Programmandi: JavaScript rifiutato al motore R»;
- [ ] leggere il testo per intero. È ammissibile soltanto se non raggiunge la rete, lo storage del browser o la pagina e non costruisce codice da testo. I pacchetti che servono a eseguire JavaScript, come `V8`, non vanno ammessi;
- [ ] copiare il testo in `LIBRARIES` con nome e versione del pacchetto in un commento e aggiungere la sua impronta SHA-256 al test «text carried by the library of a package runs only if it is one of the reviewed texts» di `tests/unit/confinement.test.mjs`;
- [ ] eseguire `python3 tools/check.py --browser`: lo scenario `libraries` di `tests/browser/bench_attacks.py` carica una libreria minima per ciascun testo dell’elenco.

Stato al 12 dicembre 2026: su 479 pacchetti del repository per R 4.6 (le dipendenze dei pacchetti di statistica, geostatistica e grafica più comuni e un gruppo di pacchetti con molto codice compilato) hanno testo JavaScript `s2` 1.1.7, `later` 1.4.2.9000 e `sodium` 1.4.0, ammessi, e `V8` 8.2.0, escluso. Un aggiornamento che cambi il testo di uno dei tre pacchetti ammessi li rende di nuovo non caricabili, e con `s2` anche `sf`: dopo ogni aggiornamento rilevante del repository provare `library(sf)`, `library(gstat)` e `library(plotly)` sul sito pubblicato.

## Motori di Python, C++ e Java (3.0.0)

A ogni aggiornamento di un motore:

- [ ] sostituire i file in `site/vendor/` seguendo il `README.md` della cartella e aggiornare versione, impronte e licenze;
- [ ] per Pyodide cambiare insieme la versione in `site/vendor/pyodide/`, `REPOSITORY` in `site/assets/lab/engines/python/worker.mjs` e `connect-src` in `lab.html`;
- [ ] per Clang ricostruire librerie e intestazioni con `tools/cpp/build.mjs`: le intestazioni precompilate valgono soltanto per il compilatore e per le opzioni con cui sono state create;
- [ ] per Java controllare in `site/assets/lab/engines/java/runtime.mjs` che le funzioni richieste dal nuovo motore siano nell'elenco `BODIES`; un testo assente interrompe l'avvio. Leggere ogni testo nuovo prima di aggiungerlo;
- [ ] eseguire `python3 tools/check.py --browser` e, su un computer x86-64 con `nasm`, `node tests/native/x86.mjs 1 50` e `node tests/native/x86-points.mjs 1 2000`; con un JDK, `python3 tests/native/java.py`.

Non aggiungere `'unsafe-eval'`, `'unsafe-inline'` o altri siti alla politica di `lab.html`.

## Pagine, copie e controlli (4.0.0)

- [ ] Una pagina nuova deve avere la stessa politica delle altre, caricare `site/assets/common/guard.js` prima di ogni altro script e riportare autore e licenza; va aggiunta all'elenco `PAGES` di `tests/unit/pages.test.mjs`.
- [ ] Una libreria che inserisce marcatura nella pagina viene rifiutata dal browser. Non aggiungere eccezioni a `site/assets/common/guard.js`: costruire gli elementi con `el()` di `site/assets/common/dom.mjs`.
- [ ] Dopo ogni modifica eseguire `python3 tools/verify_release.py --refresh`, che riscrive `site/SHA256SUMS`, gli attributi `integrity` e le impronte in `site/sw.js`. Senza questo passaggio il browser rifiuta i file modificati.
- [ ] Aggiungendo esempi eseguire `node tools/example_index.mjs`, poi il comando precedente.

Impostazioni della repository verificate il 23 dicembre 2026: nessuna regola sul ramo `main`, segnalazione privata delle vulnerabilità e avvisi di Dependabot non attivi. Restano da attivare i punti della sezione 3.
