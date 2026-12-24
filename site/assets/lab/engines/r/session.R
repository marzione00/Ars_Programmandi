# A program of R as the laboratory runs it: from its first line, in an empty workspace, with the values prepared for
# the keyboard. What it prints goes to the page while it is printed; the rest, one line for each event, begins
# with a mark that changes at every run.
base::options(
  lab.sessione = base::local(
    {
      righe <- character()
      posizione <- 0L
      chiuso <- FALSE
      segno <- ''
      vero <- NULL
      guasto <- NULL
      manca <- ''
      di_serie <- search()
      opzioni <- options()
      cartella <- getwd()

      js <- function(x) {
        x <- iconv(enc2utf8(as.character(x)), 'UTF-8', 'UTF-8', sub = '?')
        x[is.na(x)] <- 'NA'
        x <- gsub(
          '\n',
          '\\n',
          gsub(
            '\t',
            '\\t',
            gsub('"', '\\"', gsub('\\', '\\\\', x, fixed = TRUE), fixed = TRUE),
            fixed = TRUE
          ),
          fixed = TRUE
        )
        if (length(x)) paste0('"', gsub('[[:cntrl:]]', ' ', x), '"') else character()
      }
      arr <- function(x) paste0('[', paste(x, collapse = ','), ']')
      manda <- function(tipo, testo) cat('\001', segno, tipo, testo, '\n', sep = '', file = vero)

      # ---- The keyboard
      # A program that needs a value not typed yet stops here; the page asks for it and runs the program again.
      prossima <- function() {
        if (posizione < length(righe)) {
          posizione <<- posizione + 1L
          return(righe[posizione])
        }
        if (!chiuso) {
          invokeRestart('lab.ingresso')
        }
        NULL
      }
      tutte <- function() {
        prese <- character()
        while (!is.null(una <- prossima())) {
          prese <- c(prese, una)
        }
        prese
      }
      tastiera <- structure(list('tastiera'), class = 'tastiera')
      sua <- function(con) inherits(con, 'tastiera') || identical(con, 'stdin')
      strumenti <- list(
        readline = function(prompt = '') {
          cat(prompt)
          una <- prossima()
          if (is.null(una)) '' else una
        },
        stdin = function() tastiera,
        file = function(description = '', open = '', ...) {
          if (identical(description, 'stdin')) tastiera else base::file(description, open, ...)
        },
        readLines = function(con = stdin(), n = -1L, ...) {
          if (!sua(con)) {
            return(base::readLines(con, n, ...))
          }
          if (n < 0L) {
            return(tutte())
          }
          prese <- character()
          while (length(prese) < n && !is.null(una <- prossima())) {
            prese <- c(prese, una)
          }
          prese
        },
        scan = function(
          file = '',
          what = double(),
          nmax = -1L,
          n = -1L,
          sep = '',
          ...,
          nlines = 0L,
          quiet = FALSE,
          text
        ) {
          if (!missing(text) || !sua(file) && !identical(file, '')) {
            chiamata <- match.call()
            chiamata[[1L]] <- base::scan
            return(eval(chiamata, parent.frame()))
          }
          # As in a terminal: up to an empty line, to the end or to the number of values that were asked for.
          prese <- character()
          voluti <- max(n, nmax)
          leggi <- function() {
            if (n > 0L) {
              base::scan(what = what, n = n, sep = sep, ..., quiet = TRUE, text = prese)
            } else {
              base::scan(what = what, nmax = nmax, sep = sep, ..., quiet = TRUE, text = prese)
            }
          }
          while (!is.null(una <- prossima())) {
            if (!nzchar(trimws(una))) {
              break
            }
            prese <- c(prese, una)
            if (nlines > 0L && length(prese) >= nlines || voluti > 0L && length(leggi()) >= voluti) break
          }
          valori <- if (length(prese)) leggi() else what[0L]
          if (!quiet) {
            message('Read ', length(valori), if (length(valori) == 1L) ' item' else ' items')
          }
          valori
        },
        menu = function(choices, graphics = FALSE, title = NULL) {
          if (length(title)) {
            cat(title, '\n')
          }
          cat(paste0(seq_along(choices), ': ', choices), sep = '\n')
          cat('\nSelection: ')
          scelta <- suppressWarnings(as.integer(prossima()))
          if (length(scelta) && !is.na(scelta) && scelta %in% seq_along(choices)) scelta else 0L
        },
        install.packages = function(pkgs, ...) {
          for (nome in pkgs) {
            if (!nzchar(system.file(package = nome))) {
              manca <<- nome
              invokeRestart('lab.pacchetto')
            }
          }
          invisible()
        },
        View = function(x, title) print(x),
        q = function(save = 'no', status = 0, runLast = TRUE) invokeRestart('lab.fine', status)
      )
      strumenti$quit <- strumenti$q
      for (lettore in c('read.table', 'read.csv', 'read.csv2', 'read.delim', 'read.delim2')) {
        strumenti[[lettore]] <- local({
          vera <- get(lettore, envir = asNamespace('utils'))
          function(file, ...) if (!missing(file) && sua(file)) vera(text = tutte(), ...) else vera(file, ...)
        })
      }
      registerS3method('close', 'tastiera', function(con, ...) invisible(NULL))
      registerS3method('open', 'tastiera', function(con, ...) invisible(NULL))
      attach(strumenti, name = 'laboratorio', warn.conflicts = FALSE)
      di_serie <- c(di_serie, 'laboratorio')

      # ---- What went wrong
      interna <- function(chiamata) {
        is.call(chiamata) &&
          (identical(chiamata[[1L]], quote(eval)) ||
            identical(chiamata[[1L]], quote(withVisible)) ||
            is.function(chiamata[[1L]]))
      }
      # An error says where it was born: the line of the innermost statement of the program that was at work.
      linea <- function(file) {
        trovata <- 0L
        for (chiamata in sys.calls()) {
          rif <- attr(chiamata, 'srcref')
          if (!is.null(rif) && identical(attr(rif, 'srcfile')$filename, file)) trovata <- as.integer(rif)[1L]
        }
        trovata
      }
      detta <- function(parola, c) {
        chiamata <- conditionCall(c)
        testo <- conditionMessage(c)
        passi <- getOption('lab.passi')
        if (!is.null(passi)) {
          chiamata <- passi$scritta(chiamata)
        }
        if (is.null(chiamata) || interna(chiamata)) {
          return(paste0(parola, ': ', testo))
        }
        dove <- tryCatch(deparse(chiamata, nlines = 1L)[1L], error = function(e) '')
        if (nchar(dove) > 70L) {
          dove <- paste0(substr(dove, 1L, 69L), '\u2026')
        }
        if (nzchar(dove)) paste0(parola, ' in ', dove, ': ', testo) else paste0(parola, ': ', testo)
      }
      mostra <- function(valore) {
        if (isS4(valore)) {
          return(methods::show(valore))
        }
        qui <- new.env(parent = globalenv())
        qui$x <- valore
        eval(quote(print(x)), qui)
      }
      breve <- function(v) {
        testo <- tryCatch(
          if (is.data.frame(v)) {
            paste0('colonne: ', paste(names(v), collapse = ', '))
          } else if (is.atomic(v)) {
            paste(
              if (is.character(v)) {
                encodeString(v[seq_len(min(12L, length(v)))], quote = '"')
              } else {
                format(v[seq_len(min(12L, length(v)))], trim = TRUE)
              },
              collapse = ' '
            )
          } else if (is.list(v)) {
            paste0('elementi: ', if (is.null(names(v))) length(v) else paste(names(v), collapse = ', '))
          } else {
            paste(deparse(v, nlines = 2L), collapse = ' ')
          },
          error = function(e) ''
        )
        if (nchar(testo) > 160L) {
          paste0(substr(testo, 1L, 159L), '\u2026')
        } else if (is.atomic(v) && length(v) > 12L) {
          paste(testo, '\u2026')
        } else {
          testo
        }
      }

      list(
        # Everything goes back to how it was when R started: names, packages, options, open files.
        prepara = function(seme) {
          while (sink.number() > 0L) {
            sink()
          }
          grDevices::graphics.off()
          # The connections of webR itself stay.
          aperte <- showConnections()
          for (n in as.integer(rownames(aperte)[aperte[, 'class'] != 'outputConnection'])) {
            try(close(getConnection(n)), silent = TRUE)
          }
          for (nome in setdiff(search(), di_serie)) {
            try(detach(nome, character.only = TRUE), silent = TRUE)
          }
          rm(list = ls(globalenv(), all.names = TRUE), envir = globalenv())
          options(opzioni)
          unlink(list.files(tempdir(), all.files = TRUE, full.names = TRUE, no.. = TRUE), recursive = TRUE)
          set.seed(seme)
          invisible()
        },
        # console: the text is a command that goes on with the variables of the last program.
        esegui = function(testo, file, ingresso, fine, marca, passi = FALSE, da = 0, fermate = integer()) {
          righe <<- ingresso
          posizione <<- 0L
          chiuso <<- fine
          segno <<- marca
          vero <<- stdout()
          guasto <<- NULL
          manca <<- ''
          stato <- 'ok'
          uscita <- 0L
          messaggi <- ''
          codice <- tryCatch(
            parse(
              text = testo,
              keep.source = TRUE,
              srcfile = srcfilecopy(file, strsplit(testo, '\n', fixed = TRUE)[[1L]])
            ),
            error = function(e) e
          )
          if (inherits(codice, 'error')) {
            stato <- 'compile'
            uscita <- 1L
            messaggi <- conditionMessage(codice)
          } else {
            tryCatch(
              withRestarts(
                withCallingHandlers(
                  {
                    if (passi) {
                      getOption('lab.passi')$esegui(testo, da, fermate, TRUE)
                    } else {
                      for (parte in seq_along(codice)) {
                        r <- withVisible(eval(codice[[parte]], globalenv()))
                        if (r$visible) mostra(r$value)
                      }
                    }
                  },
                  error = function(e) {
                    dove <- linea(file)
                    if (!dove && !passi) {
                      dove <- as.integer(attr(codice, 'srcref')[[parte]])[1L]
                    }
                    guasto <<- list(testo = detta('Errore', e), riga = dove)
                    if (inherits(e, 'packageNotFoundError')) manca <<- as.character(e$package)
                  },
                  warning = function(c) {
                    if (grepl('there is no package called', conditionMessage(c), fixed = TRUE)) {
                      manca <<- sub('.*\u2018(.*)\u2019.*', '\\1', conditionMessage(c))
                    }
                    manda('e', js(paste0(detta('Avviso', c), '\n')))
                    invokeRestart('muffleWarning')
                  },
                  message = function(c) {
                    manda('e', js(conditionMessage(c)))
                    invokeRestart('muffleMessage')
                  }
                ),
                lab.fine = function(codice) uscita <<- suppressWarnings(as.integer(codice)[1L]),
                lab.ingresso = function() stato <<- 'input',
                lab.oltre = function() stato <<- 'oltre',
                lab.pacchetto = function() {
                  stato <<- 'error'
                  guasto <<- list(
                    testo = paste0('Errore: il pacchetto ', manca, ' non \u00e8 installato.'),
                    riga = 0L
                  )
                }
              ),
              error = function(e) stato <<- 'error'
            )
          }
          while (sink.number() > 0L) {
            sink()
          }
          if (stato == 'error') {
            uscita <- 1L
          } else {
            guasto <<- NULL
          }
          manda(
            'f',
            paste0(
              '{"status":',
              js(stato),
              ',"exit":',
              if (is.na(uscita)) 1L else uscita,
              ',"messages":',
              js(messaggi),
              ',"error":',
              js(if (is.null(guasto)) '' else guasto$testo),
              ',"line":',
              if (is.null(guasto)) 0L else guasto$riga,
              ',"missing":',
              js(manca),
              '}'
            )
          )
          invisible()
        },
        # The names of the program with kind, size and text, and the files of its folder with their fingerprints. The
        # program may have moved to another folder, where a command of the console finds it again.
        esito = function() {
          qui <- getwd()
          dir.create(cartella, showWarnings = FALSE)
          setwd(cartella)
          on.exit(if (!is.null(qui) && dir.exists(qui)) setwd(qui))
          nomi <- ls(globalenv())
          nomi <- nomi[seq_len(min(300L, length(nomi)))]
          variabili <- vapply(
            nomi,
            function(nome) {
              tryCatch(
                {
                  if (bindingIsActive(as.name(nome), globalenv())) {
                    return(arr(js(c(nome, 'valore calcolato', '', ''))))
                  }
                  v <- get(nome, envir = globalenv())
                  if (is.function(v)) {
                    return(arr(js(c(
                      nome,
                      'funzione',
                      '',
                      paste0('(', paste(names(formals(v)), collapse = ', '), ')')
                    ))))
                  }
                  arr(js(c(
                    nome,
                    class(v)[1L],
                    if (is.null(dim(v))) length(v) else paste(dim(v), collapse = ' \u00d7 '),
                    breve(v)
                  )))
                },
                error = function(e) arr(js(c(nome, '?', '', '')))
              )
            },
            ''
          )
          file <- list.files('.', recursive = TRUE, all.files = TRUE, no.. = TRUE)
          paste0(
            '{"variables":',
            arr(variabili),
            ',"files":',
            arr(
              if (length(file)) {
                paste0(
                  '[',
                  js(file),
                  ',',
                  js(unname(tools::md5sum(file))),
                  ',',
                  format(file.size(file), scientific = FALSE, trim = TRUE),
                  ']'
                )
              } else {
                character()
              }
            ),
            '}'
          )
        }
      )
    },
    envir = base::new.env(parent = base::baseenv())
  )
)
