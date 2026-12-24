// The English of every text marked with it`…` in the code, by module: the Italian text, then the translation.
// {0}, {1}… are the values, in the order of the Italian text; the translation may move them.
// node tools/translations.mjs puts it in order and says which translations are missing.

/** Names that the code also uses: word(name) finds them. */
export const names = {
  Legge: 'Read',
  Valuta: 'Evaluate',
  Chiama: 'Call',
  Crea: 'Create',
  Cambia: 'Change',
  Assegna: 'Assign',
  Stampa: 'Print',
  Ritorna: 'Return',
  Libera: 'Free',
  Ricicla: 'Recycle',
  Filtra: 'Filter',
  Disegna: 'Draw',
  Errore: 'Error',
  esponente: 'exponent',
  mantissa: 'mantissa',
  letture: 'reads',
  scritture: 'writes',
  oggetti: 'objects',
  caricato: 'loaded',
  installato: 'installed',
  basso: 'low',
  alto: 'high',
  posto: 'bit',
  distanza: 'offset',
  numero: 'number',
  maschera: 'mask',
  misura: 'size',
  modo: 'mode',
  scala: 'scale',
  precisione: 'precision',
  compatto: 'compact',
  tipo: 'type',
  posti: 'shift',
  valore: 'value',
};

export default {
  ...names,
  // bench/after-run.mjs
  ': aggiornamento non riuscito. ': ': update failed. ',
  'Oggetti in memoria': 'Objects in memory',
  Pacchetti: 'Packages',
  'Salvataggio dei file': 'Saving the files',
  'Troppi file nella cartella di progetto': 'Too many files in the project folder',
  'File non salvati nel browser, oltre 32 MiB ciascuno o 96 MiB in tutto: ':
    'Files not saved in the browser, over 32 MiB each or 96 MiB in all: ',
  '. Restano disponibili fino alla chiusura della pagina: scaricali dal pannello File.':
    '. They stay available until the page is closed: download them from the Files panel.',
  // bench/catalog.mjs
  'Aggiornare ': 'Update ',
  ' alla versione ': ' to version ',
  'Pacchetto in uso: riavvia la sessione e aggiorna prima di caricarlo.':
    'Package in use: restart the session and update it before loading it.',
  'La versione in catalogo non è più recente di quella installata.':
    'The version in the catalog is no newer than the installed one.',
  'Libreria di aggiornamento non disponibile.': 'Update library not available.',
  'Il catalogo è cambiato. Aggiorna il catalogo e riprova.':
    'The catalog has changed. Refresh the catalog and try again.',
  'Spazio temporaneo non disponibile.': 'Temporary space not available.',
  'Dipendenze richieste non disponibili.': 'Required dependencies not available.',
  'Pacchetto scaricato incompleto o versione inattesa.':
    'The downloaded package is incomplete or has an unexpected version.',
  'La copia installata è in uso.': 'The installed copy is in use.',
  'Impossibile attivare la versione scaricata.': 'The downloaded version cannot be activated.',
  'Versione attiva diversa da quella richiesta. Controlla i percorsi di libreria.':
    'The active version differs from the one requested. Check the library paths.',
  ' aggiornato a ': ' updated to ',
  'binario a catalogo': 'binary in the catalog',
  Carica: 'Load',
  Installa: 'Install',
  'Installazione ': 'Installation ',
  Aggiorna: 'Update',
  'Aggiornamento ': 'Update ',
  'Nessun risultato nel catalogo. Non equivale a incompatibilità definitiva.':
    'No results in the catalog. This does not prove that the package is incompatible.',
  'Carica il catalogo WebAssembly per verificare la disponibilità.':
    'Load the WebAssembly catalog to check the availability.',
  'Consultazione catalogo binari WebR…': 'Reading the catalog of WebR binaries…',
  'Catalogo vuoto o non raggiungibile': 'Catalog empty or not reachable',
  'Catalogo troppo grande': 'Catalog too large',
  'Catalogo vuoto.': 'Empty catalog.',
  '{0} binari elencati · {1} · disponibilità non equivale a test funzionale.':
    '{0} binaries listed · {1} · being available does not mean having been tested.',
  'Catalogo non disponibile: ': 'Catalog not available: ',
  'Installare i binari disponibili del profilo ': 'Install the available binaries of the profile ',
  '? Può richiedere memoria e traffico.': '? It may take memory and traffic.',
  'Installazione profilo…': 'Installing the profile…',
  ': non presente nel catalogo corrente.': ': not in the current catalog.',
  'Esportazione dipendenze…': 'Exporting the dependencies…',
  'Manifesto troppo grande.': 'Manifest too large.',
  'Manifesto dipendenze non valido.': 'Invalid dependency manifest.',
  'Installare le versioni attualmente disponibili? Il manifesto non esegue codice.':
    'Install the versions currently available? The manifest runs no code.',
  'Ripristino dipendenze…': 'Restoring the dependencies…',
  '{0}: richiesta {1}, disponibile {2}': '{0}: requested {1}, available {2}',
  'non installata': 'not installed',
  // bench/checks.mjs
  'Inserisci nomi validi di pacchetti R, separati da virgola.':
    'Enter valid names of R packages, separated by commas.',
  'Script non valido o oltre 200.000 caratteri.': 'Script not valid or over 200,000 characters.',
  'Script troppo grande.': 'Script too large.',
  'Elenco pacchetti non valido.': 'Invalid list of packages.',
  'Stato locale non valido.': 'Invalid local state.',
  'Manifesto assente o troppo grande.': 'Manifest missing or too large.',
  'Manifesto non valido.': 'Invalid manifest.',
  'Manifesto progetto non valido.': 'Invalid project manifest.',
  'Metadati IDE mancanti o non validi.': 'IDE metadata missing or not valid.',
  // bench/commands.mjs
  'Avvia R': 'Start R',
  'Esegui script': 'Run script',
  'Esegui istruzione o selezione': 'Run instruction or selection',
  'Segui lo script al rallentatore': 'Follow the script in slow motion',
  'Nuovo script': 'New script',
  'Apri script': 'Open script',
  'Apri notebook R Markdown (.Rmd o .qmd)': 'Open R Markdown notebook (.Rmd or .qmd)',
  'Scarica script': 'Download script',
  'Carica file e dati': 'Load files and data',
  'Backup progetto ZIP': 'Project backup as ZIP',
  'Verifica sintassi': 'Check syntax',
  'Completa codice': 'Complete code',
  'Vai a riga': 'Go to line',
  'Cerca negli script': 'Search the scripts',
  'Crea checkpoint': 'Create checkpoint',
  'Editor a schermo intero': 'Full-screen editor',
  'Risultati a schermo intero': 'Full-screen results',
  'Dati e oggetti': 'Data and objects',
  Grafici: 'Charts',
  'Esecuzione passo passo': 'Step-by-step run',
  Riproducibilità: 'Reproducibility',
  'Documentazione R': 'R documentation',
  'Cerca negli script aperti': 'Search the open scripts',
  Comandi: 'Commands',
  'Testo da cercare…': 'Text to search…',
  'Cerca un comando…': 'Search a command…',
  Apri: 'Open',
  'Nessuna corrispondenza negli script aperti.': 'No match in the open scripts.',
  'Cerca nelle bozze di tutti gli script aperti.': 'Search the drafts of all the open scripts.',
  'Esegui notebook': 'Run notebook',
  'Nessun comando corrispondente.': 'No matching command.',
  // bench/confinement.mjs
  'Il motore R ha chiesto un indirizzo che il laboratorio non consente.':
    'The R engine asked for an address that the laboratory does not allow.',
  'Sito non autorizzato in questa sessione di R: {0}.': 'Site not authorized in this R session: {0}.',
  'Il codice R chiede di contattare {0}.\n\nChi gestisce quel sito può ricevere ciò che il codice decide di inviare, compresi i file e gli oggetti del progetto aperto. Autorizzare questo sito fino al prossimo riavvio di R?':
    'The R code asks to contact {0}.\n\nWhoever runs that site can receive what the code decides to send, including the files and the objects of the open project. Authorize this site until R is restarted?',
  'Sito non autorizzato: {0}. La scelta vale fino al prossimo riavvio di R.':
    'Site not authorized: {0}. The choice holds until R is restarted.',
  'Sito autorizzato fino al prossimo riavvio di R: {0}. Esegui di nuovo il codice.':
    'Site authorized until R is restarted: {0}. Run the code again.',
  'Ars Programmandi avvia soltanto il worker del motore R.':
    'Ars Programmandi starts only the worker of the R engine.',
  // bench/controls.mjs
  'Avvio di R…': 'Starting R…',
  '▶ Avvia R ed esegui': '▶ Start R and run',
  '▶ Esegui tutto': '▶ Run all',
  'SESSIONE CHIUSA': 'SESSION CLOSED',
  'AVVIO WEBR': 'STARTING WEBR',
  'R / IN ESECUZIONE': 'R / RUNNING',
  '● R / ATTIVO': '● R / ACTIVE',
  'R / NON ATTIVO': 'R / NOT ACTIVE',
  'Avvio R…': 'Starting R…',
  '▶ Esegui notebook': '▶ Run notebook',
  '▶ Esegui': '▶ Run',
  'Attendi la conclusione del calcolo o usa Reset sessione.':
    'Wait for the calculation to end or use Reset session.',
  'Il motore R non è pronto.': 'The R engine is not ready.',
  'Sessione R pronta.': 'R session ready.',
  'File locali disponibili. R non è ancora attivo.': 'Local files available. R is not active yet.',
  // bench/data-pages.mjs
  'Oggetto non tabellare': 'This object is not a table',
  'Sono supportati vettori, matrici e data.frame': 'Vectors, matrices and data frames are supported',
  'Questa colonna non supporta l’ordinamento': 'This column cannot be sorted',
  'Risposta tabellare non valida.': 'Invalid table answer.',
  'Dimensioni tabellari non valide.': 'Invalid table size.',
  'Parametri di importazione non validi.': 'Invalid import parameters.',
  'dati <- utils::read.table({0}, header={1}, sep={2}, dec={3}, fileEncoding={4}, na.strings=c("NA", "", {5}), quote="\\"", comment.char="", check.names=TRUE)\nutils::head(dati)\n':
    'data <- utils::read.table({0}, header={1}, sep={2}, dec={3}, fileEncoding={4}, na.strings=c("NA", "", {5}), quote="\\"", comment.char="", check.names=TRUE)\nutils::head(data)\n',
  // bench/documents.mjs
  '01 / Editor R': '01 / R editor',
  'Mostra pannelli': 'Show panels',
  Allarga: 'Widen',
  'Apertura notebook…': 'Opening the notebook…',
  'Scegli un notebook': 'Choose a notebook',
  'Notebook senza titolo': 'Untitled notebook',
  Lettura: 'Read',
  'Modifica testo': 'Edit text',
  'Codifica non valida. Esporta il documento in UTF-8.': 'Invalid encoding. Export the document in UTF-8.',
  'Il documento deve contenere testo.': 'The document must contain text.',
  'Scegli un file .Rmd o .qmd.': 'Choose a .Rmd or .qmd file.',
  'Documento conservato nei file del progetto. ': 'Document kept among the files of the project. ',
  'Chiudere ': 'Close ',
  '? Le modifiche non salvate nel file e i risultati della scheda andranno persi.':
    '? The changes not saved in the file and the results of the tab will be lost.',
  // bench/editor-tools.mjs
  'Completamento R…': 'R completion…',
  'Nessun completamento disponibile per questo contesto.': 'No completion available for this context.',
  'Testo non trovato.': 'Text not found.',
  'Controllo sintattico…': 'Checking the syntax…',
  'Sintassi R valida': 'Valid R syntax',
  'Numero di riga': 'Line number',
  // bench/editor.mjs
  'Riga {0}, colonna {1}': 'Line {0}, column {1}',
  'Limite dello script: 200.000 caratteri.': 'Limit of the script: 200,000 characters.',
  'Tab: inserisci due spazi': 'Tab: insert two spaces',
  'Inserisci ': 'Insert ',
  // bench/engine.mjs
  'Avvio R': 'Starting R',
  'Caricamento del motore R incluso nel laboratorio…': 'Loading the R engine included in the laboratory…',
  'Avvio del motore R sul dispositivo.': 'Starting the R engine on the device.',
  'Il motore non ha completato l’avvio entro due minuti.':
    'The engine did not finish starting within two minutes.',
  'Per chiudere la sessione di R usa «Reset sessione».': 'To close the R session use “Reset session”.',
  ' — pronto.': ' ready.',
  'Sessione R pronta. Scrivi ed esegui il tuo codice.': 'R session ready. Write and run your code.',
  'Avvio R non riuscito: ': 'Starting R failed: ',
  'Motore R non disponibile. Verifica i file del laboratorio e riprova. Editor e file locali sono disponibili.':
    'R engine not available. Check the files of the laboratory and try again. Editor and local files are available.',
  'Questa origine può essere condivisa con altri siti. Avvia R solo con codice e dati non sensibili e fidati. Continuare?':
    'This origin may be shared with other sites. Start R only with code and data that are trusted and not sensitive. Continue?',
  'Ricaricare la sessione? Gli oggetti R e i file generati non esportati possono andare persi. Lo script verrà conservato se il salvataggio è attivo e disponibile.':
    'Reload the session? R objects and generated files that were not exported may be lost. The script will be kept if saving is active and available.',
  // bench/examples.mjs
  'Vettori, filtri e tabelle': 'Vectors, filters and tables',
  '# Da seguire con «Al rallentatore»\nvoti <- c(24, 30, 27, 19)\nvoti + 1\nvoti + c(0, 2)\nalti <- voti[voti >= 24]\ncopia <- voti\ncopia[1] <- 18\nmedia <- function(v) {\n  sum(v) / length(v)\n}\nmedia(alti)\nesami <- data.frame(nome = c("Ada", "Ugo", "Lia", "Teo"), voto = voti)\nesami$promosso <- esami$voto >= 20\nesami[esami$promosso, ]\n':
    '# To be followed with “Slow motion”\ngrades <- c(24, 30, 27, 19)\ngrades + 1\ngrades + c(0, 2)\nhigh <- grades[grades >= 24]\ncopy <- grades\ncopy[1] <- 18\naverage <- function(v) {\n  sum(v) / length(v)\n}\naverage(high)\nexams <- data.frame(name = c("Ada", "Ugo", "Lia", "Teo"), grade = grades)\nexams$passed <- exams$grade >= 20\nexams[exams$passed, ]\n',
  'Statistica descrittiva': 'Descriptive statistics',
  '# Statistica descrittiva\nset.seed(42)\nx <- rnorm(100, mean = 20, sd = 4)\nsummary(x)\nsd(x)\nhist(x, col = "steelblue", main = "Distribuzione di x", xlab = "x")\n':
    '# Descriptive statistics\nset.seed(42)\nx <- rnorm(100, mean = 20, sd = 4)\nsummary(x)\nsd(x)\nhist(x, col = "steelblue", main = "Distribution of x", xlab = "x")\n',
  'Regressione lineare': 'Linear regression',
  '# Regressione lineare\nmodello <- lm(mpg ~ wt, data = mtcars)\nsummary(modello)\nplot(mtcars$wt, mtcars$mpg, pch = 19, col = "steelblue")\nabline(modello, col = "firebrick", lwd = 2)\n':
    '# Linear regression\nmodel <- lm(mpg ~ wt, data = mtcars)\nsummary(model)\nplot(mtcars$wt, mtcars$mpg, pch = 19, col = "steelblue")\nabline(model, col = "firebrick", lwd = 2)\n',
  'Importazione CSV': 'CSV import',
  '# Prima importa campione.csv dal tablet\ndati <- read.csv("campione.csv")\nhead(dati)\nsummary(dati)\n':
    '# First import sample.csv from your device\ndata <- read.csv("sample.csv")\nhead(data)\nsummary(data)\n',
  '# Pacchetto aggiuntivo (richiede Internet)\ninstall.packages("ggplot2")\nlibrary(ggplot2)\nggplot(mtcars, aes(wt, mpg)) +\n  geom_point() + geom_smooth(method = "lm") + theme_minimal()\n':
    '# Additional package (needs the Internet)\ninstall.packages("ggplot2")\nlibrary(ggplot2)\nggplot(mtcars, aes(wt, mpg)) +\n  geom_point() + geom_smooth(method = "lm") + theme_minimal()\n',
  '# Prima importa il file campione.xlsx\ninstall.packages("readxl")\nlibrary(readxl)\ndati <- read_excel("campione.xlsx")\nhead(dati)\nsummary(dati)\n':
    '# First import the file sample.xlsx\ninstall.packages("readxl")\nlibrary(readxl)\ndata <- read_excel("sample.xlsx")\nhead(data)\nsummary(data)\n',
  // bench/execution.mjs
  'R / esecuzione in corso…': 'R / running…',
  'Il codice contiene caratteri invisibili di direzione del testo ({0}), che possono farlo apparire diverso da ciò che viene eseguito. Eseguirlo comunque?':
    'The code contains invisible characters that change the direction of the text ({0}), which can make it look different from what is run. Run it anyway?',
  'Esecuzione annullata: il codice contiene caratteri di direzione del testo ({0}).':
    'Run cancelled: the code contains characters that change the direction of the text ({0}).',
  ': il laboratorio non può attendere una risposta dalla tastiera e la funzione prosegue senza. Assegna il valore nel codice, per esempio n <- 5.':
    ': the laboratory cannot wait for an answer from the keyboard and the function goes on without it. Assign the value in the code, for example n <- 5.',
  'Errore R': 'R error',
  'Ripristino della cartella di lavoro non riuscito. ': 'Restoring the working folder failed. ',
  '[{0} o più righe intermedie omesse: per vederle tutte, scrivile in un file]':
    '[{0} or more lines in between left out: to see them all, write them to a file]',
  'Output aggiuntivo omesso dal visualizzatore.': 'Further output left out by the viewer.',
  // bench/explorer.mjs
  'Apertura script…': 'Opening the script…',
  'Anteprima…': 'Preview…',
  'Apri nel Notebook · ': 'Open in the Notebook · ',
  // bench/files.mjs
  'Percorso di progetto non valido.': 'Invalid project path.',
  'Collegamenti simbolici non consentiti nei file del progetto':
    'Symbolic links are not allowed among the project files',
  'Troppi file nella cartella di progetto.': 'Too many files in the project folder.',
  'Elenco file incoerente.': 'Inconsistent file list.',
  'Percorso riservato o non valido.': 'Path reserved or not valid.',
  'File non disponibile.': 'File not available.',
  'Codifica non riconosciuta. Esporta il documento in UTF-8 e ricaricalo.':
    'Encoding not recognized. Export the document in UTF-8 and load it again.',
  '← Precedente': '← Previous',
  'Successiva →': 'Next →',
  'Apri nel Notebook': 'Open in the Notebook',
  'Anteprima binaria disattivata per sicurezza. Scarica il file e aprilo con un’applicazione fidata, oppure leggilo in R.':
    'Binary preview turned off for safety. Download the file and open it with an application you trust, or read it in R.',
  'cartella R /lab-r': 'R folder /lab-r',
  'archivio locale in attesa di R': 'local storage waiting for R',
  'Nessun file. Carica un dataset o salva lo script.': 'No files. Load a dataset or save the script.',
  Anteprima: 'Preview',
  'Lettura anteprima…': 'Reading the preview…',
  '↓ Scarica': '↓ Download',
  'Download file…': 'Downloading the file…',
  'Apri .R': 'Open .R',
  'Apri notebook': 'Open notebook',
  'Percorso R': 'R path',
  Elimina: 'Delete',
  'Eliminare ': 'Delete ',
  ' dal progetto?': ' from the project?',
  'Eliminazione file…': 'Deleting the file…',
  'Percorso non consentito.': 'Path not allowed.',
  'Limite archivio locale (96 MiB) raggiunto.': 'Limit of the local storage (96 MiB) reached.',
  'Sessione chiusa.': 'Session closed.',
  'Salvataggio dello script…': 'Saving the script…',
  'Sovrascrivere ': 'Overwrite ',
  'Aggiornamento file…': 'Updating the files…',
  'Preparazione archivio file…': 'Preparing the archive of the files…',
  'Archivio troppo grande: scarica i file singolarmente.':
    'Archive too large: download the files one at a time.',
  'Archivio troppo grande.': 'Archive too large.',
  'Nessun file da scaricare.': 'No files to download.',
  'Spostamento file…': 'Moving the file…',
  'Percorso attuale, relativo a /lab-r': 'Current path, relative to /lab-r',
  'Nuovo percorso relativo (es. data/campioni.csv)': 'New relative path (e.g. data/samples.csv)',
  'Origine non trovata o destinazione già esistente.': 'Source not found or destination already existing.',
  'Una scheda aperta usa già il percorso di destinazione.': 'An open tab already uses the destination path.',
  'Una scheda usa già questo nome. Chiudila prima di rinominare il file.':
    'A tab already uses this name. Close it before renaming the file.',
  // bench/help.mjs
  'Ricerca documentazione R…': 'Searching the R documentation…',
  'Argomento non trovato nei pacchetti installati.': 'Topic not found in the installed packages.',
  // bench/images.mjs
  'Massimo dodici figure per cella.': 'At most twelve figures per cell.',
  'Figura notebook non valida o troppo grande.': 'Notebook figure not valid or too large.',
  'Dimensioni figura notebook non valide.': 'Invalid size of the notebook figure.',
  // bench/importing.mjs
  'Troppi file selezionati.': 'Too many files selected.',
  'Caricamento file sul dispositivo…': 'Loading files from the device…',
  'File saltato (nome non valido o oltre il limite del profilo) · ':
    'File skipped (invalid name or over the limit of the profile) · ',
  'Caricato: ': 'Loaded: ',
  ' file non caricati. ': ' files not loaded. ',
  'Seleziona un documento .Rmd o .qmd.': 'Choose a .Rmd or .qmd document.',
  'Analisi intestazione…': 'Analyzing the header…',
  'Carica un CSV o TXT.': 'Load a CSV or TXT file.',
  'Suggerimento basato sulla prima riga; controlla i parametri.':
    'Suggestion based on the first line; check the parameters.',
  // bench/layout.mjs
  'Vista completa': 'Full view',
  'Modalità lavoro': 'Work mode',
  'Schermo intero non supportato: su iPad usa Aggiungi alla schermata Home.':
    'Full screen not supported: on iPad use Add to Home Screen.',
  'Origine: {0} utilizzati / {1} stimati. Non è una quota garantita.':
    'Origin: {0} used / {1} estimated. The quota is not guaranteed.',
  'Stima storage non disponibile. Esporta regolarmente i progetti.':
    'Storage estimate not available. Export your projects regularly.',
  // bench/library-cache.mjs
  'Cache libreria non cancellata: chiudi tutte le schede e cancella i dati del sito.':
    'Library cache not deleted: close all the tabs and delete the site data.',
  'Impossibile preparare la cache.': 'The cache cannot be prepared.',
  'Montaggio libreria locale…': 'Mounting the local library…',
  'La cache richiede HTTPS, origine dedicata e salvataggio attivo.':
    'The cache needs HTTPS, a dedicated origin and active saving.',
  'Ripristinare la libreria locale fidata? I pacchetti sono codice eseguibile; non usare cache di origine sconosciuta.':
    'Restore the trusted local library? Packages are executable code; do not use a cache of unknown origin.',
  'API filesystem persistente non disponibile.': 'Persistent file system API not available.',
  'Cache disattivata dopo il mancato ripristino.': 'Cache turned off after the failed restore.',
  'Cache montata. Installa dal Package Manager e scegli Salva cache.':
    'Cache mounted. Install from the Package Manager and choose Save cache.',
  'Sincronizzazione cache pacchetti…': 'Synchronizing the package cache…',
  'Cache non attiva o salvataggio sospeso.': 'Cache not active or saving suspended.',
  'Troppi file cache': 'Too many files in the cache',
  'Link simbolici nella cache': 'Symbolic links in the cache',
  'Cache sincronizzata (': 'Cache synchronized (',
  '). Versioni non garantite per il futuro.': '). Versions are not guaranteed for the future.',
  'Cancellazione cache libreria…': 'Deleting the library cache…',
  'Cache non abilitabile in questa origine.': 'The cache cannot be turned on in this origin.',
  'Eliminare i pacchetti conservati nella cache?': 'Delete the packages kept in the cache?',
  'Cancellazione incompleta.': 'Incomplete deletion.',
  'Svuotamento non confermato. Riprova oppure cancella i dati del sito.':
    'Emptying not confirmed. Try again or delete the site data.',
  'Cache svuotata e disattivata.': 'Cache emptied and turned off.',
  'Cache svuotata e disattivata. Puoi riaprirla in questa sessione.':
    'Cache emptied and turned off. You can open it again in this session.',
  // bench/local-data.mjs
  'analisi.R': 'analysis.R',
  'Nuovi salvataggi sospesi. Le copie già memorizzate restano finché non scegli Cancella dati locali.':
    'New saves suspended. The copies already stored remain until you choose Delete local data.',
  'Salvataggio locale riattivato.': 'Local saving turned on again.',
  'Cancellazione richiesta da un’altra scheda. Chiudi questa scheda; non riaprirla prima della conferma.':
    'Another tab asked for the deletion. Close this tab; do not open it again before the confirmation.',
  'Cancellare script, file e dati locali del laboratorio di R e chiudere la sessione? Scarica prima il lavoro. I file già scaricati non verranno cancellati.':
    'Delete script, files and local data of the R laboratory and close the session? Download your work first. Files already downloaded will not be deleted.',
  'Cancellazione dei dati locali…': 'Deleting the local data…',
  'Non è stato possibile verificare la cancellazione di localStorage. Usa le impostazioni del browser.':
    'The deletion of localStorage could not be verified. Use the settings of the browser.',
  'Dati locali del laboratorio di R cancellati. Chiudi questa scheda o ricarica per una nuova sessione senza salvataggio.':
    'Local data of the R laboratory deleted. Close this tab or reload for a new session without saving.',
  'Cancellazione non confermata: ': 'Deletion not confirmed: ',
  ' Cancella i dati del sito dal browser se necessario.': ' Delete the site data from the browser if needed.',
  // bench/main.mjs
  'Archivio locale non disponibile o non valido': 'Local storage not available or not valid',
  '# Analisi scientifica in R\n# Carica i dati da «Carica dati» o apri un progetto.\n':
    '# Scientific analysis in R\n# Load the data with “Load data” or open a project.\n',
  'Salvataggio sospeso': 'Saving suspended',
  'Origine GitHub Pages condivisa con possibili altri siti. Per un isolamento maggiore usa un’origine web dedicata. L’avvio di R è manuale in questa configurazione.':
    'GitHub Pages origin possibly shared with other sites. For stronger isolation use a dedicated web origin. In this configuration R is started by hand.',
  'Prima di avviare R, leggi l’avviso di sicurezza.': 'Before starting R, read the security notice.',
  'Ars Programmandi: apri il laboratorio direttamente, non dentro un iframe.':
    'Ars Programmandi: open the laboratory directly, outside any iframe.',
  'Ars Programmandi non consente l’esecuzione in iframe.':
    'Ars Programmandi does not allow running in an iframe.',
  ' Cache applicazione non disponibile.': ' Application cache not available.',
  'Avvio interfaccia non riuscito: ': 'Starting the interface failed: ',
  // bench/messages.mjs
  'Modifiche non salvate nel browser: esporta il progetto. ':
    'Changes not saved in the browser: export the project. ',
  'Errore: ': 'Error: ',
  'Avviso: ': 'Warning: ',
  ' dura da oltre 60 secondi. Attendi oppure usa Reset sessione per terminare il runtime ricaricando la pagina. Gli oggetti non esportati andranno persi.':
    ' has been going on for more than 60 seconds. Wait, or use Reset session to end the runtime by reloading the page. Objects that were not exported will be lost.',
  // bench/notebook-cell.mjs
  'Risultati da aggiornare: codice o celle precedenti modificati.':
    'Results to be updated: the code or earlier cells have changed.',
  '{0} nel notebook per la dimensione. {1} nella scheda Grafici.':
    '{0} in the notebook because of its size. {1} in the Charts tab.',
  'Una figura non è stata conservata': 'One figure was not kept',
  ' figure non sono state conservate': ' figures were not kept',
  'Si trova': 'It is',
  'Le ultime si trovano': 'The last ones are',
  'Eseguita senza output testuale.': 'Run without text output.',
  'Non eseguita': 'Not run',
  'Figura ': 'Figure ',
  'Intestazione YAML': 'YAML header',
  'Testo / Markdown e LaTeX': 'Text / Markdown and LaTeX',
  'Codice R': 'R code',
  'Sposta cella in alto': 'Move the cell up',
  'Sposta cella in basso': 'Move the cell down',
  'Elimina cella': 'Delete the cell',
  'Esegui il blocco R (Ctrl/⌘ + Maiusc + Invio)': 'Run the R block (Ctrl/⌘ + Shift + Enter)',
  '⤒ Precedenti': '⤒ Previous',
  'Esegui i chunk precedenti': 'Run the previous chunks',
  'Modifica YAML': 'Edit YAML',
  'Chiudi modifica': 'Close editing',
  'Eliminare la cella?': 'Delete the cell?',
  'Opzioni del chunk {0}': 'Options of chunk {0}',
  'Cella {0}': 'Cell {0}',
  'eval = FALSE: il chunk si esegue solo con il proprio pulsante; «Esegui tutte» e «Precedenti» lo saltano.':
    'eval = FALSE: the chunk runs only with its own button; “Run all” and “Previous” skip it.',
  // bench/notebook-data.mjs
  'Usare ': 'Use ',
  ' come ': ' as ',
  ' per questa lezione?': ' for this lesson?',
  'Il notebook usa più file con questo nome. Seleziona il numero del percorso per ':
    'The notebook uses several files with this name. Choose the number of the path for ',
  'Percorso non valido per ': 'Invalid path for ',
  'Caricare ': 'Load ',
  'CSV disponibile in ': 'CSV available in ',
  ' file CSV caricati.': ' CSV files loaded.',
  ' Esegui il blocco per aggiornare i risultati.': ' Run the block to update the results.',
  'Preparazione del CSV…': 'Preparing the CSV…',
  'File mancante · ': 'Missing file · ',
  'Usa CSV già caricato': 'Use a CSV already loaded',
  'Carica CSV per questo blocco': 'Load a CSV for this block',
  'File disponibile · ': 'File available · ',
  '▶ Riesegui blocco': '▶ Run the block again',
  'Manca il file ': 'Missing file ',
  'Mancano i file ': 'Missing files ',
  ' e altri ': ' and others ',
  'Il codice richiede la cartella ': 'The code needs the folder ',
  'Copia ': 'Copy ',
  ' in ': ' to ',
  'Carica ': 'Load ',
  'Seleziona file con estensione .csv.': 'Choose a file with extension .csv.',
  // bench/notebook-file.mjs
  'Percorso del notebook non valido.': 'Invalid notebook path.',
  'Rileggere ': 'Read again ',
  ' dal file? Le modifiche e i risultati della scheda saranno sostituiti.':
    ' from the file? The changes and the results of the tab will be replaced.',
  'Notebook aperto: ': 'Notebook opened: ',
  ' chunk R. Nessun codice è stato eseguito.': ' R chunks. No code was run.',
  'Salvataggio notebook…': 'Saving the notebook…',
  ' con il notebook?': ' with the notebook?',
  'Nome del notebook nel progetto (.Rmd o .qmd)': 'Name of the notebook in the project (.Rmd or .qmd)',
  'Questo notebook è aperto in un’altra scheda. Scegli un nome diverso.':
    'This notebook is open in another tab. Choose a different name.',
  'Notebook salvato nel progetto: ': 'Notebook saved in the project: ',
  '. Gli output restano nel progetto, fuori dal file.':
    '. The outputs stay in the project, outside the file.',
  // bench/notebook-report.mjs
  '<!doctype html><html lang="it"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>':
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>',
  '</h1><p>Ars Programmandi · Notebook di R · Output salvati, non ricalcolati</p>':
    '</h1><p>Ars Programmandi · R notebook · Saved outputs, not recomputed</p>',
  '<p class="stale">Risultati da aggiornare: codice o celle precedenti modificati.</p>':
    '<p class="stale">Results to be updated: the code or earlier cells have changed.</p>',
  'Figura {0} della cella {1}': 'Figure {0} of cell {1}',
  'Figura {0}': 'Figure {0}',
  // bench/notebook-run.mjs
  'Avvio del motore R…': 'Starting the R engine…',
  'Esecuzione sospesa. Per riprovare scegli Avvia R.': 'Run suspended. To try again choose Start R.',
  'Il chunk richiede il pacchetto ': 'The chunk needs the package ',
  ', non installato. Scaricarlo ora dal repository dei pacchetti WebAssembly?':
    ', which is not installed. Download it now from the repository of WebAssembly packages?',
  'Download e installazione dei pacchetti…': 'Downloading and installing the packages…',
  'Blocco eseguito. Il risultato è sotto il codice.': 'Block run. The result is below the code.',
  'Errore nel blocco R. Consulta il messaggio sotto il codice.':
    'Error in the R block. Read the message below the code.',
  'Esecuzione del blocco ': 'Running block ',
  ' di ': ' of ',
  'Esecuzione interrotta al blocco ': 'Run interrupted at block ',
  '. Il messaggio di R è sotto il codice.': '. The message of R is below the code.',
  'Blocchi eseguiti · ': 'Blocks run · ',
  ' su ': ' out of ',
  '. Risultati sotto ciascun blocco.': '. Results below each block.',
  ' Figure non conservate nel documento: {0}.': ' Figures not kept in the document: {0}.',
  'Nessun blocco R da eseguire.': 'No R block to run.',
  // bench/notebook.mjs
  'Scarica .qmd': 'Download .qmd',
  'Scarica .Rmd': 'Download .Rmd',
  'Documento: ': 'Document: ',
  'Notebook del progetto: non ancora salvato come .Rmd o .qmd.':
    'Notebook of the project: not saved yet as .Rmd or .qmd.',
  '# Scrivi codice R\n': '# Write R code\n',
  'Il notebook ha già un’intestazione YAML.': 'The notebook already has a YAML header.',
  // bench/package-lists.mjs
  'Catalogo non valido.': 'Invalid catalog.',
  // bench/packages.mjs
  'Nessun pacchetto corrispondente.': 'No matching package.',
  'Installazione: ': 'Installation: ',
  'Non installati o non disponibili per WebR: ': 'Not installed or not available for WebR: ',
  'Pacchetti già installati.': 'Packages already installed.',
  'Aggiornamento pacchetti…': 'Updating the packages…',
  'Ripristino pacchetti compatibili…': 'Restoring compatible packages…',
  // bench/plots.mjs
  'Nessun grafico. Prova hist(rnorm(100)).': 'No charts. Try hist(rnorm(100)).',
  'Grafico prodotto da R': 'Chart produced by R',
  'Grafico aggiornato: si trova nella scheda Grafici.': 'Chart updated: it is in the Charts tab.',
  'Un grafico: si trova nella scheda Grafici.': 'One chart: it is in the Charts tab.',
  '{0} grafici: si trovano nella scheda Grafici.': '{0} charts: they are in the Charts tab.',
  '{0} grafici: la scheda Grafici conserva gli ultimi {1}. Il profilo Avanzato, nelle preferenze, ne conserva di più.':
    '{0} charts: the Charts tab keeps the last {1}. The Advanced profile, in the preferences, keeps more.',
  'Alcuni grafici superano i limiti di visualizzazione.': 'Some charts exceed the display limits.',
  'Salvataggio grafico PNG…': 'Saving the PNG chart…',
  'Nessun grafico selezionato.': 'No chart selected.',
  'Esportazione grafico non riuscita.': 'Exporting the chart failed.',
  'Grafico R ': 'R chart ',
  '{0} × {1} pixel · dimensioni originali disponibili nel PNG':
    '{0} × {1} pixels · original size available in the PNG',
  // bench/project-file.mjs
  'Progetto esportato.': 'Project exported.',
  'Notebook troppo grande.': 'Notebook too large.',
  'Struttura notebook non valida.': 'Invalid notebook structure.',
  'Binding R bloccato o attivo: il progetto corrente rimane aperto.':
    'Locked or active R binding: the current project stays open.',
  'Ripristino interrotto. I file precedenti sono conservati in ':
    'Restore interrupted. The previous files are kept in ',
  'Aprire questo progetto fidato? Sostituirà script, file e oggetti correnti. Nessuno script sarà eseguito automaticamente. Esporta prima il lavoro corrente.':
    'Open this trusted project? It will replace the current script, files and objects. No script will be run automatically. Export the current work first.',
  'Ripristinare anche gli oggetti RData? La deserializzazione e l’uso degli oggetti possono eseguire codice. Premi Annulla per aprire solo script e file.':
    'Restore the RData objects too? Deserializing and using the objects can run code. Press Cancel to open only script and files.',
  'Progetto aperto. Per reinstallare eventuali pacchetti mancanti usa Pacchetti.':
    'Project opened. To install any missing packages again use Packages.',
  'Pulizia temporanei: ': 'Cleaning temporary files: ',
  'Esportazione progetto ZIP…': 'Exporting the project as ZIP…',
  'Lettura progetto ZIP…': 'Reading the project ZIP…',
  // bench/projects.mjs
  'File del progetto oltre il limite. Scarica o elimina alcuni file.':
    'Project files over the limit. Download or delete some files.',
  '# Nuovo progetto\n': '# New project\n',
  'La gestione multiprogetto richiede il salvataggio locale. Disattiva la modalità senza salvataggi.':
    'Managing several projects requires local saving. Turn off the mode without saving.',
  'Cambiare progetto? Script e file saranno salvati localmente; gli oggetti in memoria R e i grafici non esportati andranno persi.':
    'Change project? Script and files will be saved locally; the objects in the memory of R and the charts that were not exported will be lost.',
  'Salvataggio e cambio progetto…': 'Saving and changing project…',
  'Massimo 20 progetti.': 'At most 20 projects.',
  'Progetto non trovato.': 'Project not found.',
  'Cambio progetto non riuscito: ': 'Changing project failed: ',
  'Salvataggio sospeso.': 'Saving suspended.',
  'Includere nel backup la bozza aperta al posto del file ':
    'Include in the backup the open draft instead of the file ',
  '? Il file del progetto rimarrà intatto.': '? The file of the project will stay as it is.',
  'Metadati del progetto oltre 9 MiB: riduci cronologia o figure prima del backup.':
    'Project metadata over 9 MiB: reduce history or figures before the backup.',
  'Progetti locali non disponibili: ': 'Local projects not available: ',
  'Progetto iniziale': 'Initial project',
  'Nome del progetto': 'Name of the project',
  'Nuovo progetto': 'New project',
  'Nome della copia': 'Name of the copy',
  ' (copia)': ' (copy)',
  'Rinomina del progetto…': 'Renaming the project…',
  'Nuovo nome del progetto': 'New name of the project',
  'Progetto rinominato.': 'Project renamed.',
  'Eliminazione progetto archiviato…': 'Deleting the archived project…',
  'Mantieni almeno un progetto.': 'Keep at least one project.',
  'Nome esatto del progetto ARCHIVIATO da eliminare (non quello aperto):\n':
    'Exact name of the ARCHIVED project to delete (not the open one):\n',
  'Nome non trovato o ambiguo.': 'Name not found or ambiguous.',
  'Eliminare definitivamente ': 'Permanently delete ',
  ' dal browser?': ' from the browser?',
  'Progetto archiviato eliminato.': 'Archived project deleted.',
  'Progetto cambiato in un’altra scheda. Ricarica prima di continuare.':
    'The project was changed in another tab. Reload before going on.',
  'Preparazione backup ZIP…': 'Preparing the ZIP backup…',
  // bench/record.mjs
  'Salvataggio annullato.': 'Saving cancelled.',
  'Nome progetto non valido (1–80 caratteri).': 'Invalid project name (1–80 characters).',
  '\n[Output abbreviato]': '\n[Output shortened]',
  'Le schede e i risultati superano i 9 MiB del progetto. Salva e chiudi una scheda del notebook oppure rimuovi alcune figure.':
    'The tabs and the results exceed the 9 MiB of the project. Save and close a notebook tab or remove some figures.',
  'Fine riga del notebook non valida.': 'Invalid line ending in the notebook.',
  'Bozza del notebook non valida.': 'Invalid notebook draft.',
  'Cella notebook non valida.': 'Invalid notebook cell.',
  'Output della cella non valido o oltre 12.000 caratteri.':
    'The output of the cell is not valid or exceeds 12,000 characters.',
  'Figure del notebook oltre 6 MiB. Esporta o rimuovi alcune figure.':
    'The figures of the notebook exceed 6 MiB. Export or remove some of them.',
  'Testo originale della cella non valido.': 'Invalid original text of the cell.',
  'Intestazione del chunk non valida.': 'Invalid chunk header.',
  'Metadati IDE non validi.': 'Invalid IDE metadata.',
  'Massimo 24 script aperti.': 'At most 24 open scripts.',
  'Schede duplicate o troppo grandi.': 'Tabs duplicated or too large.',
  'Elenco delle bozze non valido.': 'Invalid list of drafts.',
  'Massimo 24 notebook aperti. Salva e chiudi una scheda prima di aprirne un’altra.':
    'At most 24 open notebooks. Save and close a tab before opening another one.',
  'Esiste già una scheda per questo notebook.': 'There is already a tab for this notebook.',
  'Bozza non disponibile. Apri il documento dai file del progetto.':
    'Draft not available. Open the document from the files of the project.',
  'Registro progetti non valido.': 'Invalid project register.',
  'Identificatore progetto non valido.': 'Invalid project identifier.',
  'Progetto non disponibile.': 'Project not available.',
  // bench/reproducibility.mjs
  'Versioni rilevate al momento della generazione; seed corrente.':
    'Versions found when the manifest was generated; current seed.',
  ' con il nuovo manifesto?': ' with the new manifest?',
  'Checkpoint creato.': 'Checkpoint created.',
  Ripristina: 'Restore',
  'Nessun checkpoint.': 'No checkpoints.',
  'Calcolo SHA-256 e sessionInfo…': 'Computing SHA-256 and sessionInfo…',
  'Salvataggio manifesto…': 'Saving the manifest…',
  'Preparazione manifesto…': 'Preparing the manifest…',
  // bench/rmd.mjs
  'Documento non valido.': 'Invalid document.',
  'Opzioni del chunk non valide: iniziano con «r» e non contengono graffe né accenti gravi.':
    'Invalid chunk options: they start with “r” and contain no braces or backticks.',
  'Un blocco di testo supera 50.000 caratteri senza righe vuote.':
    'A block of text exceeds 50,000 characters without empty lines.',
  'Documento oltre 500.000 caratteri.': 'Document over 500,000 characters.',
  'Un chunk supera 50.000 caratteri.': 'A chunk exceeds 50,000 characters.',
  'Intestazione YAML oltre 50.000 caratteri.': 'YAML header over 50,000 characters.',
  'Il documento ha {0} sezioni: il notebook ne gestisce al massimo {1}.':
    'The document has {0} sections: the notebook handles at most {1}.',
  'Il nome del notebook termina con .Rmd o .qmd.': 'The name of the notebook ends in .Rmd or .qmd.',
  // bench/run.mjs
  'Nessuna istruzione da eseguire da questa riga in poi.': 'No instruction to run from this line on.',
  // bench/saving.mjs
  'Il salvataggio è passato a un’altra scheda. Qui le nuove modifiche non vengono salvate.':
    'Saving has passed to another tab. New changes made here are not saved.',
  'Salvato nel browser': 'Saved in the browser',
  'notebook e schede': 'notebook and tabs',
  'Modifiche non salvate (': 'Changes not saved (',
  '): esporta il progetto': '): export the project',
  'Salvataggio in corso…': 'Saving…',
  'File non salvati nel browser perché troppo grandi: ':
    'Files not saved in the browser because they are too large: ',
  'Salvataggio locale non riuscito: ': 'Local saving failed: ',
  '. Esporta il progetto.': '. Export the project.',
  'Modifiche locali…': 'Local changes…',
  'Salvare da questa scheda? La pagina si ricarica con l’ultima copia salvata: le modifiche fatte qui, gli oggetti R e i grafici andranno persi. Scarica prima ciò che vuoi conservare.':
    'Save from this tab? The page reloads with the last saved copy: the changes made here, the R objects and the charts will be lost. Download first whatever you want to keep.',
  'L’altra scheda sta ancora lavorando. Attendi la fine del calcolo o chiudila, poi riprova.':
    'The other tab is still working. Wait for the calculation to end or close it, then try again.',
  // bench/scripts.mjs
  'Esiste già una scheda con questo nome.': 'There is already a tab with this name.',
  'Scheda non disponibile.': 'Tab not available.',
  'Sostituire il contenuto della scheda ': 'Replace the content of the tab ',
  'Nome del nuovo script': 'Name of the new script',
  '# Nuovo script R\n': '# New R script\n',
  'Mantieni almeno una scheda aperta.': 'Keep at least one tab open.',
  'Chiudere la scheda? Scarica o salva lo script nel progetto per conservarlo.':
    'Close the tab? Download the script or save it in the project to keep it.',
  // bench/slow-motion.mjs
  'Lo script contiene soltanto commenti: scrivi almeno un’istruzione, oppure apri un esempio.':
    'The script contains only comments: write at least one instruction, or open an example.',
  'R non è in funzione.': 'R is not running.',
  // bench/storage.mjs
  'Persistenza disattivata.': 'Persistence turned off.',
  'Archivio locale bloccato da un’altra scheda.': 'Local storage locked by another tab.',
  'Cancellazione non confermata: chiudi tutte le altre schede del laboratorio e riprova.':
    'Deletion not confirmed: close all the other tabs of the laboratory and try again.',
  // bench/teaching.mjs
  'Statistica descrittiva. Calcola media, deviazione standard e istogramma di x. Salva la media in m.':
    'Descriptive statistics. Compute mean, standard deviation and histogram of x. Save the mean in m.',
  'x <- c(12, 15, 18, 21, 24)\n# Completa qui\n': 'x <- c(12, 15, 18, 21, 24)\n# Complete here\n',
  'm non esiste ancora: completa lo script ed eseguilo':
    'm does not exist yet: complete the script and run it',
  'Stima la regressione lineare mpg ~ wt su mtcars. Conserva il modello in fit e interpreta il coefficiente.':
    'Estimate the linear regression mpg ~ wt on mtcars. Keep the model in fit and interpret the coefficient.',
  'fit non esiste ancora: completa lo script ed eseguilo':
    'fit does not exist yet: complete the script and run it',
  'Preparazione consegna ZIP…': 'Preparing the ZIP for submission…',
  'esercizio.json': 'exercise.json',
  'esercizio.R': 'exercise.R',
  'Eseguire il test R? Usa solo esercizi fidati.': 'Run the R test? Use only trusted exercises.',
  'Autovalutazione locale…': 'Local self-assessment…',
  'PASS — criterio soddisfatto': 'PASS: criterion met',
  'Rivedi il criterio': 'Check the criterion again',
  'Errore:': 'Error:',
  'Esercizio troppo grande.': 'Exercise too large.',
  'Esercizio non valido.': 'Invalid exercise.',
  'Esercizio caricato, nessun codice eseguito.': 'Exercise loaded, no code was run.',
  // bench/viewer.mjs
  'Elenco oggetti non valido.': 'Invalid list of objects.',
  'Nessun oggetto in .GlobalEnv. Esegui uno script.': 'No objects in .GlobalEnv. Run a script.',
  Visualizza: 'View',
  'Anteprima oggetto…': 'Previewing the object…',
  'Lettura dati…': 'Reading the data…',
  '{0} / {1} righe · pagina {2} / {3} · colonne {4}–{5} / {6}. Filtri e ordinamento sull’intero oggetto; celle visualizzate fino a 500 caratteri. NA calcolati prima del filtro.':
    '{0} / {1} rows · page {2} / {3} · columns {4}–{5} / {6}. Filters and sorting on the whole object; cells shown up to 500 characters. NA counted before the filter.',
  'Aggiornamento oggetti…': 'Updating the objects…',
  'pagina.csv': 'page.csv',
  'Esportazione dati filtrati…': 'Exporting the filtered data…',
  // common/fingerprint.mjs
  'SHA-256 richiede HTTPS o localhost.': 'SHA-256 needs HTTPS or localhost.',
  // common/markdown.mjs
  '[immagine: ': '[image: ',
  // common/math.mjs
  'Formula troppo complessa': 'Formula too complex',
  'Gruppo incompleto': 'Incomplete group',
  'Formula incompleta': 'Incomplete formula',
  // common/paths.mjs
  'Percorso script non valido.': 'Invalid script path.',
  'Dimensione file non valida o oltre il limite.': 'File size not valid or over the limit.',
  'Troppi file.': 'Too many files.',
  'Percorso non valido.': 'Invalid path.',
  'Percorsi duplicati o in conflitto.': 'Paths duplicated or in conflict.',
  'Conflitto tra file e cartella.': 'Conflict between a file and a folder.',
  'Archivio locale non valido.': 'Invalid local storage.',
  'Voce locale non valida.': 'Invalid local entry.',
  'File locale non valido.': 'Invalid local file.',
  'Archivio locale troppo grande.': 'Local storage too large.',
  // common/r-code.mjs
  'Risposta del parser non valida.': 'Invalid answer from the parser.',
  // common/text.mjs
  '\n[Anteprima limitata ai primi 16.000 byte]': '\n[Preview limited to the first 16,000 bytes]',
  // common/theme-button.mjs
  'Tema scuro': 'Dark theme',
  'Tema chiaro': 'Light theme',
  // common/zip.mjs
  'Archivio ZIP non valido o non supportato. Usa uno ZIP esportato da Ars Programmandi.':
    'ZIP archive not valid or not supported. Use a ZIP exported from Ars Programmandi.',
  // home/home.mjs
  'Riprendi con ': 'Resume with ',
  // lab/arm/assembler.mjs
  'svc #0, con il numero del servizio in x8': 'svc #0, with the number of the service in x8',
  'adr oppure add': 'adr or add',
  'subs e poi b.ne': 'subs and then b.ne',
  'tre mov con un registro di appoggio': 'three mov with a spare register',
  '.zero, .skip o .space': '.zero, .skip or .space',
  'Le istruzioni di ARM cominciano a un indirizzo multiplo di 4: dopo i dati scritti fra le istruzioni serve .align 2.':
    'ARM instructions start at an address that is a multiple of 4: after data written among the instructions you need .align 2.',
  '{0} è un’istruzione di x86. Su ARM si scrive {1}.': '{0} is an x86 instruction. On ARM you write {1}.',
  'Le istruzioni che lavorano su molti numeri insieme, con registri come v0.4s, non sono disponibili nel simulatore. Per un numero alla volta ci sono fadd, fmul, fcmp e altre, con i registri d e s.':
    'The instructions that work on many numbers together, with registers such as v0.4s, are not available in the simulator. For one number at a time there are fadd, fmul, fcmp and others, with the registers d and s.',
  'Istruzione sconosciuta: ': 'Unknown instruction: ',
  ' Intendevi «': ' Did you mean “',
  ' Se è un’etichetta, aggiungi i due punti.': ' If it is a label, add the colon.',
  ' richiede il numero di posti, per esempio ': ' needs the number of places, for example ',
  'Il numero di posti deve stare fra 0 e 63.': 'The number of places must be between 0 and 63.',
  'Manca la parentesi quadra chiusa.': 'The closing square bracket is missing.',
  'Dopo la parentesi quadra chiusa può esserci soltanto un punto esclamativo o una virgola.':
    'After the closing square bracket there can be only an exclamation mark or a comma.',
  'Fra parentesi quadre va prima il registro che contiene l’indirizzo, per esempio [x1]. Per un’etichetta si usa ldr x1, =etichetta e poi [x1].':
    'Square brackets hold first the register that contains the address, for example [x1]. For a label you use ldr x1, =label and then [x1].',
  'L’indirizzo sta in un registro a 64 bit, da x0 a x30 oppure sp.':
    'The address is in a 64-bit register, from x0 to x30 or sp.',
  'Un indirizzo contiene al massimo un registro, un indice e uno spostamento.':
    'An address contains at most a register, an index and a shift.',
  'sp non può essere usato come indice.': 'sp cannot be used as an index.',
  'Con un indice la base non può cambiare: togli il punto esclamativo.':
    'With an index the base cannot change: remove the exclamation mark.',
  'L’indice accetta lsl, uxtw, sxtw o sxtx.': 'The index accepts lsl, uxtw, sxtw or sxtx.',
  'Un indice a 32 bit va esteso: aggiungi sxtw, o uxtw se è senza segno.':
    'A 32-bit index must be extended: add sxtw, or uxtw if it is unsigned.',
  ' si usa con un indice a 32 bit, come w2.': ' is used with a 32-bit index, such as w2.',
  'Uno spostamento si usa soltanto con un indice in un registro.':
    'A shift is used only with an index in a register.',
  'Manca un operando.': 'An operand is missing.',
  'Manca una virgola fra gli operandi, dopo ': 'A comma is missing between the operands, after ',
  ' Si scrive, per esempio, {0}{1}.': ' You write, for example, {0}{1}.',
  '{0} lavora soltanto con registri e numeri: su ARM la memoria si legge con ldr e si scrive con str.':
    '{0} works only with registers and numbers: on ARM memory is read with ldr and written with str.',
  'Il primo operando di {0} è la destinazione: deve essere un registro.':
    'The first operand of {0} is the destination: it must be a register.',
  'Il secondo operando di {0} è un indirizzo in un registro fra parentesi quadre, per esempio [x1].{1}':
    'The second operand of {0} is an address in a register between square brackets, for example [x1].{1}',
  ' Per avere l’indirizzo di un’etichetta: ldr {0}, =etichetta.':
    ' To get the address of a label: ldr {0}, =label.',
  'Per usare {0} come indirizzo va scritto fra parentesi quadre: {1} {2}, [{3}].':
    'To use {0} as an address you write it between square brackets: {1} {2}, [{3}].',
  'sp non è ammesso qui in {0}.': 'sp is not allowed here in {0}.',
  '{0} richiede {1} operandi, qui ce ne sono {2}.': '{0} needs {1} operands, and here there are {2}.',
  'I registri di {0} non hanno la dimensione giusta.': 'The registers of {0} do not have the right size.',
  'Operandi non ammessi per {0}.': 'Operands not allowed for {0}.',
  'Dopo [registro] può seguire una distanza soltanto se fra parentesi c’è il solo registro.':
    'After [register] a distance can follow only if the brackets hold just the register.',
  'Dopo la parentesi quadra serve un numero, per esempio [x1], #8.':
    'After the square bracket a number is needed, for example [x1], #8.',
  istruzione: 'instruction',
  '{0} non lavora con i registri d e s. Per i numeri con la virgola ci sono fadd, fmul, fcmp, fmov e altre: si trovano nella guida.':
    '{0} does not work with the registers d and s. For numbers with decimals there are fadd, fmul, fcmp, fmov and others: you find them in the guide.',
  'Gli operandi hanno dimensioni diverse: {0} ({1} bit) e {2} ({3} bit). Usa registri tutti x o tutti w.':
    'The operands have different sizes: {0} ({1} bits) and {2} ({3} bits). Use registers that are all x or all w.',
  'Lo spostamento va da 0 a {0}.': 'The shift goes from 0 to {0}.',
  'Per sommare {0} a un registro a 64 bit serve l’estensione: {1}, sxtw.':
    'To add {0} to a 64-bit register you need the extension: {1}, sxtw.',
  'Con {0} il registro da estendere è {1}.': 'With {0} the register to extend is {1}.',
  '{0} va da {1} a {2}.': '{0} goes from {1} to {2}.',
  'Il numero di ': 'The number of ',
  'La posizione è lsl #0, #16': 'The position is lsl #0, #16',
  ', #32 o #48.': ', #32 or #48.',
  'Un numero si può spostare soltanto con lsl #12.': 'A number can be shifted only with lsl #12.',
  'Il numero di posti': 'The number of places',
  'La posizione': 'The position',
  'Il numero di bit': 'The number of bits',
  'La posizione del bit': 'The position of the bit',
  'Il numero da confrontare': 'The number to compare',
  'Il valore dei flag': 'The value of the flags',
  'Il numero {0} non entra in {1} bit.': 'The number {0} does not fit in {1} bits.',
  'mov copia un numero o un registro. Per l’indirizzo di {0} usa ldr {1}, ={2}.':
    'mov copies a number or a register. For the address of {0} use ldr {1}, ={2}.',
  'Lo stesso registro contiene il dato e il nuovo indirizzo: usa un registro diverso per la base.':
    'The same register holds the data and the new address: use a different register for the base.',
  'ldp richiede due registri diversi.': 'ldp needs two different registers.',
  'Il secondo operando di {0} è un indirizzo in un registro fra parentesi quadre, per esempio [x1]. Per mettere un numero in {1}: mov {2}, #{3}.':
    'The second operand of {0} is an address in a register between square brackets, for example [x1]. To put a number in {1}: mov {2}, #{3}.',
  // lab/arm/encoder.mjs
  'La destinazione di un salto è l’indirizzo di un’istruzione, multiplo di 4.':
    'The destination of a jump is the address of an instruction, a multiple of 4.',
  'La destinazione del salto è troppo lontana per ': 'The destination of the jump is too far for ',
  'Il numero {0} non entra in {1}, che accetta valori da 0 a 4095 oppure multipli di 4096 fino a 16773120. Mettilo prima in un registro con ldr registro, ={2}.':
    'The number {0} does not fit in {1}, which accepts values from 0 to 4095 or multiples of 4096 up to 16773120. Put it in a register first with ldr register, ={2}.',
  'Con l’estensione di un registro lo spostamento va da 0 a 4.':
    'With the extension of a register the shift goes from 0 to 4.',
  ' non accetta ror: usa lsl, lsr o asr.': ' does not accept ror: use lsl, lsr or asr.',
  'Il numero {0} non si può scrivere in {1}: le operazioni sui bit accettano gruppi di uno consecutivi, eventualmente ripetuti, come 0xff o 0xf0f0. Mettilo prima in un registro.':
    'The number {0} cannot be written in {1}: the operations on bits accept groups of consecutive ones, possibly repeated, such as 0xff or 0xf0f0. Put it in a register first.',
  'Il numero {0} non entra in un solo mov. Usa ldr {1}, ={2}, oppure movz seguito da movk.':
    'The number {0} does not fit in a single mov. Use ldr {1}, ={2}, or movz followed by movk.',
  'Un numero non si copia direttamente in sp: passa da un registro.':
    'A number cannot be copied directly into sp: go through a register.',
  'L’etichetta è troppo lontana per ': 'The label is too far for ',
  'La distanza di {0} deve essere un multiplo di {1}.': 'The distance of {0} must be a multiple of {1}.',
  'La distanza di {0} va da {1} a {2}.': 'The distance of {0} goes from {1} to {2}.',
  'La costante è troppo lontana.': 'The constant is too far.',
  'L’indice si può moltiplicare soltanto per la dimensione del dato: qui {0}.':
    'The index can be multiplied only by the size of the data: here {0}.',
  'nessuno spostamento': 'no shift',
  'Quando la base cambia, la distanza va da −256 a 255.':
    'When the base changes, the distance goes from −256 to 255.',
  'La distanza {0} non entra in {1}: va da −256 a 255, oppure fino a {2} se è un multiplo di {3}. Calcola prima l’indirizzo con add.':
    'The distance {0} does not fit in {1}: it goes from −256 to 255, or up to {2} if it is a multiple of {3}. Compute the address first with add.',
  'Codifica mancante: ': 'Missing encoding: ',
  // lab/arm/isa.mjs
  'i valori confrontati sono uguali (Z = 1)': 'the values compared are equal (Z = 1)',
  'i valori confrontati sono diversi (Z = 0)': 'the values compared are different (Z = 0)',
  'il primo è maggiore o uguale, senza segno (C = 1)': 'the first is greater or equal, unsigned (C = 1)',
  'il primo è minore, senza segno (C = 0)': 'the first is less, unsigned (C = 0)',
  'il risultato è negativo (N = 1)': 'the result is negative (N = 1)',
  'il risultato non è negativo (N = 0)': 'the result is not negative (N = 0)',
  'l’operazione con segno è traboccata (V = 1)': 'the signed operation has overflowed (V = 1)',
  'non c’è traboccamento con segno (V = 0)': 'there is no signed overflow (V = 0)',
  'il primo è maggiore, senza segno (C = 1 e Z = 0)': 'the first is greater, unsigned (C = 1 and Z = 0)',
  'il primo è minore o uguale, senza segno (C = 0 oppure Z = 1)':
    'the first is less or equal, unsigned (C = 0 or Z = 1)',
  'il primo è maggiore o uguale, con segno (N uguale a V)':
    'the first is greater or equal, signed (N equal to V)',
  'il primo è minore, con segno (N diverso da V)': 'the first is less, signed (N different from V)',
  'il primo è maggiore, con segno (Z = 0 e N uguale a V)':
    'the first is greater, signed (Z = 0 and N equal to V)',
  'il primo è minore o uguale, con segno (Z = 1 oppure N diverso da V)':
    'the first is less or equal, signed (Z = 1 or N different from V)',
  Trasferimento: 'Data transfer',
  'Copia il secondo operando, un registro o un numero, nel primo. I flag non cambiano.':
    'Copies the second operand, a register or a number, into the first. The flags do not change.',
  'Copia il registro invertendo tutti i bit.': 'Copies the register inverting all the bits.',
  'Mette nel registro un numero di 16 bit, nella posizione indicata, e azzera gli altri bit.':
    'Puts a 16-bit number in the register, at the position given, and clears the other bits.',
  'Sostituisce 16 bit del registro nella posizione indicata e conserva gli altri.':
    'Replaces 16 bits of the register at the position given and keeps the others.',
  'Mette nel registro il numero di 16 bit con tutti i bit invertiti.':
    'Puts in the register the 16-bit number with all the bits inverted.',
  'x0, etichetta': 'x0, label',
  'Calcola l’indirizzo dell’etichetta a partire dal pc e lo mette nel registro.':
    'Computes the address of the label starting from the pc and puts it in the register.',
  'Calcola l’inizio della pagina da 4096 byte che contiene l’etichetta. Il resto si aggiunge con :lo12:.':
    'Computes the beginning of the 4096-byte page that contains the label. The rest is added with :lo12:.',
  Memoria: 'Memory',
  'Legge dalla memoria 8 byte (registro x) o 4 byte (registro w) e li mette nel registro.':
    'Reads 8 bytes (x register) or 4 bytes (w register) from memory and puts them in the register.',
  'Scrive nella memoria il contenuto del registro: 8 byte se è x, 4 se è w.':
    'Writes the content of the register to memory: 8 bytes if it is x, 4 if it is w.',
  'Legge un byte e azzera gli altri bit del registro.':
    'Reads one byte and clears the other bits of the register.',
  'Scrive nella memoria il byte basso del registro.': 'Writes the low byte of the register to memory.',
  'Legge due byte e azzera gli altri bit del registro.':
    'Reads two bytes and clears the other bits of the register.',
  'Scrive nella memoria i due byte bassi del registro.':
    'Writes the two low bytes of the register to memory.',
  'Legge un byte con segno e ripete il segno nei bit aggiunti.':
    'Reads a signed byte and repeats the sign in the added bits.',
  'Legge due byte con segno e ripete il segno nei bit aggiunti.':
    'Reads two signed bytes and repeats the sign in the added bits.',
  'Legge quattro byte con segno e ripete il segno nei bit aggiunti.':
    'Reads four signed bytes and repeats the sign in the added bits.',
  'Legge due registri da posizioni consecutive della memoria.':
    'Reads two registers from consecutive positions of memory.',
  'Scrive due registri in posizioni consecutive della memoria.':
    'Writes two registers to consecutive positions of memory.',
  Aritmetica: 'Arithmetic',
  'Somma il secondo e il terzo operando e mette il risultato nel primo.':
    'Adds the second and the third operand and puts the result in the first.',
  'Sottrae il terzo operando dal secondo e mette il risultato nel primo.':
    'Subtracts the third operand from the second and puts the result in the first.',
  'Come add, e aggiorna i flag.': 'Same as add, and updates the flags.',
  'Come sub, e aggiorna i flag.': 'Same as sub, and updates the flags.',
  'Somma i due registri e il riporto C.': 'Adds the two registers and the carry C.',
  'Somma i due registri e il riporto C, e aggiorna i flag.':
    'Adds the two registers and the carry C, and updates the flags.',
  'Sottrae il terzo registro dal secondo tenendo conto del prestito, segnalato da C = 0.':
    'Subtracts the third register from the second taking the borrow into account, signaled by C = 0.',
  'Come sbc, e aggiorna i flag.': 'Same as sbc, and updates the flags.',
  'Cambia il segno (complemento a due).': 'Changes the sign (two’s complement).',
  'Cambia il segno e aggiorna i flag.': 'Changes the sign and updates the flags.',
  'Moltiplica i due registri e conserva la parte bassa del prodotto.':
    'Multiplies the two registers and keeps the low part of the product.',
  'Moltiplica i due registri e cambia il segno.': 'Multiplies the two registers and changes the sign.',
  'Moltiplica il secondo e il terzo registro e somma il quarto.':
    'Multiplies the second and the third register and adds the fourth.',
  'Sottrae dal quarto registro il prodotto degli altri due. Dopo una divisione dà il resto.':
    'Subtracts the product of the other two from the fourth register. After a division it gives the remainder.',
  'Moltiplica due registri a 32 bit con segno: il prodotto ne occupa 64.':
    'Multiplies two signed 32-bit registers: the product takes 64 bits.',
  'Moltiplica due registri a 32 bit senza segno: il prodotto ne occupa 64.':
    'Multiplies two unsigned 32-bit registers: the product takes 64 bits.',
  'Moltiplica due registri a 32 bit con segno e somma il quarto operando, a 64 bit.':
    'Multiplies two signed 32-bit registers and adds the fourth operand, of 64 bits.',
  'Moltiplica due registri a 32 bit senza segno e somma il quarto operando, a 64 bit.':
    'Multiplies two unsigned 32-bit registers and adds the fourth operand, of 64 bits.',
  'Sottrae dal quarto operando il prodotto di due registri a 32 bit con segno.':
    'Subtracts from the fourth operand the product of two signed 32-bit registers.',
  'Sottrae dal quarto operando il prodotto di due registri a 32 bit senza segno.':
    'Subtracts from the fourth operand the product of two unsigned 32-bit registers.',
  'Moltiplica due registri a 32 bit con segno e cambia il segno del prodotto.':
    'Multiplies two signed 32-bit registers and changes the sign of the product.',
  'Moltiplica due registri a 32 bit senza segno e cambia il segno del prodotto.':
    'Multiplies two unsigned 32-bit registers and changes the sign of the product.',
  'Dà la metà alta del prodotto a 128 bit, con segno.':
    'Gives the upper half of the 128-bit product, signed.',
  'Dà la metà alta del prodotto a 128 bit, senza segno.':
    'Gives the upper half of the 128-bit product, unsigned.',
  'Divide il secondo registro per il terzo, con segno, e scarta il resto. Una divisione per zero dà 0.':
    'Divides the second register by the third, signed, and drops the remainder. A division by zero gives 0.',
  'Divide il secondo registro per il terzo, senza segno, e scarta il resto. Una divisione per zero dà 0.':
    'Divides the second register by the third, unsigned, and drops the remainder. A division by zero gives 0.',
  'Confronto e salti': 'Comparison and jumps',
  'Sottrae il secondo operando dal primo, butta il risultato e conserva i flag.':
    'Subtracts the second operand from the first, throws the result away and keeps the flags.',
  'Somma i due operandi, butta il risultato e conserva i flag.':
    'Adds the two operands, throws the result away and keeps the flags.',
  'Calcola l’AND bit a bit, butta il risultato e conserva i flag.':
    'Computes the bitwise AND, throws the result away and keeps the flags.',
  'Se la condizione è vera confronta i due operandi, altrimenti mette nei flag il numero indicato.':
    'If the condition is true it compares the two operands, otherwise it puts the number given in the flags.',
  'Se la condizione è vera confronta con l’opposto del secondo operando, altrimenti mette nei flag il numero indicato.':
    'If the condition is true it compares with the opposite of the second operand, otherwise it puts the number given in the flags.',
  etichetta: 'label',
  'Continua dall’etichetta indicata.': 'Continues from the label given.',
  'Salta se il registro è zero.': 'Jumps if the register is zero.',
  'Salta se il registro non è zero.': 'Jumps if the register is not zero.',
  'x0, #0, etichetta': 'x0, #0, label',
  'Salta se il bit indicato vale 0.': 'Jumps if the bit given is 0.',
  'Salta se il bit indicato vale 1.': 'Jumps if the bit given is 1.',
  'Copia il secondo registro se la condizione è vera, altrimenti il terzo.':
    'Copies the second register if the condition is true, otherwise the third.',
  'Copia il secondo registro se la condizione è vera, altrimenti il terzo aumentato di 1.':
    'Copies the second register if the condition is true, otherwise the third plus 1.',
  'Copia il secondo registro se la condizione è vera, altrimenti il terzo con i bit invertiti.':
    'Copies the second register if the condition is true, otherwise the third with its bits inverted.',
  'Copia il secondo registro se la condizione è vera, altrimenti l’opposto del terzo.':
    'Copies the second register if the condition is true, otherwise the opposite of the third.',
  'Mette 1 nel registro se la condizione è vera, altrimenti 0.':
    'Puts 1 in the register if the condition is true, otherwise 0.',
  'Mette −1 nel registro se la condizione è vera, altrimenti 0.':
    'Puts −1 in the register if the condition is true, otherwise 0.',
  'Copia il registro, aumentato di 1 se la condizione è vera.':
    'Copies the register, plus 1 if the condition is true.',
  'Copia il registro, con i bit invertiti se la condizione è vera.':
    'Copies the register, with its bits inverted if the condition is true.',
  'Copia il registro, con il segno cambiato se la condizione è vera.':
    'Copies the register, with its sign changed if the condition is true.',
  Bit: 'Bits',
  'AND bit a bit: resta 1 solo dove entrambi hanno 1.': 'Bitwise AND: 1 stays only where both have 1.',
  'Come and, e aggiorna i flag.': 'Same as and, and updates the flags.',
  'OR bit a bit: 1 dove almeno uno dei due ha 1.': 'Bitwise OR: 1 where at least one of the two has 1.',
  'OR esclusivo bit a bit: 1 dove i bit sono diversi.':
    'Bitwise exclusive OR: 1 where the bits are different.',
  'Azzera nel secondo operando i bit che valgono 1 nel terzo.':
    'Clears in the second operand the bits that are 1 in the third.',
  'Come bic, e aggiorna i flag.': 'Same as bic, and updates the flags.',
  'OR fra il secondo operando e il terzo con i bit invertiti.':
    'OR between the second operand and the third with its bits inverted.',
  'OR esclusivo fra il secondo operando e il terzo con i bit invertiti.':
    'Exclusive OR between the second operand and the third with its bits inverted.',
  'Sposta i bit a sinistra: ogni posto moltiplica per 2.':
    'Shifts the bits left: each place multiplies by 2.',
  'Sposta i bit a destra inserendo zeri: ogni posto divide per 2 un numero senza segno.':
    'Shifts the bits right inserting zeros: each place divides an unsigned number by 2.',
  'Sposta i bit a destra ripetendo il segno.': 'Shifts the bits right repeating the sign.',
  'Ruota i bit a destra: quelli che escono rientrano da sinistra.':
    'Rotates the bits right: those that go out come back from the left.',
  'Prende un registro intero dai due registri affiancati, a partire dal bit indicato.':
    'Takes a whole register from the two registers side by side, starting from the bit given.',
  'Estrae dei bit consecutivi, dalla posizione indicata, e li porta in basso.':
    'Extracts consecutive bits, from the position given, and brings them to the bottom.',
  'Come ubfx, ma ripete il segno del campo estratto.':
    'Same as ubfx, but repeats the sign of the extracted field.',
  'Prende i bit bassi e li porta alla posizione indicata, con zeri intorno.':
    'Takes the low bits and brings them to the position given, with zeros around them.',
  'Come ubfiz, ma ripete il segno del campo.': 'Same as ubfiz, but repeats the sign of the field.',
  'Inserisce i bit bassi del secondo registro nella posizione indicata del primo.':
    'Inserts the low bits of the second register at the position given of the first.',
  'Estrae dei bit dal secondo registro e li inserisce in basso nel primo.':
    'Extracts bits from the second register and inserts them at the bottom of the first.',
  'Estende un byte con segno a tutto il registro.': 'Extends a signed byte to the whole register.',
  'Estende due byte con segno a tutto il registro.': 'Extends two signed bytes to the whole register.',
  'Estende quattro byte con segno a 64 bit.': 'Extends four signed bytes to 64 bits.',
  'Conserva il byte basso e azzera il resto.': 'Keeps the low byte and clears the rest.',
  'Conserva i due byte bassi e azzera il resto.': 'Keeps the two low bytes and clears the rest.',
  'Conta gli zeri a partire dal bit più significativo.':
    'Counts the zeros starting from the most significant bit.',
  'Conta quanti bit, dopo il primo, ripetono il segno.':
    'Counts how many bits, after the first, repeat the sign.',
  'Inverte l’ordine dei bit.': 'Reverses the order of the bits.',
  'Inverte l’ordine dei byte.': 'Reverses the order of the bytes.',
  'Inverte i byte dentro ogni gruppo di due.': 'Reverses the bytes within each group of two.',
  'Inverte i byte dentro ogni gruppo di quattro.': 'Reverses the bytes within each group of four.',
  Funzioni: 'Functions',
  funzione: 'function',
  'Mette in x30 l’indirizzo dell’istruzione successiva e salta alla funzione.':
    'Puts the address of the next instruction in x30 and jumps to the function.',
  'Come bl, verso l’indirizzo contenuto nel registro.':
    'Same as bl, towards the address held in the register.',
  'Continua dall’indirizzo contenuto nel registro.': 'Continues from the address held in the register.',
  'Riprende dall’indirizzo contenuto in x30, dove bl lo ha messo.':
    'Resumes from the address held in x30, where bl put it.',
  Altro: 'Other',
  'Chiede un servizio al sistema operativo: il numero è in x8, gli argomenti in x0, x1, x2, la risposta in x0.':
    'Asks the operating system for a service: the number is in x8, the arguments in x0, x1, x2, the answer in x0.',
  'Non fa nulla.': 'Does nothing.',
  'Ferma il programma: serve ai debugger per i punti di arresto.':
    'Stops the program: debuggers use it for breakpoints.',
  'Salta all’etichetta se ': 'Jumps to the label if ',
  // lab/arm/layout.mjs
  'uxtx o lsl': 'uxtx or lsl',
  'quello che vale sempre zero': 'the one that is always zero',
  'Quale operazione eseguire.': 'Which operation to carry out.',
  '1: registri a 64 bit, i nomi con la x.': '1: 64-bit registers, the names with x.',
  '0: registri a 32 bit, i nomi con la w.': '0: 32-bit registers, the names with w.',
  'La dimensione del dato: {0} byte{1}.': 'The size of the data: {0} bytes{1}.',
  ' per registro': ' for each register',
  'La destinazione è il registro che vale zero: il risultato va perduto e restano i flag.':
    'The destination is the register that is zero: the result is lost and the flags remain.',
  'Registro di destinazione: {0}.': 'Destination register: {0}.',
  'Registro da controllare': 'Register to check',
  'Registro da scrivere in memoria': 'Register to write to memory',
  'Registro che riceve il dato': 'Register that receives the data',
  'Secondo registro: {0}.': 'Second register: {0}.',
  'Registro che contiene l’indirizzo': 'Register that holds the address',
  'Primo operando': 'First operand',
  'Registro usato come indice': 'Register used as an index',
  'Secondo operando': 'Second operand',
  'Registro da sommare al prodotto: {0}.': 'Register to add to the product: {0}.',
  'Il numero scritto nell’istruzione: {0}.': 'The number written in the instruction: {0}.',
  '1: il numero va spostato a sinistra di 12 bit.': '1: the number must be shifted left by 12 bits.',
  '0: il numero resta com’è.': '0: the number stays as it is.',
  '01: precisione doppia, 8 byte per numero, i registri d.':
    '01: double precision, 8 bytes per number, the d registers.',
  '00: precisione singola, 4 byte per numero, i registri s.':
    '00: single precision, 4 bytes per number, the s registers.',
  'La precisione dei numeri.': 'The precision of the numbers.',
  'Il numero {0} in otto bit: il segno, tre per l’esponente, quattro per le cifre.':
    'The number {0} in eight bits: the sign, three for the exponent, four for the digits.',
  'Il numero occupa i bit da {0} a {1}.': 'The number takes the bits from {0} to {1}.',
  'Una regola compatta per formare il numero: quanti uno consecutivi, di quanto ruotati, ogni quanti bit ripetuti.':
    'A compact rule to form the number: how many consecutive ones, rotated by how much, repeated every how many bits.',
  'Posizione dei bit da copiare: {0}.': 'Position of the bits to copy: {0}.',
  'Le due cifre più basse della distanza.': 'The two lowest digits of the distance.',
  'La distanza dal pc, contata in istruzioni: {0}, cioè {1} byte.':
    'The distance from the pc, counted in instructions: {0}, that is {1} bytes.',
  'Il resto della distanza dal pc, con il segno.': 'The rest of the distance from the pc, with its sign.',
  'La distanza da sommare all’indirizzo: {0}{1}.': 'The distance to add to the address: {0}{1}.',
  'La condizione: {0}.{1}': 'The condition: {0}.{1}',
  ' È scritta al contrario, perché l’istruzione vera sceglie il primo registro quando la condizione vale.':
    ' It is written the other way round, because the real instruction chooses the first register when the condition holds.',
  'Come spostare il secondo operando: {0}.': 'How to shift the second operand: {0}.',
  'Di quanti posti: {0}.': 'By how many places: {0}.',
  'Come portare l’indice o l’operando a 64 bit: {0}.':
    'How to bring the index or the operand to 64 bits: {0}.',
  '1: l’indice va moltiplicato per la dimensione del dato.':
    '1: the index must be multiplied by the size of the data.',
  '0: l’indice si somma com’è.': '0: the index is added as it is.',
  'Il registro dell’indirizzo resta com’è.': 'The register of the address stays as it is.',
  'Il registro dell’indirizzo cambia prima dell’accesso.':
    'The register of the address changes before the access.',
  'Il registro dell’indirizzo cambia dopo l’accesso.':
    'The register of the address changes after the access.',
  'Fa parte della posizione del bit da controllare, {0}.':
    'It is part of the position of the bit to check, {0}.',
  'I valori da dare ai flag N, Z, C e V se la condizione è falsa.':
    'The values to give to the flags N, Z, C and V if the condition is false.',
  // lab/arm/machine.mjs
  'il programma ha tolto dallo stack più di quanto vi ha messo':
    'the program took off the stack more than it had put there',
  'fra gli altri 56 (openat), 63 (read), 64 (write), 93 (exit) e 214 (brk)':
    'among others 56 (openat), 63 (read), 64 (write), 93 (exit) and 214 (brk)',
  'Il programma comincia da _start, che nessuno ha chiamato: x30 vale 0 e ret non trova un punto a cui tornare. Per terminare serve il servizio exit: mov x8, #93, poi il codice in x0, poi svc #0.':
    'The program starts from _start, which nobody has called: x30 is 0 and ret finds no point to go back to. To end you need the exit service: mov x8, #93, then the code in x0, then svc #0.',
  'ret ha portato a {0}, che non è l’indirizzo di un’istruzione. x30 contiene l’indirizzo di ritorno soltanto fino alla chiamata seguente: una funzione che ne chiama un’altra lo salva prima sullo stack.':
    'ret led to {0}, which is not the address of an instruction. x30 holds the return address only until the next call: a function that calls another one first saves it on the stack.',
  'L’esecuzione ha superato l’ultima istruzione. Un programma termina con il servizio exit (x8 = 93), una funzione con ret.':
    'The run went past the last instruction. A program ends with the exit service (x8 = 93), a function with ret.',
  'L’esecuzione è saltata a {0}, che non è l’indirizzo di un’istruzione.':
    'The run jumped to {0}, which is not the address of an instruction.',
  'sp vale {0}: su ARM deve essere un multiplo di 16 quando si usa per leggere o scrivere. Sposta sp di 16 byte per volta, anche per salvare un solo registro.':
    'sp is {0}: on ARM it must be a multiple of 16 when it is used to read or write. Move sp by 16 bytes at a time, even to save a single register.',
  ': il divisore è zero. Un processore ARM non segnala un errore e mette 0 nel registro.':
    ': the divisor is zero. An ARM processor does not report an error and puts 0 in the register.',
  'brk ferma il programma: Linux invia al processo il segnale SIGTRAP. Senza un debugger il programma termina.':
    'brk stops the program: Linux sends the process the signal SIGTRAP. Without a debugger the program ends.',
  'Istruzione non disponibile nel simulatore: ': 'Instruction not available in the simulator: ',
  // lab/arm/processor.mjs
  'Prendere l’istruzione': 'Fetching the instruction',
  'L’istruzione occupa 4 byte, dall’indirizzo {0} al {1}. In AArch64 tutte le istruzioni hanno questa lunghezza: la CPU sa dove comincia ciascuna senza averle lette e può prenderne quattro o più per volta.':
    'The instruction takes 4 bytes, from the address {0} to {1}. In AArch64 all the instructions have this length: the CPU knows where each one starts without having read them and can take four or more at a time.',
  'Riconoscere l’istruzione': 'Recognizing the instruction',
  'I 32 bit si dividono in campi e i registri si trovano quasi sempre nello stesso posto: per questo i circuiti di decodifica sono semplici e possono lavorare su molte istruzioni insieme. L’unità di controllo prepara i segnali e i registri indicati consegnano il loro contenuto.':
    'The 32 bits are divided into fields and the registers are almost always in the same place: this is why the decoding circuits are simple and can work on many instructions together. The control unit prepares the signals and the registers named hand over their content.',
  'Una funzione scritta da altri': 'A function written by others',
  'Il collegatore ha unito al programma il nome di una funzione della libreria. Per la CPU è una chiamata come le altre: le istruzioni della funzione sono centinaia, e qui si vede soltanto l’effetto.':
    'The linker has joined to the program the name of a function of the library. For the CPU it is a call like any other: the function has hundreds of instructions, and here you see only the effect.',
  'Leggere i flag': 'Reading the flags',
  'Il confronto è stato fatto prima da un’altra istruzione, che ha lasciato l’esito nei flag. Un processore reale prova a indovinare la strada prima di conoscerla; se sbaglia butta il lavoro anticipato e perde una decina di cicli o più.':
    'The comparison was made earlier by another instruction, which left the outcome in the flags. A real processor tries to guess the path before knowing it; if it is wrong it throws away the work done in advance and loses ten cycles or more.',
  'Un salto senza flag': 'A jump without flags',
  'Il confronto con zero e il salto stanno in una sola istruzione. I flag restano come sono e possono servire a un’altra decisione.':
    'The comparison with zero and the jump are in a single instruction. The flags stay as they are and can serve another decision.',
  'Decidere senza saltare': 'Deciding without jumping',
  'L’istruzione sceglie fra due valori e l’esecuzione continua sulla stessa strada. Il processore non deve indovinare nulla, quindi non può sbagliare previsione.':
    'The instruction chooses between two values and the run goes on along the same path. The processor has nothing to guess, so it cannot get the prediction wrong.',
  'Entrare nel sistema operativo': 'Entering the operating system',
  'Il processore passa dal livello EL0, quello dei programmi, al livello EL1, quello del kernel, e salta a un indirizzo stabilito dal sistema operativo. Il pc e i flag vengono conservati in due registri riservati al kernel, che li rimette a posto prima di tornare.':
    'The processor goes from level EL0, that of programs, to level EL1, that of the kernel, and jumps to an address fixed by the operating system. The pc and the flags are kept in two registers reserved for the kernel, which puts them back before returning.',
  'Calcolare con la virgola': 'Calculating with decimals',
  'I numeri con la virgola hanno registri propri, d e s, e circuiti propri: la ALU degli interi non saprebbe leggere segno, esponente e mantissa.':
    'Numbers with decimals have registers of their own, d and s, and circuits of their own: the integer ALU could not read sign, exponent and mantissa.',
  'Un’unità apposita allinea gli esponenti, calcola con le mantisse e arrotonda il risultato a quello rappresentabile più vicino. Una somma o una moltiplicazione richiedono da due a quattro cicli, una divisione una decina.':
    'A dedicated unit aligns the exponents, computes with the mantissas and rounds the result to the closest one that can be represented. An addition or a multiplication takes from two to four cycles, a division about ten.',
  'La divisione costa di più': 'Division costs more',
  'La divisione si calcola per passi, un gruppo di bit alla volta: richiede da qualche ciclo a una ventina, contro uno di una somma e circa tre di una moltiplicazione.':
    'Division is computed in steps, one group of bits at a time: it takes from a few cycles to about twenty, against one for an addition and about three for a multiplication.',
  Moltiplicare: 'Multiplying',
  'La ALU somma copie del primo numero spostate a sinistra, una per ogni bit a 1 del secondo. I circuiti lo fanno insieme, circa in tre cicli, e possono aggiungere nello stesso tempo un terzo numero.':
    'The ALU adds copies of the first number shifted left, one for each bit at 1 of the second. The circuits do it all together, in about three cycles, and can add a third number at the same time.',
  'Calcolare un indirizzo': 'Computing an address',
  'Un indirizzo è un registro più una distanza, oppure più un indice moltiplicato per la dimensione del dato. Le forme sono poche e tutte veloci.':
    'An address is a register plus a distance, or plus an index multiplied by the size of the data. The forms are few and all fast.',
  Calcolare: 'Calculating',
  'La ALU riceve gli operandi e ne combina i bit. Questa istruzione aggiorna anche i flag, che annotano se il risultato è zero, negativo o troppo grande.':
    'The ALU receives the operands and combines their bits. This instruction also updates the flags, which note whether the result is zero, negative or too large.',
  'La ALU riceve gli operandi e ne combina i bit; per una somma il riporto passa da una cifra alla seguente. I flag restano come sono: per aggiornarli si usa la forma con la s finale, come adds, oppure cmp.':
    'The ALU receives the operands and combines their bits; in an addition the carry passes from one digit to the next. The flags stay as they are: to update them you use the form with the final s, such as adds, or cmp.',
  'L’effetto della funzione': 'The effect of the function',
  'La funzione legge e scrive la memoria del programma con gli indirizzi che ha ricevuto. Per lo schermo e la tastiera chiede il servizio al sistema operativo, come farebbe il programma da sé.':
    'The function reads and writes the memory of the program with the addresses it has received. For the screen and the keyboard it asks the operating system for the service, as the program itself would.',
  'Il lavoro del sistema operativo': 'The work of the operating system',
  'Il sistema operativo controlla che gli indirizzi appartengano al programma, poi copia i byte. Il programma non tocca mai direttamente schermo, tastiera o disco.':
    'The operating system checks that the addresses belong to the program, then copies the bytes. The program never touches screen, keyboard or disk directly.',
  'Una costante accanto al codice': 'A constant beside the code',
  'Un’istruzione ha soltanto 32 bit, e un indirizzo ne occupa 64. L’assemblatore lo mette dopo l’ultima istruzione e scrive nell’istruzione la distanza: la lettura parte dal pc.':
    'An instruction has only 32 bits, and an address takes 64. The assembler puts it after the last instruction and writes the distance in the instruction: the read starts from the pc.',
  'Scrivere nella RAM': 'Writing to RAM',
  'Su ARM soltanto le istruzioni che cominciano con st scrivono in memoria: tutti i calcoli avvengono fra registri. I byte vengono conservati a cominciare dal meno significativo, l’ordine detto little endian.':
    'On ARM only the instructions that start with st write to memory: all the calculations happen between registers. The bytes are stored starting from the least significant one, the order called little endian.',
  'Leggere dalla RAM': 'Reading from RAM',
  'Su ARM soltanto le istruzioni che cominciano con ld leggono la memoria. La RAM risponde dopo circa duecento cicli, la cache più vicina dopo quattro o cinque: per questo il processore copia nella cache 64 byte per volta, sperando che servano anche i vicini.':
    'On ARM only the instructions that start with ld read memory. RAM answers after about two hundred cycles, the closest cache after four or five: this is why the processor copies 64 bytes at a time into the cache, hoping that the neighbors will be needed too.',
  'Dove tornare': 'Where to return',
  'L’indirizzo di ritorno va nel registro x30 e la memoria non viene toccata: una funzione che non ne chiama altre fa a meno dello stack. Chi ne chiama un’altra deve prima salvare x30, perché bl lo riscrive.':
    'The return address goes into the register x30 and memory is not touched: a function that calls no others does without the stack. One that calls another must first save x30, because bl writes over it.',
  'Conservare il risultato': 'Storing the result',
  'Il risultato entra nel registro alla fine del ciclo di clock. Scrivere un registro richiede una frazione di miliardesimo di secondo e nessun accesso alla RAM.{0}':
    'The result enters the register at the end of the clock cycle. Writing a register takes a fraction of a billionth of a second and no access to RAM.{0}',
  ' Una scrittura in un registro w azzera la metà alta del registro x.':
    ' A write to a w register clears the upper half of the x register.',
  'La prossima istruzione': 'The next instruction',
  'Il pc aumenta di 4, la lunghezza di ogni istruzione. Un programma si esegue in ordine perché il pc avanza da solo.':
    'The pc grows by 4, the length of every instruction. A program runs in order because the pc moves forward by itself.',
  'Un salto è un nuovo valore del pc': 'A jump is a new value of the pc',
  'Saltare significa scrivere nel pc un altro indirizzo. Cicli, decisioni e chiamate di funzione si riducono tutti a questo.':
    'To jump means to write another address in the pc. Loops, decisions and function calls all come down to this.',
  'Un’eccezione del processore': 'An exception of the processor',
  'La CPU sospende il programma e chiama il sistema operativo, che di solito lo chiude con un messaggio: errore di segmentazione per un indirizzo vietato, errore di bus per uno stack non allineato. Dividere per zero, su ARM, non è un’eccezione.':
    'The CPU suspends the program and calls the operating system, which usually closes it with a message: segmentation fault for a forbidden address, bus error for an unaligned stack. Dividing by zero, on ARM, is not an exception.',
  'AArch64, sintassi GNU': 'AArch64, GNU syntax',
  'ARM a 64 bit': '64-bit ARM',
  negativo: 'negative',
  zero: 'zero',
  riporto: 'carry',
  traboccamento: 'overflow',
  'Lo stesso registro, visto come numero a 32 bit, si chiama ':
    'The same register, seen as a 32-bit number, is called ',
  '; per intero, 128 bit, ': '; in full, 128 bits, ',
  'Le ultime 32 cifre binarie si chiamano {0}: è un nome per metà dello stesso registro.':
    'The last 32 binary digits are called {0}: it is a name for half of the same register.',
  'b.lt oppure b.lo': 'b.lt or b.lo',
  operazione: 'operation',
  'bit {0}–{1}': 'bits {0}–{1}',
  'In memoria i quattro byte cominciano dal meno significativo: {0}. Qui i 32 bit sono in ordine di lettura. Sono quelli che produce l’assembler GNU.':
    'In memory the four bytes start from the least significant one: {0}. Here the 32 bits are in reading order. They are those that the GNU assembler produces.',
  'numeri con la virgola': 'numbers with decimals',
  'letture e scritture in memoria': 'reads and writes to memory',
  'copie fra registri': 'copies between registers',
  'confronti e salti': 'comparisons and jumps',
  'chiamate al sistema': 'system calls',
  altro: 'other',
  calcoli: 'calculations',
  'svc conserva il pc e i flag, passa in modalità kernel e salta a un indirizzo che il kernel ha scelto all’avvio.':
    'svc keeps the pc and the flags, switches to kernel mode and jumps to an address that the kernel chose at start-up.',
  'indirizzo non accessibile': 'address not accessible',
  'sp non allineato a 16 byte': 'sp not aligned to 16 bytes',
  'istruzione brk': 'brk instruction',
  'istruzione sconosciuta': 'unknown instruction',
  'salta alla tabella che il kernel ha preparato all’avvio e annota il motivo nel registro ESR, {0}: {1}':
    'jumps to the table that the kernel prepared at start-up and notes the reason in the ESR register, {0}: {1}',
  // lab/arm/story.mjs
  'un byte': 'one byte',
  'due byte': 'two bytes',
  'quattro byte': 'four bytes',
  'otto byte': 'eight bytes',
  'Calcola l’indirizzo fra parentesi: {0} = {1}.': 'Computes the address in brackets: {0} = {1}.',
  'La destinazione è {0}, il registro che vale sempre zero: il risultato va perduto.':
    'The destination is {0}, the register that is always zero: the result is lost.',
  ' Prima {0} viene esteso da {1} a {2} bit{3}.': ' First {0} is extended from {1} to {2} bits{3}.',
  ' e spostato a sinistra di {0}': ' and shifted left by {0}',
  ' Prima {0} viene spostato di {1}, nella stessa istruzione.':
    ' First {0} is shifted by {1}, in the same instruction.',
  'un posto': 'one place',
  ' posti': ' places',
  'La ALU calcola': 'The ALU computes',
  'La ALU esegue': 'The ALU carries out',
  'L’istruzione contiene la distanza fra il pc e l’etichetta {0}. La RAM riceve l’indirizzo {1} e risponde con {2}.':
    'The instruction contains the distance between the pc and the label {0}. RAM receives the address {1} and answers with {2}.',
  'La costante è troppo grande per stare nell’istruzione: l’assemblatore l’ha messa dopo le istruzioni. La RAM riceve l’indirizzo {0} e risponde con {1}.':
    'The constant is too large to fit in the instruction: the assembler put it after the instructions. RAM receives the address {0} and answers with {1}.',
  'Scrive {0}, cioè {1} e {2}, nella RAM a partire dall’indirizzo {3}: {4} byte.':
    'Writes {0}, that is {1} and {2}, to RAM starting from the address {3}: {4} bytes.',
  'La RAM riceve l’indirizzo {0} e risponde con {1} byte: {2} per {3} e {4} per {5}.':
    'RAM receives the address {0} and answers with {1} bytes: {2} for {3} and {4} for {5}.',
  'Dopo l’accesso l’indirizzo in {0} avanza di {1}: diventa {2}.{3}':
    'After the access the address in {0} moves by {1}: it becomes {2}.{3}',
  ' I byte restano nella RAM, sotto la cima dello stack.':
    ' The bytes stay in RAM, below the top of the stack.',
  'La destinazione è il registro che vale sempre zero: il valore letto va perduto.':
    'The destination is the register that is always zero: the value read is lost.',
  'bit {0}–{1} ← {2}': 'bits {0}–{1} ← {2}',
  'Il numero {0} prende il posto dei bit da {1} a {2}; gli altri restano.':
    'The number {0} takes the place of the bits from {1} to {2}; the others stay.',
  'L’istruzione contiene la distanza fra sé stessa e l’etichetta. Sommata al pc dà {0}.':
    'The instruction contains the distance between itself and the label. Added to the pc it gives {0}.',
  ' Il risultato non viene conservato: servono i flag.':
    ' The result is not stored: the flags are what is needed.',
  ' Il prodotto occupa 128 bit: qui si conservano i 64 più alti.':
    ' The product takes 128 bits: here the upper 64 are kept.',
  ' Conta soltanto il resto della divisione per {0}: {1}.':
    ' Only the remainder of the division by {0} counts: {1}.',
  ' Moltiplicazione e somma avvengono in una sola istruzione.':
    ' Multiplication and addition happen in a single instruction.',
  ' Il resto non viene calcolato: si ottiene con msub.':
    ' The remainder is not computed: you get it with msub.',
  ' Dividere per zero su ARM non produce un errore: il risultato è 0.':
    ' Dividing by zero on ARM produces no error: the result is 0.',
  'bit {0}–{1} di {2}{3}': 'bits {0}–{1} of {2}{3}',
  'I bit scelti scendono in fondo al registro, gli altri diventano zero.':
    'The chosen bits go down to the bottom of the register, the others become zero.',
  'I bit scelti scendono in fondo al registro e il loro segno riempie gli altri.':
    'The chosen bits go down to the bottom of the register and their sign fills the others.',
  '{0} bit di {1} << {2}{3}': '{0} bits of {1} << {2}{3}',
  'I bit bassi salgono alla posizione indicata, con zeri intorno.':
    'The low bits go up to the position given, with zeros around them.',
  'I bit bassi salgono alla posizione indicata e il loro segno riempie quelli più alti.':
    'The low bits go up to the position given and their sign fills the higher ones.',
  'I {0} bit bassi di {1} prendono il posto dei bit da {2} a {3} di {4}; gli altri restano.':
    'The {0} low bits of {1} take the place of the bits from {2} to {3} of {4}; the others stay.',
  'bit 0–{0} ← bit {1}–{2} di {3}': 'bits 0–{0} ← bits {1}–{2} of {3}',
  'I bit scelti di {0} prendono il posto di quelli bassi di {1}; gli altri restano.':
    'The chosen bits of {0} take the place of the low ones of {1}; the others stay.',
  'I due registri, affiancati, vengono spostati a destra e se ne conserva la metà bassa.':
    'The two registers, side by side, are shifted right and the lower half is kept.',
  'Conserva {0} e {1}.': 'Keeps {0} and {1}.',
  'ripete il segno nei bit aggiunti': 'repeats the sign in the added bits',
  'azzera i bit aggiunti': 'clears the added bits',
  'zeri in testa a {0}: {1}': 'leading zeros of {0}: {1}',
  'ripetizioni del segno in {0}: {1}': 'repetitions of the sign in {0}: {1}',
  'bit in ordine inverso: {0}': 'bits in reverse order: {0}',
  'byte in ordine inverso: {0}': 'bytes in reverse order: {0}',
  ' Il confronto avviene.': ' The comparison takes place.',
  ' Il confronto non avviene e i flag ricevono il numero {0}.':
    ' The comparison does not take place and the flags receive the number {0}.',
  'La ALU confronta i due valori e conserva soltanto i flag.':
    'The ALU compares the two values and stores only the flags.',
  'Il controllo scrive i flag.': 'The control unit writes the flags.',
  'Prima di essere copiato, {0} {1}.': 'Before being copied, {0} {1}.',
  'aumenta di 1': 'grows by 1',
  'viene invertito bit per bit': 'is inverted bit by bit',
  'cambia segno': 'changes sign',
  'Il controllo guarda {0}: {1}, quindi il salto {2}. I flag non servono.':
    'The control unit looks at {0}: {1}, so the jump {2}. The flags are not needed.',
  'è zero': 'it is zero',
  'non è zero': 'it is not zero',
  avviene: 'is taken',
  'non avviene': 'is not taken',
  'Il controllo guarda il bit {0} di {1}: vale {2}, quindi il salto {3}.':
    'The control unit looks at bit {0} of {1}: it is {2}, so the jump {3}.',
  'Nessuna unità lavora: l’istruzione occupa soltanto tempo.':
    'No unit works: the instruction only takes time.',
  // lab/arm/vector-code.mjs
  '{0} lavora con i registri d (precisione doppia) e s (singola). Si scrive, per esempio, {1} {2}.':
    '{0} works with the registers d (double precision) and s (single). You write, for example, {1} {2}.',
  'fcvt cambia la precisione: serve un registro d e uno s.':
    'fcvt changes the precision: it needs one d register and one s.',
  'Gli operandi hanno precisioni diverse: {0}. Per passare da una all’altra si usa fcvt.':
    'The operands have different precisions: {0}. To go from one to the other you use fcvt.',
  'fmov copia i bit fra registri della stessa dimensione: d con x, s con w.':
    'fmov copies the bits between registers of the same size: d with x, s with w.',
  'Di movi il simulatore conosce soltanto la forma che azzera un registro: movi d0, #0.':
    'Of movi the simulator knows only the form that clears a register: movi d0, #0.',
  'Il numero {0} non si può scrivere in fmov, che accetta soltanto valori come 0.5, 1.0, 3.25, 10.0. Mettilo nei dati con .double e leggilo con ldr.{1}':
    'The number {0} cannot be written in fmov, which accepts only values such as 0.5, 1.0, 3.25, 10.0. Put it among the data with .double and read it with ldr.{1}',
  ' Per lo zero: fmov d0, xzr.': ' For zero: fmov d0, xzr.',
  // lab/arm/vector-story.mjs
  'L’unità per i numeri con la virgola calcola {0} = {1}. I flag non cambiano.':
    'The floating-point unit computes {0} = {1}. The flags do not change.',
  'Il prodotto e la somma si calcolano insieme, con un solo arrotondamento: {0} = {1}.':
    'The product and the sum are computed together, with a single rounding: {0} = {1}.',
  '{0} con {1}': '{0} with {1}',
  'L’unità per i numeri con la virgola confronta {0} e {1} e scrive l’esito nei flag.':
    'The floating-point unit compares {0} and {1} and writes the outcome in the flags.',
  'L’intero {0} diventa un numero con la virgola: cambia la disposizione dei bit, non il valore.':
    'The integer {0} becomes a number with decimals: the arrangement of the bits changes, the value does not.',
  'Il numero {0} diventa l’intero {1}.': 'The number {0} becomes the integer {1}.',
  'Il numero passa da {0} a {1} bit: {2}.': 'The number goes from {0} to {1} bits: {2}.',
  'L’unità per i numeri con la virgola calcola la radice di {0}: {1}.':
    'The floating-point unit computes the root of {0}: {1}.',
  'L’unità per i numeri con la virgola trasforma {0} in {1}.': 'The floating-point unit turns {0} into {1}.',
  // lab/arm/vector.mjs
  'Virgola mobile': 'Floating point',
  'Moltiplica i due numeri.': 'Multiplies the two numbers.',
  'Divide il secondo operando per il terzo.': 'Divides the second operand by the third.',
  'Somma i due numeri.': 'Adds the two numbers.',
  'Sottrae il terzo operando dal secondo.': 'Subtracts the third operand from the second.',
  'Conserva il maggiore dei due.': 'Keeps the larger of the two.',
  'Conserva il minore dei due.': 'Keeps the smaller of the two.',
  'Conserva il maggiore dei due; un valore che non è un numero viene ignorato.':
    'Keeps the larger of the two; a value that is not a number is ignored.',
  'Conserva il minore dei due; un valore che non è un numero viene ignorato.':
    'Keeps the smaller of the two; a value that is not a number is ignored.',
  'Moltiplica i due numeri e cambia il segno.': 'Multiplies the two numbers and changes the sign.',
  'Toglie il segno.': 'Removes the sign.',
  'Cambia il segno.': 'Changes the sign.',
  'Calcola la radice quadrata.': 'Computes the square root.',
  'Arrotonda all’intero più vicino.': 'Rounds to the closest integer.',
  'Arrotonda verso l’alto.': 'Rounds upwards.',
  'Arrotonda verso il basso.': 'Rounds downwards.',
  'Toglie la parte dopo la virgola.': 'Removes the part after the point.',
  'Arrotonda all’intero più vicino; a metà strada, lontano dallo zero.':
    'Rounds to the closest integer; halfway, away from zero.',
  'Moltiplica il secondo e il terzo operando e somma il quarto, arrotondando una volta sola.':
    'Multiplies the second and the third operand and adds the fourth, rounding once only.',
  'Sottrae dal quarto operando il prodotto degli altri due, arrotondando una volta sola.':
    'Subtracts the product of the other two from the fourth operand, rounding once only.',
  'Come fmadd, con il segno cambiato.': 'Same as fmadd, with the sign changed.',
  'Moltiplica il secondo e il terzo operando e sottrae il quarto.':
    'Multiplies the second and the third operand and subtracts the fourth.',
  'Azzera un registro d.': 'Clears a d register.',
  'Passa dalla precisione singola alla doppia o viceversa.':
    'Goes from single to double precision or the other way round.',
  'Copia un numero fra registri, oppure i bit fra un registro d e uno x senza trasformarli.':
    'Copies a number between registers, or the bits between a d register and an x one without converting them.',
  'Confronta due numeri e scrive l’esito nei flag. Dopo si usano b.gt, b.mi, b.eq.':
    'Compares two numbers and writes the outcome in the flags. Afterwards you use b.gt, b.mi, b.eq.',
  'Come fcmp; se un operando non è un numero segnala un’eccezione, che di solito viene ignorata.':
    'Same as fcmp; if an operand is not a number it signals an exception, which is usually ignored.',
  'Copia uno dei due numeri secondo la condizione.':
    'Copies one of the two numbers according to the condition.',
  'Trasforma un intero con segno in un numero con la virgola.':
    'Turns a signed integer into a number with decimals.',
  'Trasforma un intero senza segno in un numero con la virgola.':
    'Turns an unsigned integer into a number with decimals.',
  'Trasforma un numero in un intero {0}: {1}.': 'Turns a number into an integer, {0}: {1}.',
  'con segno': 'signed',
  'senza segno': 'unsigned',
  'la parte dopo la virgola si perde': 'the part after the point is lost',
  'il più vicino': 'the closest one',
  'il più vicino; a metà strada, il più lontano dallo zero':
    'the closest one; halfway, the one further from zero',
  'arrotonda verso l’alto': 'rounds upwards',
  'arrotonda verso il basso': 'rounds downwards',
  // lab/asm/computer.mjs
  'Manca l’etichetta «': 'The label “',
  './programma': './program',
  'L’indirizzo {0} si trova nella sezione .rodata, che si può soltanto leggere. I dati da modificare vanno in .data o in .bss.':
    'The address {0} is in the .rodata section, which can only be read. Data to be changed go in .data or .bss.',
  scrivere: 'write',
  leggere: 'read',
  'Il programma ha tentato di {0} all’indirizzo {1}. Un indirizzo così piccolo indica quasi sempre un registro usato come puntatore senza averci messo un indirizzo.':
    'The program tried to {0} at the address {1}. An address this small almost always means that a register was used as a pointer without putting an address in it.',
  'L’indirizzo {0} appartiene alla sezione .text, che contiene le istruzioni e si può soltanto leggere. I dati da modificare vanno in .data o in .bss.':
    'The address {0} belongs to the .text section, which holds the instructions and can only be read. Data to be changed go in .data or .bss.',
  'Lo stack è esaurito ({0}). La causa più comune è una ricorsione che non si ferma.':
    'The stack has run out ({0}). The most common cause is a recursion that never stops.',
  'Il programma ha tentato di {0} oltre l’inizio dello stack ({1}): {2}.':
    'The program tried to {0} beyond the beginning of the stack ({1}): {2}.',
  'Il programma ha tentato di {0} all’indirizzo {1}, che non appartiene né ai dati né allo stack.':
    'The program tried to {0} at the address {1}, which belongs neither to the data nor to the stack.',
  'L’esecuzione è arrivata a {0}, dove ci sono dati scritti fra le istruzioni: un processore cercherebbe di eseguirli. I dati vanno dopo l’istruzione che termina il programma o la funzione.':
    'The run reached {0}, where there are data written among the instructions: a processor would try to run them. Data go after the instruction that ends the program or the function.',
  '{0} viene chiamata con {1} che non è un multiplo di 16: la convenzione lo richiede, e su un computer vero la funzione può interrompersi.':
    '{0} is called with {1} not a multiple of 16: the convention requires it, and on a real computer the function can break off.',
  '{0} ha cercato un testo all’indirizzo {1}, che non appartiene al programma.':
    '{0} looked for a text at the address {1}, which does not belong to the program.',
  '{0} La libreria interrompe il programma: {1}.': '{0} The library aborts the program: {1}.',
  // lab/asm/engine.mjs
  'Il programma ha scritto più di un milione di caratteri ed è stato fermato.':
    'The program wrote more than a million characters and was stopped.',
  // lab/asm/library.mjs
  'Il blocco 0x{0} era già stato restituito.': 'The block 0x{0} had already been given back.',
  '0x{0} non è l’indirizzo di un blocco ottenuto con malloc.':
    '0x{0} is not the address of a block obtained with malloc.',
  'Il programma ha chiamato abort.': 'The program called abort.',
  'system avvia un altro programma: il simulatore non può farlo.':
    'system starts another program: the simulator cannot do that.',
  'scrive sullo schermo un testo con i valori al loro posto':
    'writes on the screen a text with the values in their places',
  'scrive un testo e va a capo': 'writes a text and starts a new line',
  'scrive un carattere': 'writes a character',
  'legge valori dalla tastiera': 'reads values from the keyboard',
  'legge un carattere dalla tastiera': 'reads a character from the keyboard',
  'legge una riga dalla tastiera': 'reads a line from the keyboard',
  'legge una riga dalla tastiera, senza controllare lo spazio':
    'reads a line from the keyboard, without checking the space',
  'termina il programma': 'ends the program',
  'riserva un blocco nello heap': 'reserves a block in the heap',
  'riserva un blocco nello heap e lo azzera': 'reserves a block in the heap and sets it to zero',
  'cambia la dimensione di un blocco': 'changes the size of a block',
  'restituisce un blocco dello heap': 'gives back a block of the heap',
  'conta i caratteri di un testo': 'counts the characters of a text',
  'confronta due testi': 'compares two texts',
  'copia un testo': 'copies a text',
  'aggiunge un testo in fondo a un altro': 'adds a text at the end of another',
  'copia dei byte': 'copies some bytes',
  'riempie dei byte': 'fills some bytes',
  'trasforma un testo in un numero': 'turns a text into a number',
  'compone un testo in memoria': 'composes a text in memory',
  'dà un numero pseudocasuale': 'gives a pseudorandom number',
  'sceglie il seme di rand': 'chooses the seed of rand',
  'dà l’ora, in secondi dal 1970': 'gives the time, in seconds since 1970',
  'calcola una radice quadrata': 'computes a square root',
  'calcola una potenza': 'computes a power',
  // lab/asm/lines.mjs
  'Programma troppo lungo.': 'Program too long.',
  'Le macro si richiamano troppe volte una dentro l’altra.': 'The macros call one another too many times.',
  '{0}: manca la riga che chiude il blocco.': '{0}: the line that closes the block is missing.',
  'Manca la riga che chiude la condizione: ': 'The line that closes the condition is missing: ',
  'Riga troppo lunga.': 'Line too long.',
  'La condizione {0}{1} non è disponibile nel simulatore.':
    'The condition {0}{1} is not available in the simulator.',
  '{0}{1} senza la condizione che lo apre.': '{0}{1} without the condition that opens it.',
  'Il file «{0}» non è nel progetto: caricalo dalla scheda File, nella stessa cartella del programma.':
    'The file “{0}” is not in the project: load it from the Files tab, into the same folder as the program.',
  '.macro richiede un nome.': '.macro needs a name.',
  'Il parametro «{0}» della macro non è valido.': 'The parameter “{0}” of the macro is not valid.',
  '%macro richiede un nome e il numero dei parametri, per esempio: %macro stampa 2':
    '%macro needs a name and the number of parameters, for example: %macro print 2',
  'Numero di ripetizioni non valido.': 'Invalid number of repetitions.',
  'La macro {0} riceve {1} argomenti, qui ce ne sono {2}.':
    'The macro {0} takes {1} arguments, and here there are {2}.',
  'Alla macro {0} manca l’argomento {1}.': 'The macro {0} lacks the argument {1}.',
  'almeno {0}': 'at least {0}',
  'da {0} a {1}': 'from {0} to {1}',
  // lab/asm/source.mjs
  'La riga è troppo complicata.': 'The line is too complicated.',
  'Etichetta ': 'Label ',
  ' non trovata.': ' not found.',
  '» non è definito.': '” is not defined.',
  ' Manca un’etichetta con questo nome.': ' There is no label with this name.',
  '» è il nome di un registro e non può essere un’etichetta.':
    '” is the name of a register and cannot be a label.',
  'L’etichetta «': 'The label “',
  '» è definita due volte.': '” is defined twice.',
  'I dati superano 32 MiB.': 'The data exceed 32 MiB.',
  'Dimensione non valida.': 'Invalid size.',
  'times richiede un numero e una direttiva, per esempio: times 10 db 0':
    'times needs a number and a directive, for example: times 10 db 0',
  ' richiede almeno un valore.': ' needs at least one value.',
  'Un numero con la virgola occupa 4 o 8 byte: ': 'A number with decimals takes 4 or 8 bytes: ',
  '.float o .double': '.float or .double',
  'dd o dq': 'dd or dq',
  'Il valore ': 'The value ',
  ' non entra in ': ' does not fit in ',
  ' byte.': ' bytes.',
  ' richiede un testo fra virgolette.': ' needs a text between quotation marks.',
  '.req dà un altro nome a un registro, per esempio: conta .req x19':
    '.req gives a register another name, for example: count .req x19',
  ' richiede un nome e un valore.': ' needs a name and a value.',
  'Sezione sconosciuta: ': 'Unknown section: ',
  '. Usa .text, .data o .bss.': '. Use .text, .data or .bss.',
  ' senza struc.': ' without struc.',
  'I campi di istruc vanno nell’ordine della struttura.':
    'The fields of istruc go in the order of the structure.',
  'Dopo il nome del campo serve una direttiva come dd o db.':
    'After the name of the field a directive such as dd or db is needed.',
  ' richiede un nome e una dimensione.': ' needs a name and a size.',
  'Allineamento non valido.': 'Invalid alignment.',
  'Direttiva sconosciuta: ': 'Unknown directive: ',
  'Le istruzioni vanno nella sezione .text. Scrivi «': 'Instructions go in the .text section. Write “',
  '» prima di questa riga.': '” before this line.',
  ' richiede un nome, per esempio ': ' needs a name, for example ',
  ' LIMITE 10': ' LIMIT 10',
  'La direttiva ': 'The directive ',
  ' di NASM non è disponibile nel simulatore.': ' of NASM is not available in the simulator.',
  '«{0}» non è fra le funzioni della libreria C che il simulatore conosce. Ci sono, fra le altre, printf, puts, scanf, malloc, free, strlen, atoi, exit.':
    '“{0}” is not among the C library functions that the simulator knows. There are, among others, printf, puts, scanf, malloc, free, strlen, atoi, exit.',
  'La sezione .bss contiene soltanto spazio a zero, da riservare con ':
    'The .bss section holds only space set to zero, to be reserved with ',
  '. I valori iniziali vanno nella sezione .data.': '. Initial values go in the .data section.',
  'Il programma non contiene istruzioni.': 'The program contains no instructions.',
  // lab/asm/system.mjs
  'terminare il programma': 'end the program',
  'il numero del processo': 'the number of the process',
  'aprire un file': 'open a file',
  'creare un file': 'create a file',
  'chiudere un file': 'close a file',
  'spostarsi in un file': 'move within a file',
  'cancellare un file': 'delete a file',
  'spostare la fine dello heap': 'move the end of the heap',
  'chiedere pagine di memoria': 'ask for pages of memory',
  'restituire pagine di memoria': 'give back pages of memory',
  aspettare: 'wait',
  'l’ora': 'the time',
  'byte casuali': 'random bytes',
  'regolare un dispositivo': 'control a device',
  'ENOENT, il file non esiste': 'ENOENT, the file does not exist',
  'EBADF, il descrittore non è aperto': 'EBADF, the descriptor is not open',
  'ENOMEM, la memoria chiesta è troppa': 'ENOMEM, too much memory was requested',
  'EFAULT, l’indirizzo non appartiene al programma': 'EFAULT, the address does not belong to the program',
  'ENODEV, il simulatore concede soltanto memoria anonima':
    'ENODEV, the simulator grants only anonymous memory',
  'EINVAL, un argomento non è valido': 'EINVAL, an argument is not valid',
  'ENOTTY, non è un terminale': 'ENOTTY, it is not a terminal',
  'ENOSYS, il servizio non esiste': 'ENOSYS, the service does not exist',
  'il servizio numero {0} non è disponibile nel simulatore. Sono previsti {1}.':
    'service number {0} is not available in the simulator. It offers {1}.',
  'i {0} byte a partire da {1} non sono tutti accessibili. In {2} va l’indirizzo, in {3} il numero di byte.':
    'the {0} bytes starting from {1} are not all accessible. The address goes in {2}, the number of bytes in {3}.',
  'il descrittore {0} non è aperto. Per leggere dalla tastiera {1} vale 0.':
    'the descriptor {0} is not open. To read from the keyboard {1} is 0.',
  'il descrittore {0} non è aperto. Per scrivere sul terminale {1} vale 1.':
    'the descriptor {0} is not open. To write on the terminal {1} is 1.',
  // lab/asm/tale.mjs
  'Flag modificati: {0}.': 'Flags changed: {0}.',
  'I flag non cambiano.': 'The flags do not change.',
  '{0} contiene {1}, l’indirizzo della prossima istruzione. La CPU lo invia alla RAM e riceve l’istruzione della riga {2}.':
    '{0} holds {1}, the address of the next instruction. The CPU sends it to RAM and receives the instruction of line {2}.',
  ' Legge {0}.': ' Reads {0}.',
  'La RAM riceve l’indirizzo {0} e risponde con {1}: {2}.':
    'RAM receives the address {0} and answers with {1}: {2}.',
  'Scrive {0} nella RAM all’indirizzo {1}, {2}.': 'Writes {0} to RAM at the address {1}, {2}.',
  '{0} resta {1}': '{0} stays {1}',
  '{0} passa da {1} a {2}': '{0} goes from {1} to {2}',
  'Il valore entra nel registro: {0}.': 'The value enters the register: {0}.',
  'Il controllo legge {0} {1}. La condizione «{2}» {3}.{4}':
    'The control unit reads {0} {1}. The condition “{2}” {3}.{4}',
  'i flag': 'the flags',
  'il flag': 'the flag',
  'è vera': 'is true',
  'è falsa': 'is false',
  'del file {0}': 'of the file {0}',
  'La CPU sospende il programma e passa il controllo al sistema operativo. In {0} c’è {1}: {2}.':
    'The CPU suspends the program and passes control to the operating system. {0} holds {1}: {2}.',
  'un servizio non disponibile': 'a service that is not available',
  'Il sistema operativo legge dalla RAM {0} a partire da {1} e li scrive nel file {2}: «{3}».':
    'The operating system reads {0} from RAM starting from {1} and writes them to the file {2}: “{3}”.',
  'Il sistema operativo legge dalla RAM {0} byte a partire da {1} e li scrive sullo schermo: «{2}».':
    'The operating system reads {0} bytes from RAM starting from {1} and writes them on the screen: “{2}”.',
  '0 byte': '0 bytes',
  'Il sistema operativo copia nella RAM, a partire da {0}, i {1} byte arrivati {2}: «{3}».':
    'The operating system copies into RAM, starting from {0}, the {1} bytes that arrived {2}: “{3}”.',
  'dal file ': 'from the file ',
  'dalla tastiera': 'from the keyboard',
  'La lettura {0} è finita: non arriva alcun byte.': 'The reading {0} is over: no byte arrives.',
  'L’ingresso è finito: non arriva alcun byte.': 'The input is over: no byte arrives.',
  'Il sistema operativo scrive la risposta nella RAM, a partire da {0}.':
    'The operating system writes the answer in RAM, starting from {0}.',
  'Il sistema operativo rifiuta la richiesta e risponde {0}: {1}. Il programma prosegue, e sta a lui controllare la risposta.':
    'The operating system refuses the request and answers {0}: {1}. The program goes on, and it is up to the program to check the answer.',
  'un errore': 'an error',
  'Il sistema operativo assegna al programma altra memoria, che ora appartiene allo heap: la risposta è l’indirizzo {0}.':
    'The operating system gives the program more memory, which now belongs to the heap: the answer is the address {0}.',
  'Il sistema operativo chiude il programma e ne libera la memoria. Il codice di uscita è {0}, preso da {1}.':
    'The operating system closes the program and frees its memory. The exit code is {0}, taken from {1}.',
  'codice ': 'code ',
  '{0} chiama {1}, una funzione della libreria C{2}.{3} Le sue istruzioni non fanno parte del programma: qui si vede soltanto l’effetto.':
    '{0} calls {1}, a function of the C library{2}.{3} Its instructions are not part of the program: here you see only the effect.',
  ', che ': ', which ',
  ' I primi argomenti sono {0}.': ' The first arguments are {0}.',
  '{0} riceve dalla tastiera «{1}»{2}.': '{0} receives “{1}” from the keyboard{2}.',
  ' e scrive il risultato nella RAM, a partire da {0}': ' and writes the result in RAM, starting from {0}',
  'L’ingresso è finito: non arriva alcun carattere.': 'The input is over: no character arrives.',
  '{0} scrive nella RAM {1}, a partire da {2}.': '{0} writes {1} in RAM, starting from {2}.',
  'Sullo schermo compare «{0}».': '“{0}” appears on the screen.',
  nulla: 'nothing',
  'Il programma termina con il codice {0}.': 'The program ends with code {0}.',
  '{0} ha finito: {1}. {2} e gli altri registri che una funzione può usare non hanno più il valore di prima.':
    '{0} has finished: {1}. {2} and the other registers that a function can use no longer hold their previous values.',
  'il risultato è in {0}, {1}': 'the result is in {0}, {1}',
  'L’indirizzo di ritorno conduce alla fine del programma.':
    'The return address leads to the end of the program.',
  '{0}{1} avanza a {2}, l’istruzione che segue{3}.':
    '{0}{1} moves on to {2}, the instruction that follows{3}.',
  'Il salto non avviene: ': 'The jump is not taken: ',
  '{0}{1} prende l’indirizzo {2}{3}.': '{0}{1} takes the address {2}{3}.',
  'Il salto avviene: ': 'The jump is taken: ',
  ' e l’esecuzione {0} a {1}': ' and the run {0} to {1}',
  // lab/asm/text.mjs
  'In NASM i commenti cominciano con ; e non con #.': 'In NASM comments start with ; and # is not accepted.',
  'Virgolette non chiuse.': 'Quotation marks not closed.',
  'Divisione per zero nell’espressione.': 'Division by zero in the expression.',
  'Spostamento non valido nell’espressione.': 'Invalid shift in the expression.',
  'Manca un valore.': 'A value is missing.',
  'Manca la parentesi chiusa.': 'The closing parenthesis is missing.',
  'Un numero con la virgola si scrive nei dati, con ':
    'A number with decimals is written among the data, with ',
  '.double o .float': '.double or .float',
  'dq o dd': 'dq or dd',
  'Qui serve un numero o un carattere, non una stringa.':
    'A number or a character is needed here, and a string cannot be used.',
  'Il registro ': 'The register ',
  ' non può stare in questa espressione.': ' cannot stand in this expression.',
  'Simbolo inatteso: ': 'Unexpected symbol: ',
  stringa: 'string',
  // lab/asm/values.mjs
  ' byte': ' bytes',
  'fine del programma': 'end of the program',
  ', nella libreria C': ', in the C library',
  dati: 'data',
  '{0}, riga {1}': '{0}, line {1}',
  'riga {0}': 'line {0}',
  'costanti dopo le istruzioni': 'constants after the instructions',
  'fra le istruzioni': 'among the instructions',
  // lab/computer/board.mjs
  'Vista intera': 'Full view',
  // lab/computer/boot.mjs
  'python3 programma.py': 'python3 program.py',
  'Il file che si apre è l’interprete: sarà lui a leggere il tuo script, una riga alla volta.':
    'The file that opens is the interpreter: it will read your script, one line at a time.',
  'Il file che si apre è la macchina virtuale: sarà lei a leggere il bytecode del tuo programma.':
    'The file that opens is the virtual machine: it will read the bytecode of your program.',
  'Il file contiene già istruzioni del processore: il nucleo comincia a eseguire le tue.':
    'The file already holds instructions of the processor: the core starts running yours.',
  'Le tensioni': 'The voltages',
  'meno di un secondo': 'less than a second',
  'L’alimentatore fornisce 5 volt. Sulla scheda un regolatore ne ricava altre tensioni, più basse, e le accende in un ordine preciso: prima i nuclei, poi la memoria, poi i connettori. Soltanto quando sono tutte stabili il processore viene liberato.':
    'The power supply provides 5 volts. On the board a regulator derives other, lower voltages from it and turns them on in a precise order: first the cores, then the memory, then the connectors. Only when they are all stable is the processor released.',
  'Il pulsante chiede all’alimentatore di partire. I 12 volt arrivano ai regolatori, che li abbassano a poco più di uno per i nuclei. Quando le tensioni sono stabili un segnale libera il processore, che fino a quel momento era tenuto fermo.':
    'The button asks the power supply to start. The 12 volts reach the regulators, which lower them to little more than one for the cores. When the voltages are stable a signal releases the processor, which until then was held still.',
  '0,9 V': '0.9 V',
  '1,1 V': '1.1 V',
  'La prima istruzione': 'The first instruction',
  'millesimi di secondo': 'thousandths of a second',
  'La RAM è vuota. La prima istruzione viene da una memoria permanente dentro il processore, scritta in fabbrica: il suo compito è leggere il programma di avvio da un piccolo chip della scheda.':
    'RAM is empty. The first instruction comes from a permanent memory inside the processor, written at the factory: its task is to read the start-up program from a small chip on the board.',
  'La RAM è vuota e nemmeno utilizzabile. Il processore preleva la prima istruzione a un indirizzo stabilito da chi lo ha progettato: lì risponde il chip del firmware, un programma scritto da chi ha costruito la scheda.':
    'RAM is empty and cannot even be used. The processor fetches the first instruction at an address fixed by its designers: there the firmware chip answers, with a program written by the maker of the board.',
  'La memoria': 'The memory',
  'da pochi decimi a qualche secondo': 'from a few tenths of a second to a few seconds',
  'Il firmware interroga la RAM, misura i ritardi di ogni collegamento e regola il controllore di memoria finché le letture restituiscono ciò che è stato scritto. Da questo momento c’è una memoria di lavoro.':
    'The firmware queries the RAM, measures the delays of each connection and adjusts the memory controller until the reads return what was written. From this moment there is a memory to work in.',
  risposta: 'answer',
  'I dispositivi': 'The devices',
  'qualche secondo': 'a few seconds',
  'avvio…': 'starting…',
  'I componenti di questa scheda non si presentano da soli: un elenco, scritto da chi l’ha costruita, dice quali sono e a quale indirizzo rispondono. Il programma di avvio accende lo schermo e la scheda di memoria.':
    'The components of this board do not introduce themselves: a list, written by its maker, says what they are and at which address they answer. The start-up program turns on the screen and the memory card.',
  'Il firmware percorre i collegamenti PCI Express e USB e chiede a chi risponde che cosa sia: scheda grafica, disco, tastiera. Poi accende lo schermo e sceglie il disco da cui partire.':
    'The firmware goes along the PCI Express and USB connections and asks whoever answers what it is: graphics card, disk, keyboard. Then it turns on the screen and chooses the disk to start from.',
  'chi sei?': 'who are you?',
  immagine: 'image',
  'Il kernel entra in memoria': 'The kernel enters memory',
  'un secondo circa': 'about one second',
  'Il programma di avvio copia il kernel dalla scheda microSD alla RAM, insieme all’elenco dei componenti, e salta alla sua prima istruzione.':
    'The start-up program copies the kernel from the microSD card to RAM, together with the list of the components, and jumps to its first instruction.',
  'Il firmware copia dal disco un piccolo programma di avvio, che a sua volta copia il kernel nella RAM e gli cede il controllo. Con l’avvio protetto ogni passaggio controlla prima la firma del successivo.':
    'The firmware copies from the disk a small start-up program, which in turn copies the kernel to RAM and hands control to it. With secure boot each stage first checks the signature of the next one.',
  leggi: 'read',
  istruzioni: 'instructions',
  'Il kernel si prepara': 'The kernel gets ready',
  'Il kernel compila le tabelle delle pagine e quella delle interruzioni, accende gli altri nuclei, carica i driver e avvia il primo processo, da cui discendono tutti gli altri. Alla fine compare qualcosa che aspetta i tuoi comandi.':
    'The kernel fills in the page tables and the interrupt table, turns on the other cores, loads the drivers and starts the first process, from which all the others descend. At the end something appears that waits for your commands.',
  tabelle: 'tables',
  pronta: 'ready',
  'Il tuo programma': 'Your program',
  'Al comando {0} il kernel crea un processo e porta nella RAM le pagine che servono. {1}':
    'At the command {0} the kernel creates a process and brings into RAM the pages that are needed. {1}',
  // lab/computer/chip.mjs
  Salti: 'Jumps',
  previsti: 'predicted',
  Decodifica: 'Decoding',
  Registri: 'Registers',
  Coda: 'Queue',
  'e riordino': 'and reordering',
  Virgola: 'Floating',
  mobile: 'point',
  Letture: 'Reads',
  'e scritture': 'and writes',
  Presa: 'Socket',
  Alimentatore: 'Power supply',
  Regolatori: 'Regulators',
  '0,6 V': '0.6 V',
  '0,7 V': '0.7 V',
  alternata: 'alternating',
  continua: 'direct',
  'a piccoli impulsi': 'in small pulses',
  dissipatore: 'heat sink',
  'dissipatore e ventola': 'heat sink and fan',
  // lab/computer/insides.mjs
  '{0} bit': '{0} bits',
  'canale {0}': 'channel {0}',
  'canale {0}, modulo {1}': 'channel {0}, module {1}',
  '32 banchi, numero {0}': '32 banks, number {0}',
  amplificatori: 'amplifiers',
  '4096 byte': '4096 bytes',
  'al processore': 'to the processor',
  '64 byte': '64 bytes',
  'copia tenuta dal kernel': 'copy held by the kernel',
  'Coda dei comandi': 'Command queue',
  vuota: 'empty',
  'Controllore nella scheda': 'Controller in the card',
  'Controllore del disco': 'Disk controller',
  'tabella: dove sta': 'table: where it is',
  'ogni blocco': 'each block',
  'un chip di memoria flash': 'a flash memory chip',
  'chip di memoria flash': 'flash memory chips',
  'una pagina: 16 KiB': 'one page: 16 KiB',
  scrivi: 'write',
  fatto: 'done',
  'un angolo dello schermo, punto per punto': 'a corner of the screen, dot by dot',
  rosso: 'red',
  verde: 'green',
  blu: 'blue',
  'l’immagine nella RAM, per punti': 'the image in RAM, dot by dot',
  'l’immagine nella memoria video': 'the image in video memory',
  'scritta dalla grafica': 'written by the graphics unit',
  '1920 × 1080 punti, 60 volte al': '1920 × 1080 dots, 60 times a',
  'secondo: 373 milioni di byte': 'second: 373 million bytes',
  'la griglia dei tasti, letta mille volte al secondo':
    'the grid of the keys, read a thousand times a second',
  'Dentro la tastiera': 'Inside the keyboard',
  'Controllore USB': 'USB controller',
  'Riga tenuta dal kernel': 'Line held by the kernel',
  'Memoria del programma': 'Memory of the program',
  'riga e colonna': 'row and column',
  'riga {0}, colonna {1}': 'row {0}, column {1}',
  'nessun tasto premuto': 'no key pressed',
  'chiede: novità?': 'asks: anything new?',
  'riga completa': 'line complete',
  aspetta: 'waiting',
  interruzione: 'interrupt',
  // lab/computer/journey.mjs
  'l’istruzione': 'the instruction',
  'il dato a ': 'the value at ',
  ' e un altro valore': ' and one more value',
  ' e altri {0} valori': ' and {0} more values',
  ' Il testo da scrivere è ancora nella memoria del programma: lo schermo non cambia.':
    ' The text to be written is still in the memory of the program: the screen does not change.',
  'per il file': 'for the file',
  ' Il testo per il file è ancora nella memoria del programma: sul disco non cambia nulla.':
    ' The text for the file is still in the memory of the program: nothing changes on the disk.',
  'L’istruzione dalla cache L1': 'The instruction from the L1 cache',
  'L’istruzione è già nella cache più vicina: il nucleo la preleva in 4 cicli e la decodifica, senza uscire dal processore.':
    'The instruction is already in the closest cache: the core fetches it in 4 cycles and decodes it, without leaving the processor.',
  'Dentro il nucleo': 'Inside the core',
  '{0}{1} già nella cache L1, a 4 cicli di distanza.': '{0}{1} already in the L1 cache, 4 cycles away.',
  'L’istruzione e ': 'The instruction and ',
  'il valore richiesto sono': 'the value requested are',
  'Il valore richiesto è': 'The value requested is',
  '{0} {1} valori richiesti sono': '{0} {1} values requested are',
  i: 'the',
  I: 'The',
  'Il lavoro resta nei registri e nell’unità di calcolo{0}.':
    'The work stays in the registers and in the arithmetic unit{0}.',
  '; anche l’istruzione era già nella cache L1': '; the instruction was already in the L1 cache too',
  ' Nessun segnale esce dal processore: il resto del calcolatore non se ne accorge.':
    ' No signal leaves the processor: the rest of the computer does not notice.',
  'L’istruzione dalla cache ': 'The instruction from the cache ',
  'Dalla cache ': 'From the cache ',
  'Nella cache L1 {0} più {1}: {2} da {3}, dentro lo stesso processore. La scheda madre resta ferma.':
    'The L1 cache {0} {1}: {2} from {3}, inside the same processor. The motherboard stays idle.',
  'non c’è': 'no longer holds',
  'non ci sono': 'no longer holds',
  'il blocco arriva': 'the block arrives',
  'i blocchi arrivano': 'the blocks arrive',
  indirizzo: 'address',
  '{0} blocchi': '{0} blocks',
  'L’istruzione dalla RAM': 'The instruction from RAM',
  'Fino alla RAM': 'All the way to RAM',
  '{0}. Il controllore di memoria manda {1} alla RAM, che risponde con {2}. {3}':
    '{0}. The memory controller sends {1} to RAM, which answers with {2}. {3}',
  '{0} {1} in un punto della memoria che nessuna cache contiene':
    '{0} {1} at a point of memory that no cache holds',
  'va scritto': 'must be written',
  'vanno scritti': 'must be written',
  'In nessuna cache {0} {1}': 'No cache {0} {1}',
  'c’è': 'holds',
  'ci sono': 'holds',
  'gli indirizzi': 'the addresses',
  'l’indirizzo': 'the address',
  '{0} blocchi di 64 byte': '{0} blocks of 64 bytes',
  'un blocco intero, 64 byte': 'a whole block, 64 bytes',
  'La modifica resta nella cache e torna nella RAM più tardi.':
    'The change stays in the cache and goes back to RAM later.',
  'Contiene anche le istruzioni seguenti, che costeranno 4 cicli.':
    'It also contains the instructions that follow, which will cost 4 cycles.',
  'Contiene anche i dati vicini, che da ora costano 4 cicli.':
    'It also contains the neighboring data, which from now on cost 4 cycles.',
  'il file': 'the file',
  'la scheda microSD': 'the microSD card',
  'il disco': 'the disk',
  'Il processore si interrompe': 'The processor is interrupted',
  'L’istruzione non può essere completata. Il nucleo sospende il programma e passa da solo alla funzione del kernel che se ne occupa: ne trova l’indirizzo in una tabella preparata all’avvio.':
    'The instruction cannot be completed. The core suspends the program and moves by itself to the function of the kernel that deals with it: it finds its address in a table prepared at start-up.',
  'Dal programma allo schermo': 'From the program to the screen',
  'Il kernel copia i byte nella RAM, dove li legge la finestra del terminale. {0} trasforma le lettere in punti colorati. Lo schermo ridisegna l’immagine 60 volte al secondo: il testo compare al prossimo giro.':
    'The kernel copies the bytes to RAM, where the terminal window reads them. {0} turns the letters into colored dots. The screen redraws the image 60 times a second: the text appears at the next refresh.',
  'La parte grafica dello stesso chip': 'The graphics part of the same chip',
  'La scheda grafica, lungo le corsie PCI Express,': 'The graphics card, along the PCI Express lanes,',
  'a capo': 'new line',
  punti: 'dots',
  'Dalla tastiera al programma': 'From the keyboard to the program',
  'Il programma aspetta e il nucleo lavora per altri. {0} chiede alla tastiera centinaia di volte al secondo se ci sono novità. Quando arriva un tasto scrive il suo codice nella RAM e interrompe il processore: il kernel lo legge e lo consegna al programma.':
    'The program waits and the core works for others. {0} asks the keyboard hundreds of times a second whether there is anything new. When a key arrives it writes its code in RAM and interrupts the processor: the kernel reads it and hands it to the program.',
  'Il controllore USB': 'The USB controller',
  'Il controllore USB, nel chipset,': 'The USB controller, in the chipset,',
  tasto: 'key',
  caratteri: 'characters',
  'Il file si chiude': 'The file closes',
  'Il kernel libera il descrittore. Ciò che è stato scritto è ancora nella RAM: {0} lo riceve più tardi.':
    'The kernel frees the descriptor. What was written is still in RAM: {0} receives it later.',
  'Il kernel libera il descrittore: è una riga di una tabella che sta in memoria, nessun altro componente viene chiamato.':
    'The kernel frees the descriptor: it is a row of a table that is in memory, and no other component is called.',
  'Un file che non c’è': 'A file that is not there',
  'Il kernel cerca {0} nell’elenco della cartella, che di solito è già nella RAM, e non lo trova: risponde con un errore senza chiedere dati al disco.':
    'The kernel looks for {0} in the list of the folder, which is usually already in RAM, and does not find it: it answers with an error without asking the disk for data.',
  'Verso il disco, più tardi': 'To the disk, later',
  'Il kernel copia i byte in una zona propria della RAM e risponde subito. {0} li riceve più tardi, anche dopo alcuni secondi, insieme ad altri: per questo un disco esterno si toglie solo dopo averlo espulso.':
    'The kernel copies the bytes to an area of RAM of its own and answers at once. {0} receives them later, even after a few seconds, together with others: this is why an external disk is removed only after ejecting it.',
  'La scheda microSD': 'The microSD card',
  'Il disco': 'The disk',
  'più tardi': 'later',
  'Il programma viene letto': 'The program is read',
  'Dal disco alla RAM': 'From the disk to RAM',
  'Il kernel cerca il file': 'The kernel looks for the file',
  '{0} deposita i dati nella RAM senza farli passare dai nuclei: è l’accesso diretto alla memoria, DMA. Intanto il processore lavora per altri; un’interruzione avvisa alla fine. Se il file è stato usato da poco il kernel ne ha già una copia nella RAM, e il disco resta fermo.':
    '{0} puts the data in RAM without passing them through the cores: this is direct memory access, DMA. Meanwhile the processor works for others; an interrupt gives notice at the end. If the file was used recently the kernel already has a copy in RAM, and the disk stays idle.',
  'La scheda': 'The card',
  'Il kernel segue le cartelle fino a {0}. Quelle usate da poco sono già nella RAM; le altre arrivano dal disco, a blocchi, senza passare dai nuclei.':
    'The kernel follows the folders to {0}. Those used recently are already in RAM; the others arrive from the disk, in blocks, without passing through the cores.',
  cartella: 'folder',
  'Nuove pagine di memoria': 'New pages of memory',
  'Il kernel annota le nuove pagine in una tabella, che sta anch’essa nella RAM. La memoria vera viene assegnata soltanto quando il programma la usa per la prima volta.':
    'The kernel notes the new pages in a table, which is in RAM too. Real memory is assigned only when the program uses it for the first time.',
  tabella: 'table',
  'Il programma arriva dal disco': 'The program arrives from the disk',
  'Il kernel prepara il processo e fa portare nella RAM le pagine di {0} che servono per cominciare. Poi il nucleo preleva la prima istruzione.':
    'The kernel prepares the process and has the pages of {0} that are needed to start brought to RAM. Then the core fetches the first instruction.',
  'Il processo finisce': 'The process ends',
  'Il nucleo passa a un altro lavoro. Le pagine del programma tornano libere, ma nella RAM i loro bit restano finché qualcuno non li riscrive: il kernel azzera una pagina prima di darla a un altro programma.':
    'The core moves on to another job. The pages of the program become free again, but their bits stay in RAM until someone writes over them: the kernel sets a page to zero before giving it to another program.',
  'Il processo viene chiuso': 'The process is closed',
  'Il kernel chiude il processo e il nucleo passa a un altro lavoro. Le pagine del programma tornano libere.':
    'The kernel closes the process and the core moves on to another job. The pages of the program become free again.',
  'Una pausa': 'A pause',
  'Il kernel prepara un contatore, mosso dal quarzo della scheda, e dà il nucleo ad altri. Se nessuno ha lavoro il nucleo si ferma e consuma molto meno. Alla fine del conto un’interruzione fa ripartire il programma.':
    'The kernel prepares a counter, driven by the quartz crystal of the board, and gives the core to others. If nobody has work the core stops and uses much less power. At the end of the count an interrupt sets the program going again.',
  'Una risposta del kernel': 'An answer from the kernel',
  'Ciò che serve è già nella memoria del kernel: risponde il nucleo stesso, senza chiamare altri componenti.':
    'What is needed is already in the memory of the kernel: the core itself answers, without calling other components.',
  // lab/computer/single.mjs
  Processore: 'Processor',
  'nuclei e grafica insieme': 'cores and graphics together',
  'saldata, 8 GiB': 'soldered, 8 GiB',
  Grafica: 'Graphics',
  'dentro il processore': 'inside the processor',
  'Scheda microSD': 'microSD card',
  'al posto del disco': 'in place of the disk',
  'tastiera, rete': 'keyboard, network',
  Avvio: 'Start-up',
  'primo programma': 'first program',
  'da 5 V a 0,9 V': 'from 5 V to 0.9 V',
  Schermo: 'Screen',
  '60 immagini al secondo': '60 images a second',
  Tastiera: 'Keyboard',
  // lab/computer/times.mjs
  '1 secondo': '1 second',
  '{0} secondi': '{0} seconds',
  'un anno': 'one year',
  anni: 'years',
  'un giorno': 'one day',
  giorni: 'days',
  'un’ora': 'one hour',
  ore: 'hours',
  'un minuto': 'one minute',
  minuti: 'minutes',
  'un secondo': 'one second',
  secondi: 'seconds',
  'Un calcolo fra registri': 'A calculation between registers',
  'Cache L1': 'L1 cache',
  'Cache L2': 'L2 cache',
  'Cache L3': 'L3 cache',
  'Una richiesta al kernel': 'A request to the kernel',
  'Disco SSD': 'SSD',
  'Un tasto premuto': 'A key pressed',
  'Una nuova immagine': 'A new image',
  'L’accensione': 'Start-up',
  disco: 'disk',
  schermo: 'screen',
  avvio: 'start',
  ora: 'now',
  'ogni piano dura dieci volte quello sotto': 'each floor lasts ten times as long as the one below',
  // lab/computer/tower.mjs
  'quattro nuclei': 'four cores',
  'canale A, 16 GiB': 'channel A, 16 GiB',
  'Scheda grafica': 'Graphics card',
  'disegna i punti': 'draws the dots',
  'NVMe, 4 corsie': 'NVMe, 4 lanes',
  'USB, suono, rete': 'USB, sound, network',
  'da 12 V a 1,1 V': 'from 12 V to 1.1 V',
  'da 230 V a 12 V': 'from 230 V to 12 V',
  // lab/computer/views.mjs
  'il nucleo': 'the core',
  'le cache': 'the caches',
  'la RAM': 'the RAM',
  'lo schermo': 'the screen',
  'la tastiera': 'the keyboard',
  'il sistema operativo': 'the operating system',
  'l’alimentazione': 'the power supply',
  'i tempi': 'the timings',
  'Guarda ': 'Look at ',
  'In questo passaggio': 'In this step',
  'In tutto {0}{1}. Se un ciclo durasse un secondo sarebbe{2} {3}.':
    'In all {0}{1}. If a cycle lasted one second it would take{2} {3}.',
  ciclo: 'cycle',
  cicli: 'cycles',
  'Confronta i tempi': 'Compare the timings',
  'È un calcolatore di esempio, con processore, grafica e memoria riuniti su una sola scheda, e tempi tipici.':
    'This is an example computer, with processor, graphics and memory on a single board, and typical timings.',
  'È un calcolatore di esempio, con tempi tipici e cache in miniatura.':
    'This is an example computer, with typical timings and miniature caches.',
  ' Il browser non può leggere i componenti del tuo. Tocca una parte del disegno per guardarci dentro.':
    ' The browser cannot read the components of yours. Tap a part of the drawing to look inside it.',
  'Il nucleo e i suoi reparti.': 'The core and its units.',
  'L1 istruzioni e decodifica': 'L1 for instructions and decoding',
  'Prelevano l’istruzione e la scompongono in operazioni semplici.':
    'They fetch the instruction and break it down into simple operations.',
  'Coda e riordino': 'Queue and reordering',
  'Le operazioni aspettano i propri dati; quella che li ha passa avanti, anche se è scritta dopo.':
    'The operations wait for their data; the one that has them goes ahead, even if it was written later.',
  'Salti previsti': 'Predicted jumps',
  'Il nucleo scommette sulla prossima istruzione prima di conoscere l’esito del salto.':
    'The core bets on the next instruction before knowing the outcome of the jump.',
  'Una chiamata o una scelta cambia strada: il nucleo scommette prima di conoscerla.':
    'A call or a choice changes the path: the core bets before knowing it.',
  'Calcola con segno, esponente e mantissa.': 'Computes with sign, exponent and mantissa.',
  'Somma, confronta, combina i bit.': 'Adds, compares, combines the bits.',
  'Letture e scritture': 'Reads and writes',
  'Cercano il dato in L1; se manca lo chiedono a L2 e poi più lontano.':
    'They look for the value in L1; if it is missing they ask L2 and then further away.',
  'Trovano il dato nella cache L1.': 'They find the value in the L1 cache.',
  'Ricevono il risultato.': 'They receive the result.',
  'I reparti del nucleo': 'The units of the core',
  'Un passaggio come questo richiede molte istruzioni: qui si vedono i reparti che usano.':
    'A step like this takes many instructions: here you see the units they use.',
  'Un nucleo attuale tiene in corso centinaia di istruzioni insieme e ne completa più di una per ciclo. Qui se ne segue una alla volta.':
    'A current core keeps hundreds of instructions in progress together and completes more than one per cycle. Here they are followed one at a time.',
  'Dentro la RAM': 'Inside the RAM',
  'Il programma non ha ancora chiesto niente alla RAM. Premi Passo o Al rallentatore.':
    'The program has not asked the RAM for anything yet. Press Step or Slow motion.',
  'Canale {0}, banco {1}, riga {2}, colonna {3}.': 'Channel {0}, bank {1}, row {2}, column {3}.',
  'La riga era già aperta: gli amplificatori la tenevano dalla lettura precedente, e il blocco parte subito.':
    'The row was already open: the amplifiers held it from the previous read, and the block leaves at once.',
  'Il banco era a riposo. Prima si apre la riga: tutti i suoi 4096 byte passano negli amplificatori. Poi si sceglie la colonna.':
    'The bank was at rest. First the row is opened: all its 4096 bytes pass into the amplifiers. Then the column is chosen.',
  'Negli amplificatori c’era un’altra riga. Il banco la richiude, apre quella giusta e solo allora risponde: è il caso più lento.':
    'The amplifiers held another row. The bank closes it, opens the right one and only then answers: this is the slowest case.',
  'è l’ultimo di {0} blocchi richiesti': 'is the last of {0} blocks requested',
  'arriva dalla RAM': 'comes from RAM',
  'Attesa nel banco': 'Waiting in the bank',
  Indirizzo: 'Address',
  'Righe trovate aperte': 'Rows found open',
  '{0} su {1}': '{0} out of {1}',
  'In questo passaggio la RAM non viene letta: ciò che serve è nelle cache o nei registri. Il disegno mostra l’ultimo blocco arrivato.':
    'In this step RAM is not read: what is needed is in the caches or in the registers. The drawing shows the last block that arrived.',
  'Letture dalla RAM fin qui': 'Reads from RAM so far',
  'Ogni bit è una carica minuscola, che si disperde: il controllore fa rileggere e riscrivere tutte le righe ogni poche decine di millisecondi. Senza corrente il contenuto svanisce.':
    'Each bit is a tiny charge, which leaks away: the controller has all the rows read and written again every few tens of milliseconds. Without power the content vanishes.',
  'Ogni controllore distribuisce gli indirizzi a modo suo; qui i bit sono presi in ordine, e l’indirizzo fisico coincide con quello del programma.':
    'Each controller spreads the addresses in its own way; here the bits are taken in order, and the physical address coincides with that of the program.',
  ' Il linguaggio non mostra gli indirizzi: sono quelli del modello usato nella vista Cache.':
    ' The language does not show addresses: these are those of the model used in the Cache view.',
  blocco: 'block',
  'nessun dato': 'no data',
  'Il disco non lavora.': 'The disk is not working.',
  'In questo passaggio nessuno chiede nulla al disco: {0} in attesa e consuma pochissimo.':
    'In this step nobody asks the disk for anything: {0} on standby and uses very little power.',
  'la scheda resta': 'the card stays',
  resta: 'it stays',
  'Il kernel non ha trovato {0} nella cartella: al disco non viene chiesto nessun dato.':
    'The kernel did not find {0} in the folder: the disk is not asked for any data.',
  '{0} si chiude. {1}': '{0} closes. {1}',
  'I dati scritti sono ancora nella RAM del kernel, che li consegnerà al disco fra poco.':
    'The data written are still in the RAM of the kernel, which will hand them to the disk shortly.',
  'Il disco non viene chiamato.': 'The disk is not called.',
  'I byte sono già nella RAM del kernel e il programma prosegue. Il disegno mostra ciò che accade più tardi: il controllore li scrive in una pagina vuota e aggiorna la tabella.':
    'The bytes are already in the RAM of the kernel and the program goes on. The drawing shows what happens later: the controller writes them in an empty page and updates the table.',
  'Il kernel chiede le pagine di {0} che servono per cominciare. Le altre arriveranno quando il programma le toccherà.':
    'The kernel asks for the pages of {0} that are needed to start. The others will arrive when the program touches them.',
  'Per aprire {0} il kernel legge l’elenco della cartella e la scheda del file: proprietario, permessi, dove stanno i blocchi. Se li ha già nella RAM il disco resta fermo.':
    'To open {0} the kernel reads the list of the folder and the record of the file: owner, permissions, where the blocks are. If it already has them in RAM the disk stays idle.',
  'Il kernel chiede i blocchi di {0}. Il controllore cerca nella propria tabella dove sono, legge le pagine e le deposita nella RAM da solo.':
    'The kernel asks for the blocks of {0}. The controller looks in its own table for where they are, reads the pages and puts them in RAM by itself.',
  'Dentro la scheda microSD': 'Inside the microSD card',
  'Dentro il disco': 'Inside the disk',
  'Una lettura': 'One read',
  'circa ': 'about ',
  'Rispetto alla RAM': 'Compared with RAM',
  '{0} volte': '{0} times',
  'Una pagina scritta non si può riscrivere: prima va cancellata, e si cancella solo un blocco intero di molte pagine. Per questo il controllore scrive sempre altrove e annota il nuovo posto.':
    'A written page cannot be written again: it must first be erased, and only a whole block of many pages can be erased. This is why the controller always writes elsewhere and notes the new place.',
  'Le posizioni sono di esempio: un disco non dice a nessuno dove mette davvero i dati.':
    'The positions are examples: a disk tells nobody where it really puts the data.',
  'Compare {0}': '{0} appears',
  'Lo schermo ridisegna la stessa immagine.': 'The screen redraws the same image.',
  'Dalle lettere ai punti': 'From letters to dots',
  'Il programma ha consegnato numeri, non disegni: {0}Il terminale cerca per ogni codice la forma nel carattere tipografico, e la scheda grafica scrive i punti nell’immagine.':
    'The program has handed over numbers, without any drawing: {0}The terminal looks up the shape of each code in the typeface, and the graphics card writes the dots in the image.',
  '«{0}» è il codice {1}. ': '“{0}” is the code {1}. ',
  'Il programma non ha ancora scritto niente. Lo schermo ridisegna comunque la stessa immagine 60 volte al secondo.':
    'The program has not written anything yet. The screen redraws the same image 60 times a second anyway.',
  'In questo passaggio il testo non cambia. Lo schermo ridisegna comunque la stessa immagine 60 volte al secondo.':
    'In this step the text does not change. The screen redraws the same image 60 times a second anyway.',
  'Un punto': 'A dot',
  'tre numeri da 0 a 255: rosso, verde, blu': 'three numbers from 0 to 255: red, green, blue',
  'Un’immagine': 'An image',
  '6,2 milioni di byte': '6.2 million bytes',
  Attesa: 'Wait',
  'fino a ': 'up to ',
  'La parte grafica è nello stesso chip dei nuclei e usa la stessa RAM.':
    'The graphics part is in the same chip as the cores and uses the same RAM.',
  'La scheda grafica ha migliaia di unità semplici, che calcolano molti punti insieme, e una memoria propria.':
    'The graphics card has thousands of simple units, which compute many dots together, and a memory of its own.',
  'L’ingrandimento mostra un angolo della finestra con lettere di cinque punti per sette; quelle vere ne hanno molti di più.':
    'The enlargement shows a corner of the window with letters of five dots by seven; real ones have many more.',
  'Dalla tastiera arriva {0}': '{0} arrives from the keyboard',
  'Nessuno legge la tastiera.': 'Nobody is reading the keyboard.',
  'Dal tasto al carattere': 'From the key to the character',
  'Il programma riceve «{0}». Nel frattempo ogni tasto ha fatto questa strada, uno alla volta, e il kernel ha tenuto da parte i caratteri fino a Invio.':
    'The program receives “{0}”. Meanwhile each key has traveled this path, one at a time, and the kernel has kept the characters aside until Enter.',
  'Il programma aspetta una riga dalla tastiera. Ogni tasto farà questa strada, e il kernel terrà da parte i caratteri fino a Invio.':
    'The program is waiting for a line from the keyboard. Each key will travel this path, and the kernel will keep the characters aside until Enter.',
  'In questo passaggio il programma non legge la tastiera. I tasti premuti arrivano ugualmente al kernel, che li consegna alla finestra attiva.':
    'In this step the program does not read the keyboard. The keys pressed still reach the kernel, which hands them to the active window.',
  'Il tasto': 'The key',
  'un contatto fra una riga e una colonna': 'a contact between a row and a column',
  'Codice di «': 'Code of “',
  '{0} sulla linea USB, {1} come carattere': '{0} on the USB line, {1} as a character',
  Tempo: 'Time',
  'da 1 a 10 ms': 'from 1 to 10 ms',
  'La tastiera non sa che lettera c’è stampata sul tasto: manda la posizione. Il kernel la traduce secondo la disposizione scelta, italiana o americana.':
    'The keyboard does not know which letter is printed on the key: it sends the position. The kernel translates it according to the chosen layout, Italian or American.',
  'Il controllore USB è un chip separato, collegato al processore.':
    'The USB controller is a separate chip, connected to the processor.',
  'Il controllore USB sta nel chipset, collegato al processore.':
    'The USB controller is in the chipset, connected to the processor.',
  'Processore e grafica': 'Processor and graphics',
  'USB e rete': 'USB and network',
  Disco: 'Disk',
  'Il nucleo riposa.': 'The core is resting.',
  'Il nucleo lavora.': 'The core is working.',
  'Corrente e calore': 'Power and heat',
  'Il programma aspetta. Se nessun altro ha lavoro il kernel ferma il nucleo: il clock si spegne, la tensione scende e il consumo cala di molto. Un’interruzione lo risveglia in milionesimi di secondo.':
    'The program is waiting. If nobody else has work the kernel stops the core: the clock turns off, the voltage drops and consumption falls by a lot. An interrupt wakes it in millionths of a second.',
  'Il nucleo lavora. A ogni ciclo milioni di interruttori si caricano e si scaricano: l’energia non si accumula, diventa tutta calore e deve uscire.':
    'The core is working. At every cycle millions of switches charge and discharge: the energy does not accumulate, it all becomes heat and has to get out.',
  Consumo: 'Consumption',
  Tensione: 'Voltage',
  Frequenza: 'Frequency',
  ferma: 'stopped',
  '2,4 GHz': '2.4 GHz',
  'La tensione conta al quadrato: abbassarla di un quinto fa risparmiare più di un terzo. Se il chip si scalda troppo il processore rallenta da solo.':
    'Voltage counts squared: lowering it by a fifth saves more than a third. If the chip gets too hot the processor slows down by itself.',
  'I valori sono tipici, non misurati: il browser non può leggere quelli del tuo calcolatore. Le barre crescono con la radice del consumo, per mostrare anche quelli piccoli.':
    'The values are typical, not measured: the browser cannot read those of your computer. The bars grow with the square root of the consumption, so that small ones show too.',
  'In questo passaggio: {0}.': 'In this step: {0}.',
  'Se un ciclo durasse un secondo': 'If a cycle lasted one second',
  'Che cosa': 'What',
  Dura: 'Takes',
  Sarebbe: 'It would be',
  'Le righe accese sono quelle che il passaggio ha usato. Un programma lento quasi sempre aspetta: la memoria, il disco, una persona.':
    'The lit rows are those that the step used. A slow program is almost always waiting: for the memory, the disk, a person.',
  'Valori tipici, con un processore a {0} GHz.': 'Typical values, with a {0} GHz processor.',
  'Dal pulsante al programma': 'From the button to the program',
  Accendi: 'Turn on',
  'I tempi sono indicativi: cambiano molto da un calcolatore all’altro.':
    'The timings are indicative: they change a lot from one computer to another.',
  // lab/drawing/inspector.mjs
  Nome: 'Name',
  Tipo: 'Type',
  Elementi: 'Elements',
  Valore: 'Value',
  'Prima dell’esecuzione l’assemblatore legge tutto il testo e scrive il codice macchina, un’istruzione dopo l’altra. Il processore vedrà soltanto quello.':
    'Before the program runs, the assembler reads the whole text and writes the machine code, one instruction after the other. The processor will see only that.',
  Istruzione: 'Instruction',
  'Il disegno mostra che cosa succede nella RAM, nella CPU e sullo schermo mentre il tuo programma viene eseguito.':
    'The drawing shows what happens in the RAM, in the CPU and on the screen while your program runs.',
  'Al rallentatore': 'Slow motion',
  ' percorre il programma una fase alla volta. ': ' goes through the program one phase at a time. ',
  Passo: 'Step',
  ' esegue un’istruzione e si ferma. Dopo ': ' runs one instruction and stops. After ',
  Esegui: 'Run',
  ' la barra del tempo riporta a qualunque istruzione.': ' the time bar takes you back to any instruction.',
  'L’assemblatore ha tradotto tutto il testo e il codice macchina è nella RAM. Il registro ':
    'The assembler has translated the whole text and the machine code is in RAM. The register ',
  ' indica la prima istruzione, quella di _start.': ' points to the first instruction, the one at _start.',
  'Prossima: ': 'Next: ',
  'riga {0}, ': 'line {0}, ',
  'Programma terminato': 'Program finished',
  ' con codice {0}.': ' with code {0}.',
  'Scritti {0} byte {1}': 'Wrote {0} bytes {1}',
  'nel file ': 'to the file ',
  'sullo schermo': 'to the screen',
  'Letti {0} byte {1}': 'Read {0} bytes {1}',
  'Il sistema operativo chiude il programma.': 'The operating system closes the program.',
  'Registri, flag e memoria restano come prima.': 'Registers, flags and memory stay as before.',
  'Mostra in esadecimale': 'Show in hexadecimal',
  'Mostra in decimale': 'Show in decimal',
  cambiato: 'changed',
  Flag: 'Flags',
  'Stack, dalla cima': 'Stack, from the top',
  ' non indica un punto dello stack.': ' does not point inside the stack.',
  'Dati in memoria': 'Data in memory',
  ' … altri {0} byte': ' … {0} more bytes',
  // lab/drawing/player.mjs
  'Lenta, per leggere': 'Slow, for reading',
  Media: 'Medium',
  Veloce: 'Fast',
  'Un’istruzione alla volta': 'One instruction at a time',
  Rapida: 'Quick',
  ' mostrata': ' shown',
  ' mostrato': ' shown',
  'Velocità del rallentatore': 'Speed of the slow motion',
  'Fasi dell’istruzione': 'Phases of the instruction',
  'Velocità ': 'Speed ',
  ' di {0}': ' of {0}',
  'Il commento: ': 'The comment: ',
  ', non usata': ', not used',
  // lab/drawing/scene-content.mjs
  'torna a ': 'goes back to ',
  // lab/drawing/scene-layout.mjs
  'istruzioni e dati insieme': 'instructions and data together',
  // lab/drawing/scene-solids.mjs
  controllo: 'control',
  Istruzioni: 'Instructions',
  Dati: 'Data',
  // lab/drawing/scene.mjs
  'La ALU non lavora': 'The ALU is idle',
  // lab/engines/cpp/code.mjs
  costruttore: 'constructor',
  ' di conversione': ' conversion',
  'valore iniziale di ': 'initial value of ',
  // lab/engines/cpp/state.mjs
  'variabili globali': 'global variables',
  'nello heap': 'in the heap',
  'in costruzione': 'under construction',
  'nello stack': 'on the stack',
  'posto per {0}': 'room for {0}',
  // lab/engines/cpp/trace.mjs
  'È troppo grande.': 'It is too large.',
  'Ridefinisce new e delete, le funzioni che il laboratorio usa per osservare lo heap.':
    'It redefines new and delete, the functions that the laboratory uses to observe the heap.',
  eccezione: 'exception',
  // lab/engines/cpp/worker.mjs
  'il compilatore': 'the compiler',
  'la libreria standard': 'the standard library',
  Compilazione: 'Compiling',
  'Manca la funzione da cui comincia il programma: int main().\n':
    'The function from which the program starts is missing: int main().\n',
  'In esecuzione': 'Running',
  'Il programma ha interrotto se stesso, con abort() o con una condizione assert falsa.':
    'The program aborted itself, with abort() or with an assert condition that was false.',
  'Questo browser non sa leggere i file compressi del compilatore. Aggiornalo per usare C++.':
    'This browser cannot read the compressed files of the compiler. Update it to use C++.',
  'le intestazioni': 'the headers',
  'Preparazione del compilatore': 'Preparing the compiler',
  'Il compilatore non ha superato la prova iniziale. ': 'The compiler did not pass the initial test. ',
  Traduzione: 'Translating',
  'Preparazione del rallentatore': 'Preparing slow motion',
  'il programma si è interrotto': 'the program broke off',
  // lab/engines/engine-files.mjs
  'File del motore non raggiungibile: ': 'Engine file not reachable: ',
  // lab/engines/gently.mjs
  ' e altre {0} funzioni': ' and {0} more functions',
  'Il laboratorio non mostra i passaggi di {0}: {1} di libreria.':
    'The laboratory does not show the steps of {0}: {1} of a library.',
  'vengono eseguite tutte insieme, come funzioni': 'they run all at once, like functions',
  'viene eseguita tutta insieme, come una funzione': 'it runs all at once, like a function',
  'Il programma è stato eseguito in modo ordinario, senza mostrare i passaggi. ':
    'The program was run in the ordinary way, without showing the steps. ',
  'Il laboratorio non riesce a seguire una delle costruzioni che contiene.':
    'The laboratory cannot follow one of the constructions it contains.',
  // lab/engines/java/classfile.mjs
  'Costante sconosciuta nel file di classe: ': 'Unknown constant in the class file: ',
  'Classe troppo grande.': 'Class too large.',
  'Istruzione sconosciuta nel file di classe: ': 'Unknown instruction in the class file: ',
  // lab/engines/java/code.mjs
  'costruttore di ': 'constructor of ',
  'inizio di ': 'start of ',
  '$1, funzione anonima': '$1, anonymous function',
  'variabile {0}': 'variable {0}',
  'riga ': 'line ',
  // lab/engines/java/compiler.mjs
  'Libreria del laboratorio: ': 'Laboratory library: ',
  'La compilazione non è riuscita.\n': 'The compilation failed.\n',
  'Manca il metodo da cui comincia il programma: public static void main(String[] args).':
    'The method from which the program starts is missing: public static void main(String[] args).',
  'Il programma usa una parte di Java che il laboratorio non ha.':
    'The program uses a part of Java that the laboratory does not have.',
  'Il modulo generato non è valido.': 'The module produced is not valid.',
  'Il compilatore del laboratorio non riesce a tradurre questo programma, che in un ambiente Java completo potrebbe essere corretto. Prova a semplificare l’ultima parte modificata.\n':
    'The compiler of the laboratory cannot translate this program, which could be correct in a complete Java environment. Try to simplify the last part you changed.\n',
  // lab/engines/java/files.mjs
  'non disponibile': 'not available',
  // lab/engines/java/observe/members.mjs
  'inizio di {0}': 'start of {0}',
  // lab/engines/java/runtime.mjs
  'Funzione della libreria Java non disponibile nel laboratorio: ':
    'Function of the Java library not available in the laboratory: ',
  'Variabile globale JavaScript non modificabile: ': 'Global JavaScript variable that cannot be changed: ',
  // lab/engines/java/trace.mjs
  'Usa nomi riservati al laboratorio, che cominciano con lab$ o labtrace.':
    'It uses names reserved for the laboratory, which start with lab$ or labtrace.',
  'campi static': 'static fields',
  // lab/engines/java/transform.mjs
  'Metodo troppo lungo per i controlli aggiunti.': 'Method too long for the added checks.',
  // lab/engines/java/worker.mjs
  'Il programma non può più proseguire: ogni thread rimasto aspetta che un altro lo svegli o gli lasci un oggetto, e nessuno può farlo. Succede quando due thread si aspettano a vicenda (deadlock), e quando un ExecutorService non viene chiuso con shutdown(): i suoi thread aspettano altri compiti. Con il comando java il programma resterebbe fermo qui.':
    'The program cannot go on: every remaining thread is waiting for another one to wake it or to release an object, and none can do so. It happens when two threads wait for each other (deadlock), and when an ExecutorService is not closed with shutdown(): its threads keep waiting for other tasks. With the java command the program would hang here.',
  'Questo browser non sa eseguire il compilatore Java: serve una versione recente (Chrome 119, Firefox 120, Safari 18.2 o successive).':
    'This browser cannot run the Java compiler: a recent version is needed (Chrome 119, Firefox 120, Safari 18.2 or later).',
  // lab/engines/python/worker.mjs
  'l’interprete': 'the interpreter',
  'Il file da eseguire non esiste più.': 'The file to run no longer exists.',
  'RecursionError: il programma ha esaurito lo spazio delle chiamate.':
    'RecursionError: the program has used up the space for calls.',
  'L’interprete si è interrotto: ': 'The interpreter broke off: ',
  ' Alla prossima esecuzione Python riparte da capo.': ' The next run starts Python again from scratch.',
  'Il pacchetto «': 'The package “',
  '» non è disponibile per Python nel browser.': '” is not available for Python in the browser.',
  'Pacchetto ': 'Package ',
  '» non è stato scaricato. ': '” was not downloaded. ',
  'La distribuzione di Pyodide non è raggiungibile: controlla la connessione e riprova.':
    'The Pyodide distribution cannot be reached: check the connection and try again.',
  // lab/engines/r/r.mjs
  'Il motore di R ha bisogno di file che non riesce a scaricare. Controlla la rete e riprova.':
    'The R engine needs files that it cannot download. Check the network and try again.',
  'Il laboratorio di R avvia soltanto il proprio motore.': 'The R laboratory starts only its own engine.',
  'troppe chiamate una dentro l’altra.': 'too many calls inside one another.',
  'Primo avvio: scarico il motore di R, circa 26 MB': 'First start: downloading the R engine, about 26 MB',
  "dir.create({0},showWarnings=FALSE);unlink({1},recursive=TRUE);setwd({2});options(device=function(...) webr::canvas(width={3},height={4},bg='white'),webr.show_menu=FALSE,browser=function(url) message('Il laboratorio non apre altre pagine: ',url))":
    "dir.create({0},showWarnings=FALSE);unlink({1},recursive=TRUE);setwd({2});options(device=function(...) webr::canvas(width={3},height={4},bg='white'),webr.show_menu=FALSE,browser=function(url) message('The laboratory does not open other pages: ',url))",
  'Il motore sta già lavorando.': 'The engine is already at work.',
  'Il motore di R si è interrotto: {0} Alla prossima esecuzione riparte da capo.':
    'The R engine broke off: {0} The next run starts it again from scratch.',
  'Il programma ha disegnato più di {0} figure: la pagina mostra le prime {1}.':
    'The program drew more than {0} figures: the page shows the first {1}.',
  'R ha chiesto un indirizzo di rete che questo laboratorio non raggiunge. Per leggere dati da un sito usa il banco di analisi, che chiede il permesso.':
    'R asked for a network address that this laboratory does not reach. To read data from a site use the analysis bench, which asks for permission.',
  'Il programma ha scritto troppo, oltre un milione di caratteri o 65.000 righe, ed è stato fermato.':
    'The program wrote too much, over a million characters or 65,000 lines, and was stopped.',
  'Il comando ha scritto troppo, oltre un milione di caratteri o 65.000 righe, ed è stato fermato.':
    'The command wrote too much, over a million characters or 65,000 lines, and was stopped.',
  'Nome di pacchetto non valido.': 'Invalid package name.',
  'Scarico il pacchetto ': 'Downloading the package ',
  ' e quelli di cui ha bisogno': ' and those it needs',
  'Il pacchetto «{0}» non è stato scaricato: non esiste per R nel browser, oppure la rete non è raggiungibile.':
    'The package “{0}” was not downloaded: it does not exist for R in the browser, or the network cannot be reached.',
  // lab/engines/worker-engine.mjs
  'Avvio interrotto.': 'Start interrupted.',
  'Il motore si è interrotto: ': 'The engine broke off: ',
  'file non raggiungibile o browser non compatibile': 'file not reachable or browser not compatible',
  'Il motore non si è avviato: ': 'The engine did not start: ',
  'Errore del motore.': 'Engine error.',
  // lab/engines/worker-host.mjs
  'Isolamento del motore non riuscito: ': 'Isolation of the engine failed: ',
  'Indirizzo non consentito nel laboratorio: ': 'Address not allowed in the laboratory: ',
  'Il laboratorio consente soltanto la lettura.': 'The laboratory allows reading only.',
  'Richiesta sconosciuta: ': 'Unknown request: ',
  // lab/languages/arm.mjs
  'programma.s': 'program.s',
  'Preparazione del simulatore': 'Preparing the simulator',
  '// Scrivi qui il tuo programma e premi Esegui.\n\n// Da qui in poi ci sono i dati.\n.data\n// Il testo da mostrare; \\n manda a capo.\ntesto:  .ascii "Ciao!\\n"\n        // La sua lunghezza: il punto attuale meno l’inizio.\n        lunghezza = . - testo\n\n// Da qui in poi ci sono le istruzioni.\n.text\n.global _start\n\n// Il programma comincia da qui.\n_start:\n    // Dove scrivere: 1 è lo schermo.\n    mov x0, #1\n    // L’indirizzo del testo.\n    ldr x1, =testo\n    // Quanti byte.\n    mov x2, #lunghezza\n    // Servizio numero 64 del sistema: scrivere.\n    mov x8, #64\n    // Passa la richiesta al sistema operativo.\n    svc #0\n\n    // Il codice 0 dice che tutto è andato bene.\n    mov x0, #0\n    // Servizio numero 93: terminare il programma.\n    mov x8, #93\n    // Qui il programma finisce.\n    svc #0\n':
    '// Write your program here and press Run.\n\n// From here on there are the data.\n.data\n// The text to show; \\n starts a new line.\ntext:   .ascii "Hello!\\n"\n        // Its length: the current point minus the beginning.\n        length = . - text\n\n// From here on there are the instructions.\n.text\n.global _start\n\n// The program starts from here.\n_start:\n    // Where to write: 1 is the screen.\n    mov x0, #1\n    // The address of the text.\n    ldr x1, =text\n    // How many bytes.\n    mov x2, #length\n    // Service number 64 of the system: write.\n    mov x8, #64\n    // Passes the request to the operating system.\n    svc #0\n\n    // Code 0 says that all went well.\n    mov x0, #0\n    // Service number 93: end the program.\n    mov x8, #93\n    // The program ends here.\n    svc #0\n',
  'Vedere l’esecuzione': 'Watching the program run',
  'Al rallentatore mostra, per qualunque programma, che cosa si muove fra RAM, CPU e schermo, con le stesse fasi e gli stessi colori del laboratorio x86. Dei 31 registri il disegno mostra quelli usati dal programma; la tabella in basso li contiene tutti.':
    'Slow motion shows, for any program, what moves between RAM, CPU and screen, with the same phases and the same colors as the x86 laboratory. Of the 31 registers the drawing shows those used by the program; the table at the bottom holds them all.',
  'Un’istruzione': 'One instruction',
  'Prima la destinazione, poi gli operandi: x0 riceve x1 + x2. Un numero si scrive con #. Il testo dopo // è un commento.':
    'The destination comes first, then the operands: x0 receives x1 + x2. A number is written with #. The text after // is a comment.',
  'Lo stesso registro visto a 64 e a 32 bit. Scrivere w0 azzera la metà alta di x0. xzr vale sempre zero, sp indica la cima dello stack.':
    'The same register seen as 64 and as 32 bits. Writing w0 clears the upper half of x0. xzr is always zero, sp points to the top of the stack.',
  'Soltanto ldr e str, con le loro varianti, toccano la memoria: i calcoli avvengono fra registri.':
    'Only ldr and str, with their variants, touch the memory: calculations happen between registers.',
  Indirizzi: 'Addresses',
  'ldr x1, =dati\nldr x0, [x1], #8\nldr x0, [x1, #8]!\nldr x0, [x1, x2, lsl #3]':
    'ldr x1, =data\nldr x0, [x1], #8\nldr x0, [x1, #8]!\nldr x0, [x1, x2, lsl #3]',
  '= mette nel registro l’indirizzo di un’etichetta. Con [x1], #8 l’indirizzo avanza dopo la lettura, con ! prima.':
    '= puts the address of a label in the register. With [x1], #8 the address moves on after the read, with ! before it.',
  '.data\nn:     .quad 42\ntesto: .asciz "ciao"\n.bss\nspazio: .zero 64':
    '.data\nn:     .quad 42\ntext:  .asciz "hello"\n.bss\nspace: .zero 64',
  '.byte, .hword, .word e .quad occupano 1, 2, 4 e 8 byte per valore. .asciz aggiunge un byte zero alla fine.':
    '.byte, .hword, .word and .quad take 1, 2, 4 and 8 bytes for each value. .asciz adds a zero byte at the end.',
  Decidere: 'Deciding',
  'cmp x0, #10\nb.lt minore\ncbz x0, zero': 'cmp x0, #10\nb.lt smaller\ncbz x0, zero',
  'cmp prepara i flag, il salto li legge. b.lt e b.gt valgono per numeri con segno, b.lo e b.hi senza segno. cbz controlla lo zero da sola.':
    'cmp prepares the flags, the jump reads them. b.lt and b.gt are for signed numbers, b.lo and b.hi for unsigned ones. cbz checks for zero by itself.',
  Ripetere: 'Repeating',
  'La s finale di subs aggiorna i flag. Un’etichetta numerica si richiama con b (indietro) o f (avanti).':
    'The final s of subs updates the flags. A numeric label is recalled with b (backwards) or f (forwards).',
  '    mov x0, #3\n    bl quadrato\n\nquadrato:\n    mul x0, x0, x0\n    ret':
    '    mov x0, #3\n    bl square\n\nsquare:\n    mul x0, x0, x0\n    ret',
  'Argomenti in x0–x7, risultato in x0. bl mette l’indirizzo di ritorno in x30. I registri da x19 a x29 vanno restituiti come erano.':
    'Arguments in x0–x7, result in x0. bl puts the return address in x30. The registers from x19 to x29 must be given back as they were.',
  Stack: 'Stack',
  'sp deve restare un multiplo di 16. Chi chiama un’altra funzione salva prima x30.':
    'sp must stay a multiple of 16. A function that calls another one saves x30 first.',
  'Sistema operativo': 'Operating system',
  '63 legge, 64 scrive, 93 termina. Numero del servizio in x8, argomenti in x0, x1, x2, risposta in x0. Ci sono anche 56 (openat), 57 (close), 62 (lseek) sui file del progetto, 214 (brk) e 222 (mmap) per lo heap, 278 (getrandom).':
    '63 reads, 64 writes, 93 ends. The number of the service goes in x8, the arguments in x0, x1, x2, the answer comes in x0. There are also 56 (openat), 57 (close), 62 (lseek) on the files of the project, 214 (brk) and 222 (mmap) for the heap, 278 (getrandom).',
  'Libreria C': 'C library',
  'printf, scanf, puts, malloc, free, strlen, atoi, sqrt e molte altre si chiamano con bl. Il programma comincia da main e conserva x30.':
    'printf, scanf, puts, malloc, free, strlen, atoi, sqrt and many others are called with bl. The program starts from main and preserves x30.',
  'Numeri con la virgola': 'Numbers with decimals',
  'x: .double 1.5\n\nldr x1, =x\nldr d0, [x1]\nfadd d0, d0, d0\nfcvtzs w0, d0\nfcmp d0, d1\nb.gt maggiore':
    'x: .double 1.5\n\nldr x1, =x\nldr d0, [x1]\nfadd d0, d0, d0\nfcvtzs w0, d0\nfcmp d0, d1\nb.gt greater',
  'I registri d0–d31 contengono numeri a precisione doppia, s0–s31 la parte a precisione singola degli stessi.':
    'The registers d0–d31 hold double precision numbers, s0–s31 the single precision part of the same ones.',
  'Dati fra le istruzioni': 'Data among the instructions',
  '    ldr x0, indirizzo\n    …\nindirizzo: .quad testo': '    ldr x0, address\n    …\naddress: .quad text',
  'Un dato scritto in .text dopo la fine di una funzione si legge con ldr e il nome dell’etichetta.':
    'A value written in .text after the end of a function is read with ldr and the name of the label.',
  'Macro e file': 'Macros and files',
  '.macro scrivi testo, quanti\n    ldr x1, =\\testo\n    mov x2, \\quanti\n.endm\n.include "comune.inc"':
    '.macro write text, count\n    ldr x1, =\\text\n    mov x2, \\count\n.endm\n.include "common.inc"',
  '.macro, .rept, .irp, .if, .equ, .req e .include funzionano come nell’assembler GNU. I file inclusi stanno nel progetto.':
    '.macro, .rept, .irp, .if, .equ, .req and .include work as in the GNU assembler. Included files live in the project.',
  'Il simulatore esegue le istruzioni di AArch64 più usate, intere e con la virgola, confrontate con un emulatore di riferimento. Legge la sintassi dell’assembler GNU e ciò che producono gcc e clang. Mancano le istruzioni che lavorano su molti numeri insieme (v0.4s), quelle dei processori ARM a 32 bit e i thread. Delle funzioni di libreria si vede l’effetto, non le istruzioni. Il codice macchina di ogni istruzione è lo stesso che produce l’assembler di LLVM.':
    'The simulator runs the most common AArch64 instructions, integer and with decimals, compared with a reference emulator. It reads the syntax of the GNU assembler and what gcc and clang produce. Missing are the instructions that work on many numbers together (v0.4s), those of 32-bit ARM processors and threads. Of the library functions you see the effect, without their instructions. The machine code of each instruction is the same that the LLVM assembler produces.',
  // lab/languages/assembly.mjs
  Stringhe: 'Strings',
  'programma.asm': 'program.asm',
  '; Scrivi qui il tuo programma e premi Esegui.\n\n; Da qui in poi ci sono i dati.\nsection .data\n    ; Il testo da mostrare; 10 è il codice che manda a capo.\n    testo db "Ciao!", 10\n    ; La sua lunghezza: il punto attuale meno l’inizio.\n    lunghezza equ $ - testo\n\n; Da qui in poi ci sono le istruzioni.\nsection .text\nglobal _start\n\n; Il programma comincia da qui.\n_start:\n    ; Servizio numero 1 del sistema: scrivere.\n    mov rax, 1\n    ; Dove: 1 è lo schermo.\n    mov rdi, 1\n    ; L’indirizzo del testo.\n    mov rsi, testo\n    ; Quanti byte.\n    mov rdx, lunghezza\n    ; Passa la richiesta al sistema operativo.\n    syscall\n\n    ; Servizio numero 60: terminare il programma.\n    mov rax, 60\n    ; Il codice 0 dice che tutto è andato bene.\n    mov rdi, 0\n    ; Qui il programma finisce.\n    syscall\n':
    '; Write your program here and press Run.\n\n; From here on there are the data.\nsection .data\n    ; The text to show; 10 is the code that starts a new line.\n    text db "Hello!", 10\n    ; Its length: the current point minus the beginning.\n    length equ $ - text\n\n; From here on there are the instructions.\nsection .text\nglobal _start\n\n; The program starts from here.\n_start:\n    ; Service number 1 of the system: write.\n    mov rax, 1\n    ; Where: 1 is the screen.\n    mov rdi, 1\n    ; The address of the text.\n    mov rsi, text\n    ; How many bytes.\n    mov rdx, length\n    ; Passes the request to the operating system.\n    syscall\n\n    ; Service number 60: end the program.\n    mov rax, 60\n    ; Code 0 says that all went well.\n    mov rdi, 0\n    ; The program ends here.\n    syscall\n',
  'Al rallentatore mostra, per qualunque programma, che cosa si muove fra RAM, CPU e schermo. Le fasi di un’istruzione si riaprono premendone il nome; la barra del tempo riporta a un’istruzione già eseguita. Ogni fase del ciclo di von Neumann ha un colore: giallo Fetch, viola Decode, rosa Execute, azzurro Memory, verde Write back, avorio PC. A istruzione conclusa restano visibili tutti i percorsi; una fase tratteggiata non serve a quell’istruzione. Programma e dati stanno nella stessa RAM e percorrono lo stesso bus. Un processore reale sovrappone le fasi di molte istruzioni e tiene copie della RAM nelle cache: qui si seguono una alla volta.':
    'Slow motion shows, for any program, what moves between RAM, CPU and screen. Press the name of a phase to open it again; the time bar takes you back to an instruction already run. Each phase of the von Neumann cycle has a color: yellow Fetch, purple Decode, pink Execute, light blue Memory, green Write back, ivory PC. When the instruction is complete all the paths stay visible; a dashed phase is not needed by that instruction. Program and data live in the same RAM and travel along the same bus. A real processor overlaps the phases of many instructions and keeps copies of the RAM in its caches: here they are followed one at a time.',
  'Prima la destinazione, poi l’origine. Il testo dopo ; è un commento.':
    'The destination comes first, then the source. The text after ; is a comment.',
  'Lo stesso registro visto a 64, 32, 16 e 8 bit. Scrivere eax azzera la metà alta di rax.':
    'The same register seen as 64, 32, 16 and 8 bits. Writing eax clears the upper half of rax.',
  'mov rax, [rbx]\nmov byte [rdi + rcx], 0\nlea rsi, [tabella + rax*8]':
    'mov rax, [rbx]\nmov byte [rdi + rcx], 0\nlea rsi, [table + rax*8]',
  'Le parentesi quadre indicano il contenuto della memoria a quell’indirizzo.':
    'Square brackets stand for the content of the memory at that address.',
  'section .data\n    n dq 42\n    testo db "ciao", 10, 0\nsection .bss\n    spazio resb 64':
    'section .data\n    n dq 42\n    text db "hello", 10, 0\nsection .bss\n    space resb 64',
  'db, dw, dd, dq occupano 1, 2, 4, 8 byte per valore; resb riserva byte a zero.':
    'db, dw, dd, dq take 1, 2, 4, 8 bytes for each value; resb reserves bytes set to zero.',
  'cmp rax, 10\njl minore': 'cmp rax, 10\njl smaller',
  'cmp prepara i flag, il salto li legge. jl e jg valgono per numeri con segno, jb e ja senza segno.':
    'cmp prepares the flags, the jump reads them. jl and jg are for signed numbers, jb and ja for unsigned ones.',
  '    mov rcx, 5\n.giro:\n    dec rcx\n    jnz .giro': '    mov rcx, 5\n.loop:\n    dec rcx\n    jnz .loop',
  'Le etichette che cominciano con un punto valgono dentro l’ultima etichetta principale.':
    'Labels that start with a dot are valid within the last main label.',
  '    mov rdi, 3\n    call quadrato\n\nquadrato:\n    mov rax, rdi\n    imul rax, rdi\n    ret':
    '    mov rdi, 3\n    call square\n\nsquare:\n    mov rax, rdi\n    imul rax, rdi\n    ret',
  'Gli argomenti vanno in rdi, rsi, rdx, rcx, r8, r9; il risultato in rax. rbx, rbp, r12-r15 vanno restituiti come erano.':
    'Arguments go in rdi, rsi, rdx, rcx, r8, r9; the result in rax. rbx, rbp, r12-r15 must be given back as they were.',
  '0 legge, 1 scrive, 60 termina. Numero del servizio in rax, argomenti in rdi, rsi, rdx. Ci sono anche 2 (open), 3 (close), 8 (lseek) sui file del progetto, 9 (mmap) e 12 (brk) per lo heap, 201 (time), 318 (getrandom). int 0x80 risponde ai numeri dei programmi a 32 bit.':
    '0 reads, 1 writes, 60 ends. The number of the service goes in rax, the arguments in rdi, rsi, rdx. There are also 2 (open), 3 (close), 8 (lseek) on the files of the project, 9 (mmap) and 12 (brk) for the heap, 201 (time), 318 (getrandom). int 0x80 answers to the numbers of 32-bit programs.',
  'printf, scanf, puts, malloc, free, strlen, atoi, sqrt e molte altre si chiamano dopo extern. Con numeri con la virgola al contiene quanti sono. Il programma comincia da main.':
    'printf, scanf, puts, malloc, free, strlen, atoi, sqrt and many others are called after extern. With numbers that have decimals, al holds how many they are. The program starts from main.',
  'x dq 1.5\n\nmovsd xmm0, [x]\naddsd xmm0, xmm0\ncvttsd2si eax, xmm0\nucomisd xmm0, xmm1\nja maggiore':
    'x dq 1.5\n\nmovsd xmm0, [x]\naddsd xmm0, xmm0\ncvttsd2si eax, xmm0\nucomisd xmm0, xmm1\nja greater',
  'I registri xmm0–xmm15 contengono numeri a precisione doppia (sd) o singola (ss). Dopo un confronto si usano ja, jb, je.':
    'The registers xmm0–xmm15 hold double (sd) or single (ss) precision numbers. After a comparison you use ja, jb, je.',
  '%macro scrivi 2\n    mov rsi, %1\n    mov rdx, %2\n%endmacro\n%include "comune.inc"':
    '%macro write 2\n    mov rsi, %1\n    mov rdx, %2\n%endmacro\n%include "common.inc"',
  '%macro, %rep, %if, %define, %assign e %include funzionano come in NASM; .macro, .rept, .if e .include come nell’assembler GNU. I file inclusi stanno nel progetto.':
    '%macro, %rep, %if, %define, %assign and %include work as in NASM; .macro, .rept, .if and .include as in the GNU assembler. Included files live in the project.',
  'Sintassi AT&T': 'AT&T syntax',
  'Se i registri hanno davanti % il programma viene letto nella sintassi di gcc: prima l’origine, poi la destinazione. Si può incollare ciò che produce gcc -S.':
    'If the registers have % in front, the program is read in the syntax of gcc: first the source, then the destination. You can paste what gcc -S produces.',
  'Il simulatore esegue le istruzioni di x86-64 più usate, intere e SSE2, confrontate con un processore reale. Legge NASM e l’assembler GNU, con sintassi Intel o AT&T. Non esegue i programmi a 32 bit, quelli per Windows e DOS, le istruzioni x87 e AVX, i thread. Delle funzioni di libreria si vede l’effetto, non le istruzioni. Il codice macchina di ogni istruzione è quello che produce NASM.':
    'The simulator runs the most common x86-64 instructions, integer and SSE2, compared with a real processor. It reads NASM and the GNU assembler, with Intel or AT&T syntax. It does not run 32-bit programs, those for Windows and DOS, x87 and AVX instructions, or threads. Of the library functions you see the effect, without their instructions. The machine code of each instruction is the one NASM produces.',
  // lab/languages/cpp.mjs
  'Manca std::': 'std:: is missing',
  '{0} appartiene alla libreria standard: scrivi std::{1}, oppure using namespace std; dopo gli #include.':
    '{0} belongs to the standard library: write std::{1}, or using namespace std; after the #include lines.',
  'Nome sconosciuto': 'Unknown name',
  'std::{0} non esiste. Esiste {1}: potrebbe essere un errore di battitura.':
    'std::{0} does not exist. {1} does: it may be a typing mistake.',
  'Nome assente nella libreria': 'Name not in the library',
  'std::{0} non esiste con questo nome, oppure si trova in un’intestazione che il programma non include. Controlla prima le lettere, poi gli #include.':
    'std::{0} does not exist with this name, or it is in a header that the program does not include. Check the spelling first, then the #include lines.',
  '{0} non esiste. Esiste {1}: potrebbe essere un errore di battitura.':
    '{0} does not exist. {1} does: it may be a typing mistake.',
  '{0} non è stato dichiarato, oppure è stato dichiarato in un altro blocco di parentesi graffe. In C++ una variabile si dichiara con il suo tipo prima di usarla.':
    '{0} was not declared, or was declared inside another pair of braces. In C++ a variable is declared with its type before it is used.',
  'Manca un punto e virgola': 'A semicolon is missing',
  'Ogni istruzione termina con il punto e virgola: di solito va aggiunto alla fine della riga indicata.':
    'Every instruction ends with a semicolon: usually it must be added at the end of the line shown.',
  'Parentesi graffe non bilanciate': 'Unbalanced braces',
  'A ogni { corrisponde una }. Il rientro aiuta a trovare quella che manca.':
    'Every { has its }. The indentation helps to find the one that is missing.',
  'Nome già usato dalla libreria': 'Name already used by the library',
  'Con using namespace std; il nome {0} indica anche std::{1}. Cambia nome alla tua variabile o togli using namespace std;.':
    'With using namespace std; the name {0} also means std::{1}. Rename your variable or remove using namespace std;.',
  'Tipi incompatibili': 'Incompatible types',
  'La variabile è di tipo {0} ma il valore è di tipo {1}.':
    'The variable is of type {0} but the value is of type {1}.',
  'Un valore di tipo {0} non si può mettere in una variabile di tipo {1}.':
    'A value of type {0} cannot go into a variable of type {1}.',
  'Argomenti non adatti': 'Unsuitable arguments',
  'Nessuna versione di {0} accetta gli argomenti scritti nella chiamata: controlla numero e tipi.':
    'No version of {0} accepts the arguments written in the call: check how many they are and their types.',
  'Operazione non definita': 'Operation not defined',
  'I due valori hanno tipi per cui questa operazione non esiste.':
    'The two values have types for which this operation does not exist.',
  'Valore costante': 'Constant value',
  '{0} è dichiarata const: il suo valore resta quello iniziale.':
    '{0} is declared const: its value stays the initial one.',
  'Membro privato': 'Private member',
  '{0} si può usare soltanto nei metodi della classe {1}.':
    '{0} can be used only in the methods of the class {1}.',
  'Manca main': 'main is missing',
  'Il programma comincia dalla funzione int main(): deve esserci in uno dei file.':
    'The program starts from the function int main(): one of the files must contain it.',
  'Funzione non disponibile': 'Function not available',
  '{0} chiede un servizio del sistema operativo che nel browser non esiste.':
    '{0} asks for a service of the operating system that does not exist in the browser.',
  'Funzione dichiarata e mai scritta': 'Function declared and never written',
  '{0} è stata dichiarata, ma nessun file .cpp contiene il suo corpo.':
    '{0} was declared, but no .cpp file contains its body.',
  'Definizione ripetuta': 'Repeated definition',
  '{0} è definita in più di un file .cpp.': '{0} is defined in more than one .cpp file.',
  'Intestazione non disponibile': 'Header not available',
  '<{0}> appartiene a un sistema operativo o a una libreria esterna: nel laboratorio c’è soltanto la libreria standard di C++.':
    '<{0}> belongs to an operating system or to an external library: the laboratory has only the C++ standard library.',
  '<{0}> fa parte dello standard, ma il compilatore del laboratorio non la contiene ancora.':
    '<{0}> is part of the standard, but the compiler of the laboratory does not contain it yet.',
  'File non trovato': 'File not found',
  'Il nome scritto in #include non corrisponde a nessun file. Le intestazioni del progetto vanno fra virgolette, quelle della libreria fra < e >.':
    'The name written in #include matches no file. The headers of the project go between quotation marks, those of the library between < and >.',
  'Numero troppo grande': 'Number too large',
  'Il risultato supera il massimo del tipo int, 2 147 483 647. Usa long long, e controlla che anche i fattori siano long long.':
    'The result exceeds the maximum of the type int, 2,147,483,647. Use long long, and check that the factors are long long too.',
  'Divisione per zero': 'Division by zero',
  'Il divisore vale zero: controllalo prima di dividere.': 'The divisor is zero: check it before dividing.',
  'Indice fuori dall’array': 'Index outside the array',
  'L’indice {0} non esiste in un array di tipo {1}: gli indici vanno da 0 alla dimensione meno uno.':
    'The index {0} does not exist in an array of type {1}: indices go from 0 to the size minus one.',
  'Puntatore nullo': 'Null pointer',
  'Il puntatore vale nullptr, quindi non indica alcun oggetto. Va controllato, o assegnato, prima di usarlo.':
    'The pointer is nullptr, so it points to no object. It must be checked, or given a value, before it is used.',
  'Manca un return': 'A return is missing',
  'La funzione promette un valore ma, in questo caso, termina senza return.':
    'The function promises a value but, in this case, ends without return.',
  'Indice fuori dal contenitore': 'Index outside the container',
  'L’elemento richiesto non esiste. Gli indici vanno da 0 a size() - 1.':
    'The element asked for does not exist. Indices go from 0 to size() - 1.',
  'Contenitore vuoto': 'Empty container',
  'L’operazione richiede almeno un elemento: controlla prima con empty().':
    'The operation needs at least one element: check first with empty().',
  'Uso non valido della libreria': 'Invalid use of the library',
  'La libreria standard ha trovato un’operazione non consentita, per esempio su un elemento che non esiste.':
    'The standard library found an operation that is not allowed, for example on an element that does not exist.',
  'Thread non disponibili': 'Threads not available',
  'Nel laboratorio il programma ha un solo filo di esecuzione: std::thread e std::async con launch::async non possono crearne altri.':
    'In the laboratory the program has a single thread: std::thread, and std::async with launch::async, cannot create others.',
  'Elemento inesistente': 'Element not found',
  'at() ha ricevuto un indice o una chiave che il contenitore non ha.':
    'at() received an index or a key that the container does not have.',
  'Eccezione non gestita': 'Unhandled exception',
  'È stata lanciata un’eccezione di tipo {0} e nessun catch l’ha raccolta.':
    'An exception of type {0} was thrown and no catch caught it.',
  'Troppe chiamate una dentro l’altra': 'Too many calls inside one another',
  'La causa più comune è una ricorsione senza fine: serve un caso in cui la funzione restituisce un valore senza richiamarsi. Se quel caso c’è, la ricorsione è troppo profonda per il browser, che si ferma dopo qualche migliaio di livelli: un ciclo o un numero più piccolo risolvono.':
    'The most common cause is an endless recursion: there must be a case in which the function returns a value without calling itself. If that case is there, the recursion is too deep for the browser, which stops after a few thousand levels: a loop or a smaller number solves the problem.',
  'Accesso alla memoria non valido': 'Invalid memory access',
  'Il programma ha usato un indirizzo fuori dalla propria memoria: un puntatore non inizializzato, già liberato o spostato oltre l’array. Accade anche con un array locale più grande di 1 MB: std::vector non ha questo limite.':
    'The program used an address outside its own memory: a pointer that was never initialized, already freed, or moved past the array. It also happens with a local array larger than 1 MB: std::vector has no such limit.',
  'Condizione non rispettata': 'Condition not met',
  'assert ha trovato falsa la condizione {0}.': 'assert found the condition {0} to be false.',
  'Programma interrotto': 'Program aborted',
  'abort() ferma il programma senza eseguire i distruttori e senza svuotare i file.':
    'abort() stops the program without running the destructors and without flushing the files.',
  'Variabile senza valore iniziale': 'Variable without an initial value',
  '{0} viene letta prima di ricevere un valore: il contenuto è imprevedibile.':
    '{0} is read before it receives a value: its content is unpredictable.',
  'In almeno un caso la funzione termina senza restituire il valore promesso.':
    'In at least one case the function ends without returning the value it promised.',
  'Assegnazione al posto del confronto': 'Assignment instead of a comparison',
  'Nella condizione c’è un solo =. Per confrontare si scrive ==.':
    'The condition has a single =. To compare you write ==.',
  'Confronto fra int e size()': 'Comparison between int and size()',
  'size() è senza segno. Il confronto funziona finché i numeri sono positivi; un indice di tipo size_t toglie l’avviso.':
    'size() is unsigned. The comparison works as long as the numbers are positive; an index of type size_t removes the warning.',
  'Preparazione del compilatore C++': 'Preparing the C++ compiler',
  '// Scrivi qui il tuo programma e premi Esegui.\n\n// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.\n#include <iostream>\n// Aggiunge string, il tipo dei testi.\n#include <string>\n\n// Il programma comincia da qui.\nint main() {\n    // Prepara una variabile che conterrà un testo.\n    std::string nome;\n    // Mostra la domanda.\n    std::cout << "Come ti chiami? ";\n    // Aspetta la risposta e la mette in nome.\n    std::cin >> nome;\n    // Saluta; \\n manda a capo.\n    std::cout << "Ciao, " << nome << "!\\n";\n}\n':
    '// Write your program here and press Run.\n\n// Adds the tools to write on the screen and read from the keyboard.\n#include <iostream>\n// Adds string, the type of texts.\n#include <string>\n\n// The program starts from here.\nint main() {\n    // Prepares a variable that will hold a text.\n    std::string name;\n    // Shows the question.\n    std::cout << "What is your name? ";\n    // Waits for the answer and puts it in name.\n    std::cin >> name;\n    // Greets; \\n starts a new line.\n    std::cout << "Hello, " << name << "!\\n";\n}\n',
  'Per usare std::{0} serve #include <{1}>. Qui il programma funziona lo stesso; altri compilatori lo respingono.':
    'To use std::{0} you need #include <{1}>. Here the program works anyway; other compilers reject it.',
  'Vedere la memoria': 'Seeing the memory',
  'Al rallentatore percorre il programma una fase alla volta: Legge, Valuta, Chiama, Crea, Assegna, Stampa. A sinistra ci sono le variabili delle funzioni in corso, con le ultime cifre del loro indirizzo; a destra array, contenitori e blocchi chiesti con new. Una freccia continua è un puntatore, una tratteggiata un riferimento. Dopo delete il blocco sparisce e il puntatore conserva un indirizzo non più valido. Passo esegue un’istruzione; la barra del tempo riporta a qualunque passaggio; F9 mette un punto di arresto. Il programma viene compilato una seconda volta con le istruzioni che servono a osservarlo.':
    'Slow motion goes through the program one phase at a time: Read, Evaluate, Call, Create, Assign, Print. On the left are the variables of the functions in progress, with the last digits of their addresses; on the right arrays, containers and blocks requested with new. A solid arrow is a pointer, a dashed one a reference. After delete the block disappears and the pointer keeps an address that is no longer valid. Step runs one instruction; the time bar takes you back to any step; F9 sets a breakpoint. The program is compiled a second time with the instructions needed to observe it.',
  Struttura: 'Structure',
  '#include <iostream>\n\nint main() {\n    std::cout << "Ciao\\n";\n    return 0;\n}':
    '#include <iostream>\n\nint main() {\n    std::cout << "Hello\\n";\n    return 0;\n}',
  'Il programma comincia da main. Ogni istruzione termina con il punto e virgola.':
    'The program starts from main. Every instruction ends with a semicolon.',
  Tipi: 'Types',
  'int n = 5;\ndouble x = 2.5;\nchar c = \'a\';\nbool ok = n > 3;\nstd::string s = "testo";':
    'int n = 5;\ndouble x = 2.5;\nchar c = \'a\';\nbool ok = n > 3;\nstd::string s = "text";',
  'Il tipo si dichiara una volta e non cambia. auto lo ricava dal valore iniziale.':
    'The type is declared once and does not change. auto works it out from the initial value.',
  'Leggere e scrivere': 'Reading and writing',
  'int n;\nstd::cin >> n;\nstd::cout << "Doppio: " << 2 * n << "\\n";':
    'int n;\nstd::cin >> n;\nstd::cout << "Double: " << 2 * n << "\\n";',
  'std::getline(std::cin, s) legge una riga intera.': 'std::getline(std::cin, s) reads a whole line.',
  'Decidere e ripetere': 'Deciding and repeating',
  'La condizione sta fra parentesi tonde.': 'The condition goes in parentheses.',
  Vettori: 'Vectors',
  'v.size() è il numero di elementi; v.at(i) controlla l’indice.':
    'v.size() is the number of elements; v.at(i) checks the index.',
  'double media(const std::vector<double>& v);\nvoid scambia(int& a, int& b);':
    'double mean(const std::vector<double>& v);\nvoid swap(int& a, int& b);',
  'Con & la funzione lavora sulla variabile originale; const promette di non modificarla.':
    'With & the function works on the original variable; const promises not to change it.',
  Puntatori: 'Pointers',
  '&x è l’indirizzo di x, *p è il valore a quell’indirizzo. unique_ptr libera la memoria da solo.':
    '&x is the address of x, *p is the value at that address. unique_ptr frees the memory by itself.',
  Classi: 'Classes',
  'class Conto {\npublic:\n    void versa(double e) { saldo += e; }\nprivate:\n    double saldo = 0;\n};':
    'class Account {\npublic:\n    void deposit(double e) { balance += e; }\nprivate:\n    double balance = 0;\n};',
  'I dati privati si usano soltanto attraverso i metodi.': 'Private data are used only through the methods.',
  Eccezioni: 'Exceptions',
  'throw std::runtime_error("messaggio") segnala un errore.':
    'throw std::runtime_error("message") signals an error.',
  'Compilatore Clang 22, standard C++23, un solo processo: i thread, i socket e le librerie esterne non sono disponibili. Durante l’esecuzione vengono controllati gli indici di array e contenitori, i puntatori nulli, le divisioni per zero e i traboccamenti di int; la memoria già liberata e gli array creati con new non lo sono. Il programma è a 32 bit: long, i puntatori e size_t occupano 4 byte, per numeri oltre due miliardi serve long long. La ricorsione si ferma dopo qualche migliaio di livelli.':
    'Clang 22 compiler, C++23 standard, a single process: threads, sockets and external libraries are not available. While the program runs, the indices of arrays and containers, null pointers, divisions by zero and int overflows are checked; memory already freed and arrays created with new are not. The program is 32-bit: long, pointers and size_t take 4 bytes, and numbers beyond two billion need long long. Recursion stops after a few thousand levels.',
  // lab/languages/index.mjs
  'Statistica, grafici e analisi dei dati.': 'Statistics, charts and data analysis.',
  'Il linguaggio degli statistici: dati in tabelle, modelli e grafici con poche righe.':
    'The language of statisticians: data in tables, models and charts in a few lines.',
  'circa 26 MB al primo avvio': 'about 26 MB the first time',
  'Primi programmi, calcolo e dati.': 'First programs, computation and data.',
  'Sintassi essenziale e console interattiva: adatto a chi comincia.':
    'Essential syntax and an interactive console: well suited to beginners.',
  'circa 14 MB al primo avvio': 'about 14 MB the first time',
  'Programmi veloci, memoria e strutture dati.': 'Fast programs, memory and data structures.',
  'Tipi dichiarati, memoria sotto controllo e compilazione prima dell’esecuzione.':
    'Declared types, memory under control and compilation before the program runs.',
  'circa 40 MB al primo avvio': 'about 40 MB the first time',
  'Programmazione a oggetti.': 'Object-oriented programming.',
  'Classi, interfacce ed eccezioni, con i controlli della macchina virtuale.':
    'Classes, interfaces and exceptions, with the checks of the virtual machine.',
  'circa 9 MB al primo avvio': 'about 9 MB the first time',
  'Come lavora il processore.': 'How the processor works.',
  'Un’istruzione alla volta, con registri, flag, memoria e stack in vista.':
    'One instruction at a time, with registers, flags, memory and stack in view.',
  'nessun motore da scaricare': 'no engine to download',
  'Il processore di telefoni e tablet.': 'The processor of phones and tablets.',
  'Istruzioni tutte uguali in lunghezza, molti registri, calcoli soltanto fra registri: l’altra grande famiglia di processori.':
    'Instructions all of the same length, many registers, arithmetic only between registers: the other great family of processors.',
  'Sotto il programma': 'Beneath the program',
  'Programma · Processore · Memoria · Sistema · Dispositivi · Calcolatore':
    'Program · Processor · Memory · System · Devices · Computer',
  'La fascia con sorgente ed effetto segue la strada di ogni riga. In uno script l’interprete la prende, la interpreta e la esegue; in un programma tradotto il compilatore ha già finito prima della partenza e lavorano soltanto le istruzioni prodotte. I sei livelli scendono dal testo alla macchina, e ognuno contiene le proprie viste, valide per qualunque programma: il disegno, il motivo di ogni fase e il conto del lavoro; le istruzioni, i bit di un valore e i reparti del nucleo; le cache e la RAM; le richieste al kernel e le eccezioni; disco, schermo e tastiera; infine la scheda madre con tutto il calcolatore, la corrente, i tempi e l’accensione. Un quadratino verde segnala i livelli in cui il passaggio fa succedere qualcosa. Nella scheda madre basta toccare un componente per guardarci dentro.':
    'The strip with source and effect follows the path of every line. In a script the interpreter picks the line up, works out what it means and carries it out; in a translated program the compiler finished before the start, and only the instructions it produced are at work. The six levels go down from the text to the machine, and each holds its own views, valid for any program: the drawing, the reason for each phase and the tally of the work; the instructions, the bits of a value and the units of the core; the caches and the RAM; the requests to the kernel and the exceptions; disk, screen and keyboard; finally the motherboard with the whole computer, the power, the timings and the start-up. A small green square marks the levels where the current step makes something happen. On the motherboard, tap a component to look inside it.',
  'Lezioni ed esempi': 'Lessons and examples',
  'Percorso · Esempi': 'Lessons · Examples',
  'Percorso contiene le lezioni sul linguaggio, quelle su come funziona un calcolatore e quelle sul codice sicuro. Esempi raccoglie programmi brevi divisi per tema: si cercano con una parola e si aprono in un file a parte, così il tuo resta com’è.':
    'Lessons holds the lessons on the language, those on how a computer works and those on secure code. Examples collects short programs by theme: search for them with a word and open them in a file of their own, so yours stays as it is.',
  // lab/languages/java.mjs
  'Manca una parentesi graffa': 'A brace is missing',
  'Il file finisce prima che tutte le { siano state chiuse da una }.':
    'The file ends before every { has been closed by a }.',
  '{0} non esiste. {1}': '{0} does not exist. {1}',
  'Forse volevi scrivere System, con la S maiuscola e la y dopo la S.':
    'Perhaps you meant System, with a capital S and a y after it.',
  'Controlla le lettere, maiuscole comprese; se è una classe tua, il suo file deve essere nel progetto.':
    'Check the spelling, capital letters included; if it is a class of yours, its file must be in the project.',
  'Libreria non disponibile': 'Library not available',
  'Il package {0} non è nella libreria del laboratorio, oppure il nome è scritto in modo diverso.':
    'The package {0} is not in the library of the laboratory, or its name is spelled differently.',
  'Virgolette non chiuse': 'Quotation marks not closed',
  'Un testo comincia e finisce con le virgolette doppie, sulla stessa riga. Su più righe si usano tre virgolette all’inizio e alla fine.':
    'A text starts and ends with double quotation marks, on the same line. Over several lines, three quotation marks are used at the start and at the end.',
  'Carattere scritto male': 'Badly written character',
  "Fra apici semplici va un solo carattere, come 'a'. Un testo va fra virgolette doppie.":
    "Single quotes hold one character only, like 'a'. A text goes between double quotation marks.",
  'Virgolette tipografiche': 'Curly quotation marks',
  'Le virgolette curve vengono da un documento di testo. In un programma servono quelle dritte: riscrivile dalla tastiera.':
    'Curly quotation marks come from a text document. A program needs the straight ones: type them again from the keyboard.',
  'Carattere non valido': 'Invalid character',
  'Il programma contiene un segno che Java non conosce, spesso copiato da un documento. Riscrivi quel punto dalla tastiera.':
    'The program contains a sign that Java does not know, often copied from a document. Type that point again from the keyboard.',
  'Non è un’istruzione': 'Not an instruction',
  'La riga calcola o nomina qualcosa senza usarlo. Forse manca un =, una chiamata con le parentesi tonde o un operatore.':
    'The line computes or names something without using it. Perhaps an =, a call with parentheses or an operator is missing.',
  'else senza if': 'else without if',
  'Prima di else deve finire il blocco di un if. Un punto e virgola dopo la condizione, o una graffa in più, lo chiude troppo presto.':
    'The block of an if must end before else. A semicolon after the condition, or an extra brace, closes it too early.',
  'Manca un nome': 'A name is missing',
  'Java aspettava un nome. Accade quando un’istruzione è scritta fuori da un metodo, o quando a un parametro manca il tipo o il nome.':
    'Java expected a name. It happens when an instruction is written outside a method, or when a parameter lacks its type or its name.',
  'Parentesi mancante': 'Missing parenthesis',
  'A ogni parentesi aperta ne corrisponde una chiusa: controlla la riga indicata, da sinistra a destra.':
    'Every opening parenthesis has its closing one: check the line shown, from left to right.',
  'Espressione incompleta': 'Incomplete expression',
  'Il punto indicato comincia con un segno che lì non può stare. Spesso manca un operando, oppure la graffa che chiude il metodo precedente.':
    'The point shown starts with a sign that cannot stand there. Often an operand is missing, or the brace that closes the previous method.',
  'Il numero supera il massimo del tipo int, 2 147 483 647. Con una L alla fine è di tipo long: 3000000000L.':
    'The number exceeds the maximum of the type int, 2,147,483,647. With an L at the end it is of type long: 3000000000L.',
  'L’operatore {0} non si applica a un valore di tipo {1} e uno di tipo {2}.':
    'The operator {0} does not apply to a value of type {1} and one of type {2}.',
  'L’operatore non si applica a un valore di questo tipo.':
    'The operator does not apply to a value of this type.',
  '{0} è dichiarata final: il suo valore resta quello iniziale.':
    '{0} is declared final: its value stays the initial one.',
  'Confronta la chiamata di {0} con la sua definizione in {1}: numero, ordine e tipo degli argomenti devono corrispondere.':
    'Compare the call of {0} with its definition in {1}: number, order and type of the arguments must match.',
  'Nessuna versione di {0} accetta gli argomenti scritti nella chiamata.':
    'No version of {0} accepts the arguments written in the call.',
  'Non è un oggetto': 'Not an object',
  'Un valore di un tipo semplice, come int, non ha metodi. Per confrontare due numeri si usa ==.':
    'A value of a simple type, like int, has no methods. To compare two numbers you use ==.',
  'Non è un array': 'Not an array',
  'Le parentesi quadre si usano con gli array, qui c’è un valore di tipo {0}. Per una List si scrive get(i), per un testo charAt(i).':
    'Square brackets are used with arrays, and here there is a value of type {0}. For a List you write get(i), for a text charAt(i).',
  'Istruzione mai raggiunta': 'Instruction never reached',
  'Dopo return, break, continue o un ciclo senza uscita le istruzioni seguenti non vengono mai eseguite.':
    'After return, break, continue or a loop with no way out, the instructions that follow are never run.',
  'Nome già usato': 'Name already used',
  '{0} è già stato dichiarato in questo punto del programma: scegli un altro nome.':
    '{0} has already been declared at this point of the program: choose another name.',
  'Costruttore della superclasse': 'Constructor of the superclass',
  'La classe da cui si eredita non ha un costruttore senza argomenti: nella prima riga del costruttore va scritto super(…) con i valori che richiede.':
    'The parent class has no constructor without arguments: the first line of the constructor must be super(…) with the values it requires.',
  'Parentesi graffa di troppo': 'One brace too many',
  'Una } ha chiuso la classe prima del previsto.': 'A } closed the class earlier than intended.',
  'Nome del file diverso dalla classe': 'File name different from the class',
  'Una classe pubblica sta in un file con il suo nome: {0} va in {1}.':
    'A public class lives in a file with its own name: {0} goes in {1}.',
  'Metodo sconosciuto': 'Unknown method',
  'Controlla il nome del metodo e gli argomenti.': 'Check the name of the method and the arguments.',
  'Classe non disponibile': 'Class not available',
  '{0} esiste in Java, ma la libreria del laboratorio non la contiene.':
    '{0} exists in Java, but the library of the laboratory does not contain it.',
  'Import mancante': 'Missing import',
  '{0} si trova nel pacchetto {1}. All’inizio del file serve import {2}.{3};':
    '{0} is in the package {1}. The file needs import {2}.{3}; at the beginning.',
  '{0} non esiste. Java distingue le maiuscole: esiste {1}.':
    '{0} does not exist. Java distinguishes capital letters: {1} does.',
  'int, oppure Integer': 'int, or Integer',
  '{0} {1} non esiste con questo nome. {2}': '{0} {1} does not exist with this name. {2}',
  'La variabile': 'The variable',
  'Il metodo': 'The method',
  'La classe': 'The class',
  'Potrebbe mancare un import, per esempio import java.util.*;':
    'Perhaps an import is missing, for example import java.util.*;',
  'Controlla maiuscole e minuscole, e il numero e il tipo degli argomenti.':
    'Check capital and small letters, and the number and type of the arguments.',
  'Controlla maiuscole e minuscole. Una variabile vale soltanto nel blocco di graffe in cui è dichiarata, dal punto della dichiarazione in poi.':
    'Check capital and small letters. A variable is valid only inside the braces where it is declared, from its declaration onwards.',
  'Conversione con perdita': 'Lossy conversion',
  'Un {0} non entra sempre in un {1}. Se la perdita è voluta scrivi ({2}) davanti al valore.':
    'A {0} does not always fit in a {1}. If the loss is intended write ({2}) before the value.',
  'Un valore di tipo {0} non si può usare dove serve {1}.':
    'A value of type {0} cannot be used where {1} is needed.',
  'Variabile senza valore': 'Variable without a value',
  'C’è un percorso in cui {0} viene letta prima di ricevere un valore.':
    'There is a path on which {0} is read before it receives a value.',
  'Variabile dichiarata due volte': 'Variable declared twice',
  '{0} esiste già: per cambiarne il valore si scrive {1} = …, senza il tipo.':
    '{0} already exists: to change its value you write {1} = …, without the type.',
  'In almeno un caso il metodo termina senza restituire il valore promesso.':
    'In at least one case the method ends without returning the value it promised.',
  'Serve un oggetto': 'An object is needed',
  '{0} appartiene agli oggetti della classe, mentre main è static: crea prima un oggetto con new.':
    '{0} belongs to the objects of the class, while main is static: first create an object with new.',
  'Eccezione da dichiarare': 'Exception to declare',
  'Il metodo può lanciare {0}: racchiudi la chiamata in try/catch oppure aggiungi throws {1} al metodo.':
    'The method can throw {0}: wrap the call in try/catch or add throws {1} to the method.',
  'Metodo mancante': 'Missing method',
  'La classe {0} ha promesso di fornire {1} ma non lo contiene.':
    'The class {0} promised to provide {1} but does not contain it.',
  'Un membro privato si usa soltanto dentro la classe {0}: dall’esterno serve un metodo pubblico.':
    'A private member is used only inside the class {0}: from outside you need a public method.',
  'Il programma comincia da public static void main(String[] args), dentro una classe pubblica.':
    'The program starts from public static void main(String[] args), inside a public class.',
  'L’array è vuoto e non ha alcun elemento: è stato chiesto l’elemento {0}. args è vuoto quando il programma parte senza argomenti, come qui.':
    'The array is empty and has no elements: element {0} was asked for. args is empty when the program starts without arguments, as it does here.',
  'L’array ha {0} elementi, quindi gli indici vanno da 0 a {1}. È stato chiesto l’elemento {2}.':
    'The array has {0} elements, so the indices go from 0 to {1}. Element {2} was asked for.',
  'Posizione inesistente': 'Position not found',
  'La posizione richiesta è fuori dalla lista o dal testo. Gli indici vanno da 0 alla lunghezza meno uno.':
    'The position asked for is outside the list or the text. Indices go from 0 to the length minus one.',
  'Riferimento nullo': 'Null reference',
  'La variabile vale null, quindi non indica alcun oggetto. Va assegnata con new, o controllata, prima di usarla.':
    'The variable is null, so it points to no object. It must be given one with new, or checked, before it is used.',
  'Calcolo non possibile': 'Impossible calculation',
  'Il risultato non entra nel tipo usato per il calcolo.':
    'The result does not fit in the type used for the calculation.',
  'Il risultato non si può scrivere in modo esatto: con BigDecimal la divisione richiede il numero di cifre e il modo di arrotondare.':
    'The result cannot be written exactly: with BigDecimal a division needs the number of digits and the rounding mode.',
  'Il divisore intero vale zero: controllalo prima di dividere.':
    'The integer divisor is zero: check it before dividing.',
  'Conversione non valida': 'Invalid conversion',
  'L’oggetto non è del tipo indicato fra parentesi. instanceof permette di controllarlo prima.':
    'The object is not of the type named in parentheses. instanceof lets you check it first.',
  'Oggetti senza un ordine': 'Objects without an order',
  'La libreria deve ordinare gli oggetti e non sa come. La loro classe implementa Comparable, oppure si passa un Comparator.':
    'The library has to sort the objects and does not know how. Their class implements Comparable, or a Comparator is passed.',
  'Manca un valore per il formato': 'A value for the format is missing',
  'Il testo di printf contiene {0}, ma dopo il testo non c’è un valore per quel posto.':
    'The text of printf contains {0}, but there is no value after the text for that place.',
  'Formato non adatto al valore': 'Format unsuited to the value',
  '%{0} non accetta un valore di tipo {1}. %d è per gli interi, %f per i numeri con decimali, %s per qualunque valore.':
    '%{0} does not accept a value of type {1}. %d is for integers, %f for numbers with decimals, %s for any value.',
  'Formato sconosciuto': 'Unknown format',
  'Dopo % va una lettera come d, f, s o n. Il segno di percentuale si scrive %%.':
    'After % goes a letter such as d, f, s or n. The percent sign is written %%.',
  'Il testo non è un numero': 'The text is not a number',
  'Il testo da convertire contiene caratteri che non appartengono a un numero.':
    'The text to convert contains characters that do not belong to a number.',
  'Valore di tipo diverso': 'Value of another type',
  'Il programma aspettava un numero e ha ricevuto altro. nextInt legge numeri interi, nextDouble numeri con il punto decimale: 2.5 e non 2,5.':
    'The program expected a number and received something else. nextInt reads whole numbers, nextDouble numbers with a decimal point: 2.5, since 2,5 is not accepted.',
  'Non c’è altro da leggere': 'Nothing left to read',
  'L’ingresso o la raccolta non contengono altri elementi.':
    'The input or the collection holds no more elements.',
  'Lista modificata durante il ciclo': 'List changed during the loop',
  'Mentre un ciclo for-each scorre una lista, la lista non può cambiare. removeIf evita il problema.':
    'While a for-each loop goes through a list, the list cannot change. removeIf avoids the problem.',
  'La causa più comune è una ricorsione senza fine: serve un caso in cui il metodo restituisce un valore senza richiamarsi. Se quel caso c’è, la ricorsione è troppo profonda per il browser, che si ferma dopo qualche migliaio di livelli.':
    'The most common cause is an endless recursion: there must be a case in which the method returns a value without calling itself. If that case is there, the recursion is too deep for the browser, which stops after a few thousand levels.',
  'Raccolta non modificabile': 'Collection that cannot be changed',
  'List.of e Arrays.asList producono liste che non si possono allungare. new ArrayList<>(…) ne crea una modificabile.':
    'List.of and Arrays.asList produce lists that cannot grow. new ArrayList<>(…) creates one that can.',
  'Il file deve trovarsi nella stessa cartella del programma. Il pannello File mostra quelli presenti.':
    'The file must be in the same folder as the program. The Files panel shows those that are there.',
  'Preparazione del compilatore Java': 'Preparing the Java compiler',
  '// Scrivi qui il tuo programma e premi Esegui.\n\n// Rende disponibile Scanner, che legge dalla tastiera.\nimport java.util.Scanner;\n\n// In Java tutto il codice sta dentro una classe: questa si chiama Main.\npublic class Main {\n    // Il programma comincia da qui.\n    public static void main(String[] args) {\n        // Prepara la lettura dalla tastiera.\n        Scanner tastiera = new Scanner(System.in);\n        // Mostra la domanda.\n        System.out.print("Come ti chiami? ");\n        // Aspetta la risposta e la chiama nome.\n        String nome = tastiera.nextLine();\n        // Saluta: il segno + unisce i testi.\n        System.out.println("Ciao, " + nome + "!");\n    }\n}\n':
    '// Write your program here and press Run.\n\n// Makes Scanner available, which reads from the keyboard.\nimport java.util.Scanner;\n\n// In Java all the code lives inside a class: this one is called Main.\npublic class Main {\n    // The program starts from here.\n    public static void main(String[] args) {\n        // Prepares to read from the keyboard.\n        Scanner keyboard = new Scanner(System.in);\n        // Shows the question.\n        System.out.print("What is your name? ");\n        // Waits for the answer and calls it name.\n        String name = keyboard.nextLine();\n        // Greets: the sign + joins the texts.\n        System.out.println("Hello, " + name + "!");\n    }\n}\n',
  'La classe pubblica {0} sta nel file {1}: in un programma con più file javac la vuole in {2}.java.':
    'The public class {0} is in the file {1}: in a program with several files javac wants it in {2}.java.',
  'Punto a = new Punto(1, 2);\nPunto b = a;\nb.sposta(3, 0);\na = null;':
    'Point a = new Point(1, 2);\nPoint b = a;\nb.move(3, 0);\na = null;',
  'Al rallentatore percorre il programma una fase alla volta: Legge, Valuta, Chiama, Crea, Assegna, Stampa. A sinistra c’è lo stack, con un riquadro per ogni metodo in corso; a destra lo heap con oggetti, array e raccolte. Una variabile di tipo semplice contiene il suo valore, le altre un riferimento: con b = a le frecce arrivano allo stesso oggetto, e una modifica si vede da entrambe. Un’eccezione risale da un metodo a chi l’ha chiamato finché un catch la raccoglie; un oggetto che nessuno indica più può essere liberato dal garbage collector. Passo esegue un’istruzione; la barra del tempo riporta a qualunque passaggio; F9 mette un punto di arresto.':
    'Slow motion goes through the program one phase at a time: Read, Evaluate, Call, Create, Assign, Print. On the left is the stack, with a box for each method in progress; on the right the heap with objects, arrays and collections. A variable of a simple type holds its value, the others a reference: with b = a the arrows reach the same object, and a change is seen from both. An exception climbs from a method to its caller until a catch takes it; an object that nothing points to any more can be freed by the garbage collector. Step runs one instruction; the time bar takes you back to any step; F9 sets a breakpoint.',
  'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Ciao");\n    }\n}':
    'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello");\n    }\n}',
  'Il file ha lo stesso nome della classe pubblica: Main.java. Un programma di un solo file funziona anche con un nome diverso.':
    'The file has the same name as the public class: Main.java. A program made of a single file also works with a different name.',
  'int n = 5;\ndouble x = 2.5;\nchar c = \'a\';\nboolean ok = n > 3;\nString s = "testo";':
    'int n = 5;\ndouble x = 2.5;\nchar c = \'a\';\nboolean ok = n > 3;\nString s = "text";',
  'I tipi con la minuscola contengono il valore, quelli con la maiuscola sono oggetti.':
    'Types with a small letter hold the value, those with a capital letter are objects.',
  Leggere: 'Reading',
  'Scanner t = new Scanner(System.in);\nint n = t.nextInt();\nString riga = t.nextLine();':
    'Scanner t = new Scanner(System.in);\nint n = t.nextInt();\nString line = t.nextLine();',
  'Serve import java.util.Scanner;.': 'You need import java.util.Scanner;.',
  'La condizione sta fra parentesi tonde ed è di tipo boolean.':
    'The condition goes in parentheses and is of type boolean.',
  'Array e liste': 'Arrays and lists',
  'int[] v = {3, 1, 2};\nList<String> l = new ArrayList<>();\nl.add("uno");\nfor (String s : l) System.out.println(s);':
    'int[] v = {3, 1, 2};\nList<String> l = new ArrayList<>();\nl.add("one");\nfor (String s : l) System.out.println(s);',
  'v.length per gli array, l.size() per le liste.': 'v.length for arrays, l.size() for lists.',
  'Confrontare testi': 'Comparing texts',
  'if (nome.equals("Ada")) { … }': 'if (name.equals("Ada")) { … }',
  '== confronta i riferimenti, equals confronta il contenuto.':
    '== compares the references, equals compares the content.',
  'class Conto {\n    private double saldo;\n    Conto(double iniziale) { saldo = iniziale; }\n    double getSaldo() { return saldo; }\n}':
    'class Account {\n    private double balance;\n    Account(double initial) { balance = initial; }\n    double getBalance() { return balance; }\n}',
  'Il costruttore ha il nome della classe e prepara l’oggetto creato con new.':
    'The constructor has the name of the class and prepares the object created with new.',
  Interfacce: 'Interfaces',
  'interface Forma { double area(); }\nrecord Quadrato(double lato) implements Forma {\n    public double area() { return lato * lato; }\n}':
    'interface Shape { double area(); }\nrecord Square(double side) implements Shape {\n    public double area() { return side * side; }\n}',
  'Una interfaccia elenca i metodi che una classe si impegna a fornire.':
    'An interface lists the methods that a class commits to provide.',
  Thread: 'Threads',
  'Thread t = new Thread(() -> System.out.println("ciao"));\nt.start();\nt.join();\nsynchronized (conto) { conto.versa(10); }':
    'Thread t = new Thread(() -> System.out.println("hello"));\nt.start();\nt.join();\nsynchronized (account) { account.deposit(10); }',
  'start avvia un’altra attività, join aspetta che finisca. Al rallentatore si vede quando il lavoro passa da un thread all’altro.':
    'start sets another activity going, join waits for it to finish. Slow motion shows when the work passes from one thread to the other.',
  'try {\n    int n = Integer.parseInt(testo);\n} catch (NumberFormatException e) {\n    System.out.println("Non è un numero");\n}':
    'try {\n    int n = Integer.parseInt(text);\n} catch (NumberFormatException e) {\n    System.out.println("Not a number");\n}',
  'throw new IllegalArgumentException("messaggio") segnala un errore.':
    'throw new IllegalArgumentException("message") signals an error.',
  'Compilatore javac 25 e libreria di TeaVM: sono presenti java.lang, java.util, java.io e una parte di java.time, java.math e java.nio.file. I thread si alternano uno alla volta: il lavoro passa a un altro quando il primo aspetta, con sleep, join, wait o synchronized. Ci sono anche i gruppi di thread di java.util.concurrent, con ExecutorService, CompletableFuture e i lock, e le impronte di MessageDigest. Mancano alcune classi, fra cui ObjectOutputStream e ProcessBuilder, e le finestre grafiche di AWT, Swing e JavaFX. printf e String.format scrivono i decimali con il punto, come con Locale.US; su un computer italiano Java usa la virgola. I numeri in ingresso si scrivono con il punto. Una ricorsione troppo profonda ferma il programma e non si raccoglie con catch. Non sono disponibili connessioni di rete, reflection completa e librerie esterne.':
    'javac 25 compiler and TeaVM library: java.lang, java.util, java.io and a part of java.time, java.math and java.nio.file are present. Threads take turns one at a time: the work passes to another when the first one waits, with sleep, join, wait or synchronized. The thread pools of java.util.concurrent are there too, with ExecutorService, CompletableFuture and the locks, and the hashes of MessageDigest. Some classes are missing, among them ObjectOutputStream and ProcessBuilder, and so are the graphical windows of AWT, Swing and JavaFX. printf and String.format write decimals with a point, as with Locale.US; on a computer set to Italian, Java uses the comma. Numbers typed as input are written with a point. A recursion that is too deep stops the program and cannot be caught with catch. Network connections, full reflection and external libraries are not available.',
  // lab/languages/python.mjs
  'Mancano i due punti': 'The colon is missing',
  'La riga che apre un blocco (if, for, while, def, class) termina con i due punti.':
    'The line that opens a block (if, for, while, def, class) ends with a colon.',
  'Manca il rientro': 'The indentation is missing',
  'Le istruzioni che appartengono al blocco aperto alla riga {0} vanno scritte più a destra, di solito di quattro spazi.':
    'The instructions that belong to the block opened at line {0} are written further to the right, usually by four spaces.',
  'Rientro di troppo': 'Too much indentation',
  'La riga comincia più a destra della precedente, che non apre un blocco: togli gli spazi iniziali.':
    'The line starts further to the right than the previous one, which opens no block: remove the spaces at the beginning.',
  'Rientro non coerente': 'Inconsistent indentation',
  'Le righe dello stesso blocco cominciano tutte alla stessa distanza dal margine.':
    'The lines of a block all start at the same distance from the margin.',
  'Forse manca una virgola': 'Perhaps a comma is missing',
  'Fra due elementi di un elenco o due argomenti serve la virgola.':
    'Two elements of a list, or two arguments, need a comma between them.',
  'Un segno di uguale di troppo o di meno': 'One equals sign too many or too few',
  'Per confrontare si scrive ==, per assegnare un valore si scrive =.':
    'To compare you write ==, to assign a value you write =.',
  'Il testo comincia con una virgoletta e termina con la stessa virgoletta, sulla stessa riga.':
    'The text starts with a quotation mark and ends with the same mark, on the same line.',
  'Parentesi non chiusa': 'Bracket not closed',
  'La parentesi {0} indicata non ha la sua chiusura.': 'The bracket {0} shown here has no closing one.',
  'Stringa f scritta male': 'Badly written f-string',
  'Fra le graffe di una stringa f va un’espressione completa, per esempio f"{prezzo:.2f} euro".':
    'The braces of an f-string hold a complete expression, for example f"{price:.2f} euros".',
  'Assegnazione non valida': 'Invalid assignment',
  'A sinistra di = va il nome di una variabile, qui c’è {0}. Per confrontare si scrive ==.':
    'The name of a variable goes to the left of =, and here there is {0}. To compare you write ==.',
  'un valore': 'a value',
  'un confronto': 'a comparison',
  'un’espressione': 'an expression',
  'Istruzione fuori posto': 'Instruction out of place',
  '{0} si usa soltanto dentro {1}: controlla il rientro della riga.':
    '{0} is used only inside {1}: check the indentation of the line.',
  'una funzione': 'a function',
  'un ciclo': 'a loop',
  'Il programma contiene un segno che Python non conosce, spesso una virgoletta tipografica o uno spazio copiati da un documento. Riscrivilo dalla tastiera.':
    'The program contains a sign that Python does not know, often a curly quotation mark or a space copied from a document. Type it again from the keyboard.',
  'Nome o numero scritto male': 'Badly written name or number',
  'Un nome non può cominciare con una cifra, e fra un numero e una parola serve un segno o uno spazio.':
    'A name cannot start with a digit, and a number and a word need a sign or a space between them.',
  'Parentesi in più': 'One bracket too many',
  'La parentesi {0} chiude qualcosa che non è stato aperto.':
    'The bracket {0} closes something that was never opened.',
  'print è una funzione': 'print is a function',
  'Quello che si stampa va fra parentesi: print("ciao").':
    'What you print goes in parentheses: print("hello").',
  'Python non riesce a leggere la riga': 'Python cannot read the line',
  'L’errore è nel punto indicato dalla freccia o subito prima: controlla parentesi, virgolette, due punti e virgole.':
    'The error is at the point shown by the arrow or just before it: check brackets, quotation marks, colons and commas.',
  '{0} non ha ancora un valore. Una variabile esiste dalla riga che le assegna un valore; un testo va scritto fra virgolette.':
    '{0} has no value yet. A variable exists from the line that gives it a value; a text goes between quotation marks.',
  'Variabile locale senza valore': 'Local variable without a value',
  'Dentro la funzione, {0} riceve un valore più avanti: per questo Python la considera locale e qui non ha ancora un contenuto.':
    'Inside the function, {0} receives a value further on: for this reason Python considers it local, and here it has no content yet.',
  'Testo e numero insieme': 'Text and number together',
  'Con + si uniscono due testi. Converti il valore di tipo {0} con str(...) oppure usa una stringa f"...".':
    '+ joins two texts. Convert the value of type {0} with str(...) or use an f-string, f"...".',
  'Tipi che non si combinano': 'Types that do not combine',
  'L’operazione {0} non è definita fra {1} e {2}. input() restituisce sempre un testo: per fare i conti serve int(...) o float(...).':
    'The operation {0} is not defined between {1} and {2}. input() always returns a text: to calculate you need int(...) or float(...).',
  'Numero di argomenti sbagliato': 'Wrong number of arguments',
  'Confronta la chiamata di {0} con i parametri scritti nella sua definizione.':
    'Compare the call of {0} with the parameters written in its definition.',
  'Non è una funzione': 'Not a function',
  'Un valore di tipo {0} è seguito da parentesi tonde come se fosse una funzione. Forse una variabile ha preso il nome di una funzione.':
    'A value of type {0} is followed by parentheses as if it were a function. Perhaps a variable has taken the name of a function.',
  'Non è una sequenza': 'Not a sequence',
  'Un valore di tipo {0} non ha elementi da scegliere con le parentesi quadre.':
    'A value of type {0} has no elements to choose with square brackets.',
  'Confronto fra tipi diversi': 'Comparison between different types',
  '{0} non confronta {1} con {2}. input() restituisce sempre un testo: per confrontare numeri serve int(...) o float(...).':
    '{0} does not compare {1} with {2}. input() always returns a text: to compare numbers you need int(...) or float(...).',
  'Serve un numero intero': 'A whole number is needed',
  'range e gli indici vogliono un intero, qui è arrivato un valore di tipo {0}. La divisione intera si scrive con //.':
    'range and indices want an integer, and here a value of type {0} arrived. Integer division is written with //.',
  'Non si può scorrere': 'Cannot be iterated',
  'Un valore di tipo {0} non è una sequenza. Per ripetere n volte si scrive for i in range(n).':
    'A value of type {0} is not a sequence. To repeat n times you write for i in range(n).',
  'Valore non modificabile': 'Value that cannot be changed',
  'Un valore di tipo {0} non cambia dopo la creazione: se ne costruisce uno nuovo.':
    'A value of type {0} does not change after it is created: you build a new one.',
  'Indice non intero': 'The index is not an integer',
  'L’indice deve essere un numero intero: converti con int(...) e usa // per dividere.':
    'The index must be a whole number: convert it with int(...) and use // to divide.',
  'Il valore è None': 'The value is None',
  'Una funzione senza return restituisce None. Controlla se la funzione stampa il risultato invece di restituirlo.':
    'A function without return gives back None. Check whether the function prints the result instead of returning it.',
  'Indice fuori dalla sequenza': 'Index outside the sequence',
  'Gli indici vanno da 0 alla lunghezza meno uno: in una lista di tre elementi l’ultimo è il numero 2.':
    'Indices go from 0 to the length minus one: in a list of three elements the last is number 2.',
  'Chiave assente': 'Missing key',
  'Il dizionario non contiene la chiave {0}. Con d.get(chiave) si ottiene None invece dell’errore.':
    'The dictionary does not contain the key {0}. With d.get(key) you get None instead of the error.',
  'Il testo non è un numero intero': 'The text is not a whole number',
  'int(...) ha ricevuto {0}. Se il numero ha la virgola usa float(...) e scrivi il punto decimale.':
    'int(...) received {0}. If the number has decimals use float(...) and write the decimal point.',
  'float(...) ha ricevuto {0}. Il separatore dei decimali è il punto: 2.5 e non 2,5.':
    'float(...) received {0}. The decimal separator is the point: write 2.5, since 2,5 is not accepted.',
  'Numero di valori diverso': 'Different number of values',
  'A sinistra di = ci devono essere tanti nomi quanti sono i valori a destra.':
    'To the left of = there must be as many names as there are values on the right.',
  'Valore non adatto': 'Unsuitable value',
  'Il tipo è quello giusto ma il valore non è accettato dalla funzione.':
    'The type is right but the function does not accept the value.',
  'Il divisore vale zero. Controllalo con un if prima di dividere.':
    'The divisor is zero. Check it with an if before dividing.',
  'Attributo inesistente': 'Attribute not found',
  'Un oggetto di tipo {0} non ha {1}. Controlla il nome e il tipo della variabile.':
    'An object of type {0} has no {1}. Check the name and the type of the variable.',
  'Esiste già': 'It already exists',
  'Il file o la cartella che il programma vuole creare esistono già. Con os.makedirs(nome, exist_ok=True) la cartella esistente viene accettata.':
    'The file or folder that the program wants to create already exists. With os.makedirs(name, exist_ok=True) an existing folder is accepted.',
  'Modulo assente': 'Missing module',
  '{0} non fa parte della libreria standard, oppure il nome è scritto in modo diverso.':
    '{0} is not part of the standard library, or its name is spelled differently.',
  'Nel laboratorio il programma ha un solo filo di esecuzione: threading, multiprocessing e concurrent.futures non possono avviarne altri. Con asyncio si possono alternare più attività in un filo solo.':
    'In the laboratory the program has a single thread: threading, multiprocessing and concurrent.futures cannot start others. With asyncio several activities can take turns in one thread.',
  'Ricorsione senza fine': 'Endless recursion',
  'La funzione richiama se stessa troppe volte. Serve un caso in cui restituisce un valore senza richiamarsi.':
    'The function calls itself too many times. It needs a case in which it returns a value without calling itself.',
  'Ingresso terminato': 'Input finished',
  'Il programma ha chiesto un altro valore ma l’ingresso era finito.':
    'The program asked for another value but the input had come to an end.',
  'Una istruzione assert ha trovato falsa la condizione che controlla.':
    'An assert instruction found the condition it checks to be false.',
  'programma.py': 'program.py',
  'Preparazione di Python': 'Preparing Python',
  'Scrivi un’espressione o un’istruzione, per esempio 2 ** 10':
    'Write an expression or an instruction, for example 2 ** 10',
  '# Scrivi qui il tuo programma e premi Esegui.\n\n# Mostra la domanda, aspetta la risposta e la chiama nome.\nnome = input("Come ti chiami? ")\n# Saluta: la virgola separa il testo fisso dal nome.\nprint("Ciao,", nome)\n':
    '# Write your program here and press Run.\n\n# Shows the question, waits for the answer and calls it name.\nname = input("What is your name? ")\n# Greets: the comma separates the fixed text from the name.\nprint("Hello,", name)\n',
  'dalla distribuzione di Pyodide, ospitata da jsDelivr. Il file viene controllato con l’impronta pubblicata da Pyodide':
    'from the Pyodide distribution, hosted by jsDelivr. The file is checked against the fingerprint published by Pyodide',
  'Al rallentatore percorre il programma una fase alla volta: Legge, Valuta, Chiama, Crea, Assegna, Stampa. I nomi stanno a sinistra, gli oggetti a destra, e una freccia unisce ogni nome al suo oggetto: qui a e b indicano la stessa lista, quindi la modifica si vede da entrambi. Passo esegue una riga; la barra del tempo riporta a qualunque passaggio; un punto di arresto, messo con F9 o con un clic sul numero della riga, ferma il programma in quel punto. Di un programma lungo si registrano 2000 passaggi per volta e, delle strutture grandi, i primi elementi.':
    'Slow motion goes through the program one phase at a time: Read, Evaluate, Call, Create, Assign, Print. The names are on the left, the objects on the right, and an arrow joins each name to its object: here a and b point to the same list, so the change is seen from both. Step runs one line; the time bar takes you back to any step; a breakpoint, set with F9 or with a click on the line number, stops the program there. Of a long program, 2000 steps are recorded at a time and, of large structures, the first elements.',
  'Valori e variabili': 'Values and variables',
  'x = 5\nprezzo = 2.50\nnome = "Ada"\nvero = x > 3': 'x = 5\nprice = 2.50\nname = "Ada"\nlarge = x > 3',
  'Una variabile nasce quando riceve un valore. Il tipo dipende dal valore: int, float, str, bool.':
    'A variable comes into being when it receives a value. The type depends on the value: int, float, str, bool.',
  Stampare: 'Printing',
  'print("Totale:", x)\nprint(f"{prezzo:.2f} euro")': 'print("Total:", x)\nprint(f"{price:.2f} euros")',
  'Nelle stringhe che cominciano con f le parentesi graffe contengono espressioni; :.2f chiede due decimali.':
    'In strings that start with f the braces contain expressions; :.2f asks for two decimals.',
  'eta = int(input("Età? "))': 'age = int(input("Age? "))',
  'input restituisce un testo: int e float lo convertono in numero.':
    'input returns a text: int and float convert it into a number.',
  'if x > 0:\n    print("positivo")\nelif x == 0:\n    print("zero")\nelse:\n    print("negativo")':
    'if x > 0:\n    print("positive")\nelif x == 0:\n    print("zero")\nelse:\n    print("negative")',
  'Il rientro stabilisce quali istruzioni appartengono a ciascun caso.':
    'The indentation decides which instructions belong to each case.',
  'range(1, 6) produce i numeri da 1 a 5: il secondo estremo è escluso.':
    'range(1, 6) produces the numbers from 1 to 5: the second end is left out.',
  Liste: 'Lists',
  'voti = [28, 30, 25]\nvoti.append(27)\nprint(voti[0], len(voti), max(voti))\nalti = [v for v in voti if v >= 28]':
    'grades = [28, 30, 25]\ngrades.append(27)\nprint(grades[0], len(grades), max(grades))\nhigh = [g for g in grades if g >= 28]',
  'Gli indici partono da 0; voti[-1] è l’ultimo elemento.':
    'Indices start from 0; grades[-1] is the last element.',
  Dizionari: 'Dictionaries',
  'eta = {"Ada": 36, "Alan": 41}\neta["Grace"] = 85\nfor nome, anni in eta.items():\n    print(nome, anni)':
    'ages = {"Ada": 36, "Alan": 41}\nages["Grace"] = 85\nfor name, years in ages.items():\n    print(name, years)',
  'Associano a ogni chiave un valore.': 'They associate a value with each key.',
  'def media(numeri):\n    return sum(numeri) / len(numeri)':
    'def mean(numbers):\n    return sum(numbers) / len(numbers)',
  'return consegna il risultato a chi ha chiamato la funzione.':
    'return hands the result to whoever called the function.',
  'with open("dati.txt") as f:\n    for riga in f:\n        print(riga.strip())':
    'with open("data.txt") as f:\n    for line in f:\n        print(line.strip())',
  'Il file va prima caricato nel pannello File.': 'Load the file in the Files panel first.',
  Errori: 'Errors',
  'try:\n    n = int(testo)\nexcept ValueError:\n    n = 0':
    'try:\n    n = int(text)\nexcept ValueError:\n    n = 0',
  'except indica il tipo di errore a cui si vuole rimediare.':
    'except names the type of error to be handled.',
  'NumPy è incluso. Altri pacchetti, come matplotlib e pandas, si scaricano dalla distribuzione di Pyodide su jsDelivr, dopo una richiesta di conferma. Non sono disponibili finestre grafiche, thread e connessioni di rete. Quando un programma chiede un valore, il laboratorio lo esegue di nuovo dall’inizio con le risposte già date: le attese con time.sleep si ripetono. Lo stesso accade quando si segue l’esecuzione oltre i passaggi registrati. Le cartelle vuote non vengono conservate.':
    'NumPy is included. Other packages, such as matplotlib and pandas, are downloaded from the Pyodide distribution on jsDelivr, after asking you. Graphical windows, threads and network connections are not available. When a program asks for a value, the laboratory runs it again from the beginning with the answers already given: pauses made with time.sleep are repeated. The same happens when you follow a program beyond the recorded steps. Empty folders are not kept.',
  // lab/languages/r.mjs
  'Il programma finisce troppo presto': 'The program ends too early',
  'Una parentesi, una graffa o una virgoletta è stata aperta e non chiusa.':
    'A parenthesis, a brace or a quotation mark was opened and never closed.',
  'else in una riga propria': 'else on a line of its own',
  'R ha già concluso l’if alla riga precedente. Scrivi } else { sulla stessa riga della graffa che chiude.':
    'R had already finished the if on the previous line. Write } else { on the same line as the closing brace.',
  'La parentesi {0} chiude qualcosa che non è stato aperto, oppure prima di essa manca un valore.':
    'The bracket {0} closes something that was never opened, or a value is missing before it.',
  'Manca un segno fra due elementi': 'A sign is missing between two elements',
  'Fra due valori serve una virgola o un operatore. Due istruzioni vanno su righe diverse.':
    'Two values need a comma or an operator between them. Two instructions go on different lines.',
  'Segno fuori posto': 'Sign out of place',
  'Il segno {0} non può stare in questo punto: controlla ciò che lo precede.':
    'The sign {0} cannot stand at this point: check what comes before it.',
  'Il programma contiene un segno che R non conosce, spesso una virgoletta tipografica copiata da un documento. Riscrivilo dalla tastiera.':
    'The program contains a sign that R does not know, often a curly quotation mark copied from a document. Type it again from the keyboard.',
  '{0} non ha ancora un valore. Un nome esiste dalla riga che gli assegna un valore con <-; un testo va scritto fra virgolette. R distingue le maiuscole.':
    '{0} has no value yet. A name exists from the line that gives it a value with <-; a text goes between quotation marks. R distinguishes capital letters.',
  'Funzione sconosciuta': 'Unknown function',
  'R non trova {0}. Controlla come è scritta; se appartiene a un pacchetto, prima serve library(...).':
    'R cannot find {0}. Check how it is spelled; if it belongs to a package, library(...) must come first.',
  'Pacchetto non installato': 'Package not installed',
  '{0} non è incluso nel laboratorio.': '{0} is not included in the laboratory.',
  'Un testo dentro un calcolo': 'A text inside a calculation',
  'Un’operazione aritmetica ha ricevuto un testo. readline restituisce sempre un testo: per fare i conti serve as.numeric(...).':
    'An arithmetic operation received a text. readline always returns a text: to calculate you need as.numeric(...).',
  'Serve un numero': 'A number is needed',
  'La funzione ha ricevuto un testo. as.numeric(...) lo converte.':
    'The function received a text. as.numeric(...) converts it.',
  'La condizione vale NA': 'The condition is NA',
  'if e while hanno bisogno di TRUE o FALSE. Un confronto con NA dà NA: controlla prima con is.na(...).':
    'if and while need TRUE or FALSE. A comparison with NA gives NA: check first with is.na(...).',
  'La condizione è vuota': 'The condition is empty',
  'Il confronto non ha prodotto alcun valore, spesso perché un nome o una colonna non esistono e valgono NULL.':
    'The comparison produced no value, often because a name or a column does not exist and is NULL.',
  'Una condizione sola': 'One condition only',
  'if guarda un valore solo, qui ne ha ricevuti molti. Per un vettore intero usa ifelse, oppure riassumi con any o all.':
    'if looks at a single value and here it received many. For a whole vector use ifelse, or summarize with any or all.',
  'Indice fuori dai limiti': 'Index out of bounds',
  'L’elemento, la riga o la colonna richiesti non esistono. Gli indici partono da 1.':
    'The element, row or column asked for does not exist. Indices start from 1.',
  'Colonna inesistente': 'Column not found',
  'Il nome della colonna non esiste, oppure manca la virgola: tabella[righe, colonne].':
    'The name of the column does not exist, or the comma is missing: table[rows, columns].',
  'Lunghezze diverse': 'Different lengths',
  'La colonna nuova ha {0} valori e la tabella {1} righe.':
    'The new column has {0} values and the table {1} rows.',
  'Colonne di lunghezza diversa': 'Columns of different length',
  'In una tabella tutte le colonne hanno lo stesso numero di valori.':
    'In a table all the columns have the same number of values.',
  'Riciclo incompleto': 'Incomplete recycling',
  'I due vettori hanno lunghezze che non si dividono: R ha ripetuto il più corto lasciando fuori una parte. Quasi sempre è un errore.':
    'The lengths of the two vectors do not divide each other: R repeated the shorter one and left part of it out. It is almost always a mistake.',
  'Matrici che non si combinano': 'Matrices that do not combine',
  'Per %*% le colonne della prima matrice devono essere quante le righe della seconda.':
    'For %*% the first matrix must have as many columns as the second has rows.',
  'Argomento di troppo': 'One argument too many',
  'La funzione non prevede quell’argomento: controlla il nome e il numero degli argomenti.':
    'The function does not expect that argument: check the name and the number of the arguments.',
  'Manca un argomento': 'An argument is missing',
  'La funzione ha bisogno di {0}, e la chiamata non lo indica.':
    'The function needs {0}, and the call does not give it.',
  'Un valore è seguito da parentesi tonde come se fosse una funzione. Per moltiplicare serve il segno *.':
    'A value is followed by parentheses as if it were a function. To multiply you need the sign *.',
  '$ su un vettore': '$ on a vector',
  'Il segno $ sceglie una parte di una lista o di una tabella. In un vettore con i nomi si scrive v["nome"].':
    'The sign $ picks a part of a list or of a table. In a vector with names you write v["name"].',
  'È una funzione': 'It is a function',
  'Il nome fra parentesi quadre è quello di una funzione. Forse la variabile non è stata creata, o ha un nome diverso.':
    'The name before the square brackets is that of a function. Perhaps the variable was never created, or has another name.',
  'sum, max e simili hanno ricevuto testi: converti con as.numeric(...).':
    'sum, max and the like received texts: convert them with as.numeric(...).',
  'Il file deve trovarsi nella cartella del programma. Il pannello File mostra quelli presenti.':
    'The file must be in the folder of the program. The Files panel shows those that are there.',
  'La funzione richiama sé stessa troppe volte. Serve un caso in cui restituisce un valore senza richiamarsi.':
    'The function calls itself too many times. It needs a case in which it returns a value without calling itself.',
  'Memoria esaurita': 'Out of memory',
  'Il vettore richiesto è troppo grande per la memoria del browser.':
    'The vector asked for is too large for the memory of the browser.',
  'Un testo che non è un numero': 'A text that is not a number',
  'as.numeric ha trovato un testo che non può convertire e ha restituito NA. Il separatore dei decimali è il punto.':
    'as.numeric found a text it cannot convert and returned NA. The decimal separator is the point.',
  'Operazione senza risultato': 'Operation without a result',
  'Il calcolo non ha un risultato reale, come la radice di un numero negativo: al suo posto c’è NaN.':
    'The calculation has no real result, like the root of a negative number: NaN stands in its place.',
  'programma.R': 'program.R',
  'Preparazione di R': 'Preparing R',
  'Scrivi un’espressione o un’istruzione, per esempio mean(c(2, 4, 9))':
    'Write an expression or an instruction, for example mean(c(2, 4, 9))',
  '# Scrivi qui il tuo programma e premi Esegui.\n\n# Crea un vettore con quattro voti e lo chiama voti.\nvoti <- c(28, 30, 25, 27)\n# Calcola la media dei voti e la scrive.\nmean(voti)\n# Tiene soltanto i voti maggiori della media.\nvoti[voti > mean(voti)]\n':
    '# Write your program here and press Run.\n\n# Creates a vector with four grades and calls it grades.\ngrades <- c(28, 30, 25, 27)\n# Computes the mean of the grades and writes it.\nmean(grades)\n# Keeps only the grades above the mean.\ngrades[grades > mean(grades)]\n',
  'dal repository di webR, repo.r-wasm.org, che pubblica i pacchetti CRAN compilati per il browser':
    'from the webR repository, repo.r-wasm.org, which publishes CRAN packages compiled for the browser',
  'Banco di analisi': 'Analysis bench',
  'Notebook R Markdown, progetti salvati, importazione guidata dei dati, elenco dei pacchetti e degli oggetti in memoria stanno nel banco di analisi, una pagina a parte che ha i propri file.':
    'R Markdown notebooks, saved projects, guided data import, the list of packages and that of the objects in memory are on the analysis bench, a separate page with files of its own.',
  'Apri il banco di analisi': 'Open the analysis bench',
  'voti <- c(24, 30, 27)\nvoti + 1\nalti <- voti[voti >= 27]':
    'grades <- c(24, 30, 27)\ngrades + 1\nhigh <- grades[grades >= 27]',
  'Al rallentatore percorre il programma una fase alla volta: Legge, Ricicla, Valuta, Filtra, Assegna, Stampa. Il banco mostra i calcoli su interi vettori, un elemento accanto all’altro: il più corto che si ripete, la condizione che lascia passare soltanto alcuni valori. Una freccia unisce ogni nome al suo vettore o alla sua tabella. Passo esegue un’istruzione; la barra del tempo riporta a qualunque passaggio; un punto di arresto, messo con F9 o con un clic sul numero della riga, ferma il programma in quel punto. Di un programma lungo si registrano 1000 passaggi per volta.':
    'Slow motion goes through the program one phase at a time: Read, Recycle, Evaluate, Filter, Assign, Print. The bench shows calculations on whole vectors, one element beside the other: the shorter one repeating, the condition that lets only some values through. An arrow joins each name to its vector or its table. Step runs one instruction; the time bar takes you back to any step; a breakpoint, set with F9 or with a click on the line number, stops the program there. Of a long program, 1000 steps are recorded at a time.',
  Assegnare: 'Assigning',
  'x <- 5\nnome <- "Ada"\nvero <- x > 3': 'x <- 5\nname <- "Ada"\nlarge <- x > 3',
  'La freccia <- dà un nome a un valore. Scrivendo soltanto il nome, R ne mostra il contenuto.':
    'The arrow <- gives a name to a value. If you write the name alone, R shows its content.',
  'c() riunisce più valori. Le operazioni agiscono su tutti gli elementi insieme: spesso non serve un ciclo.':
    'c() gathers several values. Operations act on all the elements together: often no loop is needed.',
  'Scegliere elementi': 'Choosing elements',
  'Le posizioni partono da 1. Una condizione tiene gli elementi per cui è vera; un numero negativo ne esclude uno.':
    'Positions start from 1. A condition keeps the elements for which it is true; a negative number leaves one out.',
  'print(v)\ncat("Totale:", sum(v), "\\n")\nsprintf("%.2f euro", 2.5)':
    'print(v)\ncat("Total:", sum(v), "\\n")\nsprintf("%.2f euros", 2.5)',
  'print scrive un oggetto con le posizioni fra parentesi quadre; cat scrive soltanto il testo, e "\\n" va a capo.':
    'print writes an object with the positions in square brackets; cat writes only the text, and "\\n" starts a new line.',
  'eta <- as.numeric(readline("Età? "))\nrighe <- readLines(file("stdin"))':
    'age <- as.numeric(readline("Age? "))\nlines <- readLines(file("stdin"))',
  'readline restituisce un testo: as.numeric lo converte. Il laboratorio chiede il valore quando il programma arriva a quel punto, o lo prende dalla scheda Ingresso.':
    'readline returns a text: as.numeric converts it. The laboratory asks for the value when the program reaches that point, or takes it from the Input tab.',
  'if (x > 0) {\n  cat("positivo\\n")\n} else {\n  cat("negativo o zero\\n")\n}\nifelse(v > 4, "alto", "basso")':
    'if (x > 0) {\n  cat("positive\\n")\n} else {\n  cat("negative or zero\\n")\n}\nifelse(v > 4, "high", "low")',
  'if guarda una condizione sola; ifelse decide per ogni elemento di un vettore.':
    'if looks at one condition only; ifelse decides for every element of a vector.',
  'for (i in 1:3) {\n  cat("giro", i, "\\n")\n}\nwhile (x > 0) x <- x - 1':
    'for (i in 1:3) {\n  cat("round", i, "\\n")\n}\nwhile (x > 0) x <- x - 1',
  'for assegna alla variabile un elemento alla volta.': 'for gives the variable one element at a time.',
  'area <- function(base, altezza = 1) {\n  base * altezza\n}\narea(3, 2)':
    'area <- function(base, height = 1) {\n  base * height\n}\narea(3, 2)',
  'L’ultimo valore calcolato è il risultato. Un argomento con il segno = ha un valore predefinito.':
    'The last value computed is the result. An argument with the sign = has a default value.',
  Tabelle: 'Tables',
  'd <- data.frame(nome = c("Ada", "Ugo"), voto = c(30, 24))\nd$voto\nd[d$voto > 25, ]\naggregate(voto ~ nome, d, mean)':
    'd <- data.frame(name = c("Ada", "Ugo"), grade = c(30, 24))\nd$grade\nd[d$grade > 25, ]\naggregate(grade ~ name, d, mean)',
  'Una riga per osservazione, una colonna per variabile. Prima della virgola si scelgono le righe, dopo le colonne.':
    'One row for each observation, one column for each variable. Rows are chosen before the comma, columns after it.',
  'I grafici compaiono fra i risultati. abline, lines e points aggiungono segni all’ultimo grafico.':
    'Charts appear among the results. abline, lines and points add marks to the last chart.',
  'dati <- read.csv("dati.csv")\nhead(dati)\nwrite.csv(dati, "copia.csv", row.names = FALSE)':
    'data <- read.csv("data.csv")\nhead(data)\nwrite.csv(data, "copy.csv", row.names = FALSE)',
  'Il file va prima caricato nel pannello File; quelli scritti dal programma compaiono lì.':
    'Load the file in the Files panel first; those written by the program appear there.',
  'risultato <- tryCatch(log("x"),\n  error = function(e) NA)':
    'result <- tryCatch(log("x"),\n  error = function(e) NA)',
  'tryCatch esegue un’istruzione e indica che cosa fare se fallisce.':
    'tryCatch runs an instruction and says what to do if it fails.',
  'Ogni esecuzione comincia da un ambiente vuoto; la console continua con le variabili dell’ultimo programma. Sono inclusi i pacchetti di base di R. Gli altri, come ggplot2 e dplyr, si scaricano dopo una richiesta di conferma, se esistono compilati per il browser. Quando un programma chiede un valore, il laboratorio lo esegue di nuovo dall’inizio con le risposte già date e con gli stessi numeri casuali. Non sono disponibili le connessioni ad altri siti, i programmi esterni e i pacchetti con finestre grafiche.':
    'Every run starts from an empty environment; the console goes on with the variables of the last program. The base packages of R are included. The others, such as ggplot2 and dplyr, are downloaded after asking you, if they exist compiled for the browser. When a program asks for a value, the laboratory runs it again from the beginning with the answers already given and the same random numbers. Connections to other sites, external programs and packages with graphical windows are not available.',
  // lab/lens/bits.mjs
  infinito: 'infinity',
  testo: 'text',
  'NA è un NaN speciale: esponente con tutti i bit a 1 e il numero 1954 nella mantissa.':
    'NA is a special NaN: an exponent with all its bits at 1 and the number 1954 in the mantissa.',
  'NA è il numero {0}, il più piccolo a 32 bit, che R riserva a questo scopo.':
    'NA is the number {0}, the smallest 32-bit one, which R reserves for this purpose.',
  'In Python {0} è un intero particolare, con valore {1}: un solo oggetto, condiviso da tutto il programma.':
    'In Python {0} is a special integer, with value {1}: a single object, shared by the whole program.',
  'Vale {0}: basterebbe un bit, ma la memoria si legge un byte alla volta.':
    'It is {0}: one bit would be enough, but memory is read one byte at a time.',
  'In Python un int occupa tutto lo spazio che gli serve: l’interprete lo conserva a pezzi di 30 cifre binarie, qui {0}, e tiene il segno a parte. Il numero si legge sommando le potenze di 2 dove la cifra è 1.':
    'In Python an int takes all the space it needs: the interpreter stores it in pieces of 30 binary digits, here {0}, and keeps the sign apart. The number is read by adding the powers of 2 where the digit is 1.',
  'Ogni carattere ha un numero, assegnato da Unicode; UTF-8 lo scrive in uno o più byte. Qui {0} e {1} byte{2}.{3}':
    'Every character has a number, assigned by Unicode; UTF-8 writes it in one or more bytes. Here {0} and {1} bytes{2}.{3}',
  'un carattere': 'one character',
  ' caratteri': ' characters',
  ', del testo che continua': ', of a text that goes on',
  ' In memoria una comune macchina virtuale Java usa un byte per carattere finché bastano le lettere dell’Europa occidentale, due appena ne serve un’altra.':
    ' In memory a common Java virtual machine uses one byte for each character as long as the letters of Western Europe are enough, two as soon as another one is needed.',
  'Il testo è vuoto: nessun byte.': 'The text is empty: no bytes.',
  'Un indirizzo è un numero: la posizione di un byte in memoria.':
    'An address is a number: the position of a byte in memory.',
  'Il carattere {0}è conservato come il numero {1}.': 'The character {0}is stored as the number {1}.',
  'Senza segno: ogni 1 aggiunge la sua potenza di 2. Con {0} bit si va da 0 a {1}.':
    'Unsigned: each 1 adds its power of 2. With {0} bits the range is from 0 to {1}.',
  'Complemento a due: il primo bit pesa −{0}, gli altri aggiungono {1}. La somma è {2}.':
    'Two’s complement: the first bit weighs −{0}, the others add {1}. The sum is {2}.',
  'Il primo bit è 0, quindi il numero non è negativo: gli altri sommano le loro potenze di 2. Con {0} bit si arriva a {1}.':
    'The first bit is 0, so the number is not negative: the others add up their powers of 2. With {0} bits the maximum is {1}.',
  'NaN: esponente con tutti i bit a 1 e mantissa diversa da zero. Indica un risultato che non è un numero.':
    'NaN: an exponent with all its bits at 1 and a mantissa other than zero. It marks a result that is not a number.',
  '{0}: esponente con tutti i bit a 1 e mantissa a zero.':
    '{0}: an exponent with all its bits at 1 and a mantissa of zero.',
  'Meno infinito': 'Minus infinity',
  Infinito: 'Infinity',
  'Zero: tutti i bit a 0, tranne eventualmente il segno.':
    'Zero: all the bits at 0, except possibly the sign.',
  'una mantissa senza l’1 iniziale': 'a mantissa without the leading 1',
  'Il numero è rappresentato con esattezza.': 'The number is represented exactly.',
  'Il valore più vicino che entra in {0} bit è {1}.': 'The closest value that fits in {0} bits is {1}.',
  // lab/lens/cache.mjs
  Scrive: 'Write',
  'trovato in ': 'found in ',
  'Nessun accesso alla memoria in questo passaggio.': 'No memory access in this step.',
  scrive: 'writes',
  legge: 'reads',
  'nessun accesso alla memoria': 'no memory access',
  ' cicli': ' cycles',
  trovato: 'found',
  manca: 'missing',
  '{0}, 64 byte': '{0}, 64 bytes',
  // lab/lens/calls.mjs
  '{0} byte': '{0} bytes',
  'Interprete e libreria': 'Interpreter and library',
  'python3", "programma.py': 'python3", "program.py',
  'print consegna il testo alla libreria': 'print hands the text to the library',
  'R consegna il testo alla libreria': 'R hands the text to the library',
  'Macchina virtuale': 'Virtual machine',
  'System.out consegna il testo alla macchina virtuale': 'System.out hands the text to the virtual machine',
  'Libreria di C++': 'C++ library',
  'std::cout consegna il testo alla libreria': 'std::cout hands the text to the library',
  'Il processo che nasce è l’interprete, un programma già tradotto. Il tuo script è un file di testo: l’interprete lo apre e lo legge.':
    'The process that is born is the interpreter, a program already translated. Your script is a text file: the interpreter opens it and reads it.',
  'Il processo che nasce è la macchina virtuale, un programma già tradotto. Il bytecode è un file che la macchina virtuale apre e legge.':
    'The process that is born is the virtual machine, a program already translated. The bytecode is a file that the virtual machine opens and reads.',
  'Il processo che nasce è il tuo programma: il file eseguibile contiene già le istruzioni del processore.':
    'The process that is born is your program: the executable file already holds the instructions of the processor.',
  'Il kernel controlla che i byte appartengano al programma, li consegna allo schermo e risponde quanti ne ha scritti: {0}.':
    'The kernel checks that the bytes belong to the program, hands them to the screen and answers how many it wrote: {0}.',
  'Nessuno ha raccolto l’eccezione. {0} scrive il messaggio sul descrittore 2, quello degli errori, poi termina il processo.':
    'Nobody caught the exception. {0} writes the message to descriptor 2, the one for errors, then ends the process.',
  'La macchina virtuale': 'The virtual machine',
  'La libreria': 'The library',
  'L’interprete': 'The interpreter',
  'Il kernel chiude il processo: riprende la memoria, chiude i file rimasti aperti e conserva il codice di uscita, {0}, per chi ha avviato il programma. Da questa chiamata non si torna.':
    'The kernel closes the process: it takes back the memory, closes the files left open and keeps the exit code, {0}, for whoever started the program. There is no return from this call.',
  '{0} La libreria chiama abort, che chiede al kernel di inviare al processo il segnale SIGABRT: il kernel lo chiude.{1}':
    '{0} The library calls abort, which asks the kernel to send the process the signal SIGABRT: the kernel closes it.{1}',
  ' Il testo rimasto nel buffer non raggiunge lo schermo; il laboratorio lo mostra ugualmente.':
    ' The text left in the buffer does not reach the screen; the laboratory shows it anyway.',
  'Il kernel prepara il processo: gli assegna una memoria tutta sua, vi copia le istruzioni dal disco, prepara lo stack e scrive in ':
    'The kernel prepares the process: it gives it a memory of its own, copies the instructions there from the disk, prepares the stack and writes in ',
  ' l’indirizzo da cui cominciare. ': ' the address to start from. ',
  'processo pronto': 'process ready',
  'Il kernel apre il file e risponde con un numero, il descrittore, che lo identificherà nelle richieste seguenti.':
    'The kernel opens the file and answers with a number, the descriptor, which will identify it in the requests that follow.',
  'descrittore ': 'descriptor ',
  'La libreria lo annota nella variabile, che da questo momento vale falso in una condizione, e il programma prosegue.':
    'The library notes it in the variable, which from now on counts as false in a condition, and the program goes on.',
  'Il kernel cerca il file nella cartella e non lo trova: risponde con un numero negativo, che indica il motivo. {0}':
    'The kernel looks for the file in the folder and does not find it: it answers with a negative number, which gives the reason. {0}',
  'nome del file': 'file name',
  'Il kernel cerca il file nella cartella{0} che il programma abbia il permesso di {1} e risponde con un numero, il descrittore, che lo identificherà nelle richieste seguenti.':
    'The kernel looks for the file in the folder{0} that the program has permission to {1} and answers with a number, the descriptor, which will identify it in the requests that follow.',
  ': se manca lo crea, se esiste ne conserva il contenuto e scriverà alla fine. Controlla':
    ': if it is missing it creates it, if it exists it keeps its content and will write at the end. It checks',
  ': se manca lo crea, se esiste lo svuota. Controlla':
    ': if it is missing it creates it, if it exists it empties it. It checks',
  ', controlla': ', checks',
  scriverlo: 'write it',
  leggerlo: 'read it',
  'Il file non serve più: il kernel libera il descrittore.':
    'The file is no longer needed: the kernel frees the descriptor.',
  ' I dati scritti arrivano al disco poco dopo.': ' The data written reach the disk shortly afterwards.',
  ', …, 4096) = numero di byte letti': ', …, 4096) = number of bytes read',
  ', …) = numero di byte scritti': ', …) = number of bytes written',
  'Il kernel copia i byte dal disco alla memoria del programma. Se il file è stato usato da poco ne ha già una copia nella RAM, e il disco non serve.':
    'The kernel copies the bytes from the disk to the memory of the program. If the file was used recently it already has a copy in RAM, and the disk is not needed.',
  'Il kernel copia i byte dalla memoria del programma alla propria, e più tardi li scrive sul disco.':
    'The kernel copies the bytes from the memory of the program to its own, and later writes them to the disk.',
  'divisione impossibile': 'impossible division',
  'cerca, nella tabella che il kernel ha preparato all’avvio, la voce {0}: {1}':
    'looks up, in the table that the kernel prepared at start-up, entry {0}: {1}',
  '{0}, voce {1}': '{0}, entry {1}',
  'L’istruzione non può essere completata. La CPU passa in modalità kernel e {0}. Il kernel invia al processo il segnale {1}; se il programma non ha una funzione che lo gestisce, il processo viene chiuso e la shell scrive «{2}».{3}':
    'The instruction cannot be completed. The CPU switches to kernel mode and {0}. The kernel sends the process the signal {1}; if the program has no function that handles it, the process is closed and the shell writes “{2}”.{3}',
  'Un orologio, intanto, interrompe il processore da cento a mille volte al secondo: ogni volta il kernel può dare il turno a un altro programma.':
    'Meanwhile a clock interrupts the processor from a hundred to a thousand times a second: each time the kernel can give the turn to another program.',
  'Questo passaggio usa soltanto il processore e la memoria del programma: il kernel non interviene. ':
    'This step uses only the processor and the memory of the program: the kernel does not step in. ',
  'testo perduto': 'text lost',
  'Il programma finisce senza aver chiuso il file: il testo rimasto nel buffer della libreria va perduto e il file resta vuoto o incompleto.':
    'The program ends without closing the file: the text left in the buffer of the library is lost and the file stays empty or incomplete.',
  'Nessuna funzione ha raccolto l’eccezione.': 'No function caught the exception.',
  'Il testo resta nel buffer della libreria, cioè nella memoria del programma: sul disco non è ancora cambiato nulla. Raggiunge il kernel quando il buffer è pieno o quando il file si chiude.':
    'The text stays in the buffer of the library, that is in the memory of the program: nothing has changed on the disk yet. It reaches the kernel when the buffer is full or when the file is closed.',
  '{0}, che chiama write.': '{0}, which calls write.',
  'Il testo resta nel buffer della libreria: verrà consegnato al kernel alla fine della riga, tutto insieme. Ogni chiamata di sistema costa centinaia di volte più di una somma, e così se ne fa una sola.':
    'The text stays in the buffer of the library: it will be handed to the kernel at the end of the line, all together. Each system call costs hundreds of times more than an addition, and this way there is just one.',
  '0, …, 4096) = numero di byte letti': '0, …, 4096) = number of bytes read',
  'Finché non si preme Invio il kernel tiene fermo il programma e dà il processore ad altri. Poi copia i caratteri nella memoria del programma e lo fa ripartire.':
    'Until Enter is pressed the kernel keeps the program waiting and gives the processor to others. Then it copies the characters into the memory of the program and sets it going again.',
  'una riga': 'a line',
  'i caratteri': 'the characters',
  'Il programma chiede di aspettare. Il kernel lo mette da parte e lo risveglia quando il tempo è passato: nel frattempo il processore lavora per altri.':
    'The program asks to wait. The kernel sets it aside and wakes it when the time has passed: meanwhile the processor works for others.',
  'una pausa': 'a pause',
  'Il gestore della memoria prende il posto da una zona che il kernel ha già assegnato al programma, quindi il kernel non interviene. Quando la zona finisce il gestore ne chiede un’altra, grande, con mmap o brk.':
    'The memory manager takes the space from an area that the kernel has already given to the program, so the kernel does not step in. When the area runs out the manager asks for another, large one, with mmap or brk.',
  'Il contenuto del file è già nel buffer della libreria, che la prima volta ne ha letto un blocco intero: il kernel non interviene.':
    'The content of the file is already in the buffer of the library, which read a whole block of it the first time: the kernel does not step in.',
  ' Il laboratorio si ferma un attimo prima, per indicare la riga.':
    ' The laboratory stops an instant earlier, to show the line.',
  'Un controllo della libreria non è stato superato.': 'A check of the library was not passed.',
  'Il controllo è del laboratorio. In un programma ordinario il processore userebbe l’indirizzo sbagliato senza accorgersene: se appartiene al programma il kernel non interviene e l’errore resta nascosto.':
    'The check belongs to the laboratory. In an ordinary program the processor would use the wrong address without noticing: if it belongs to the program the kernel does not step in and the error stays hidden.',
  errore: 'error',
  'La libreria trasforma la risposta in un’eccezione del linguaggio.':
    'The library turns the answer into an exception of the language.',
  'La funzione': 'The function',
  'L’eccezione': 'The exception',
  'L’errore': 'The error',
  'l’eccezione': 'the exception',
  'l’errore': 'the error',
  'nel programma': 'in the program',
  'nello script': 'in the script',
  'in ': 'in ',
  'il programma': 'the program',
  'lo script': 'the script',
  '{0} nasce {1}: è un oggetto del linguaggio, che descrive il problema. L’istruzione si interrompe e si cerca, nella funzione stessa e poi in quelle che l’hanno chiamata, chi sappia gestirlo. {2}.':
    '{0} is born {1}: it is an object of the language, which describes the problem. The instruction breaks off and the search begins, in the function itself and then in those that called it, for one that can handle it. {2}.',
  'Il kernel ha dato soltanto la risposta: del percorso dell’eccezione non sa nulla':
    'The kernel gave only the answer: it knows nothing of the path of the exception',
  'Il kernel non ne sa nulla': 'The kernel knows nothing of it',
  '{0} non gestisce {1}: il suo riquadro viene tolto dallo stack e l’eccezione passa a chi aspettava il risultato, {2}.':
    '{0} does not handle {1}: its box is removed from the stack and the exception passes to the one that was waiting for the result, {2}.',
  '{0} raccoglie {1}: il programma prosegue dal blocco che gestisce l’errore, come se la chiamata avesse avuto un altro esito.{2}':
    '{0} catches {1}: the program goes on from the block that handles the error, as if the call had ended in another way.{2}',
  ' In questo percorso il kernel non è intervenuto.': ' The kernel did not step in along this path.',
  'In {0} c’è {1}, il numero di {2}. {3} ': '{0} holds {1}, the number of {2}. {3} ',
  'un servizio': 'a service',
  'int salva rip e i flag sullo stack del kernel e salta alla voce 128 della tabella delle eccezioni.':
    'int saves rip and the flags on the stack of the kernel and jumps to entry 128 of the exception table.',
  'Il kernel rifiuta la richiesta e lascia in {0} {1}: {2}. Il programma prosegue, e sta a lui controllare la risposta.':
    'The kernel refuses the request and leaves {1} in {0}: {2}. The program goes on, and it is up to the program to check the answer.',
  'servizio ': 'service ',
  'Il kernel copia i byte in una memoria propria e li porta sul disco più tardi, insieme ad altri. Risponde quanti ne ha accettati: {0}.':
    'The kernel copies the bytes into a memory of its own and takes them to the disk later, together with others. It answers how many it accepted: {0}.',
  'Il kernel copia nella memoria del programma {0} del file e ricorda fin dove è arrivato.':
    'The kernel copies {0} of the file into the memory of the program and remembers how far it got.',
  'Il file è finito: la risposta è 0.': 'The file has ended: the answer is 0.',
  '{0} byte al massimo': '{0} bytes at most',
  'Il kernel copia i caratteri nella memoria del programma e lascia in {0} il loro numero, {1}. Finché non si preme Invio il programma resta fermo e il processore lavora per altri.':
    'The kernel copies the characters into the memory of the program and leaves their number in {0}, {1}. Until Enter is pressed the program stands still and the processor works for others.',
  'Il kernel cerca il file, controlla i permessi e risponde con un descrittore, {0}: il programma lo userà per leggere e scrivere.':
    'The kernel looks for the file, checks the permissions and answers with a descriptor, {0}: the program will use it to read and write.',
  'Il kernel dimentica il descrittore: quel numero può servire per un altro file.':
    'The kernel forgets the descriptor: that number can serve for another file.',
  'Il kernel sposta la fine dello heap: la risposta, {0}, è l’indirizzo in cui finisce ora.':
    'The kernel moves the end of the heap: the answer, {0}, is the address where it ends now.',
  'Il kernel aggiunge pagine alla tabella del processo e risponde con l’indirizzo della prima, {0}.':
    'The kernel adds pages to the table of the process and answers with the address of the first, {0}.',
  'Il kernel risponde con il numero che identifica il processo, {0}.':
    'The kernel answers with the number that identifies the process, {0}.',
  'Il kernel copia nella memoria del programma byte che nessuno può prevedere.':
    'The kernel copies into the memory of the program bytes that nobody can predict.',
  'Il kernel toglie il processore al programma per il tempo richiesto. Il simulatore non aspetta.':
    'The kernel takes the processor away from the program for the time requested. The simulator does not wait.',
  'Il kernel risponde {0} e lo lascia in {1}.': 'The kernel answers {0} and leaves it in {1}.',
  '{0} è una funzione della libreria: gira in modalità utente e chiede lei il servizio. ':
    '{0} is a function of the library: it runs in user mode and asks for the service itself. ',
  'Il kernel consegna la riga scritta sulla tastiera alla libreria, che ne prende ciò che serve e conserva il resto.':
    'The kernel hands the line typed on the keyboard to the library, which takes what it needs and keeps the rest.',
  // lab/lens/code.mjs
  Somma: 'Adds',
  Sottrae: 'Subtracts',
  Moltiplica: 'Multiplies',
  Divide: 'Divides',
  'Divide e scarta i decimali': 'Divides and drops the decimals',
  'Calcola il resto': 'Computes the remainder',
  'Eleva a potenza': 'Raises to a power',
  'Moltiplica due matrici': 'Multiplies two matrices',
  'AND bit a bit': 'Bitwise AND',
  'OR bit a bit': 'Bitwise OR',
  'OR esclusivo bit a bit': 'Bitwise exclusive OR',
  'Sposta i bit a sinistra': 'Shifts the bits left',
  'Sposta i bit a destra': 'Shifts the bits right',
  'Prende l’elemento indicato': 'Takes the element shown',
  interi: 'integers',
  'interi long': 'long integers',
  riferimenti: 'references',
  'i due valori in cima alla pila': 'the two values on top of the stack',
  'Calcola il resto fra': 'Computes the remainder between',
  'Cambia segno al valore in cima': 'Changes the sign of the value on top',
  'Sposta i bit a destra, ripetendo il segno': 'Shifts the bits right, repeating the sign',
  'Sposta i bit a destra, inserendo zeri': 'Shifts the bits right, inserting zeros',
  'AND bit a bit fra': 'Bitwise AND between',
  'OR bit a bit fra': 'Bitwise OR between',
  'OR esclusivo bit a bit fra': 'Bitwise exclusive OR between',
  uguale: 'equal',
  diverso: 'different',
  minore: 'less',
  'maggiore o uguale': 'greater or equal',
  maggiore: 'greater',
  'minore o uguale': 'less or equal',
  'diverso da null': 'different from null',
  'Mette {0} in cima alla pila.': 'Puts {0} on top of the stack.',
  'Mette la costante in cima alla pila.': 'Puts the constant on top of the stack.',
  'Cerca il nome nella tabella e mette sulla pila il riferimento al suo oggetto.':
    'Looks up the name in the table and puts the reference to its object on the stack.',
  'Mette sulla pila due variabili della funzione, in un’istruzione sola.':
    'Puts two variables of the function on the stack, in a single instruction.',
  'Mette sulla pila una variabile della funzione: ha un posto numerato, quindi non serve cercarla.':
    'Puts a variable of the function on the stack: it has a numbered place, so there is no need to look it up.',
  'Toglie l’oggetto dalla pila e mette al suo posto l’attributo o il metodo.':
    'Takes the object off the stack and puts the attribute or the method in its place.',
  'Prende l’attributo o il metodo dalla classe superiore.':
    'Takes the attribute or the method from the parent class.',
  'Prende una funzione interna dell’interprete.': 'Takes an internal function of the interpreter.',
  'Conserva il valore in cima in una variabile e ne mette un’altra sulla pila.':
    'Keeps the value on top in a variable and puts another one on the stack.',
  'Toglie il valore dalla cima e lo lega al nome.': 'Takes the value off the top and binds it to the name.',
  'Conserva il valore nell’attributo dell’oggetto.': 'Keeps the value in the attribute of the object.',
  'Conserva il valore nella posizione indicata dell’oggetto.':
    'Keeps the value at the position shown of the object.',
  'Toglie il nome o l’elemento.': 'Removes the name or the element.',
  '{0}: prende {1} e lascia il risultato, anche al posto del primo quando l’oggetto può cambiare.':
    '{0}: takes {1} and leaves the result, also in place of the first when the object can change.',
  '{0}: prende {1} e lascia il risultato.': '{0}: takes {1} and leaves the result.',
  Calcola: 'Computes',
  'Prende una porzione dell’oggetto.': 'Takes a slice of the object.',
  'Trasforma il valore in cima alla pila.': 'Transforms the value on top of the stack.',
  'Trasforma il valore in vero o falso.': 'Turns the value into true or false.',
  'Confronta {0} e lascia True o False.': 'Compares {0} and leaves True or False.',
  'Controlla se i due riferimenti portano allo stesso oggetto.':
    'Checks whether the two references lead to the same object.',
  'Controlla se il primo valore si trova nel secondo.':
    'Checks whether the first value is found in the second.',
  'Toglie la condizione dalla pila: se è falsa salta a quella riga.':
    'Takes the condition off the stack: if it is false it jumps to that line.',
  'Toglie la condizione dalla pila: se è vera salta a quella riga.':
    'Takes the condition off the stack: if it is true it jumps to that line.',
  'Salta a quella riga secondo il valore in cima.': 'Jumps to that line depending on the value on top.',
  'Torna indietro: comincia un altro giro.': 'Goes back: another iteration begins.',
  'Continua da quella riga.': 'Continues from that line.',
  'Prepara l’iteratore: l’oggetto che darà un elemento per volta.':
    'Prepares the iterator: the object that will give one element at a time.',
  'Chiede all’iteratore il prossimo elemento; quando sono finiti esce dal ciclo.':
    'Asks the iterator for the next element; when they are finished it leaves the loop.',
  'Il ciclo è finito: toglie l’iteratore.': 'The loop is over: removes the iterator.',
  'Chiama la funzione {0}: al loro posto resta il risultato.':
    'Calls the function {0}: the result stays in their place.',
  'senza argomenti': 'without arguments',
  'con un argomento': 'with one argument',
  'con {0} argomenti': 'with {0} arguments',
  'Chiama un servizio interno dell’interprete.': 'Calls an internal service of the interpreter.',
  'Restituisce il valore in cima a chi ha chiamato.': 'Returns the value on top to the caller.',
  'Consegna un valore e sospende la funzione.': 'Hands over a value and suspends the function.',
  'Passa un valore al generatore interno.': 'Passes a value to the inner generator.',
  'Crea una lista con i valori in cima alla pila.': 'Creates a list with the values on top of the stack.',
  'Crea una tupla con i valori in cima alla pila.': 'Creates a tuple with the values on top of the stack.',
  'Crea un dizionario.': 'Creates a dictionary.',
  'Crea un insieme.': 'Creates a set.',
  'Unisce i pezzi in un testo solo.': 'Joins the pieces into a single text.',
  'Prepara gli estremi di una porzione.': 'Prepares the ends of a slice.',
  'Crea un oggetto con i valori in cima alla pila.': 'Creates an object with the values on top of the stack.',
  'Aggiunge un elemento alla raccolta in costruzione.':
    'Adds an element to the collection under construction.',
  'Aggiunge alla raccolta tutti gli elementi indicati.': 'Adds all the elements shown to the collection.',
  'Trasforma la lista in tupla.': 'Turns the list into a tuple.',
  'Trasforma il valore in testo.': 'Turns the value into text.',
  'Crea l’oggetto funzione dal codice già tradotto.':
    'Creates the function object from the code already translated.',
  'Aggiunge alla funzione i suoi valori predefiniti.': 'Adds the default values to the function.',
  'Divide la sequenza nei suoi elementi.': 'Splits the sequence into its elements.',
  'Butta il valore in cima: nessuno lo usa.': 'Throws away the value on top: nobody uses it.',
  'Copia un valore in cima alla pila.': 'Copies a value to the top of the stack.',
  'Scambia due valori della pila.': 'Swaps two values of the stack.',
  'Carica il modulo, la prima volta eseguendo il suo codice.':
    'Loads the module, running its code the first time.',
  'Prende un nome dal modulo.': 'Takes a name from the module.',
  'Solleva l’eccezione.': 'Raises the exception.',
  'Rilancia l’eccezione a chi sta sopra.': 'Raises the exception again for whoever is above.',
  'Controlla se l’eccezione è del tipo previsto.': 'Checks whether the exception is of the expected type.',
  'Gestisce un’eccezione o la fine di un blocco.': 'Handles an exception or the end of a block.',
  'Confronta il valore con la forma del caso.': 'Compares the value with the shape of the case.',
  'Fa avanzare un’operazione asincrona.': 'Moves an asynchronous operation forward.',
  'la costante ': 'the constant ',
  'la costante': 'the constant',
  'Copia la variabile in cima alla pila.': 'Copies the variable to the top of the stack.',
  'Prende dalla pila array e posizione, controlla che la posizione esista e mette al loro posto l’elemento.':
    'Takes array and position off the stack, checks that the position exists and puts the element in their place.',
  'Toglie il valore dalla pila e lo conserva nella variabile.':
    'Takes the value off the stack and keeps it in the variable.',
  'Conserva il valore nell’elemento dell’array, dopo aver controllato la posizione.':
    'Keeps the value in the element of the array, after checking the position.',
  'Aggiunge la costante alla variabile, senza passare dalla pila.':
    'Adds the constant to the variable, without going through the stack.',
  'della pila': 'of the stack',
  'del valore sotto la cima': 'of the value below the top',
  ': il resto si perde': ': the remainder is lost',
  'Converte da {0} a {1}.': 'Converts from {0} to {1}.',
  'Confronta {0} e lascia −1, 0 o 1.': 'Compares {0} and leaves −1, 0 or 1.',
  'Toglie {0}: se il primo è {1} salta a quella riga.':
    'Removes {0}: if the first is {1} it jumps to that line.',
  'Salta a quella riga se il riferimento è {0}.': 'Jumps to that line if the reference is {0}.',
  'Toglie il valore in cima: se è {0} {1} salta a quella riga.':
    'Removes the value on top: if it is {0} {1} it jumps to that line.',
  'a zero, cioè falso,': 'to zero, that is false,',
  'da zero, cioè vero,': 'from zero, that is true,',
  'di zero': 'than zero',
  'a zero': 'to zero',
  'Salta al caso che corrisponde al valore.': 'Jumps to the case that matches the value.',
  'Prende una variabile della classe.': 'Takes a variable of the class.',
  'Conserva il valore in una variabile della classe.': 'Keeps the value in a variable of the class.',
  'Toglie il riferimento e mette al suo posto il campo dell’oggetto.':
    'Removes the reference and puts the field of the object in its place.',
  'Conserva il valore nel campo dell’oggetto.': 'Keeps the value in the field of the object.',
  'Chiama il metodo: gli argomenti lasciano la pila e il risultato prende il loro posto.':
    'Calls the method: the arguments leave the stack and the result takes their place.',
  'Chiama il metodo dell’oggetto, scelto secondo la sua classe effettiva.':
    'Calls the method of the object, chosen according to its actual class.',
  'Chiama il costruttore o il metodo della classe superiore.':
    'Calls the constructor or the method of the parent class.',
  'Prepara la prima volta il codice della funzione anonima, poi lo riusa.':
    'Prepares the code of the anonymous function the first time, then uses it again.',
  'Riserva nello heap lo spazio per l’oggetto, con tutti i campi a zero.':
    'Reserves the space for the object in the heap, with all the fields at zero.',
  'Riserva nello heap lo spazio per l’array, con gli elementi a zero.':
    'Reserves the space for the array in the heap, with the elements at zero.',
  'Toglie l’array e lascia la sua lunghezza.': 'Removes the array and leaves its length.',
  'Termina il metodo.': 'Ends the method.',
  'Termina il metodo e consegna il valore in cima a chi ha chiamato.':
    'Ends the method and hands the value on top to the caller.',
  'Copia il valore in cima alla pila.': 'Copies the value on top of the stack.',
  'Scambia i due valori in cima.': 'Swaps the two values on top.',
  'Controlla che l’oggetto sia di quella classe.': 'Checks that the object is of that class.',
  'Lascia 1 se l’oggetto è di quella classe, 0 altrimenti.':
    'Leaves 1 if the object is of that class, 0 otherwise.',
  'Lancia l’eccezione.': 'Throws the exception.',
  'Prende o lascia il controllo esclusivo dell’oggetto.':
    'Takes or releases the exclusive control of the object.',
  'Mette sulla pila l’indirizzo del riquadro della funzione.':
    'Puts the address of the function’s frame on the stack.',
  'Mette sulla pila un valore tenuto da parte.': 'Puts a value kept aside on the stack.',
  'Tiene da parte il valore in cima.': 'Keeps the value on top aside.',
  'Prende l’indirizzo della cima dello stack.': 'Takes the address of the top of the stack.',
  'Sposta la cima dello stack.': 'Moves the top of the stack.',
  'Mette sulla pila la distanza di {0} dall’inizio del riquadro.':
    'Puts on the stack the distance of {0} from the beginning of the frame.',
  'Mette sulla pila l’indirizzo del testo, che sta fra i dati del programma.':
    'Puts on the stack the address of the text, which is among the data of the program.',
  'Mette sulla pila l’indirizzo dell’oggetto.': 'Puts the address of the object on the stack.',
  'Legge dalla memoria {0}{1}.': 'Reads from memory {0}{1}.',
  ' all’indirizzo in cima alla pila': ' at the address on top of the stack',
  'Scrive in memoria {0}{1}.': 'Writes to memory {0}{1}.',
  ' all’indirizzo indicato': ' at the address shown',
  numeri: 'numbers',
  'Calcola il resto della divisione fra {0}.': 'Computes the remainder of the division between {0}.',
  'Sposta i bit a sinistra: con 2 posti moltiplica per 4, con 3 per 8.':
    'Shifts the bits left: 2 places multiply by 4, 3 places by 8.',
  'Sposta i bit a destra.': 'Shifts the bits right.',
  'Lascia 1 se il valore è zero, 0 altrimenti: inverte vero e falso.':
    'Leaves 1 if the value is zero, 0 otherwise: it swaps true and false.',
  'Confronta {0}: lascia 1 se il primo è {1}, 0 altrimenti.':
    'Compares {0}: leaves 1 if the first is {1}, 0 otherwise.',
  'Converte il valore da un tipo all’altro.': 'Converts the value from one type to the other.',
  'Calcola la funzione con un’istruzione sola.': 'Computes the function with a single instruction.',
  'Apre un blocco: un salto può uscirne.': 'Opens a block: a jump can leave it.',
  'Apre un ciclo: un salto può tornare qui.': 'Opens a loop: a jump can come back here.',
  'Chiude il blocco.': 'Closes the block.',
  'Esegue il blocco se il valore in cima non è zero.': 'Runs the block if the value on top is not zero.',
  'L’altra strada.': 'The other way.',
  'Salta fuori dal blocco, o torna all’inizio del ciclo, se il valore in cima non è zero.':
    'Jumps out of the block, or back to the start of the loop, if the value on top is not zero.',
  'Salta all’inizio del ciclo o fuori dal blocco.': 'Jumps to the start of the loop or out of the block.',
  'Chiama la funzione: gli argomenti lasciano la pila e il risultato prende il loro posto.':
    'Calls the function: the arguments leave the stack and the result takes their place.',
  'Chiama la funzione il cui indirizzo è in cima alla pila.':
    'Calls the function whose address is on top of the stack.',
  'Termina la funzione.': 'Ends the function.',
  'Sceglie uno fra due valori secondo la condizione, senza saltare.':
    'Chooses one of two values according to the condition, without jumping.',
  'Copia o riempie un tratto di memoria.': 'Copies or fills a stretch of memory.',
  'Riguarda la memoria del programma.': 'Concerns the memory of the program.',
  'Serve alle eccezioni: se qualcosa le lancia, il controllo passa da qui.':
    'Serves exceptions: if something throws one, control passes from here.',
  'Un punto a cui il programma non può arrivare.': 'A point that the program cannot reach.',
  'Cerca il nome nell’ambiente, poi in quelli che lo contengono, e mette sulla pila il suo vettore.':
    'Looks for the name in the environment, then in those that contain it, and puts its vector on the stack.',
  'Lega al nome il vettore in cima alla pila.': 'Binds the vector on top of the stack to the name.',
  'Controlla che la funzione sia ancora quella di R: se lo script l’ha ridefinita, usa quella dello script.':
    'Checks that the function is still the one of R: if the script has redefined it, uses that of the script.',
  'Prende una funzione interna di R, scritta in C.': 'Takes an internal function of R, written in C.',
  'Cerca la funzione con quel nome.': 'Looks for the function with that name.',
  'Controlla che sia una funzione.': 'Checks that it is a function.',
  'Prepara l’argomento senza calcolarlo: R lo farà quando la funzione lo usa.':
    'Prepares the argument without computing it: R will do so when the function uses it.',
  'Aggiunge il valore agli argomenti della chiamata.': 'Adds the value to the arguments of the call.',
  'Dà un nome all’argomento.': 'Gives the argument a name.',
  'Prepara gli argomenti della chiamata.': 'Prepares the arguments of the call.',
  'Chiama la funzione: al posto degli argomenti resta il risultato.':
    'Calls the function: the result stays in place of the arguments.',
  'Chiama una funzione scritta in C.': 'Calls a function written in C.',
  'Crea la funzione, con l’ambiente in cui è nata.':
    'Creates the function, with the environment where it was born.',
  '{0} i due vettori in cima, elemento per elemento.': '{0} the two vectors on top, element by element.',
  'Calcola la funzione per ogni elemento.': 'Computes the function for every element.',
  'Confronta i due vettori elemento per elemento: il risultato è un vettore logico.':
    'Compares the two vectors element by element: the result is a logical vector.',
  'Combina i valori logici, elemento per elemento.': 'Combines the logical values, element by element.',
  'Valuta una delle due condizioni: la seconda si guarda soltanto se serve.':
    'Evaluates one of the two conditions: the second is looked at only if needed.',
  'Controlla se il vettore appartiene a una classe con regole proprie per le parentesi.':
    'Checks whether the vector belongs to a class with rules of its own for brackets.',
  'Prende gli elementi indicati.': 'Takes the elements shown.',
  'Prende l’elemento con quel nome.': 'Takes the element with that name.',
  'Scrive l’elemento con quel nome.': 'Writes the element with that name.',
  'Prende il vettore da modificare: se ha più di un nome R ne fa prima una copia.':
    'Takes the vector to change: if it has more than one name R makes a copy first.',
  'Scrive i nuovi elementi nel vettore.': 'Writes the new elements in the vector.',
  'Lega di nuovo il nome al vettore modificato.': 'Binds the name again to the changed vector.',
  'Chiama la funzione che modifica una parte dell’oggetto.':
    'Calls the function that changes a part of the object.',
  'Prepara il ciclo sulla sequenza in cima alla pila.':
    'Prepares the loop over the sequence on top of the stack.',
  'Prende il prossimo elemento; quando sono finiti esce dal ciclo.':
    'Takes the next element; when they are finished it leaves the loop.',
  'Il ciclo è finito.': 'The loop is over.',
  'Riguarda l’andamento del ciclo.': 'Concerns the course of the loop.',
  'Se la condizione è FALSE salta oltre il blocco.': 'If the condition is FALSE it jumps past the block.',
  'Continua da un altro punto.': 'Continues from another point.',
  'Salta al caso che corrisponde.': 'Jumps to the case that matches.',
  'Crea la sequenza fra i due estremi.': 'Creates the sequence between the two ends.',
  'Crea la sequenza degli indici.': 'Creates the sequence of the indices.',
  'Controlla il tipo del vettore.': 'Checks the type of the vector.',
  'Restituisce il valore in cima.': 'Returns the value on top.',
  'Decide se il risultato va mostrato.': 'Decides whether the result is to be shown.',
  'Sistema i valori della pila.': 'Arranges the values of the stack.',
  'Un’istruzione di servizio.': 'A service instruction.',
  'Bytecode di Python': 'Python bytecode',
  'Prima di partire l’interprete traduce il programma in queste istruzioni e poi le esegue una alla volta: ciascuna richiede molte istruzioni del processore.':
    'Before starting, the interpreter translates the program into these instructions and then runs them one at a time: each one takes many instructions of the processor.',
  'Bytecode della macchina virtuale Java': 'Java virtual machine bytecode',
  'javac traduce il programma in queste istruzioni, uguali su ogni computer. La macchina virtuale le esegue e, quando un tratto si ripete spesso, le trasforma in istruzioni del processore.':
    'javac translates the program into these instructions, the same on every computer. The virtual machine runs them and, when a stretch is repeated often, turns them into instructions of the processor.',
  'Istruzioni WebAssembly': 'WebAssembly instructions',
  'Il compilatore ha trasformato la riga in queste istruzioni, che il browser traduce per il processore. Su un computer la stessa riga diventerebbe istruzioni x86-64 o ARM, con le stesse letture, gli stessi calcoli e le stesse scritture.':
    'The compiler has turned the line into these instructions, which the browser translates for the processor. On a computer the same line would become x86-64 or ARM instructions, with the same reads, the same calculations and the same writes.',
  'Bytecode di R': 'R bytecode',
  'R traduce in queste istruzioni i cicli e le funzioni usate più di una volta; un’istruzione isolata la esegue seguendo direttamente la sua struttura, con gli stessi passaggi.':
    'R translates into these instructions the loops and the functions used more than once; it runs a single instruction by following its structure directly, with the same steps.',
  'Codice macchina': 'Machine code',
  'Questi sono i byte che stanno nella RAM e che la CPU riceve durante Fetch. Decode li divide nei campi e riconosce operazione e operandi.':
    'These are the bytes that sit in RAM and that the CPU receives during Fetch. Decode splits them into fields and recognizes operation and operands.',
  // lab/lens/files.mjs
  'Il programma è finito e il file era ancora aperto.': 'The program has ended and the file was still open.',
  ' La libreria consegna ciò che restava nel buffer.': ' The library hands over what was left in the buffer.',
  'La funzione è terminata e il file si chiude con lei.':
    'The function has ended and the file closes with it.',
  'Il blocco with è finito e il file si chiude.': 'The with block has ended and the file closes.',
  'Il blocco try è finito e il file si chiude.': 'The try block has ended and the file closes.',
  'La variabile non esiste più e il file si chiude.': 'The variable no longer exists and the file closes.',
  // lab/lens/lens.mjs
  'Registri, memoria e schermo a ogni fase.': 'Registers, memory and screen at every phase.',
  'Leggi la lezione': 'Read the lesson',
  // lab/lens/levels.mjs
  'il valore di ': 'the value of ',
  'il nome ': 'the name ',
  'il nuovo oggetto {0}': 'the new object {0}',
  '{0}, copiato in uno spazio più grande': '{0}, copied into a larger space',
  'un oggetto': 'an object',
  'tabella dei nomi': 'table of the names',
  'numeri piccoli e costanti': 'small numbers and constants',
  'heap, blocco {0}': 'heap, block {0}',
  // lab/lens/menu.mjs
  Programma: 'Program',
  Disegno: 'Drawing',
  'I nomi, gli oggetti e i loro valori.': 'The names, the objects and their values.',
  Perché: 'Why',
  'Il motivo di ciò che accade in questa fase.': 'The reason for what happens in this phase.',
  Lavoro: 'Work',
  'Righe e operazioni contate fin qui.': 'Lines and operations counted so far.',
  'Le istruzioni in cui si trasforma la riga.': 'The instructions into which the line is turned.',
  'Un valore così come sta in memoria.': 'A value as it sits in memory.',
  Nucleo: 'Core',
  'I reparti del nucleo che lavorano adesso.': 'The units of the core at work now.',
  'Dove vengono trovati i dati, livello per livello.': 'Where the data are found, level by level.',
  'Il banco, la riga e la colonna dell’ultimo dato.': 'The bank, the row and the column of the last value.',
  Sistema: 'System',
  'Che cosa il programma chiede al kernel.': 'What the program asks the kernel.',
  Dispositivi: 'Devices',
  'La strada di un file fra il disco e la RAM.': 'The path of a file between disk and RAM.',
  'Dalle lettere ai punti luminosi.': 'From letters to lit dots.',
  'Dal tasto premuto al carattere.': 'From the key pressed to the character.',
  Calcolatore: 'Computer',
  'Scheda madre': 'Motherboard',
  'Tutto il calcolatore al lavoro.': 'The whole computer at work.',
  Corrente: 'Power',
  'Dalla presa ai nuclei.': 'From the socket to the cores.',
  Tempi: 'Timings',
  'Quanto dura ogni cosa.': 'How long each thing takes.',
  Accensione: 'Start-up',
  'Dal pulsante al tuo programma.': 'From the button to your program.',
  'Viste: ': 'Views: ',
  'Dove guardare': 'Where to look',
  'In questo passaggio succede qualcosa': 'Something happens here in this step',
  // lab/lens/road.mjs
  'Interprete Python': 'Python interpreter',
  'Interprete R': 'R interpreter',
  Compilatore: 'Compiler',
  Eseguibile: 'Executable',
  Assemblatore: 'Assembler',
  'prima dell’esecuzione, una volta sola': 'before the program runs, once only',
  'durante l’esecuzione': 'while the program runs',
  '{0} ha preso la riga {1} di {2}, l’ha interpretata e l’ha eseguita.':
    '{0} took line {1} of {2}, worked out what it means and carried it out.',
  '{0} comincerà dalla prima riga dello script.': '{0} will start from the first line of the script.',
  'Il testo è stato tradotto tutto prima della partenza: ora vengono eseguite le istruzioni della riga {0}.':
    'The whole text was translated before the start: now the instructions of line {0} are run.',
  'Il testo è già stato tradotto tutto. L’esecuzione comincia da {0}.':
    'The whole text has already been translated. The run starts from {0}.',
  ', una riga alla volta': ', one line at a time',
  'all’inizio': 'at the beginning',
  'riga {0} di {1}': 'line {0} of {1}',
  ' righe': ' lines',
  ', nessuna eseguita': ', none run yet',
  'legge il testo': 'reads the text',
  'ne controlla la forma': 'checks its form',
  pronto: 'ready',
  'legge la riga': 'reads the line',
  'la interpreta': 'works out its meaning',
  'la esegue': 'carries it out',
  'riga eseguita': 'line done',
  Effetto: 'Effect',
  'ancora nessuno': 'none yet',
  Sorgente: 'Source',
  'legge tutto il testo': 'reads the whole text',
  'lo traduce': 'translates it',
  'lavoro finito': 'work finished',
  'in preparazione': 'being prepared',
  'si parte da ': 'it starts from ',
  'in attesa': 'waiting',
  'le riceve': 'receives them',
  'le esegue': 'runs them',
  // lab/lens/system.mjs
  tastiera: 'keyboard',
  memoria: 'memory',
  processi: 'processes',
  'pronto a partire': 'ready to start',
  'processo chiuso': 'process closed',
  'non ancora partito': 'not started yet',
  'gestore della memoria': 'memory manager',
  'non interviene': 'does not step in',
  ', segnale ': ', signal ',
  'modalità utente': 'user mode',
  'modalità kernel': 'kernel mode',
  'modalità utente: funzioni in corso': 'user mode: functions in progress',
  'un’altra chiamata': 'one more call',
  'altre {0} chiamate': '{0} more calls',
  tolta: 'removed',
  'qui nasce': 'born here',
  'la riceve': 'receives it',
  'la raccoglie': 'catches it',
  // lab/lens/views/bits.mjs
  'risultato del passaggio': 'result of the step',
  'Qui compare come sta in memoria un valore del programma: un numero, un carattere, un testo. Per ora non ce n’è nessuno.':
    'Here you see how a value of the program sits in memory: a number, a character, a text. For now there is none.',
  'Mostra ': 'Show ',
  'Valore da osservare': 'Value to observe',
  'segui il programma': 'follow the program',
  'registro a 64 bit': '64-bit register',
  spazio: 'space',
  tabulazione: 'tab',
  Carattere: 'Character',
  Numero: 'Number',
  'Byte in UTF-8': 'Bytes in UTF-8',
  invisibile: 'invisible',
  Esadecimale: 'Hexadecimal',
  'Cifre binarie': 'Binary digits',
  'Le cifre sono quelle del numero senza segno: il segno è conservato a parte.':
    'The digits are those of the number without its sign: the sign is stored separately.',
  'Byte in memoria': 'Bytes in memory',
  'In memoria i byte cominciano dal meno significativo: è l’ordine detto little endian.':
    'In memory the bytes start from the least significant one: this order is called little endian.',
  'Con segno': 'Signed',
  'Senza segno': 'Unsigned',
  'Come testo': 'As text',
  'Il primo bit è 1: letto con segno il numero è negativo, letto senza segno è molto grande. I bit sono gli stessi: la scelta spetta alle istruzioni, per esempio {0}.':
    'The first bit is 1: read as signed the number is negative, read as unsigned it is very large. The bits are the same: the choice is up to the instructions, for example {0}.',
  // lab/lens/views/instructions.mjs
  'Preparo le istruzioni del programma…': 'Preparing the instructions of the program…',
  'Le istruzioni non sono disponibili: ': 'The instructions are not available: ',
  'Premi Passo: qui compaiono le istruzioni della riga eseguita.':
    'Press Step: the instructions of the line just run appear here.',
  'Prossima riga: ': 'Next line: ',
  'diventa un’istruzione': 'becomes one instruction',
  'diventa {0} istruzioni': 'becomes {0} instructions',
  'L’inizio di una funzione non produce istruzioni proprie: il riquadro lo prepara l’istruzione che chiama.':
    'The beginning of a function produces no instructions of its own: its frame is prepared by the calling instruction.',
  'Questa riga non produce istruzioni proprie.': 'This line produces no instructions of its own.',
  'In ': 'In ',
  'Altre {0} istruzioni non sono mostrate.': '{0} more instructions are not shown.',
  ' {0} dall’indirizzo 0x{1}': ' {0} from address 0x{1}',
  'occupa un byte': 'takes one byte',
  'occupa {0} byte': 'takes {0} bytes',
  // lab/lens/views/memory.mjs
  'I livelli della memoria': 'The levels of the memory',
  'scrive ': 'writes ',
  'legge ': 'reads ',
  'Qui si vede dove vengono trovati i dati che il programma legge e scrive. Premi Passo o Al rallentatore.':
    'Here you see where the data that the program reads and writes are found. Press Step or Slow motion.',
  'Questo passaggio non legge e non scrive variabili del programma.':
    'This step does not read or write variables of the program.',
  'Altri {0} accessi non sono elencati.': '{0} more accesses are not listed.',
  '{0}{1} e {2} di attesa, in media {3} per accesso. Senza cache sarebbero {4} ogni volta.':
    '{0}{1} and {2} of waiting, on average {3} for each access. Without caches they would be {4} every time.',
  'Dal passaggio {0}, ': 'From step {0}, ',
  'Fin qui ': 'So far ',
  'un accesso': 'one access',
  accessi: 'accesses',
  'Un blocco modificato è tornato nella RAM uscendo dalla cache.':
    'One modified block went back to RAM on leaving the cache.',
  '{0} blocchi modificati sono tornati nella RAM uscendo dalla cache.':
    '{0} modified blocks went back to RAM on leaving the cache.',
  'Il funzionamento è quello di un processore reale, con cache in miniatura perché anche un programma breve le riempia: {0}. In un processore attuale L1 ne contiene centinaia, L2 decine di migliaia, L3 centinaia di migliaia.{1}':
    'It works like a real processor, with miniature caches so that even a short program fills them: {0}. In a current processor L1 holds hundreds of them, L2 tens of thousands, L3 hundreds of thousands.{1}',
  '{0} blocchi in {1}': '{0} blocks in {1}',
  ' Python non mostra gli indirizzi: qui gli oggetti stanno uno dopo l’altro nell’ordine in cui nascono, con le dimensioni che hanno in CPython, dove ogni numero è un oggetto a parte.':
    ' Python does not show addresses: here the objects stand one after the other in the order in which they are born, with the sizes they have in CPython, where every number is a separate object.',
  ' Java non mostra gli indirizzi: qui gli oggetti stanno uno dopo l’altro nell’ordine in cui nascono, con le dimensioni che hanno in HotSpot.':
    ' Java does not show addresses: here the objects stand one after the other in the order in which they are born, with the sizes they have in HotSpot.',
  ' R non mostra gli indirizzi: qui i vettori stanno uno dopo l’altro nell’ordine in cui nascono, con le dimensioni che hanno in memoria.':
    ' R does not show addresses: here the vectors stand one after the other in the order in which they are born, with the sizes they have in memory.',
  // lab/lens/views/system.mjs
  'Un’eccezione del linguaggio': 'An exception of the language',
  'Più chiamate di sistema': 'Several system calls',
  'Una chiamata di sistema': 'A system call',
  'Il sistema operativo': 'The operating system',
  'Chiamate di sistema fin qui: {0}. Le righe sono scritte come le elenca strace su Linux, con un processore {1}; nel laboratorio il ruolo del kernel è svolto dal browser.':
    'System calls so far: {0}. The lines are written as strace lists them on Linux, on {1}; in the laboratory the browser plays the part of the kernel.',
  // lab/lens/views/why.mjs
  'Premi Passo o Al rallentatore: qui compare il motivo di ciò che accade a ogni fase.':
    'Press Step or Slow motion: the reason for what happens at each phase appears here.',
  // lab/lens/views/work.mjs
  passaggi: 'steps',
  'Qui si contano le righe eseguite, i calcoli, le letture e le scritture. Il conto parte dal primo passaggio.':
    'Here the lines run, the calculations, the reads and the writes are counted. The count starts from the first step.',
  'Il lavoro fatto fin qui': 'The work done so far',
  '{0}{1} su {2}{3}{4}.': '{0}{1} on {2}{3}{4}.',
  'un’istruzione': 'one instruction',
  'un passaggio': 'one step',
  'righe diverse': 'different lines',
  ', {0} di funzione': ', {0} of functions',
  'una chiamata': 'one call',
  chiamate: 'calls',
  ', fino a {0} riquadri nello stack': ', up to {0} frames on the stack',
  'Righe eseguite più volte': 'Lines run more than once',
  'una volta': 'once',
  volte: 'times',
  'Il tempo di un programma dipende soprattutto dalle righe ripetute più volte: è lì che conviene cercare un modo più breve.':
    'The time a program takes depends above all on the lines repeated most often: that is where a shorter way is worth looking for.',
  // lab/lens/why.mjs
  'Il prossimo elemento': 'The next element',
  'Il ciclo chiede un elemento a un iteratore, un oggetto che ricorda a che punto è arrivato. Gli elementi non vengono copiati: il nome del ciclo indica ogni volta un oggetto diverso.':
    'The loop asks an iterator for an element: an object that remembers how far it has got. The elements are not copied: the name of the loop points to a different object each time.',
  'Il ciclo tiene il conto della posizione e prende l’elemento che si trova lì. Gli elementi sono uno accanto all’altro, quindi il successivo è spesso già arrivato nella cache insieme al precedente.':
    'The loop keeps count of the position and takes the element that is there. The elements stand side by side, so the next one has often already reached the cache together with the previous one.',
  'Trovare una chiave': 'Finding a key',
  'Le chiavi stanno in un albero ordinato: a ogni confronto si scarta circa metà di quelle rimaste.':
    'The keys are in an ordered tree: each comparison discards about half of those left.',
  'Dalla chiave si calcola un numero, l’hash, che indica dove cercare. Per questo trovare una voce richiede quasi lo stesso tempo in una raccolta piccola e in una grande.':
    'From the key a number is computed, the hash, which says where to look. This is why finding an entry takes almost the same time in a small collection and in a large one.',
  'Indirizzo di un elemento': 'Address of an element',
  'Gli elementi sono uno accanto all’altro. L’indirizzo si calcola: inizio + {0} × {1} = {2}. Una sola lettura basta, qualunque sia la posizione.':
    'The elements stand side by side. The address is computed: start + {0} × {1} = {2}. A single read is enough, whatever the position.',
  dimensione: 'size',
  'La macchina virtuale controlla che {0} sia minore della lunghezza, poi calcola l’indirizzo: inizio + {1} × dimensione di un elemento. Una sola lettura basta, qualunque sia la posizione.':
    'The virtual machine checks that {0} is less than the length, then computes the address: start + {1} × size of one element. A single read is enough, whatever the position.',
  'Una lista conserva i riferimenti uno accanto all’altro, otto byte ciascuno su un computer a 64 bit. L’elemento {0} si trova con un calcolo, inizio + {1} × 8, senza scorrere gli altri.':
    'A list keeps its references side by side, eight bytes each on a 64-bit computer. Element {0} is found with a calculation, start + {1} × 8, without going through the others.',
  'Un vettore di R è un solo blocco di memoria con gli elementi uno accanto all’altro: la posizione si trova con un calcolo, senza scorrere gli altri.':
    'A vector of R is a single block of memory with its elements side by side: the position is found with a calculation, without going through the others.',
  'Un campo dell’oggetto': 'A field of the object',
  'Gli attributi di un oggetto stanno in una sua tabella: l’interprete cerca il nome lì, poi nella classe.':
    'The attributes of an object are in a table of its own: the interpreter looks for the name there, then in the class.',
  'I campi di un oggetto hanno una posizione fissa rispetto al suo inizio: leggere un campo significa sommare quella distanza all’indirizzo dell’oggetto.':
    'The fields of an object have a fixed position with respect to its beginning: reading a field means adding that distance to the address of the object.',
  'Un oggetto al suo posto': 'An object in its place',
  '{0} si trova all’indirizzo {1}. Il programma parte da lì per raggiungere le sue parti: l’oggetto resta dov’è e nessuna copia viene fatta.':
    '{0} is at the address {1}. The program starts from there to reach its parts: the object stays where it is and no copy is made.',
  'Dalla RAM al processore': 'From RAM to the processor',
  '{0} occupa {1} all’indirizzo {2}. Il processore ne riceve una copia in un registro e la variabile resta com’è: il calcolo avviene sulla copia.':
    '{0} takes {1} at the address {2}. The processor receives a copy of it in a register and the variable stays as it is: the calculation is done on the copy.',
  'Il processore riceve in un registro una copia di ciò che gli serve e la variabile resta com’è: il calcolo avviene sulla copia.':
    'The processor receives in a register a copy of what it needs and the variable stays as it is: the calculation is done on the copy.',
  'Un riferimento': 'A reference',
  'La variabile contiene la posizione dell’oggetto nello heap. Leggerla copia questo riferimento, un numero di pochi byte: l’oggetto resta dov’è.':
    'The variable holds the position of the object in the heap. Reading it copies this reference, a number of a few bytes: the object stays where it is.',
  'Dalla variabile alla pila': 'From the variable to the stack',
  'Il valore viene copiato dalla variabile alla pila di calcolo, dove le istruzioni della macchina virtuale prendono i loro operandi. La variabile resta com’è.':
    'The value is copied from the variable to the operand stack, where the instructions of the virtual machine take their operands. The variable stays as it is.',
  'Cercare un nome': 'Looking for a name',
  'R cerca il nome nell’ambiente della funzione e, se non c’è, in quello in cui la funzione è stata scritta. Trova il vettore e ne usa l’indirizzo: nessun elemento viene copiato.':
    'R looks for the name in the environment of the function and, if it is not there, in the one where the function was written. It finds the vector and uses its address: no element is copied.',
  'R cerca il nome nell’ambiente globale e trova il vettore a cui è legato. Leggere un vettore lungo costa quanto leggerne uno corto, perché nessun elemento viene copiato.':
    'R looks for the name in the global environment and finds the vector it is bound to. Reading a long vector costs as much as reading a short one, because no element is copied.',
  'Le variabili di una funzione hanno un posto numerato, che si raggiunge subito. Un nome che non è della funzione si cerca nella tabella del file, poi fra quelli predefiniti.':
    'The variables of a function have a numbered place, which is reached at once. A name that does not belong to the function is looked up in the table of the file, then among the predefined ones.',
  'I nomi del file stanno in una tabella. L’interprete vi cerca il nome e trova l’indirizzo dell’oggetto: il valore resta dov’è.':
    'The names of the file are in a table. The interpreter looks the name up and finds the address of the object: the value stays where it is.',
  'Un’istruzione per molti elementi': 'One instruction for many elements',
  'Il ciclo sugli elementi esiste, ma lo esegue codice già tradotto per il processore: per questo un’operazione su un vettore è molto più veloce di un for scritto in R.':
    'The loop over the elements exists, but it is run by code already translated for the processor: this is why an operation on a vector is much faster than a for written in R.',
  'Un vettore logico come filtro': 'A logical vector as a filter',
  'R percorre i due vettori insieme e copia in un vettore nuovo gli elementi che corrispondono a TRUE. L’originale resta com’è, e servono memoria e tempo per la copia.':
    'R goes through the two vectors together and copies into a new vector the elements that correspond to TRUE. The original stays as it is, and the copy takes memory and time.',
  'La fine del ciclo': 'The end of the loop',
  'Non c’è un altro elemento: il salto all’indietro questa volta non avviene e l’esecuzione prosegue con l’istruzione che segue.':
    'There is no other element: this time the jump back does not happen and the run goes on with the instruction that follows.',
  'Il valore da restituire': 'The value to return',
  'Il risultato viene messo in un registro stabilito, rax su x86-64: chi ha chiamato lo cercherà lì.':
    'The result is put in an agreed register, rax on x86-64: the caller will look for it there.',
  'Il risultato resta in cima alla pila di calcolo: chi ha chiamato lo troverà lì.':
    'The result stays on top of the operand stack: the caller will find it there.',
  'Un salto': 'A jump',
  'La riga diventa un solo salto: nel contatore di programma viene scritto l’indirizzo del punto da cui proseguire.':
    'The line becomes a single jump: the address of the point to continue from is written in the program counter.',
  'Nessuna variabile cambia': 'No variable changes',
  'Le istruzioni della riga sono state eseguite. Il loro effetto non riguarda le variabili del programma, che conservano i valori di prima.':
    'The instructions of the line have been run. Their effect does not concern the variables of the program, which keep their previous values.',
  'Una decisione': 'A decision',
  'Il processore confronta due numeri facendone la differenza e segna l’esito nei flag. Poi un salto condizionato li legge e sceglie l’indirizzo della prossima istruzione: è così che un programma prende strade diverse.':
    'The processor compares two numbers by subtracting them and records the outcome in the flags. Then a conditional jump reads them and chooses the address of the next instruction: this is how a program takes different paths.',
  'Una chiamata in mezzo alla riga': 'A call in the middle of the line',
  'La riga resta a metà: ciò che ha già calcolato aspetta in memoria finché la funzione non restituisce il suo valore.':
    'The line stays half done: what it has already computed waits in memory until the function returns its value.',
  'Un testo nuovo': 'A new text',
  'Un testo non si allunga sul posto: ne nasce uno nuovo, in cui vengono copiati i caratteri di entrambi. Unire testi molte volte in un ciclo ripete ogni volta la copia.':
    'A text does not grow in place: a new one is created, into which the characters of both are copied. Joining texts many times in a loop repeats the copy every time.',
  'L’indirizzo di una variabile': 'The address of a variable',
  'L’indirizzo si calcola senza leggere la variabile: è la cima dello stack più una distanza fissa, decisa dal compilatore.':
    'The address is computed without reading the variable: it is the top of the stack plus a fixed distance, decided by the compiler.',
  'Una funzione già pronta': 'A ready-made function',
  'È codice della libreria, quasi sempre scritto in C e già tradotto per il processore: l’interprete lo chiama, aspetta e riceve il risultato.':
    'It is code of the library, almost always written in C and already translated for the processor: the interpreter calls it, waits and receives the result.',
  'È codice della libreria di Java, cioè bytecode: la macchina virtuale lo esegue e, se serve spesso, lo traduce in codice macchina.':
    'It is code of the Java library, that is bytecode: the virtual machine runs it and, if it is needed often, translates it into machine code.',
  'Il suo codice è già stato tradotto, insieme al programma o in una libreria: la chiamata è un salto a quell’indirizzo.':
    'Its code has already been translated, together with the program or in a library: the call is a jump to that address.',
  'Un calcolo con la virgola': 'A calculation with decimals',
  'Un numero a 64 bit ha 53 cifre binarie significative. Il processore calcola il risultato e lo arrotonda alla cifra più vicina che riesce a scrivere: l’ultima cifra può quindi differire da quella attesa.':
    'A 64-bit number has 53 significant binary digits. The processor computes the result and rounds it to the closest digit it can write: the last digit can therefore differ from the expected one.',
  'Una divisione fra interi': 'A division between integers',
  'La divisione fra interi produce quoziente e resto, due numeri interi. Il quoziente è il risultato della riga e la parte decimale non viene calcolata.':
    'Division between integers produces quotient and remainder, two whole numbers. The quotient is the result of the line and the decimal part is not computed.',
  'Un calcolo fra interi': 'A calculation between integers',
  'La ALU moltiplica i due numeri in un registro di grandezza fissa. Se il risultato non entra, le cifre binarie in più vanno perdute.':
    'The ALU multiplies the two numbers in a register of fixed size. If the result does not fit, the extra binary digits are lost.',
  'Un confronto': 'A comparison',
  'Per confrontare due numeri la ALU ne calcola la differenza: se è zero sono uguali, il segno dice quale è maggiore. Il risultato è vero o falso, cioè 1 o 0.':
    'To compare two numbers the ALU computes their difference: if it is zero they are equal, and the sign tells which one is greater. The result is true or false, that is 1 or 0.',
  'Con numeri piccoli basta una somma del processore; con numeri oltre 30 cifre binarie l’interprete calcola a pezzi, come si fa a mano con i riporti. Per questo un int di Python non trabocca mai.':
    'With small numbers one addition of the processor is enough; with numbers beyond 30 binary digits the interpreter computes in pieces, as you do by hand with carries. This is why an int of Python never overflows.',
  'La ALU combina i due numeri bit per bit, dal meno importante, portando il riporto alla cifra seguente. Il risultato occupa un registro.':
    'The ALU combines the two numbers bit by bit, from the least significant, passing the carry to the next digit. The result takes one register.',
  'Una funzione di R': 'A function of R',
  'Il codice della funzione è già in memoria: molte funzioni di base sono scritte in C o in Fortran e già tradotte per il processore.':
    'The code of the function is already in memory: many base functions are written in C or Fortran and already translated for the processor.',
  'Il calcolo': 'The calculation',
  'Gli operandi arrivano dalla memoria ai registri, la ALU calcola e il risultato resta in un registro finché un’istruzione non lo conserva.':
    'The operands arrive from memory to the registers, the ALU computes and the result stays in a register until an instruction stores it.',
  'La stessa funzione, un altro riquadro': 'The same function, another frame',
  'Nello stack ci sono {0} riquadri di {1}, ciascuno con le proprie variabili: per questo la stessa variabile può avere un valore diverso in ogni chiamata. Se la ricorsione non si ferma, lo spazio dello stack finisce.':
    'The stack holds {0} frames of {1}, each with its own variables: this is why the same variable can have a different value in each call. If the recursion does not stop, the space of the stack runs out.',
  'Un riquadro nello stack': 'A frame on the stack',
  'Per la chiamata nasce un ambiente, cioè una tabella di nomi. R ricorda anche il punto da cui è partita la chiamata, per tornarci con il risultato.':
    'For the call an environment is created, that is a table of names. R also remembers the point the call started from, to go back there with the result.',
  'Il riquadro contiene gli argomenti, le variabili della funzione e il punto a cui tornare. {0} Ora i riquadri sono {1}.':
    'The frame holds the arguments, the variables of the function and the point to return to. {0} There are now {1} frames.',
  'Argomenti e parametri indicano gli stessi oggetti: si copiano soltanto i riferimenti.':
    'Arguments and parameters point to the same objects: only the references are copied.',
  'Gli argomenti vengono copiati: ': 'The arguments are copied: ',
  'chi chiama vede le modifiche soltanto attraverso riferimenti e puntatori.':
    'the caller sees the changes only through references and pointers.',
  'per un oggetto si copia il riferimento, quindi il metodo può modificarlo.':
    'for an object the reference is copied, so the method can change it.',
  'Il riquadro sparisce': 'The frame disappears',
  'Il risultato torna a chi ha chiamato. L’ambiente della funzione si può liberare, a meno che qualcosa lo usi ancora, per esempio una funzione creata al suo interno.':
    'The result goes back to the caller. The environment of the function can be freed, unless something still uses it, for example a function created inside it.',
  'Il risultato passa a chi ha chiamato, di solito in un registro. Per togliere il riquadro basta spostare l’indirizzo della cima dello stack: i byte restano in memoria finché un’altra chiamata non li riscrive.':
    'The result passes to the caller, usually in a register. To remove the frame it is enough to move the address of the top of the stack: the bytes stay in memory until another call writes over them.',
  'Una definizione è un oggetto': 'A definition is an object',
  'Il corpo è già stato tradotto, ma nessuna sua istruzione viene eseguita ora. In memoria nasce un oggetto che lo contiene, e il nome indica quell’oggetto.':
    'The body has already been translated, but none of its instructions is run now. An object that contains it is created in memory, and the name points to that object.',
  'Memoria chiesta con new': 'Memory requested with new',
  'Il gestore dello heap cerca un blocco libero abbastanza grande, lo segna come occupato e ne restituisce l’indirizzo{0}. Resta occupato finché il programma non lo libera.':
    'The heap manager looks for a free block that is large enough, marks it as taken and returns its address{0}. It stays taken until the program frees it.',
  'I dati globali': 'Global data',
  'Lo spazio si trova fra i dati globali, fuori dallo stack e dallo heap: esiste dall’inizio alla fine del programma e parte da zero.':
    'The space is among the global data, outside the stack and the heap: it exists from the beginning to the end of the program and starts from zero.',
  'Un contenitore': 'A container',
  'La variabile, nello stack, contiene un indirizzo, il numero degli elementi e lo spazio disponibile. Gli elementi{0} stanno nello heap, in un blocco che il contenitore chiede e libera da sé.':
    'The variable, on the stack, holds an address, the number of elements and the space available. The elements{0} are in the heap, in a block that the container requests and frees by itself.',
  ', qui {0},': ', here {0},',
  'Lo spazio è nello stack, dentro il riquadro della funzione: era già riservato quando la funzione è cominciata.':
    'The space is on the stack, inside the frame of the function: it was already reserved when the function began.',
  'Un oggetto nello heap': 'An object in the heap',
  'Nello heap viene riservato un blocco per la lunghezza e {0}, uno accanto all’altro. Gli elementi partono da zero e ricevono poi i valori indicati; la variabile riceverà soltanto il riferimento.':
    'In the heap a block is reserved for the length and {0}, side by side. The elements start from zero and then receive the values given; the variable will receive only the reference.',
  'un elemento': 'one element',
  elementi: 'elements',
  'Nello heap viene riservato lo spazio per un’intestazione e i campi, tutti a zero, poi viene eseguito il costruttore. La variabile riceverà soltanto il riferimento.':
    'In the heap space is reserved for a header and the fields, all at zero, then the constructor is run. The variable will receive only the reference.',
  'Un vettore in memoria': 'A vector in memory',
  'R riserva un blocco: un’intestazione con tipo e lunghezza, poi {0} uno accanto all’altro{1}. Anche un valore singolo è un vettore, di lunghezza uno.':
    'R reserves a block: a header with type and length, then {0} side by side{1}. A single value is a vector too, of length one.',
  'gli elementi': 'the elements',
  ', otto byte ciascuno': ', eight bytes each',
  ', quattro byte ciascuno': ', four bytes each',
  'L’interprete riserva lo spazio per un’intestazione, con il tipo e il numero dei riferimenti, e per {0}. Quando nessuno lo indica più, lo spazio torna libero.':
    'The interpreter reserves space for a header, with the type and the number of references, and for {0}. When nobody points to it any more, the space becomes free again.',
  '{0}: gli elementi sono oggetti a parte': '{0}: the elements are separate objects',
  'un riferimento': 'one reference',
  'il contenuto': 'the content',
  'Un nome cancellato': 'A deleted name',
  'Il nome sparisce dall’ambiente. Il vettore che indicava resta in memoria soltanto se un altro nome lo usa.':
    'The name disappears from the environment. The vector it pointed to stays in memory only if another name uses it.',
  'Il nome sparisce dalla tabella dei nomi: succede con del e alla fine di un blocco except. L’oggetto che indicava resta in memoria soltanto se qualcun altro lo usa.':
    'The name disappears from the table of names: it happens with del and at the end of an except block. The object it pointed to stays in memory only if someone else uses it.',
  'La fine del blocco': 'The end of the block',
  'Le variabili valgono fino alla parentesi che chiude il loro blocco. Il loro posto nello stack potrà servire ad altre.':
    'Variables are valid up to the brace that closes their block. Their place on the stack may serve others.',
  'Un blocco più grande': 'A larger block',
  'Gli elementi devono restare uno accanto all’altro e dopo l’ultimo non c’era posto. Il contenitore ha chiesto un blocco più grande, ha copiato tutto e ha liberato il vecchio: succede di rado, perché lo spazio cresce ogni volta di molto.':
    'The elements must stay side by side and there was no room after the last one. The container requested a larger block, copied everything and freed the old one: it happens rarely, because the space grows by a lot each time.',
  'L’oggetto cambia sul posto': 'The object changes in place',
  'Il vettore ha un solo nome, quindi R lo modifica senza copiarlo. Con due nomi ne avrebbe fatta prima una copia, e l’altro sarebbe rimasto com’era.':
    'The vector has a single name, so R changes it without copying it. With two names it would have made a copy first, and the other would have stayed as it was.',
  'Il nuovo elemento viene scritto all’indirizzo {0}, in un posto del blocco che era ancora libero.':
    'The new element is written at the address {0}, in a place of the block that was still free.',
  'Il nuovo valore viene scritto all’indirizzo {0}, al posto di quello che c’era. Chiunque conosca questo indirizzo vede il cambiamento.':
    'The new value is written at the address {0}, in place of the one that was there. Whoever knows this address sees the change.',
  'Il nuovo valore prende il posto del vecchio dentro l’oggetto{0}.':
    'The new value takes the place of the old one inside the object{0}.',
  ', che qui ha {0} nomi: tutti vedono il cambiamento, perché l’oggetto è uno solo':
    ', which has {0} names here: they all see the change, because there is only one object',
  '. Se un altro nome indicasse lo stesso oggetto, vedrebbe lo stesso cambiamento':
    '. If another name pointed to the same object, it would see the same change',
  'Un indirizzo in una variabile': 'An address in a variable',
  'Un puntatore è un numero come gli altri: l’indirizzo di un byte. Nel laboratorio occupa 4 byte, in un programma a 64 bit 8. Copiarlo non copia ciò che si trova a quell’indirizzo.':
    'A pointer is a number like any other: the address of a byte. In the laboratory it takes 4 bytes, in a 64-bit program 8. Copying it does not copy what is at that address.',
  'Un altro nome': 'Another name',
  'Un riferimento è un altro nome della stessa variabile: scrivere in uno significa scrivere nell’altra.':
    'A reference is another name for the same variable: writing in one means writing in the other.',
  'Una scrittura in memoria': 'A write to memory',
  'Il valore passa dal registro alla RAM: {0} a partire dall’indirizzo {1}. {2}':
    'The value goes from the register to RAM: {0} starting from the address {1}. {2}',
  'Quello che c’era prima va perduto.': 'What was there before is lost.',
  'Il posto era già riservato nel riquadro della funzione.':
    'The place was already reserved in the frame of the function.',
  'Una variabile nello stack': 'A variable on the stack',
  'Il suo posto si trova nel riquadro della funzione, a una distanza fissa dall’inizio: il compilatore l’ha decisa prima dell’esecuzione.':
    'Its place is in the frame of the function, at a fixed distance from the beginning: the compiler decided it before the run.',
  'Il valore passa dal registro alla RAM, nel posto della variabile o del campo. Quello che c’era prima va perduto.':
    'The value goes from the register to RAM, in the place of the variable or of the field. What was there before is lost.',
  'Nessun oggetto': 'No object',
  'null significa che la variabile non porta a nessun oggetto. Usarla come se ne avesse uno produce una NullPointerException.':
    'null means that the variable leads to no object. Using it as if it had one produces a NullPointerException.',
  'Anche una String è un oggetto nello heap e la variabile ne contiene la posizione. Il testo non può cambiare, quindi due variabili possono condividerlo senza rischi.':
    'A String is also an object in the heap and the variable holds its position. The text cannot change, so two variables can share it without risk.',
  'La variabile contiene la posizione dell’oggetto nello heap, pochi byte qualunque sia la sua grandezza.':
    'The variable holds the position of the object in the heap, a few bytes whatever its size.',
  'Due variabili, un oggetto': 'Two variables, one object',
  'La variabile riceve un riferimento': 'The variable receives a reference',
  'Si copia il riferimento e l’oggetto resta uno solo: una modifica fatta attraverso una variabile si vede anche dall’altra.':
    'The reference is copied and the object stays one: a change made through one variable is also seen from the other.',
  'Nella variabile entra la posizione dell’oggetto nello heap, pochi byte qualunque sia la sua grandezza.':
    'The position of the object in the heap goes into the variable, a few bytes whatever its size.',
  'Una copia del valore': 'A copy of the value',
  'La variabile contiene direttamente il valore{0}. Assegnarla a un’altra ne fa una copia: da quel momento le due sono indipendenti.':
    'The variable holds the value directly{0}. Assigning it to another makes a copy: from that moment the two are independent.',
  'Due nomi, un vettore': 'Two names, one vector',
  'R lega il secondo nome allo stesso vettore senza copiarlo. La copia avverrà quando uno dei due nomi servirà a modificarlo.':
    'R binds the second name to the same vector without copying it. The copy will be made when one of the two names is used to change it.',
  'Un nome per un vettore': 'A name for a vector',
  'L’assegnazione scrive una voce nella tabella dei nomi: il nome indica il vettore appena calcolato. Se prima ne indicava un altro, quello resta in memoria finché serve a qualcuno.':
    'Assignment writes an entry in the table of names: the name points to the vector just computed. If it pointed to another one before, that one stays in memory as long as someone needs it.',
  'Due nomi, un oggetto': 'Two names, one object',
  'In Python assegnare significa far indicare a un nome un oggetto. Qui l’oggetto ha già un altro nome: non viene copiato, e una sua modifica si vedrà da entrambi.':
    'In Python to assign means to make a name point to an object. Here the object already has another name: it is not copied, and a change to it will be seen from both.',
  'Un nome per un oggetto': 'A name for an object',
  'In Python assegnare significa scrivere, nella tabella dei nomi, l’indirizzo di un oggetto. Il valore precedente non viene modificato: il nome smette di indicarlo.':
    'In Python to assign means to write, in the table of names, the address of an object. The previous value is not changed: the name stops pointing to it.',
  'Il testo è una sequenza di {0}, uno o più per carattere. Il programma li mette da parte in un’area di memoria, il buffer, e li consegna al sistema operativo, il solo che può usare lo schermo.':
    'The text is a sequence of {0}, one or more for each character. The program sets them aside in an area of memory, the buffer, and hands them to the operating system, the only one that can use the screen.',
  'Un grafico': 'A chart',
  'R descrive linee, punti e scritte a un dispositivo grafico, che li trasforma nei pixel dell’immagine: una griglia di numeri, tre per ogni punto colorato.':
    'R describes lines, points and labels to a graphics device, which turns them into the pixels of the image: a grid of numbers, three for each colored dot.',
  'Un oggetto che nessuno usa': 'An object that nobody uses',
  'Il garbage collector parte dalle variabili e segue i riferimenti: gli oggetti che non raggiunge sono spazio da recuperare. Lavora ogni tanto e per molti oggetti insieme, quindi la memoria torna libera più tardi.':
    'The garbage collector starts from the variables and follows the references: the objects it does not reach are space to recover. It works now and then and for many objects together, so the memory becomes free later.',
  'Il blocco torna libero': 'The block becomes free again',
  'Il gestore dello heap segna il blocco come disponibile. I byte non vengono cancellati e un puntatore rimasto continua a contenere l’indirizzo: usarlo è un errore che il compilatore non può sempre vedere.':
    'The heap manager marks the block as available. The bytes are not erased and a pointer left behind still holds the address: using it is an error that the compiler cannot always see.',
  'Il percorso di un errore': 'The path of an error',
  'Una divisione fra interi per zero non ha risultato: un processore x86-64 sospende il programma e avvisa il sistema operativo. Qui il controllo avviene prima, e l’errore diventa un messaggio leggibile.':
    'A division between integers by zero has no result: an x86-64 processor suspends the program and warns the operating system. Here the check comes first, and the error becomes a readable message.',
  'Il controllo aggiunto dal laboratorio ferma il programma nel punto dell’errore. In un programma ordinario un accesso sbagliato può passare inosservato, oppure arrivare al sistema operativo, che chiude il programma.':
    'The check added by the laboratory stops the program at the point of the error. In an ordinary program a wrong access can go unnoticed, or reach the operating system, which closes the program.',
  'L’istruzione si interrompe. Si percorre lo stack a ritroso, un riquadro dopo l’altro, in cerca di chi sa gestire l’errore: se nessuno lo raccoglie il programma termina.':
    'The instruction breaks off. The stack is walked backwards, one frame after the other, looking for one that can handle the error: if nobody catches it the program ends.',
  'Il cambio di contesto': 'The context switch',
  'Il thread che lavorava ora aspetta. I suoi registri vengono messi da parte e si caricano quelli dell’altro, che riprende dal punto in cui si era fermato. Ogni thread ha uno stack proprio, mentre gli oggetti sono in comune: se due thread modificano lo stesso oggetto, il risultato può dipendere dall’ordine.':
    'The thread that was working now waits. Its registers are set aside and those of the other are loaded, which resumes from where it had stopped. Each thread has a stack of its own, while the objects are shared: if two threads change the same object, the result can depend on the order.',
  'Il programma prosegue con l’istruzione che segue.':
    'The program goes on with the instruction that follows.',
  // lab/lens/work.mjs
  'salti non avvenuti': 'jumps not taken',
  'salti avvenuti': 'jumps taken',
  // lab/lessons/checks.mjs
  'Verifica interrotta.': 'Check interrupted.',
  'Il programma non si compila: correggi gli errori e riprova.':
    'The program does not compile: correct the errors and try again.',
  'Il programma si è interrotto con un errore.': 'The program broke off with an error.',
  'Il risultato c’è, ma il programma scrive anche altro testo: togli le domande e i messaggi che l’esercizio non chiede.':
    'The result is there, but the program also writes other text: remove the prompts and messages that the exercise does not ask for.',
  'Il risultato è diverso da quello atteso.': 'The result differs from the expected one.',
  'Il programma doveva terminare con il codice {0}, invece ha restituito {1}.':
    'The program should have ended with code {0}; it returned {1}.',
  'In {0} doveva esserci {1}, invece c’è {2}.': '{0} should have held {1}; it holds {2}.',
  // lab/lessons/gallery.mjs
  'Raccolta non raggiungibile. Controlla la connessione e riprova.':
    'The collection cannot be reached. Check the connection and try again.',
  Riprova: 'Try again',
  'Esempi trovati': 'Examples found',
  'ciclo, media, puntatore…': 'loop, mean, pointer…',
  '{0} ESEMPI': '{0} EXAMPLES',
  'Nessun esempio con queste parole.': 'No example with these words.',
  'Un esempio.': 'One example.',
  '{0} esempi.': '{0} examples.',
  'Raccolta di esempi': 'Collection of examples',
  '{0} programmi in {1}': '{0} programs in {1}',
  'Programmi completi, divisi per tema e commentati riga per riga: all’inizio che cosa fa il programma, poi che cosa fa ogni istruzione. Ciascuno si apre nell’editor, dove puoi cambiarlo':
    'Complete programs, divided by theme and commented line by line: at the start what the program does, then what each instruction does. Each one opens in the editor, where you can change it',
  ', e si può seguire al rallentatore.': ', and can be followed in slow motion.',
  Cerca: 'Search',
  'Torna ai temi': 'Back to the themes',
  Temi: 'Themes',
  '← Temi': '← Themes',
  Precedente: 'Previous',
  Successivo: 'Next',
  '{0} esempi': '{0} examples',
  'Prova nell’editor': 'Try in the editor',
  'Prova nell’editor: ': 'Try in the editor: ',
  'Segui al rallentatore: ': 'Follow in slow motion: ',
  // lab/lessons/lesson.mjs
  'Blocco non chiuso alla riga ': 'Block not closed at line ',
  'Blocco sconosciuto: ': 'Unknown block: ',
  'Parte per un linguaggio ': 'Part for one language ',
  'dentro un’altra': 'inside another',
  'chiusa senza essere aperta': 'closed without being opened',
  ' alla riga ': ' at line ',
  'Parte per un linguaggio non chiusa, aperta alla riga ':
    'Part for one language not closed, opened at line ',
  ': la regola richiede un’espressione e un messaggio.': ': the rule needs an expression and a message.',
  ': il blocco ': ': the block ',
  ' non può stare in un esercizio.': ' cannot stand in an exercise.',
  ': servono una soluzione e almeno una prova.': ': a solution and at least one test are needed.',
  'Manca l’intestazione.': 'The heading is missing.',
  'Manca il titolo.': 'The title is missing.',
  'Il blocco ': 'The block ',
  ' appartiene a un esercizio (riga ': ' belongs to an exercise (line ',
  'Registro non leggibile: ': 'Unreadable register: ',
  'Prima del primo esempio non deve esserci testo.': 'There must be no text before the first example.',
  'Il titolo dell’esempio {0} deve avere un nome proprio, come {#nome}.':
    'The title of example {0} must have a name of its own, like {#name}.',
  '{0}: servono una frase e un solo programma.': '{0}: one sentence and one program are needed.',
  'La raccolta è vuota.': 'The collection is empty.',
  // lab/lessons/study.mjs
  'Lezione non raggiungibile. Controlla la connessione e riprova.':
    'The lesson cannot be reached. Check the connection and try again.',
  'Come funziona un calcolatore': 'How a computer works',
  'Il calcolatore': 'The computer',
  'Che cosa accade nella macchina mentre un programma lavora, dalle porte logiche al sistema operativo.':
    'What happens in the machine while a program works, from logic gates to the operating system.',
  'Scrivere codice sicuro': 'Writing secure code',
  'Codice sicuro': 'Secure code',
  'Gli errori che aprono la strada a chi attacca, visti dall’interno, e il modo di evitarli.':
    'The mistakes that open the way to an attacker, seen from the inside, and how to avoid them.',
  '{0} {1} lezioni comuni a tutti i linguaggi, con esempi in {2}.':
    '{0} {1} lessons shared by all the languages, with examples in {2}.',
  'Percorso di studio': 'Course of study',
  'Puoi cominciare da qualunque lezione. Gli esempi si aprono nell’editor e gli esercizi vengono controllati eseguendo il tuo programma.':
    'You can start from any lesson. The examples open in the editor and the exercises are checked by running your program.',
  'LEZIONE {0}': 'LESSON {0}',
  'UN ESERCIZIO RISOLTO': 'ONE EXERCISE SOLVED',
  ' ESERCIZI RISOLTI': ' EXERCISES SOLVED',
  'Torna al percorso': 'Back to the lessons',
  Lezioni: 'Lessons',
  '← Percorso': '← Lessons',
  Successiva: 'Next',
  ', lezione ': ', lesson ',
  'Lezione ': 'Lesson ',
  '{0} di {1}': '{0} of {1}',
  'Prova nell’editor l’esempio {0}': 'Try example {0} in the editor',
  'Segui al rallentatore l’esempio {0}': 'Follow example {0} in slow motion',
  Uscita: 'Output',
  Ingresso: 'Input',
  'Registri alla fine': 'Registers at the end',
  Suggerimento: 'Hint',
  'Altro suggerimento ({0})': 'Another hint ({0})',
  'Mostra la soluzione': 'Show the solution',
  'Nascondi la soluzione': 'Hide the solution',
  'Esercizio ': 'Exercise ',
  'Apri nell’editor': 'Open in the editor',
  Verifica: 'Check',
  Ricomincia: 'Start again',
  'Risolto.': 'Solved.',
  'Verifica in corso…': 'Checking…',
  'Ferma la verifica': 'Stop the check',
  'Verifica in corso, prova {0} di {1}…': 'Checking, test {0} of {1}…',
  'Esercizio risolto: {0}.': 'Exercise solved: {0}.',
  'la prova è superata': 'the test is passed',
  'tutte le ': 'all ',
  ' prove sono superate': ' tests are passed',
  '(niente)': '(nothing)',
  'Chiamata: ': 'Call: ',
  Atteso: 'Expected',
  Ottenuto: 'Obtained',
  'La prima differenza è alla riga {0}.': 'The first difference is at line {0}.',
  Messaggio: 'Message',
  ', riga ': ', line ',
  // lab/page/console.mjs
  'Il comando ha prodotto un errore.': 'The command produced an error.',
  'Pronto.': 'Ready.',
  // lab/page/editor.mjs
  Codice: 'Code',
  'Codice · ': 'Code · ',
  // lab/page/exercises.mjs
  'Hai modificato questo esempio. Sostituirlo con il testo originale?':
    'You have changed this example. Replace it with the original text?',
  'Esempio aperto. Premi Esegui.': 'Example opened. Press Run.',
  ' I valori che legge sono già nella scheda Ingresso.': ' The values it reads are already in the Input tab.',
  'Ricominciare l’esercizio? Il codice scritto finora verrà sostituito.':
    'Start the exercise again? The code written so far will be replaced.',
  'Esercizio aperto. Quando sei pronto premi Verifica esercizio.':
    'Exercise opened. When you are ready press Check exercise.',
  'Esercizio risolto.': 'Exercise solved.',
  // lab/page/files.mjs
  'Salvataggio…': 'Saving…',
  'nessun file': 'no file',
  'Esempio {0}{1}.{2}': 'Example {0}{1}.{2}',
  'Apri ': 'Open ',
  Scarica: 'Download',
  'Scarica ': 'Download ',
  Rinomina: 'Rename',
  'Rinomina ': 'Rename ',
  'Elimina ': 'Delete ',
  'Chiudi ': 'Close ',
  'Nessun file nel progetto libero.': 'No file in the free project.',
  'Elimina la cartella': 'Delete the folder',
  'Eliminare i file di ': 'Delete the files of ',
  'Nuovo nome': 'New name',
  'Sostituire ': 'Replace ',
  ' supera 32 MiB.': ' is larger than 32 MiB.',
  'File caricati nella cartella del programma.': 'Files loaded into the folder of the program.',
  'Nome del nuovo file': 'Name of the new file',
  ' di questo esercizio': ' of this exercise',
  'nuovo.': 'new.',
  'Il progetto non contiene file.': 'The project contains no files.',
  'L’archivio supera la dimensione massima di un progetto.':
    'The archive exceeds the maximum size of a project.',
  'L’archivio non contiene programmi in {0}. Aprirlo ugualmente?':
    'The archive contains no {0} programs. Open it anyway?',
  'Aprire il progetto? I {0} file presenti verranno sostituiti da {1} file. Nessun programma viene eseguito.':
    'Open the project? The {0} files here will be replaced by {1} files. No program is run.',
  'Progetto aperto.': 'Project opened.',
  'Cancellare da questo browser i file dei sei laboratori? Il banco di analisi di R ha un comando proprio. Scarica prima ciò che vuoi conservare: l’operazione non si può annullare.':
    'Delete the files of the six laboratories from this browser? The R analysis bench has a command of its own. Download first whatever you want to keep: this cannot be undone.',
  'Cancellazione non riuscita: ': 'Deletion failed: ',
  // lab/page/guide.mjs
  'Nessuna voce corrisponde alla ricerca.': 'No entry matches the search.',
  Guida: 'Guide',
  'In breve: ': 'In short: ',
  'Cerca nella guida': 'Search the guide',
  'Limiti del laboratorio': 'Limits of the laboratory',
  'Ars Programmandi, di Marzio De Corato, 2026. ': 'Ars Programmandi, by Marzio De Corato, 2026. ',
  'Licenza e crediti': 'License and credits',
  // lab/page/layout.mjs
  Pausa: 'Pause',
  'Mostra lezioni ed esempi': 'Show lessons and examples',
  'Allarga il disegno': 'Widen the drawing',
  'Laboratorio di ': 'Laboratory: ',
  // lab/page/main.mjs
  'Archivio del browser non disponibile: scarica il progetto prima di chiudere.':
    'The storage of the browser is not available: download the project before closing.',
  'La copia salvata non era leggibile ed è stata lasciata da parte.':
    'The saved copy could not be read and has been set aside.',
  'Pronto. Il motore di {0} si carica alla prima esecuzione ({1}).':
    'Ready. The {0} engine loads the first time you run a program ({1}).',
  'Apri il laboratorio in una scheda propria.': 'Open the laboratory in a tab of its own.',
  'Il laboratorio non si apre dentro un’altra pagina.': 'The laboratory does not open inside another page.',
  // lab/page/output.mjs
  'Il resto dell’uscita non viene mostrato.': 'The rest of the output is not shown.',
  ' prodotta dal programma': ' produced by the program',
  '[fine dell’ingresso]\n': '[end of input]\n',
  'Vai alla riga {0}{1}': 'Go to line {0}{1}',
  // lab/page/run.mjs
  'Primo avvio: scarico {0}, {1}%': 'First start: downloading {0}, {1}%',
  'i file': 'the files',
  ' Se un ciclo non termina, premi Ferma.': ' If a loop never ends, press Stop.',
  'In esecuzione, ': 'Running, ',
  ' istruzioni…': ' instructions…',
  'La compilazione dura da più di dieci secondi: alcune parti della libreria richiedono più tempo. Puoi interromperla con Ferma.':
    'Compilation has been going on for more than ten seconds: some parts of the library take longer. You can interrupt it with Stop.',
  'Il programma è in esecuzione da dieci secondi.': 'The program has been running for ten seconds.',
  'In esecuzione…': 'Running…',
  'Il programma aspetta un valore.': 'The program is waiting for a value.',
  'Programma fermato.': 'Program stopped.',
  'Riga {0}. {1}': 'Line {0}. {1}',
  'File scritti: ': 'Files written: ',
  'Il programma è terminato senza scrivere nulla.': 'The program ended without writing anything.',
  'Il programma non è stato eseguito: ci sono errori da correggere.':
    'The program was not run: there are errors to correct.',
  'Programma fermato: troppa uscita.': 'Program stopped: too much output.',
  'Programma terminato{0}{1}{2}.': 'Program finished{0}{1}{2}.',
  ' con codice {0}': ' with code {0}',
  ', {0} istruzioni': ', {0} instructions',
  'Errore nel testo del programma': 'Error in the text of the program',
  'Errore durante l’esecuzione': 'Error while running',
  'Il messaggio indica il punto del programma da controllare.':
    'The message shows the point of the program to check.',
  'Pacchetto da scaricare': 'Package to download',
  '{0} non è incluso nel sito. Si può scaricare {1}.':
    '{0} is not included in the site. It can be downloaded {1}.',
  ' ed esegui di nuovo': ' and run again',
  'Esecuzione interrotta.': 'Run interrupted.',
  // lab/page/saving.mjs
  'L’altra scheda è stata chiusa dopo aver salvato modifiche che qui non ci sono.':
    'The other tab was closed after saving changes that are missing here.',
  'Apri l’ultima copia salvata': 'Open the last saved copy',
  'L’altra scheda è stata chiusa: il salvataggio riprende da qui.':
    'The other tab was closed: saving resumes from here.',
  'Salvare da questa scheda? La pagina si ricarica con l’ultima copia salvata: le modifiche fatte qui andranno perse. Scarica prima il progetto se vuoi conservarle.':
    'Save from this tab? The page reloads with the last saved copy: the changes made here will be lost. Download the project first if you want to keep them.',
  'L’altra scheda non risponde. Chiudila e riprova.':
    'The other tab does not answer. Close it and try again.',
  'È stata conservata la copia di questa scheda.': 'The copy of this tab has been kept.',
  'Non salvato: scarica il progetto': 'Not saved: download the project',
  'Il browser non ha salvato le modifiche: ': 'The browser did not save the changes: ',
  ' Scarica il progetto per conservarle.': ' Download the project to keep them.',
  // lab/page/slow-motion.mjs
  'Fermo alla ': 'Stopped at ',
  '. Premi Passo o Riprendi.': '. Press Step or Resume.',
  'Programma terminato con codice ': 'Program finished with code ',
  'Il programma è terminato senza scrivere nulla: il risultato è nei registri.':
    'The program ended without writing anything: the result is in the registers.',
  'Il laboratorio segue l’esecuzione del programma…': 'The laboratory is following the program as it runs…',
  'Pronto. La riga evidenziata è la prossima istruzione.':
    'Ready. The highlighted line is the next instruction.',
  'In esecuzione al rallentatore.': 'Running in slow motion.',
  'Fermo al punto di arresto della ': 'Stopped at the breakpoint at ',
  'In pausa alla ': 'Paused at ',
  ', prima ': ', before ',
  'dell’istruzione ': 'instruction ',
  'del passaggio ': 'step ',
  'Punto di arresto alla riga {0}.': 'Breakpoint at line {0}.',
  'Tolto il punto di arresto dalla riga {0}.': 'Breakpoint removed from line {0}.',
  'Tornato alla ': 'Back at ',
  // lab/project/archive.mjs
  'Il file non è un archivio ZIP leggibile.': 'The file is not a readable ZIP archive.',
  'L’archivio è nel formato ZIP64, che il laboratorio non apre: contiene troppi file o è troppo grande.':
    'The archive is in ZIP64 format, which the laboratory does not open: it holds too many files or is too large.',
  'L’archivio contiene troppi file.': 'The archive contains too many files.',
  'L’archivio è protetto da una password.': 'The archive is protected by a password.',
  'Il file ': 'The file ',
  ' usa una compressione che il laboratorio non apre.':
    ' uses a compression that the laboratory does not open.',
  'L’archivio contiene un nome non ammesso: ': 'The archive contains a name that is not allowed: ',
  'I file dell’archivio superano la dimensione massima di un progetto, 96 MiB.':
    'The files of the archive exceed the maximum size of a project, 96 MiB.',
  'L’archivio non contiene file.': 'The archive contains no files.',
  // lab/project/project.mjs
  'File di testo troppo grande per l’editor ({0}). I programmi possono leggerlo.':
    'Text file too large for the editor ({0}). Programs can read it.',
  'File di testo in codifica Windows-1252, mostrato in sola lettura. In un programma va indicata la codifica, oppure va salvato in UTF-8.\n\n':
    'Text file encoded in Windows-1252, shown read-only. A program must state the encoding, or the file must be saved in UTF-8.\n\n',
  'File non testuale ({0}).': 'Not a text file ({0}).',
  'Nome del file non valido: ': 'Invalid file name: ',
  'Esiste già un file con questo nome.': 'A file with this name already exists.',
  'I file del progetto superano 96 MiB.': 'The files of the project exceed 96 MiB.',
  'Esiste già un file con questo nome, scritto con altre maiuscole.':
    'A file with this name already exists, written with different capital letters.',
  'File non trovato: ': 'File not found: ',
  // lab/project/store.mjs
  'Salvataggio interrotto.': 'Saving interrupted.',
  // lab/trace/board-objects.mjs
  ', 1 elemento': ', 1 element',
  ', {0} elementi': ', {0} elements',
  ', qui da {0} a {1}': ', here from {0} to {1}',
  '… altri {0}': '… {0} more',
  vuoto: 'empty',
  'nessuna riga': 'no rows',
  'qui le prime {0} righe': 'here the first {0} rows',
  // lab/trace/board-operands.mjs
  'Banco: ': 'Bench: ',
  Banco: 'Bench',
  'qui le operazioni su interi vettori': 'operations on whole vectors go here',
  'righe di ': 'rows of ',
  risultato: 'result',
  '{0} valori': '{0} values',
  // lab/trace/board-stack.mjs
  '… un altro nome': '… one more name',
  '… altri {0} nomi': '… {0} more names',
  'ancora nessun nome': 'no name yet',
  '… altre {0} chiamate in attesa': '… {0} more calls waiting',
  // lab/trace/board.mjs
  'nessuno, per ora': 'none, for now',
  'e un altro': 'and one more',
  'e altri {0}': 'and {0} more',
  'nessun calcolo': 'no calculation',
  // lab/trace/r.mjs
  elemento: 'element',
  ' con {0}': ' with {0}',
  'La funzione è arrivata al valore da restituire.': 'The function has reached the value to return.',
  'break interrompe il ciclo.': 'break leaves the loop.',
  'next passa subito al giro successivo.': 'next goes straight to the following iteration.',
  'Vettori e oggetti': 'Vectors and objects',
  'L’interprete legge lo script e ne controlla la forma. Il significato di ogni istruzione, con i suoi nomi e i suoi tipi, lo scopre soltanto eseguendola.':
    'The interpreter reads the script and checks its form. It finds out the meaning of each instruction, with its names and its types, only by running it.',
  'Lo script è pronto. L’interprete prende le istruzioni una alla volta, dalla prima: un nome sbagliato più in basso si scopre soltanto arrivandoci.':
    'The script is ready. The interpreter takes the instructions one at a time, from the first: a wrong name further down comes to light only on getting there.',
  'Una freccia unisce ogni nome al suo vettore, alla sua lista o alla sua tabella; un valore singolo sta accanto al nome. Il banco mostra le operazioni su interi vettori, un elemento accanto all’altro. Il segno … indica un argomento che R non ha ancora calcolato.':
    'An arrow joins each name to its vector, its list or its table; a single value stands beside the name. The bench shows the operations on whole vectors, one element beside the other. The sign … marks an argument that R has not computed yet.',
  'Qui lo script si vede mentre viene eseguito: i vettori in memoria, le operazioni elemento per elemento, il riciclo dei più corti, i filtri, le tabelle, le chiamate di funzione.':
    'Here you see the script while it runs: the vectors in memory, the operations element by element, the recycling of the shorter ones, the filters, the tables, the function calls.',
  '{0}, che {1} {2}': '{0}, which {1} {2}',
  indica: 'points to',
  vale: 'is',
  'Legge {0}{1}.': 'Reads {0}{1}.',
  ', e altri {0} valori': ', and {0} more values',
  'La condizione è NA: R non può decidere e segnala un errore.':
    'The condition is NA: R cannot decide and reports an error.',
  'La condizione è TRUE: si entra nel blocco.': 'The condition is TRUE: the block is entered.',
  'La condizione è FALSE: {0}.': 'The condition is FALSE: {0}.',
  'si passa a ciò che segue else': 'the program goes to what follows else',
  'il blocco viene saltato': 'the block is skipped',
  'La condizione è TRUE: il ciclo fa un altro giro.':
    'The condition is TRUE: the loop goes on for another iteration.',
  'La condizione è FALSE: il ciclo termina.': 'The condition is FALSE: the loop ends.',
  'Nasce in memoria {0}{1}.': 'Created in memory: {0}{1}.',
  'Nascono in memoria {0}{1}.': 'Created in memory: {0}{1}.',
  ' e altri oggetti': ' and other objects',
  'R registra la funzione {0} senza eseguirla: il suo codice verrà eseguito quando qualcuno la chiama.':
    'R records the function {0} without running it: its code will run when someone calls it.',
  '{0} indica {1}{2}.': '{0} points to {1}{2}.',
  ': lo stesso di {0}, perché R copia un vettore solo quando uno dei nomi lo modifica':
    ': the same as {0}, because R copies a vector only when one of its names changes it',
  '{0} indica una funzione.': '{0} points to a function.',
  'Nasce {0} con il valore {1}.': '{0} is created with the value {1}.',
  'R calcola ora l’argomento {0}: vale {1}.': 'R now computes the argument {0}: it is {1}.',
  '{0} riceve di nuovo {1}.': '{0} receives {1} again.',
  '{0} ora vale {1}.': '{0} is now {1}.',
  '{0} passa da {1} a {2}.': '{0} goes from {1} to {2}.',
  'entra{0} {1}': 'it gains {0} {1}',
  'no le colonne': 'the columns',
  ' la colonna': ' the column',
  'esc{0} {1}': 'it loses {0} {1}',
  'ono le colonne': 'the columns',
  'e la colonna': 'the column',
  'ora ha {0}': 'it now has {0}',
  riga: 'row',
  righe: 'rows',
  'nella riga {0} cambia {1}': 'in row {0} {1} changes',
  'cambiano {0}{1}': '{0}{1} change',
  'i valori': 'the values',
  'nella colonna': 'in the column',
  'nelle colonne': 'in the columns',
  '{0} elementi hanno un valore nuovo': '{0} elements have a new value',
  'l’elemento {0}': 'the element {0}',
  'in posizione {0}': 'at position {0}',
  'entra ': 'there is now ',
  ' entra': ' there is now',
  '{0} diventa {1}': '{0} becomes {1}',
  '{0} {1} diventa {2}': '{0} {1} becomes {2}',
  '{0}{1} cambia: {2}.': '{0}{1} changes: {2}.',
  'ha un contenuto diverso': 'its content is different',
  '{0} {1} non {2} più.': '{0} {1} no longer {2}.',
  'I nomi': 'The names',
  'Il nome': 'The name',
  esistono: 'exist',
  esiste: 'exists',
  '{0} del ciclo: l’elemento preso dalla sequenza è {1}.':
    '{0} of the loop: the element taken from the sequence is {1}.',
  'Giro {0}': 'Iteration {0}',
  'Un altro giro': 'Another iteration',
  '{0} ancora da calcolare': '{0} still to be computed',
  'Comincia {0}: nasce un ambiente{1}. Chi ha chiamato resta in attesa.{2}':
    '{0} begins: an environment is created{1}. The caller waits.{2}',
  ' con ': ' with ',
  ' vuoto per i suoi nomi': ' , empty, for its names',
  ' R calcola un argomento solo quando la funzione lo usa.':
    ' R computes an argument only when the function uses it.',
  '{0} termina e restituisce NULL. Il suo ambiente sparisce.':
    '{0} ends and returns NULL. Its environment disappears.',
  '{0} restituisce {1} e il suo ambiente sparisce.': '{0} returns {1} and its environment disappears.',
  '{0} si interrompe per un errore, che passa a chi l’ha chiamata. Il suo ambiente sparisce.':
    '{0} breaks off because of an error, which passes to its caller. Its environment disappears.',
  'Errore: {0}. L’istruzione si interrompe.': 'Error: {0}. The instruction breaks off.',
  '{0} ha {1}: il ciclo ne prenderà uno per ogni giro.':
    '{0} has {1}: the loop will take one for each iteration.',
  'R esegue {0}.': 'R runs {0}.',
  'Per completare l’istruzione R esegue prima {0}.': 'To complete the instruction R first runs {0}.',
  '{0} disegna un grafico nuovo, nella scheda Grafici.': '{0} draws a new chart, in the Charts tab.',
  'L’istruzione': 'The instruction',
  '{0} aggiunge i suoi segni al grafico aperto.': '{0} adds its marks to the open chart.',
  'R scrive un messaggio: {0}.': 'R writes a message: {0}.',
  'R avvisa: {0}. Lo script va avanti.': 'R warns: {0}. The script goes on.',
  'L’istruzione non cambia nessuna variabile.': 'The instruction changes no variable.',
  '{0} è {1}.': '{0} is {1}.',
  '{0} dà {1}{2}.': '{0} gives {1}{2}.',
  '{0} è un valore solo: R lo ripete accanto a ciascuno dei {1} di {2}.':
    '{0} is a single value: R repeats it beside each of the {1} of {2}.',
  '{0} ha {1}, {2} ne ha {3}: R riprende da capo il vettore più corto fino a coprirli tutti.{4}':
    '{0} has {1}, {2} has {3}: R starts the shorter vector again until it covers them all.{4}',
  ' {0} non è un multiplo di {1}, e R lo segnala con un avviso.':
    ' {0} is not a multiple of {1}, and R reports it with a warning.',
  '{0} lavora elemento per elemento: {1} {2} {3} dà {4}{5}.':
    '{0} works element by element: {1} {2} {3} gives {4}{5}.',
  ', e lo stesso vale per l’altro elemento': ', and the same goes for the other element',
  ', e lo stesso vale per gli altri {0}': ', and the same goes for the other {0}',
  posizione: 'position',
  posizioni: 'positions',
  '{0} vale TRUE in {1} su {2}: R conserva {3}.': '{0} is TRUE in {1} out of {2}: R keeps {3}.',
  'quella riga': 'that row',
  'quelle righe': 'those rows',
  'l’elemento corrispondente': 'the matching element',
  'gli elementi corrispondenti': 'the matching elements',
  ' e gli altri': ' and the others',
  '{0} non vale TRUE in nessuna {1}: il risultato è {2}.': '{0} is not TRUE in any {1}: the result is {2}.',
  'una tabella senza righe': 'a table without rows',
  'un vettore vuoto': 'an empty vector',
  'la riga': 'the row',
  'le righe': 'the rows',
  'la posizione': 'the position',
  'le posizioni': 'the positions',
  'L’indice {0} indica {1}: R prende {2}.': 'The index {0} points to {1}: R takes {2}.',
  ' e altre': ' and others',
  'quell’elemento': 'that element',
  'le righe in quest’ordine': 'the rows in this order',
  'gli elementi in quest’ordine': 'the elements in this order',
  '{0} riassume {1} in un solo valore: {2}.': '{0} summarizes {1} into a single value: {2}.',
  '{0} si applica a ciascuno dei {1} e dà un vettore della stessa lunghezza.':
    '{0} is applied to each of the {1} and gives a vector of the same length.',
  '{0} dà {1}: un vettore lungo quanto quello di partenza.':
    '{0} gives {1}: a vector as long as the one it started from.',
  '{0} e {1} indicavano {2} in comune: prima di cambiarlo R ne fa una copia per {3}, e {4} resta com’era.':
    '{0} and {1} pointed to {2} together: before changing it R makes a copy for {3}, and {4} stays as it was.',
  // lab/trace/recording.mjs
  'la traduzione è stata interrotta.': 'the translation was interrupted.',
  'Il programma non ha ripetuto lo stesso percorso: premi di nuovo Passo o Al rallentatore.':
    'The program did not repeat the same path: press Step or Slow motion again.',
  'Il programma non ha ripetuto lo stesso percorso dopo il passaggio ':
    'The program did not repeat the same path after step ',
  // lab/trace/replay.mjs
  'La registrazione si ferma dopo {0} passaggi. Lo script è andato avanti fino alla fine: i risultati sono nella console.':
    'The recording stops after {0} steps. The script went on to the end: the results are in the console.',
  '❚❚ Pausa': '❚❚ Pause',
  '▶ Riproduci': '▶ Play',
  // lab/trace/tale.mjs
  'Il programma si ferma qui e sullo schermo compare il messaggio dell’errore.':
    'The program stops here and the error message appears on the screen.',
  ' Cambiano anche altri {0} valori.': ' {0} more values change too.',
  // lab/trace/view.mjs
  Passaggio: 'Step',
  ' esegue una riga e si ferma. La barra del tempo riporta a qualunque passaggio. ':
    ' runs one line and stops. The time bar takes you back to any step. ',
  ' va fino in fondo e mostra qui il valore finale delle variabili.':
    ' goes all the way and shows here the final value of the variables.',
  'La registrazione comincia da questo punto del programma.':
    'The recording starts from this point of the program.',
  'Aspetta un valore: ': 'Waiting for a value: ',
  ' interrotto da un errore.': ' interrupted by an error.',
  ' fermato: troppa uscita.': ' stopped: too much output.',
  ' terminato.': ' finished.',
  'istruzioni della riga': 'instructions of the line',
  'una riga vuota': 'an empty line',
  'comincia ': 'begins ',
  '{0} dà {1}': '{0} gives {1}',
  niente: 'nothing',
  'cambia ': 'changes ',
  'nessun cambiamento': 'no change',
  ' … altri {0}': ' … {0} more',
  'Nessun nome.': 'No names.',
  'Altri {0} nomi.': '{0} more names.',
  // lab/trace/voice.mjs
  due: 'two',
  tre: 'three',
  quattro: 'four',
  cinque: 'five',
  sei: 'six',
  sette: 'seven',
  otto: 'eight',
  nove: 'nine',
  dieci: 'ten',
  'Il programma è pronto. Nessuna riga è stata ancora eseguita.':
    'The program is ready. No line has been run yet.',
  '{0} è vero.': '{0} is true.',
  '{0} è falso.': '{0} is false.',
  '{0} dà {1}.': '{0} gives {1}.',
  '{0} {1} e conta come {2}. ': '{0} {1} and counts as {2}. ',
  'contiene un indirizzo': 'holds an address',
  'vale {0}': 'is {0}',
  vero: 'true',
  falso: 'false',
  'La condizione è vera: si entra nel blocco.': 'The condition is true: the block is entered.',
  'La condizione è falsa: il blocco viene saltato.': 'The condition is false: the block is skipped.',
  'La condizione è vera: il ciclo fa un altro giro.':
    'The condition is true: the loop goes on for another iteration.',
  'La condizione è falsa: il ciclo termina.': 'The condition is false: the loop ends.',
  'La sequenza è vuota: il ciclo non fa nessun giro.': 'The sequence is empty: the loop makes no iteration.',
  'La sequenza non ha altri elementi: il ciclo termina dopo {0}.':
    'The sequence has no other elements: the loop ends after {0}.',
  giro: 'iteration',
  giri: 'iterations',
  ' senza elementi': ' without elements',
  '{0} in memoria {1}.': '{0} in memory: {1}.',
  Nascono: 'Created',
  Nasce: 'Created',
  'Python registra la classe {0}: i suoi metodi verranno eseguiti quando qualcuno li chiama.':
    'Python records the class {0}: its methods will run when someone calls them.',
  'Python registra la funzione {0} senza eseguirla: il suo codice verrà eseguito quando qualcuno la chiama.':
    'Python records the function {0} without running it: its code will run when someone calls it.',
  ': lo stesso oggetto di {0}': ': the same object as {0}',
  'Il valore viene scritto al suo posto.': 'The value is written in its place.',
  'alla chiave {0}': 'at the key {0}',
  'nell’attributo {0}': 'in the attribute {0}',
  ' cambia': ' changes',
  '{0} il valore {1} diventa {2}': '{0} the value {1} becomes {2}',
  '{0} entra {1}': '{0} there is now {1}',
  ' La modifica si vede da {0}.': ' The change is seen from {0}.',
  'Sullo schermo compaiono {0} righe.': '{0} lines appear on the screen.',
  'Sullo schermo compare: {0}': 'This appears on the screen: {0}',
  'Sullo schermo il programma va a capo.': 'On the screen the program starts a new line.',
  'Il programma chiede di terminare qui.': 'The program asks to end here.',
  'Errore: {0}. La riga si interrompe.': 'Error: {0}. The line breaks off.',
  '{0} riprende da dove si era fermata.': '{0} resumes from where it had stopped.',
  'Comincia {0}: nasce un riquadro{1}. Chi ha chiamato resta in attesa.':
    '{0} begins: a frame is created{1}. The caller waits.',
  'Il nuovo oggetto è pronto: __init__ termina e il suo riquadro sparisce.':
    'The new object is ready: __init__ ends and its frame disappears.',
  '{0} termina senza restituire un valore, cioè dà None. Il suo riquadro sparisce.':
    '{0} ends without returning a value, so it gives None. Its frame disappears.',
  '{0} restituisce {1} e il suo riquadro sparisce.': '{0} returns {1} and its frame disappears.',
  '{0} cede {1} con yield e si sospende: riprenderà da qui.':
    '{0} hands over {1} with yield and suspends itself: it will resume from here.',
  '{0} non gestisce l’errore {1}: termina, e l’errore passa a chi l’ha chiamata.':
    '{0} does not handle the error {1}: it ends, and the error passes to its caller.',
  'La riga chiama una funzione: il programma passa al suo codice.':
    'The line calls a function: the program moves to its code.',
  'pass non fa nulla: occupa il posto di un’istruzione.':
    'pass does nothing: it takes the place of an instruction.',
  'continue passa subito al giro seguente.': 'continue goes straight to the following iteration.',
  'La funzione prepara il risultato e termina.': 'The function prepares the result and ends.',
  'L’errore viene raccolto qui e il programma prosegue da questo blocco.':
    'The error is caught here and the program goes on from this block.',
  'La condizione è rispettata: il programma prosegue.': 'The condition is met: the program goes on.',
  'Carica il modulo {0}.': 'Loads the module {0}.',
  'Prende ciò che serve dal modulo {0}.': 'Takes what it needs from the module {0}.',
  'Il programma segnala un errore.': 'The program signals an error.',
  'Apre il blocco with.': 'Opens the with block.',
  'L’istruzione è stata eseguita. I nomi e gli oggetti restano come prima.':
    'The instruction has been run. Names and objects stay as before.',
  'Il programma riprende da qui.': 'The program resumes from here.',
  'L’interprete legge lo script e ne controlla la forma. Il significato di ogni riga, con i suoi nomi e i suoi tipi, lo scoprirà soltanto quando la riga verrà eseguita.':
    'The interpreter reads the script and checks its form. It will find out the meaning of each line, with its names and its types, only when the line runs.',
  'Lo script è pronto e nessuna riga è stata ancora eseguita. L’interprete le prenderà una alla volta, dalla prima: un nome sbagliato più in basso si scoprirà soltanto arrivandoci.':
    'The script is ready and no line has been run yet. The interpreter will take them one at a time, from the first: a wrong name further down will come to light only on getting there.',
  'Il disegno mostra i nomi del tuo programma, gli oggetti che indicano e le funzioni in corso, una riga alla volta.':
    'The drawing shows the names of your program, the objects they point to and the functions in progress, one line at a time.',
  'I nomi stanno a sinistra, gli oggetti a destra: una freccia unisce un nome al suo oggetto. Numeri e testi sono scritti accanto al nome; anche per loro Python tiene un oggetto in memoria.':
    'The names are on the left, the objects on the right: an arrow joins a name to its object. Numbers and texts are written beside the name; for them too Python keeps an object in memory.',
  'l’elemento {0} di {1}': 'the element {0} of {1}',
  'nullptr, cioè nessun indirizzo': 'nullptr, that is no address',
  'l’indirizzo {0}': 'the address {0}',
  'Prima dell’esecuzione il compilatore legge tutto il testo, controlla nomi e tipi in ogni riga e scrive le istruzioni in un file eseguibile. Il processore vedrà soltanto quelle.':
    'Before the program runs, the compiler reads the whole text, checks names and types on every line and writes the instructions in an executable file. The processor will see only those.',
  'Il compilatore ha tradotto tutto il programma e non ha trovato errori. L’esecuzione comincia da main, in qualunque punto del testo si trovi.':
    'The compiler has translated the whole program and found no errors. The run starts from main, wherever it is in the text.',
  'Array, contenitori e heap': 'Arrays, containers and heap',
  'Il disegno mostra la memoria del tuo programma: le variabili delle funzioni in corso con il loro indirizzo, gli array e i contenitori, i blocchi chiesti con new, i puntatori e i riferimenti.':
    'The drawing shows the memory of your program: the variables of the functions in progress with their address, the arrays and the containers, the blocks requested with new, the pointers and the references.',
  'A sinistra lo stack, con le ultime cifre dell’indirizzo di ogni variabile; a destra array, contenitori e blocchi dello heap. Una freccia continua è un puntatore, una tratteggiata un riferimento, cioè un altro nome della stessa variabile. Gli indirizzi sono quelli di WebAssembly, il processore simulato dal browser; un «?» segna una variabile che non ha ancora ricevuto un valore.':
    'On the left the stack, with the last digits of the address of each variable; on the right arrays, containers and blocks of the heap. A solid arrow is a pointer, a dashed one a reference, that is another name for the same variable. The addresses are those of WebAssembly, the processor simulated by the browser; a “?” marks a variable that has not received a value yet.',
  contiene: 'holds',
  'Prende forma un oggetto {0}: i suoi campi hanno già un valore.':
    'A {0} object takes shape: its fields already have a value.',
  'Nello heap {0} {1}{2}.': '{0} in the heap: {1}{2}.',
  nascono: 'Created',
  nasce: 'Created',
  ' e altri {0} blocchi': ' and {0} more blocks',
  'Nasce {0}, di tipo {1}{2}.': '{0} is created, of type {1}{2}.',
  '{0} è un altro nome {1}.': '{0} is another name for {1}.',
  '{0} è un riferimento a un valore: {1}.': '{0} is a reference to a value: {1}.',
  'Nasce {0} senza un valore: il suo contenuto è casuale finché non riceve un’assegnazione.':
    '{0} is created without a value: its content is random until something is assigned to it.',
  '{0} contiene {1}.': '{0} holds {1}.',
  '{0} riceve il suo primo valore, {1}.': '{0} receives its first value, {1}.',
  'Il blocco è finito: {0} non {1} più.': 'The block has ended: {0} no longer {1}.',
  'alla chiave {0} ': 'at the key {0} ',
  'in posizione {0} ': 'at position {0} ',
  '{0}il valore {1} diventa {2}': '{0}the value {1} becomes {2}',
  '{0}entra {1}': '{0}there is now {1}',
  ' Lo spazio era finito: gli elementi sono stati copiati in un blocco più grande, da {0}.':
    ' There was no room left: the elements were copied into a larger block, from {0}.',
  '{0} cambia: {1}.{2}': '{0} changes: {1}.{2}',
  'il suo contenuto è diverso': 'its content is different',
  '{0} blocchi dello heap vengono liberati': '{0} blocks of the heap are freed',
  'Il blocco dello heap con {0} viene liberato': 'The heap block with {0} is freed',
  'il valore ': 'the value ',
  ' {0} {1} un indirizzo che non è più valido.': ' {0} {1} an address that is no longer valid.',
  conservano: 'keep',
  conserva: 'keeps',
  '{0}, altro nome {1}': '{0}, another name for {1}',
  'Comincia il distruttore {0}: l’oggetto sta per sparire':
    'The destructor {0} begins: the object is about to disappear',
  'Comincia il costruttore di {0}': 'The constructor of {0} begins',
  'Comincia {0}': '{0} begins',
  '{0}. Nello stack nasce il suo riquadro{1}.': '{0}. Its frame is created on the stack{1}.',
  ', con ': ', with ',
  'Il costruttore termina: l’oggetto è pronto.': 'The constructor ends: the object is ready.',
  'Il distruttore termina: l’oggetto non esiste più.': 'The destructor ends: the object no longer exists.',
  'main termina, e con lei il programma.': 'main ends, and the program with it.',
  '{0} restituisce {1}. Le sue variabili spariscono dallo stack.':
    '{0} returns {1}. Its variables disappear from the stack.',
  'un indirizzo': 'an address',
  '{0} termina. Le sue variabili spariscono dallo stack.':
    '{0} ends. Its variables disappear from the stack.',
  '{0} non raccoglie l’eccezione: termina, le sue variabili vengono distrutte e l’eccezione passa a chi l’ha chiamata.':
    '{0} does not catch the exception: it ends, its variables are destroyed and the exception passes to its caller.',
  'Il programma si interrompe: {0}.': 'The program breaks off: {0}.',
  'break interrompe il ciclo o lo switch.': 'break leaves the loop or the switch.',
  'L’eccezione viene raccolta qui: {0}.': 'The exception is caught here: {0}.',
  'L’eccezione viene raccolta qui e il programma prosegue da questo blocco.':
    'The exception is caught here and the program goes on from this block.',
  'Il programma lancia un’eccezione: la funzione si interrompe e si cerca chi la raccoglie.':
    'The program throws an exception: the function breaks off and the search begins for one that catches it.',
  'Il valore decide da quale caso proseguire.': 'The value decides which case to continue from.',
  'Il programma salta all’etichetta indicata.': 'The program jumps to the label shown.',
  'L’istruzione è stata eseguita. Variabili e oggetti restano come prima.':
    'The instruction has been run. Variables and objects stay as before.',
  'con {0}': 'with {0}',
  'senza elementi': 'without elements',
  'un riferimento a ': 'a reference to ',
  'Prima dell’esecuzione il compilatore legge tutto il testo, controlla nomi e tipi in ogni riga e scrive il bytecode. La macchina virtuale vedrà soltanto quello.':
    'Before the program runs, the compiler reads the whole text, checks names and types on every line and writes the bytecode. The virtual machine will see only that.',
  'Il compilatore ha tradotto tutto il programma in bytecode e non ha trovato errori. La macchina virtuale comincia da main, in qualunque punto del testo si trovi.':
    'The compiler has translated the whole program into bytecode and found no errors. The virtual machine starts from main, wherever it is in the text.',
  'Oggetti nello heap': 'Objects in the heap',
  'Il disegno mostra la memoria del tuo programma: nello stack le variabili dei metodi in corso, nello heap gli oggetti e gli array, e i riferimenti che li uniscono.':
    'The drawing shows the memory of your program: on the stack the variables of the methods in progress, in the heap the objects and the arrays, and the references that join them.',
  'A sinistra lo stack, con un riquadro per ogni metodo in corso; a destra lo heap con oggetti, array e raccolte. Una variabile di tipo semplice contiene il suo valore, le altre un riferimento, cioè una freccia verso l’oggetto. I testi sono scritti accanto al nome: anche loro, per Java, sono oggetti.':
    'On the left the stack, with a box for each method in progress; on the right the heap with objects, arrays and collections. A variable of a simple type holds its value, the others a reference, that is an arrow towards the object. Texts are written beside the name: they too, for Java, are objects.',
  'un riferimento {0}': 'a reference {0}',
  ' e altri {0} oggetti': ' and {0} more objects',
  'Nessuna variabile porta più a {0} oggetti: il garbage collector può liberare la loro memoria.':
    'No variable leads any more to {0} objects: the garbage collector can free their memory.',
  'Nessuna variabile porta più {0}: il garbage collector può liberare la sua memoria.':
    'No variable leads any more {0}: the garbage collector can free its memory.',
  '{0} riceve un riferimento {1}{2}.': '{0} receives a reference {1}{2}.',
  'al nuovo {0}': 'to the new {0}',
  ', lo stesso di {0}: l’oggetto è uno solo': ', the same as {0}: there is only one object',
  '{0} ora vale null: non porta più a nessun oggetto.': '{0} is now null: it leads to no object any more.',
  '{0} vale null.': '{0} is null.',
  'Nasce {0} con il valore null: non porta a nessun oggetto.':
    '{0} is created with the value null: it leads to no object.',
  'nel campo {0}': 'in the field {0}',
  '{0} il riferimento porta ora a un altro oggetto, {1}':
    '{0} the reference now leads to another object, {1}',
  '{0} {1} non {2} più: il suo blocco è finito.': '{0} {1} no longer {2}: its block has ended.',
  'Le variabili': 'The variables',
  'La condizione decide quale strada prende il programma.':
    'The condition decides which path the program takes.',
  'Comincia il costruttore di {0}: l’oggetto esiste già, e this porta a lui':
    'The constructor of {0} begins: the object already exists, and this leads to it',
  'Java prepara la classe {0}': 'Java prepares the class {0}',
  'Comincia {0}: this porta {1}': '{0} begins: this leads {1}',
  'Il costruttore termina: l’oggetto è pronto e il suo riferimento torna a chi ha scritto new.':
    'The constructor ends: the object is ready and its reference goes back to where new was written.',
  '{0} restituisce {1}. Il suo riquadro sparisce dallo stack.':
    '{0} returns {1}. Its frame disappears from the stack.',
  'un riferimento a {0}': 'a reference to {0}',
  '{0} termina. Il suo riquadro sparisce dallo stack.': '{0} ends. Its frame disappears from the stack.',
  'Ora lavora il thread {0}. Il disegno passa al suo stack; lo heap è lo stesso per tutti i thread.':
    'The thread {0} is working now. The drawing moves to its stack; the heap is the same for all threads.',
  '{0} non raccoglie l’eccezione: termina, e l’eccezione passa a chi l’ha chiamato.':
    '{0} does not catch the exception: it ends, and the exception passes to its caller.',
  'Il costruttore di ': 'The constructor of ',
  'Viene lanciata {0}. L’istruzione si interrompe.': '{0} is thrown. The instruction breaks off.',
  'La riga chiama un metodo o un costruttore: il programma passa al suo codice.':
    'The line calls a method or a constructor: the program moves to its code.',
  'Il metodo prepara il risultato e termina.': 'The method prepares the result and ends.',
  'catch raccoglie {0}: il programma prosegue da questo blocco.':
    'catch takes {0}: the program goes on from this block.',
  'throw lancia l’eccezione: il metodo si interrompe e Java cerca chi la raccoglie.':
    'throw throws the exception: the method breaks off and Java looks for one that catches it.',
  // lab/x86/assembler.mjs
  'resb, resw, resd o resq': 'resb, resw, resd or resq',
  'Il programma è scritto per {0}, che ha parole proprie e lavora quasi sempre con le funzioni di Windows. Il laboratorio legge NASM e l’assembler GNU: le istruzioni sono le stesse, cambiano le sezioni, i dati e il modo di chiedere un servizio.':
    'The program is written for {0}, which has words of its own and almost always works with the functions of Windows. The laboratory reads NASM and the GNU assembler: the instructions are the same; sections, data and the way of asking for a service change.',
  'Gli indirizzi del programma non si stabilizzano: una dimensione dipende da sé stessa.':
    'The addresses of the program do not settle: a size depends on itself.',
  ' raggiunge soltanto le istruzioni vicine, entro 128 byte. ':
    ' reaches only nearby instructions, within 128 bytes. ',
  'Al suo posto usa dec rcx e poi jnz.': 'Use dec rcx and then jnz in its place.',
  'Al suo posto usa test rcx, rcx e poi jz.': 'Use test rcx, rcx and then jz in its place.',
  'Il simulatore esegue soltanto codice a 64 bit.': 'The simulator runs only 64-bit code.',
  'Questa istruzione vettoriale non è disponibile nel simulatore, che conosce quelle più usate dei registri xmm (SSE2). Le istruzioni x87, come fld, sono state sostituite da quelle.':
    'This vector instruction is not available in the simulator, which knows the most common ones on the xmm registers (SSE2). The x87 instructions, such as fld, were replaced by those.',
  ' si usa soltanto con le istruzioni sulle stringhe, per esempio rep movsb.':
    ' is used only with the string instructions, for example rep movsb.',
  'Manca una virgola fra gli operandi, dopo la parentesi quadra chiusa.':
    'A comma is missing between the operands, after the closing square bracket.',
  'Simbolo inatteso dopo la parentesi quadra chiusa.': 'Unexpected symbol after the closing square bracket.',
  'L’indirizzo fra parentesi è vuoto.': 'The address in brackets is empty.',
  'Manca un termine nell’indirizzo.': 'A term is missing in the address.',
  'rip può soltanto essere sommato a un’etichetta.': 'rip can only be added to a label.',
  ' non può stare in un indirizzo.': ' cannot stand in an address.',
  'Negli indirizzi si usano registri a 64 bit: scrivi ': 'Addresses use 64-bit registers: write ',
  ' al posto di ': ' instead of ',
  'In un indirizzo un registro si può sommare, non sottrarre.':
    'In an address a register can be added, never subtracted.',
  'Un indirizzo contiene al massimo due registri.': 'An address contains at most two registers.',
  'Forma dell’indirizzo non valida. Lo schema è [base + indice*scala + numero].':
    'Invalid form of the address. The pattern is [base + index*scale + number].',
  'La scala può essere soltanto 1, 2, 4 o 8.': 'The scale can only be 1, 2, 4 or 8.',
  'Un indirizzo contiene un solo registro moltiplicato.': 'An address contains only one multiplied register.',
  'rsp non può essere moltiplicato in un indirizzo.': 'rsp cannot be multiplied in an address.',
  'rsp compare due volte nell’indirizzo.': 'rsp appears twice in the address.',
  'la memoria': 'the memory',
  'il numero': 'the number',
  ' richiede ': ' needs ',
  'nessun operando': 'no operands',
  nessuno: 'no',
  ' operando': ' operand',
  ' operandi': ' operands',
  ', qui ce ne sono ': ', and here there are ',
  ' non accetta un numero come operando: mettilo prima in un registro, per esempio mov rbx, ':
    ' does not accept a number as an operand: put it in a register first, for example mov rbx, ',
  ' e poi ': ' and then ',
  'Un’etichetta da sola è un indirizzo, cioè un numero. Per scrivere nella memoria servono la dimensione e le parentesi quadre, per esempio ':
    'A label by itself is an address, that is a number. To write to memory you need the size and the square brackets, for example ',
  ' qword [etichetta], …': ' qword [label], …',
  'Il primo operando di ': 'The first operand of ',
  ' è la destinazione: non può essere un numero.': ' is the destination: it cannot be a number.',
  'Due operandi in memoria nella stessa istruzione non sono ammessi: passa da un registro.':
    'Two memory operands in the same instruction are not allowed: go through a register.',
  'Combinazione di operandi non ammessa per ': 'Combination of operands not allowed for ',
  'L’indirizzo di destinazione occupa 64 bit.': 'The destination address takes 64 bits.',
  ' lavora con registri a 64 bit: usa ': ' works with 64-bit registers: use ',
  'lea richiede un registro di almeno 16 bit.': 'lea needs a register of at least 16 bits.',
  'Indica quanti byte leggere: byte, word': 'State how many bytes to read: byte, word',
  ' o dword': ' or dword',
  ' davanti all’indirizzo.': ' before the address.',
  ' copia da una dimensione minore a una maggiore: qui ':
    ' copies from a smaller size to a larger one: here ',
  ' bit vanno in ': ' bits go into ',
  'Per estendere con zeri da 32 a 64 bit basta mov su un registro a 32 bit, per esempio mov eax, ebx.':
    'To extend from 32 to 64 bits with zeros, mov on a 32-bit register is enough, for example mov eax, ebx.',
  'Dimensione ambigua: scrivi byte, word, dword o qword davanti all’indirizzo.':
    'Ambiguous size: write byte, word, dword or qword before the address.',
  ' scrive un byte: usa un registro come al.': ' writes one byte: use a register such as al.',
  'Gli operandi hanno dimensioni diverse: ': 'The operands have different sizes: ',
  ' non lavora con registri a 8 bit.': ' does not work with 8-bit registers.',
  'Il numero di posti deve stare fra 0 e 255.': 'The number of places must be between 0 and 255.',
  'Il numero ': 'The number ',
  ' bit.': ' bits.',
  ' accetta numeri fino a 32 bit con segno. Metti prima il valore in un registro con mov.':
    ' accepts numbers up to 32 bits, signed. Put the value in a register with mov first.',
  '{0} non lavora con i registri xmm. Per i numeri con la virgola ci sono movsd, addsd, mulsd e altre: si trovano nella guida.':
    '{0} does not work with the xmm registers. For numbers with decimals there are movsd, addsd, mulsd and others: you find them in the guide.',
  'Il numero di posti può essere una costante o il registro cl.':
    'The number of places can be a constant or the register cl.',
  'ah, bh, ch e dh non si combinano con i registri a 64 bit o con r8-r15.':
    'ah, bh, ch and dh do not combine with 64-bit registers or with r8-r15.',
  // lab/x86/att.mjs
  'movzlq non esiste: movl su un registro a 32 bit azzera già la metà alta.':
    'movzlq does not exist: movl on a 32-bit register already clears the upper half.',
  'I segmenti come ': 'Segments such as ',
  ' servono ai thread e alle librerie: il simulatore non li ha.':
    ' serve threads and libraries: the simulator does not have them.',
  // lab/x86/isa.mjs
  'i valori confrontati sono uguali (ZF = 1)': 'the values compared are equal (ZF = 1)',
  'i valori confrontati sono diversi (ZF = 0)': 'the values compared are different (ZF = 0)',
  'il primo è minore del secondo, con segno (SF diverso da OF)':
    'the first is less than the second, signed (SF different from OF)',
  'il primo è maggiore o uguale, con segno (SF uguale a OF)':
    'the first is greater or equal, signed (SF equal to OF)',
  'il primo è minore o uguale, con segno (ZF = 1 oppure SF diverso da OF)':
    'the first is less or equal, signed (ZF = 1 or SF different from OF)',
  'il primo è maggiore, con segno (ZF = 0 e SF uguale a OF)':
    'the first is greater, signed (ZF = 0 and SF equal to OF)',
  'il primo è minore, senza segno (CF = 1)': 'the first is less, unsigned (CF = 1)',
  'il primo è maggiore o uguale, senza segno (CF = 0)': 'the first is greater or equal, unsigned (CF = 0)',
  'il primo è minore o uguale, senza segno (CF = 1 oppure ZF = 1)':
    'the first is less or equal, unsigned (CF = 1 or ZF = 1)',
  'il primo è maggiore, senza segno (CF = 0 e ZF = 0)': 'the first is greater, unsigned (CF = 0 and ZF = 0)',
  'il risultato è negativo (SF = 1)': 'the result is negative (SF = 1)',
  'il risultato non è negativo (SF = 0)': 'the result is not negative (SF = 0)',
  'l’operazione con segno è traboccata (OF = 1)': 'the signed operation has overflowed (OF = 1)',
  'non c’è traboccamento con segno (OF = 0)': 'there is no signed overflow (OF = 0)',
  'il byte basso ha un numero pari di bit a 1 (PF = 1)':
    'the low byte has an even number of bits at 1 (PF = 1)',
  'il byte basso ha un numero dispari di bit a 1 (PF = 0)':
    'the low byte has an odd number of bits at 1 (PF = 0)',
  'il risultato è zero (ZF = 1)': 'the result is zero (ZF = 1)',
  'il risultato non è zero (ZF = 0)': 'the result is not zero (ZF = 0)',
  'Copia il secondo operando nel primo. L’origine non cambia e i flag nemmeno.':
    'Copies the second operand into the first. The source does not change, and neither do the flags.',
  'Copia un valore piccolo in un registro più grande e mette a zero i bit aggiunti (numeri senza segno).':
    'Copies a small value into a larger register and sets the added bits to zero (unsigned numbers).',
  'Copia un valore piccolo in un registro più grande ripetendo il bit del segno (numeri con segno).':
    'Copies a small value into a larger register repeating the sign bit (signed numbers).',
  'Estende un valore con segno da 32 a 64 bit.': 'Extends a signed value from 32 to 64 bits.',
  'Calcola l’indirizzo scritto fra parentesi e lo mette nel registro, senza leggere la memoria.':
    'Computes the address written in brackets and puts it in the register, without reading memory.',
  'Scambia i due operandi.': 'Swaps the two operands.',
  'Sottrae 8 a rsp e scrive l’operando in cima allo stack.':
    'Subtracts 8 from rsp and writes the operand on top of the stack.',
  'Legge il valore in cima allo stack, lo copia nell’operando e aggiunge 8 a rsp.':
    'Reads the value on top of the stack, copies it into the operand and adds 8 to rsp.',
  'Somma il secondo operando al primo.': 'Adds the second operand to the first.',
  'Sottrae il secondo operando dal primo.': 'Subtracts the second operand from the first.',
  'Somma il secondo operando e il riporto CF al primo.':
    'Adds the second operand and the carry CF to the first.',
  'Sottrae dal primo il secondo operando e il prestito CF.':
    'Subtracts the second operand and the borrow CF from the first.',
  'Aggiunge 1. Non modifica CF.': 'Adds 1. It does not change CF.',
  'Sottrae 1. Non modifica CF.': 'Subtracts 1. It does not change CF.',
  'Calcola l’AND bit a bit, butta il risultato e conserva i flag. test rax, rax controlla se rax è zero.':
    'Computes the bitwise AND, throws the result away and keeps the flags. test rax, rax checks whether rax is zero.',
  'Moltiplica rax per l’operando, senza segno. Il prodotto di 128 bit va in rdx:rax.':
    'Multiplies rax by the operand, unsigned. The 128-bit product goes into rdx:rax.',
  'Moltiplica con segno. Con un operando il prodotto va in rdx:rax, con due o tre nel primo registro.':
    'Signed multiplication. With one operand the product goes into rdx:rax, with two or three into the first register.',
  'Divide rdx:rax per l’operando, senza segno: quoziente in rax, resto in rdx. Prima della divisione rdx va azzerato.':
    'Divides rdx:rax by the operand, unsigned: quotient in rax, remainder in rdx. Before the division rdx must be cleared.',
  'Divide rdx:rax per l’operando, con segno: quoziente in rax, resto in rdx. Prima si usa cqo per estendere il segno.':
    'Divides rdx:rax by the operand, signed: quotient in rax, remainder in rdx. Use cqo first to extend the sign.',
  'Estende il segno di al in ax.': 'Extends the sign of al into ax.',
  'Estende il segno di ax in eax.': 'Extends the sign of ax into eax.',
  'Estende il segno di eax in rax.': 'Extends the sign of eax into rax.',
  'Estende il segno di ax in dx:ax.': 'Extends the sign of ax into dx:ax.',
  'Estende il segno di eax in edx:eax, prima di idiv a 32 bit.':
    'Extends the sign of eax into edx:eax, before a 32-bit idiv.',
  'Estende il segno di rax in rdx:rax, prima di idiv a 64 bit.':
    'Extends the sign of rax into rdx:rax, before a 64-bit idiv.',
  'AND bit a bit: resta 1 solo dove entrambi hanno 1. Serve a isolare dei bit.':
    'Bitwise AND: 1 stays only where both have 1. It serves to isolate bits.',
  'OR bit a bit: 1 dove almeno uno dei due ha 1. Serve ad accendere dei bit.':
    'Bitwise OR: 1 where at least one of the two has 1. It serves to turn bits on.',
  'OR esclusivo bit a bit: 1 dove i bit sono diversi. xor eax, eax azzera rax.':
    'Bitwise exclusive OR: 1 where the bits are different. xor eax, eax clears rax.',
  'Inverte tutti i bit. Non modifica i flag.': 'Inverts all the bits. It does not change the flags.',
  'Come shl.': 'Same as shl.',
  'Sposta i bit a destra ripetendo il segno: ogni posto divide per 2 un numero con segno, arrotondando verso il basso.':
    'Shifts the bits right repeating the sign: each place divides a signed number by 2, rounding downwards.',
  'Ruota i bit a sinistra: quelli che escono rientrano da destra.':
    'Rotates the bits left: those that go out come back from the right.',
  'Copia in CF il bit indicato dal secondo operando.': 'Copies into CF the bit named by the second operand.',
  'Trova la posizione del primo bit a 1 partendo dal meno significativo.':
    'Finds the position of the first bit at 1 starting from the least significant.',
  'Trova la posizione del primo bit a 1 partendo dal più significativo.':
    'Finds the position of the first bit at 1 starting from the most significant.',
  'Conta i bit a 1.': 'Counts the bits at 1.',
  'Inverte l’ordine dei byte del registro.': 'Reverses the order of the bytes of the register.',
  'Sottrae 1 a rcx e salta se rcx non è zero.': 'Subtracts 1 from rcx and jumps if rcx is not zero.',
  'Salta se rcx è zero.': 'Jumps if rcx is zero.',
  'Mette sullo stack l’indirizzo dell’istruzione successiva e salta alla funzione.':
    'Puts the address of the next instruction on the stack and jumps to the function.',
  'Toglie dallo stack l’indirizzo di ritorno e riprende da lì.':
    'Takes the return address off the stack and resumes from there.',
  'Chiude il record di attivazione: rsp torna a rbp e rbp viene ripristinato dallo stack.':
    'Closes the activation record: rsp goes back to rbp and rbp is restored from the stack.',
  'Segna un punto in cui un salto può arrivare. Non fa altro: serve a riconoscere i salti provocati da un attacco.':
    'Marks a point where a jump can arrive. It does nothing else: it serves to recognize jumps caused by an attack.',
  'int 0x80 chiede un servizio a Linux nel modo dei programmi a 32 bit: il numero è in eax, gli argomenti in ebx, ecx, edx.':
    'int 0x80 asks Linux for a service in the way of 32-bit programs: the number is in eax, the arguments in ebx, ecx, edx.',
  'Chiede un servizio al sistema operativo: il numero è in rax, gli argomenti in rdi, rsi, rdx. Modifica rcx e r11.':
    'Asks the operating system for a service: the number is in rax, the arguments in rdi, rsi, rdx. It changes rcx and r11.',
  'Nel laboratorio termina il programma. In un sistema reale un programma ordinario non può eseguirla.':
    'In the laboratory it ends the program. On a real system an ordinary program cannot run it.',
  'Azzera CF.': 'Clears CF.',
  'Mette CF a 1.': 'Sets CF to 1.',
  'Inverte CF.': 'Inverts CF.',
  'Le istruzioni sulle stringhe avanzano verso indirizzi crescenti.':
    'String instructions move towards increasing addresses.',
  'Le istruzioni sulle stringhe procedono verso indirizzi decrescenti.':
    'String instructions move towards decreasing addresses.',
  'Copia {0} da [rsi] a [rdi] e fa avanzare entrambi.':
    'Copies {0} from [rsi] to [rdi] and moves both forward.',
  'Scrive {0} da al, ax, eax o rax in [rdi] e fa avanzare rdi.':
    'Writes {0} from al, ax, eax or rax to [rdi] and moves rdi forward.',
  'Legge {0} da [rsi] in al, ax, eax o rax e fa avanzare rsi.':
    'Reads {0} from [rsi] into al, ax, eax or rax and moves rsi forward.',
  'Confronta l’accumulatore con {0} in [rdi] e fa avanzare rdi.':
    'Compares the accumulator with {0} at [rdi] and moves rdi forward.',
  'Confronta {0} in [rsi] con quelli in [rdi] e fa avanzare entrambi.':
    'Compares {0} at [rsi] with those at [rdi] and moves both forward.',
  'Copia il secondo operando nel primo soltanto se ': 'Copies the second operand into the first only if ',
  'Scrive 1 nel byte se la condizione è vera, altrimenti 0. La condizione: ':
    'Writes 1 in the byte if the condition is true, otherwise 0. The condition: ',
  // lab/x86/machine.mjs
  'ci sono più pop che push': 'there are more pops than pushes',
  'fra gli altri 0 (read), 1 (write), 2 (open), 12 (brk) e 60 (exit)':
    'among others 0 (read), 1 (write), 2 (open), 12 (brk) and 60 (exit)',
  'fra gli altri 1 (exit), 3 (read), 4 (write) e 45 (brk)':
    'among others 1 (exit), 3 (read), 4 (write) and 45 (brk)',
  'Il programma comincia da _start, che nessuno ha chiamato: ret non trova un punto a cui tornare. Per terminare serve la syscall exit: mov rax, 60, poi il codice in rdi, poi syscall.':
    'The program starts from _start, which nobody has called: ret finds no point to go back to. To end you need the exit syscall: mov rax, 60, then the code in rdi, then syscall.',
  'L’esecuzione ha superato l’ultima istruzione. Un programma termina con la syscall exit (rax = 60), una funzione con ret.':
    'The run went past the last instruction. A program ends with the exit syscall (rax = 60), a function with ret.',
  'L’esecuzione è saltata a {0}, che non è l’indirizzo di un’istruzione. Se è successo con ret, lo stack non era nello stato di partenza: ogni push deve avere la sua pop.':
    'The run jumped to {0}, which is not the address of an instruction. If it happened with ret, the stack was not in its starting state: every push must have its pop.',
  'int 3 ferma il programma: Linux invia al processo il segnale SIGTRAP. Senza un debugger il programma termina.':
    'int 3 stops the program: Linux sends the process the signal SIGTRAP. Without a debugger the program ends.',
  'int {0} non è permesso a un programma: su Linux esiste soltanto int 0x80.':
    'int {0} is not allowed to a program: on Linux only int 0x80 exists.',
  'Divisione per zero.': 'Division by zero.',
  'Il quoziente non entra nel registro. ': 'The quotient does not fit in the register. ',
  'Prima di idiv usa cqo (o cdq a 32 bit) per preparare rdx.':
    'Before idiv use cqo (or cdq with 32 bits) to prepare rdx.',
  'Prima di div azzera rdx, per esempio con xor edx, edx.':
    'Before div clear rdx, for example with xor edx, edx.',
  // lab/x86/processor.mjs
  prefisso: 'prefix',
  'Cambia il modo di leggere i byte che seguono: per esempio operandi a 16 bit o ripetizione.':
    'It changes the way the following bytes are read: for example 16-bit operands or repetition.',
  'REX: indica operandi a 64 bit e i registri da r8 a r15.':
    'REX: it marks 64-bit operands and the registers from r8 to r15.',
  'codice operativo': 'operation code',
  'Il codice dell’operazione.': 'The code of the operation.',
  'ModR/M: quali registri usare, o come formare l’indirizzo.':
    'ModR/M: which registers to use, or how to form the address.',
  'SIB: registro di base, indice e scala dell’indirizzo.':
    'SIB: base register, index and scale of the address.',
  spostamento: 'displacement',
  'La distanza da sommare all’indirizzo, a cominciare dal byte meno significativo.':
    'The distance to add to the address, starting from the least significant byte.',
  immediato: 'immediate',
  'Il numero scritto nell’istruzione, a cominciare dal byte meno significativo.':
    'The number written in the instruction, starting from the least significant byte.',
  ' Vale {0}{1}.': ' It is {0}{1}.',
  ', cioè 0x{0}': ', that is 0x{0}',
  'Quanti byte aggiungere a rip per arrivare alla destinazione, contati dall’istruzione che segue.':
    'How many bytes to add to rip to reach the destination, counted from the instruction that follows.',
  'L’istruzione occupa {0}, dall’indirizzo {1} al {2}. In x86-64 la lunghezza varia da 1 a 15 byte. Un processore reale ne legge 16 o 32 per volta dalla cache, così le istruzioni seguenti sono già pronte.':
    'The instruction takes {0}, from the address {1} to {2}. In x86-64 the length varies from 1 to 15 bytes. A real processor reads 16 or 32 of them at a time from the cache, so the following instructions are already at hand.',
  '{0} L’unità di controllo prepara i segnali per la ALU e per la memoria e i registri indicati consegnano il loro contenuto.':
    '{0} The control unit prepares the signals for the ALU and for the memory, and the registers named hand over their content.',
  'Un solo byte basta a dire tutto: l’operazione e i registri che usa.':
    'A single byte is enough to say everything: the operation and the registers it uses.',
  'I {0} byte si dividono in campi: codice dell’operazione, registri, indirizzi, numeri.':
    'The {0} bytes are divided into fields: code of the operation, registers, addresses, numbers.',
  'Il confronto è stato fatto prima da un’altra istruzione, che ha lasciato l’esito nei flag. Un processore reale prova a indovinare la strada prima di conoscerla; se sbaglia butta il lavoro anticipato e perde una quindicina di cicli.':
    'The comparison was made earlier by another instruction, which left the outcome in the flags. A real processor tries to guess the path before knowing it; if it is wrong it throws away the work done in advance and loses about fifteen cycles.',
  'int provoca un’eccezione voluta: il processore cerca nella tabella delle eccezioni la voce 128 e passa in modalità kernel. È il modo dei programmi a 32 bit; Linux lo accetta ancora, con numeri e registri diversi da quelli di syscall.':
    'int causes an intended exception: the processor looks up entry 128 in the exception table and switches to kernel mode. It is the way of 32-bit programs; Linux still accepts it, with numbers and registers different from those of syscall.',
  'Il processore passa dalla modalità utente a quella privilegiata, detta kernel, e salta a un indirizzo stabilito dal sistema operativo. Al ritorno riprende la modalità utente. rcx e r11 servono a conservare rip e i flag.':
    'The processor goes from user mode to the privileged one, called kernel mode, and jumps to an address fixed by the operating system. On the way back it returns to user mode. rcx and r11 serve to keep rip and the flags.',
  'I numeri con la virgola hanno registri propri, gli xmm, e circuiti propri: la ALU degli interi non saprebbe leggere segno, esponente e mantissa.':
    'Numbers with decimals have registers of their own, the xmm ones, and circuits of their own: the integer ALU could not read sign, exponent and mantissa.',
  'Un’unità apposita allinea gli esponenti, calcola con le mantisse e arrotonda il risultato a quello rappresentabile più vicino. Una somma o una moltiplicazione richiedono circa quattro cicli, una divisione da dieci a venti.':
    'A dedicated unit aligns the exponents, computes with the mantissas and rounds the result to the closest one that can be represented. An addition or a multiplication takes about four cycles, a division from ten to twenty.',
  'La divisione si calcola per passi, un gruppo di bit alla volta: richiede da dieci a qualche decina di cicli, contro uno di una somma e circa tre di una moltiplicazione.':
    'Division is computed in steps, one group of bits at a time: it takes from ten to a few tens of cycles, against one for an addition and about three for a multiplication.',
  'La ALU somma copie del primo numero spostate a sinistra, una per ogni bit a 1 del secondo. I circuiti lo fanno insieme: bastano circa tre cicli.':
    'The ALU adds copies of the first number shifted left, one for each bit at 1 of the second. The circuits do it all together: about three cycles are enough.',
  'Un indirizzo ha la forma base + indice × scala + distanza. La scala, 1, 2, 4 o 8, è la dimensione di un elemento: per questo una sola istruzione può leggere un elemento di un array.':
    'An address has the form base + index × scale + distance. The scale, 1, 2, 4 or 8, is the size of an element: this is why a single instruction can read an element of an array.',
  'La ALU riceve gli operandi e ne combina i bit; per una somma il riporto passa da una cifra alla seguente. I flag annotano se il risultato è zero, negativo o troppo grande.':
    'The ALU receives the operands and combines their bits; in an addition the carry passes from one digit to the next. The flags note whether the result is zero, negative or too large.',
  'I byte vengono conservati a cominciare dal meno significativo, l’ordine detto little endian. Un processore reale li scrive prima nella cache e aggiorna la RAM più tardi.':
    'The bytes are stored starting from the least significant one, the order called little endian. A real processor writes them in the cache first and updates RAM later.',
  'La RAM risponde dopo circa duecento cicli, la cache più vicina dopo quattro o cinque. Per questo un processore copia nella cache 64 byte per volta, sperando che servano anche i vicini.':
    'RAM answers after about two hundred cycles, the closest cache after four or five. This is why a processor copies 64 bytes at a time into the cache, hoping that the neighbors will be needed too.',
  ' Una scrittura a 32 bit azzera la metà alta del registro.':
    ' A 32-bit write clears the upper half of the register.',
  'rip aumenta di {0}, la lunghezza dell’istruzione: indica così quella che segue nella RAM. Un programma si esegue in ordine perché rip avanza da solo.':
    'rip grows by {0}, the length of the instruction: so it points to the one that follows in RAM. A program runs in order because rip moves forward by itself.',
  'Un salto è un nuovo valore di rip': 'A jump is a new value of rip',
  'Saltare significa scrivere in rip un altro indirizzo. Cicli, decisioni e chiamate di funzione si riducono tutti a questo.':
    'To jump means to write another address in rip. Loops, decisions and function calls all come down to this.',
  'La CPU sospende il programma e chiama il sistema operativo, che di solito lo chiude con un messaggio: errore di segmentazione per un indirizzo vietato, errore aritmetico per una divisione impossibile.':
    'The CPU suspends the program and calls the operating system, which usually closes it with a message: segmentation fault for a forbidden address, arithmetic error for an impossible division.',
  'x86-64, sintassi Intel': 'x86-64, Intel syntax',
  segno: 'sign',
  parità: 'parity',
  'Un registro xmm ha 128 bit: qui si vede la metà che contiene il numero, cioè la più bassa.':
    'An xmm register has 128 bits: here you see the half that holds the number, that is the lower one.',
  'Le ultime 32 cifre binarie si chiamano {0}, le ultime 16 {1}, le ultime 8 {2}: sono nomi per una parte dello stesso registro.':
    'The last 32 binary digits are called {0}, the last 16 {1}, the last 8 {2}: they are names for a part of the same register.',
  'jl oppure jb': 'jl or jb',
  'I byte sono quelli che produce NASM.': 'The bytes are those that NASM produces.',
  'copie fra registri e memoria': 'copies between registers and memory',
  'operazioni sullo stack': 'operations on the stack',
  'operazioni su sequenze': 'operations on sequences',
  'syscall conserva rip e i flag, passa in modalità kernel e salta a un indirizzo che il kernel ha scelto all’avvio.':
    'syscall keeps rip and the flags, switches to kernel mode and jumps to an address that the kernel chose at start-up.',
  // lab/x86/story.mjs
  'Calcola {0} = {1}. La memoria non viene letta.': 'Computes {0} = {1}. Memory is not read.',
  'Il valore passa da {0} a {1} bit e {2}: {3}.': 'The value goes from {0} to {1} bits and {2}: {3}.',
  'i bit aggiunti valgono 0': 'the added bits are 0',
  'i bit aggiunti ripetono il segno': 'the added bits repeat the sign',
  'Lo stack cresce verso indirizzi più bassi: rsp − {0} = {1}.':
    'The stack grows towards lower addresses: rsp − {0} = {1}.',
  'Scrive in cima allo stack l’indirizzo di ritorno {0}: ret lo userà per tornare qui.':
    'Writes on top of the stack the return address {0}: ret will use it to come back here.',
  'Legge in cima allo stack l’indirizzo di ritorno: {0}.':
    'Reads the return address from the top of the stack: {0}.',
  'Il valore letto esce dallo stack: rsp + {0} = {1}. I byte restano nella RAM, sotto la cima.':
    'The value read leaves the stack: rsp + {0} = {1}. The bytes stay in RAM, below the top.',
  'Legge dallo stack, all’indirizzo contenuto in rbp, il valore precedente di rbp: {0}.':
    'Reads from the stack, at the address held in rbp, the previous value of rbp: {0}.',
  'byte invertiti: {0}': 'bytes reversed: {0}',
  'bit a 1 in {0}: {1}': 'bits at 1 in {0}: {1}',
  'primo bit a 1 di {0}: {1}': 'first bit at 1 of {0}: {1}',
  'ultimo bit a 1 di {0}: {1}': 'last bit at 1 of {0}: {1}',
  'bit {0} di {1} = {2}': 'bit {0} of {1} = {2}',
  'La ALU esegue {0}.': 'The ALU carries out {0}.',
  '{0} ÷ {1} = {2}, resto {3}': '{0} ÷ {1} = {2}, remainder {3}',
  '{0}La ALU divide {1} per {2}: quoziente {3}, resto {4}.':
    '{0}The ALU divides {1} by {2}: quotient {3}, remainder {4}.',
  'rdx e rax insieme contengono il dividendo. ': 'rdx and rax together hold the dividend. ',
  'bit del segno ripetuto': 'sign bit repeated',
  'Ripete il bit del segno per occupare lo spazio più grande.':
    'Repeats the sign bit to fill the larger space.',
  'rcx conta i giri che mancano: {0} − 1 = {1}.{2}': 'rcx counts the iterations left: {0} − 1 = {1}.{2}',
  ' Non è zero: il ciclo continua.': ' It is not zero: the loop goes on.',
  ' È zero: il ciclo termina.': ' It is zero: the loop ends.',
  'Il controllo guarda rcx: {0}': 'The control unit looks at rcx: {0}',
  'non è zero, il salto non avviene.': 'it is not zero, the jump is not taken.',
  'è zero, il salto avviene.': 'it is zero, the jump is taken.',
  'rcx vale 0: non c’è nulla da ripetere.': 'rcx is 0: there is nothing to repeat.',
  'Con {0} l’operazione si ripete {1} {2}, una per elemento. La prima lettura è all’indirizzo {3}.':
    'With {0} the operation is repeated {1} {2}, once for each element. The first read is at the address {3}.',
  volta: 'time',
  'Scrive {0} elementi da {1}, a partire da {2}.': 'Writes {0} elements of {1}, starting from {2}.',
  confronto: 'comparison',
  'La ALU confronta i valori e conserva soltanto i flag.':
    'The ALU compares the values and stores only the flags.',
  'Il controllo modifica il flag.': 'The control unit changes the flag.',
  // lab/x86/vector-code.mjs
  '{0} non accetta un numero scritto nell’istruzione: mettilo nella sezione .data, per esempio x dq 1.5, e poi {1} {2}, [x].':
    '{0} does not accept a number written in the instruction: put it in the .data section, for example x dq 1.5, and then {1} {2}, [x].',
  '{0} si usa con i registri xmm. Per passare da un registro ordinario a uno xmm servono movq, movd o cvtsi2sd.':
    '{0} is used with the xmm registers. To go from an ordinary register to an xmm one you need movq, movd or cvtsi2sd.',
  'Dimensione ambigua: scrivi dword o qword davanti all’indirizzo.':
    'Ambiguous size: write dword or qword before the address.',
  '{0} legge o scrive {1} byte in memoria, non {2}.': '{0} reads or writes {1} bytes in memory, not {2}.',
  // lab/x86/vector-run.mjs
  '{0} richiede in memoria un indirizzo multiplo di 16, e 0x{1} non lo è. Con dati non allineati si usa movups.':
    '{0} requires a memory address that is a multiple of 16, and 0x{1} is not. With unaligned data you use movups.',
  // lab/x86/vector-story.mjs
  'La RAM riceve l’indirizzo {0} e risponde con 16 byte.':
    'RAM receives the address {0} and answers with 16 bytes.',
  'La RAM riceve l’indirizzo {0} e risponde con {1} byte: {2}.':
    'RAM receives the address {0} and answers with {1} bytes: {2}.',
  'Scrive 16 byte nella RAM a partire da {0}.': 'Writes 16 bytes to RAM starting from {0}.',
  'Scrive {0} nella RAM all’indirizzo {1}, {2} byte.': 'Writes {0} to RAM at the address {1}, {2} bytes.',
  'L’unità per i numeri con la virgola confronta {0} e {1} e scrive l’esito nei flag, come se fossero senza segno.':
    'The floating-point unit compares {0} and {1} and writes the outcome in the flags, as if they were unsigned.',
  'Il numero {0} diventa l’intero {1}{2}.': 'The number {0} becomes the integer {1}{2}.',
  ': la parte dopo la virgola si perde': ': the part after the point is lost',
  ', il più vicino': ', the closest one',
  'Il numero passa da {0} bit: {1}.': 'The number goes from {0} bits: {1}.',
  'tutti i bit a 0': 'all bits at 0',
  '16 byte': '16 bytes',
  '{0} con sé stesso: ogni bit diventa 0, e il registro contiene il numero 0.':
    '{0} with itself: every bit becomes 0, and the register holds the number 0.',
  'Una sola istruzione lavora su {0} numeri affiancati, ciascuno per conto proprio.':
    'A single instruction works on {0} numbers side by side, each on its own.',
  'I bit dei due operandi si combinano posto per posto.':
    'The bits of the two operands are combined place by place.',
  // lab/x86/vector.mjs
  'numeri a precisione singola': 'single precision numbers',
  'numeri a precisione doppia': 'double precision numbers',
  'quattro numeri a precisione singola, tutti insieme': 'four single precision numbers, all together',
  'due numeri a precisione doppia, tutti insieme': 'two double precision numbers, all together',
  'Sottrae dal primo il secondo:': 'Subtracts the second from the first:',
  'Conserva il minore fra': 'Keeps the smaller of',
  'Divide il primo per il secondo:': 'Divides the first by the second:',
  'Conserva il maggiore fra': 'Keeps the larger of',
  'Calcola la radice quadrata del secondo operando:': 'Computes the square root of the second operand:',
  'AND con il primo invertito': 'AND with the first inverted',
  '{0} fra tutti i bit dei due registri.{1}': '{0} between all the bits of the two registers.{1}',
  ' Un registro con sé stesso dà zero.': ' A register with itself gives zero.',
  ' Un registro con sé stesso dà zero: è il modo più breve per azzerarlo.':
    ' A register with itself gives zero: it is the shortest way to clear it.',
  '{0} i {1} interi da {2} bit dei due registri.': '{0} the {1} integers of {2} bits of the two registers.',
  'Confronta, uguali o no,': 'Compares, equal or not,',
  'Confronta, maggiore o no,': 'Compares, greater or not,',
  'Moltiplica i quattro interi da 32 bit dei due registri.':
    'Multiplies the four 32-bit integers of the two registers.',
  'Confronta due numeri e scrive l’esito nei flag, come un confronto senza segno: dopo si usano ja, jb, je.':
    'Compares two numbers and writes the outcome in the flags, like an unsigned comparison: afterwards you use ja, jb, je.',
  'Trasforma un intero in un numero {0}.': 'Turns an integer into a number {0}.',
  'a precisione singola': 'with single precision',
  'a precisione doppia': 'with double precision',
  'Trasforma un numero in un intero: la parte dopo la virgola si perde.':
    'Turns a number into an integer: the part after the point is lost.',
  'Trasforma un numero nell’intero più vicino.': 'Turns a number into the closest integer.',
  'Copia un numero {0}.': 'Copies a number {0}.',
  'a precisione singola, 4 byte': 'with single precision, 4 bytes',
  'a precisione doppia, 8 byte': 'with double precision, 8 bytes',
  'Trasforma un numero da precisione singola a doppia.': 'Turns a number from single to double precision.',
  'Trasforma un numero da precisione doppia a singola: può perdere cifre.':
    'Turns a number from double to single precision: it can lose digits.',
  'Trasforma due numeri da precisione singola a doppia.':
    'Turns two numbers from single to double precision.',
  'Trasforma due numeri da precisione doppia a singola.':
    'Turns two numbers from double to single precision.',
  'Trasforma quattro interi in numeri a precisione singola.':
    'Turns four integers into single precision numbers.',
  'Trasforma quattro numeri in interi: la parte dopo la virgola si perde.':
    'Turns four numbers into integers: the part after the point is lost.',
  'Trasforma due interi in numeri a precisione doppia.': 'Turns two integers into double precision numbers.',
  'Copia tutti i 16 byte di un registro xmm.{0}': 'Copies all the 16 bytes of an xmm register.{0}',
  ' In memoria l’indirizzo deve essere un multiplo di 16.':
    ' In memory the address must be a multiple of 16.',
  'Copia 32 bit fra un registro ordinario e uno xmm, senza trasformarli.':
    'Copies 32 bits between an ordinary register and an xmm one, without converting them.',
  'Copia 64 bit fra un registro ordinario, la memoria e un registro xmm, senza trasformarli.':
    'Copies 64 bits between an ordinary register, the memory and an xmm register, without converting them.',
  'Intreccia i due numeri bassi dei due registri.': 'Interleaves the two low numbers of the two registers.',
  'Intreccia i due numeri alti dei due registri.': 'Interleaves the two high numbers of the two registers.',
  'Mette insieme i numeri bassi dei due registri.': 'Puts together the low numbers of the two registers.',
  'Mette insieme i numeri alti dei due registri.': 'Puts together the high numbers of the two registers.',
  'Copia la metà bassa del secondo registro in quella alta del primo.':
    'Copies the lower half of the second register into the upper half of the first.',
  'Copia la metà alta del secondo registro in quella bassa del primo.':
    'Copies the upper half of the second register into the lower half of the first.',
  'Intreccia gli elementi dei due registri.': 'Interleaves the elements of the two registers.',
  'Copia 8 byte fra la memoria e la metà {0} di un registro xmm; l’altra metà resta com’è.':
    'Copies 8 bytes between the memory and the {0} half of an xmm register; the other half stays as it is.',
  alta: 'upper',
  bassa: 'lower',
  'Somma a due a due i numeri vicini di ciascun registro.':
    'Adds in pairs the neighboring numbers of each register.',
  'Somma i due numeri di ciascun registro.': 'Adds the two numbers of each register.',
  'Sceglie quattro numeri fra quelli dei due registri, secondo i bit dell’ultimo operando.':
    'Chooses four numbers among those of the two registers, according to the bits of the last operand.',
  'Copia quattro numeri nell’ordine scelto dall’ultimo operando.':
    'Copies four numbers in the order chosen by the last operand.',
  'Arrotonda: 0 al più vicino, 1 verso il basso, 2 verso l’alto, 3 verso lo zero.':
    'Rounds: 0 to the nearest, 1 downwards, 2 upwards, 3 towards zero.',
};
