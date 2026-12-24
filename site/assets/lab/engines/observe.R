# Records the execution of a script one step at a time, for the drawing of the laboratory.
#
# The script runs as it is, in the workspace: before each statement a function notes the variables, and works
# out again, on copies, the parts of the statement that cannot have effects (operators, indexes, functions such
# as mean or length). The functions defined by the script are followed through a copy made when they are called:
# those that stay in the workspace are never changed.
base::options(
  lab.passi = base::local(
    {
      LIMITE <- 1000L
      SECONDI <- 12
      ELEMENTI <- 40L
      RIGHE <- 8L
      COLONNE <- 8L
      NOMI <- 24L
      MOSTRATI <- 12L
      GRANDE <- 20000L
      CHIAMATE <- 12L
      # Functions without effects whose arguments are evaluated in the usual way.
      # fmt: skip
      PURE <- c(
        '+', '-', '*', '/', '^', '%%', '%/%', '==', '!=', '<', '>', '<=', '>=', '&', '|', '!', '&&', '||',
        '(', ':', '%in%', '[', '[[', '$', 'c', 'length', 'sum', 'mean', 'median', 'max', 'min', 'range',
        'sd', 'var', 'sqrt', 'abs', 'round', 'signif', 'floor', 'ceiling', 'exp', 'log', 'log10', 'log2',
        'rev', 'sort', 'order', 'unique', 'seq', 'seq_len', 'seq_along', 'rep', 'cumsum', 'cumprod', 'diff',
        'prod', 'which', 'which.max', 'which.min', 'any', 'all', 'is.na', 'nchar', 'toupper', 'tolower',
        'paste', 'paste0', 'substr', 'names', 'nrow', 'ncol', 'dim', 'table', 'factor', 'levels', 'ifelse',
        'as.numeric', 'as.integer', 'as.character', 'as.logical', 'head', 'tail', 'colMeans', 'rowMeans',
        'colSums', 'rowSums', 'tapply', 'unlist', 'quantile', 'cor', 'matrix', 't'
      )
      OPERATORI <- c('+', '-', '*', '/', '^', '%%', '%/%', '==', '!=', '<', '>', '<=', '>=', '&', '|')
      # Other functions that do not look at how their arguments are written.
      TRASPARENTI <- c(
        setdiff(PURE, c('table', 'tapply', 'quantile', 'matrix', 'factor', 'unlist')),
        'cat',
        'print',
        'list',
        'invisible',
        'return',
        'sprintf',
        'format',
        'message',
        'stop',
        'warning',
        'suppressWarnings',
        'suppressMessages',
        'identical',
        'is.null',
        'str',
        'writeLines',
        'strsplit',
        'xor',
        'isTRUE',
        'isFALSE',
        'if',
        'else',
        'nchar',
        'is.numeric',
        'is.character'
      )
      # Statements, and functions that read the text of their arguments or run it elsewhere: what is inside is left alone.
      STRUTTURE <- c('<-', '=', '<<-', 'if', 'for', 'while', 'repeat', '{')
      # fmt: skip
      CHIUSE <- c(
        'quote', 'bquote', 'substitute', 'expression', 'function', '~', 'library', 'require',
        'suppressPackageStartupMessages', 'aes', 'with', 'within', 'subset', 'transform', 'local', 'eval',
        'missing', 'on.exit', '::', ':::', '@'
      )
      # A function that looks at its own call would see the one of its copy.
      # fmt: skip
      RIFLESSE <- c(
        'sys.call', 'match.call', 'sys.function', 'Recall', 'match.arg', 'UseMethod', 'NextMethod',
        'callCC', 'on.exit', 'returnValue', 'substitute', 'environment', 'nargs'
      )
      # fmt: skip
      DISEGNO <- c(
        'plot', 'hist', 'barplot', 'boxplot', 'pie', 'curve', 'pairs', 'lines', 'points', 'abline',
        'legend', 'text', 'title', 'axis', 'segments', 'arrows', 'polygon', 'rect', 'grid', 'mtext',
        'matplot', 'image', 'contour', 'persp', 'mosaicplot', 'stripchart', 'dotchart', 'qqnorm', 'qqline'
      )
      SPECIALI <- '[^ !#-[^-~]|]'
      NIENTE <- structure(list(), class = 'niente')
      originali <- new.env(parent = emptyenv())
      for (nome in PURE) {
        for (spazio in list(baseenv(), asNamespace('stats'), asNamespace('utils'))) {
          if (
            is.null(originali[[nome]]) && exists(nome, envir = spazio, mode = 'function', inherits = FALSE)
          ) {
            assign(nome, get(nome, envir = spazio, mode = 'function'), envir = originali)
          }
        }
      }

      # ---- Text
      js <- function(x) {
        if (!length(x)) {
          return(character())
        }
        x <- as.character(x)
        if (anyNA(x)) {
          x[is.na(x)] <- 'NA'
        }
        if (any(grepl(SPECIALI, x))) {
          x <- iconv(enc2utf8(x), 'UTF-8', 'UTF-8', sub = '?')
          x <- gsub('"', '\\"', gsub('\\', '\\\\', x, fixed = TRUE), fixed = TRUE)
          x <- gsub(
            '[[:cntrl:]]',
            ' ',
            gsub(
              '\037',
              '\\u001f',
              gsub('\t', '\\t', gsub('\n', '\\n', x, fixed = TRUE), fixed = TRUE),
              fixed = TRUE
            )
          )
        }
        paste0('"', x, '"')
      }
      arr <- function(x) paste0('[', paste(x, collapse = ','), ']')
      primi <- function(x, n) if (length(x) > n) x[seq_len(n)] else x
      taglia <- function(x, n) {
        lunghi <- nchar(x, allowNA = TRUE) > n
        lunghi <- !is.na(lunghi) & lunghi
        if (any(lunghi)) {
          x[lunghi] <- paste0(substr(x[lunghi], 1L, n - 1L), '\u2026')
        }
        x
      }
      dove <- function(x) as.character(list(.Internal(address(x))))
      # An expression as text. It is part of the script, which stays where it is: its address is enough to find it again.
      scritte <- new.env()
      scrivi <- function(e) {
        if (is.symbol(e)) {
          return(as.character(e))
        }
        chiave <- dove(e)
        if (is.null(scritte[[chiave]])) {
          scritte[[chiave]] <- taglia(
            paste(
              trimws(tryCatch(deparse(e, width.cutoff = 200L, nlines = 4L), error = function(c) '?')),
              collapse = ' '
            ),
            120L
          )
        }
        scritte[[chiave]]
      }
      # Whether the methods of a class of the user could answer in the place of R.
      semplice <- function(v) {
        !isS4(v) &&
          (is.null(attr(v, 'class', exact = TRUE)) ||
            inherits(v, c('factor', 'Date', 'POSIXct', 'difftime', 'data.frame', 'table')))
      }
      testi <- function(v) {
        if (!length(v)) {
          return(character())
        }
        if (is.object(v)) {
          if (inherits(v, 'factor')) {
            return(as.character(v))
          }
          if (inherits(v, c('Date', 'POSIXct', 'difftime'))) {
            return(format(v))
          }
          v <- unclass(v)
        }
        v <- as.vector(v)
        if (is.character(v)) {
          return(ifelse(is.na(v), 'NA', encodeString(taglia(v, 40L), quote = '"')))
        }
        if (is.double(v)) {
          return(as.character(signif(v, 5L)))
        }
        if (is.list(v)) {
          return(vapply(v, breve, ''))
        }
        as.character(v)
      }
      piana <- function(v) is.atomic(v) && !is.null(v) && semplice(v) && is.null(dim(v))
      breve <- function(v) {
        if (is.null(v)) {
          return('NULL')
        }
        if (is.function(v)) {
          return('funzione')
        }
        if (!semplice(v)) {
          return(paste0('oggetto ', class(v)[1L]))
        }
        if (is.data.frame(v)) {
          return(paste0('tabella ', nrow(v), ' \u00d7 ', ncol(v)))
        }
        if (length(dim(v)) == 2L) {
          return(paste0('matrice ', nrow(v), ' \u00d7 ', ncol(v)))
        }
        if (is.list(v)) {
          return(paste0('lista di ', length(v)))
        }
        if (!is.atomic(v)) {
          return(if (is.call(v) || is.symbol(v)) taglia(scrivi(v), 40L) else class(v)[1L])
        }
        if (length(v) == 1L) {
          return(testi(v))
        }
        if (!length(v)) {
          return(paste0(tipo(v), ' vuoto'))
        }
        paste0('c(', paste(testi(primi(v, 5L)), collapse = ', '), if (length(v) > 5L) ', \u2026', ')')
      }
      tipo <- function(v) {
        if (inherits(v, 'factor')) {
          'fattore'
        } else if (inherits(v, c('Date', 'POSIXct'))) {
          'vettore di date'
        } else {
          switch(
            typeof(v),
            double = 'vettore numerico',
            integer = 'vettore di interi',
            character = 'vettore di testi',
            logical = 'vettore logico',
            'vettore'
          )
        }
      }

      # ---- What the script contains
      frasi <- list()
      linee <- integer()
      utente <- character()
      copie <- list()
      attese <- list()
      numero_attese <- 0L
      # testo: how the statement is written, to find it when its position is that of the statement around it.
      frase <- function(tipo, pos, nomi = character(), altro = '', testo = '') {
        p <- if (is.null(pos)) c(1L, 1L, 1L, 1L, 1L, 1L) else as.integer(pos)
        linee[length(frasi) + 1L] <<- p[1L]
        frasi[[length(frasi) + 1L]] <<- arr(c(
          '""',
          p[1L],
          p[5L] - 1L,
          p[3L],
          p[6L],
          js(tipo),
          arr(c(arr(js(nomi)), js(altro))),
          '[]',
          js(testo)
        ))
        length(frasi) - 1L
      }
      testa <- function(e) if (is.call(e) && is.symbol(e[[1L]])) as.character(e[[1L]]) else ''
      bersaglio <- function(e) {
        while (is.call(e) && length(e) > 1L) {
          e <- e[[2L]]
        }
        if (is.symbol(e) || is.character(e)) as.character(e) else ''
      }
      definite <- function(e) {
        trovate <- character()
        if (
          testa(e) %in%
            c('<-', '=', '<<-') &&
            is.symbol(e[[2L]]) &&
            testa(e[[3L]]) == 'function' &&
            !any(all.names(e[[3L]]) %in% RIFLESSE)
        ) {
          trovate <- as.character(e[[2L]])
        }
        if (is.call(e)) {
          for (x in as.list(e)) {
            if (!missing(x) && is.call(x)) trovate <- c(trovate, definite(x))
          }
        }
        trovate
      }
      # The lines on which the statements inside other statements begin.
      possibili <- integer()
      righe_di <- function(e) {
        if (!is.call(e)) {
          return(integer())
        }
        rif <- if (testa(e) == '{') attr(e, 'srcref')
        c(
          if (length(rif) > 1L) vapply(rif[-1L], function(uno) as.integer(uno)[1L], 1L),
          unlist(lapply(as.list(e), function(x) if (missing(x)) integer() else righe_di(x)))
        )
      }
      gancio <- function(f, ...) as.call(list(f, ...))
      citata <- function(e) if (is.call(e) || is.symbol(e)) call('quote', e) else e
      # The calls to the functions of the script go to their copy; everything else stays as it was written. What is
      # inside another call is followed only when that function does not read the text of its arguments.
      chiamate <- function(e) {
        che <- testa(e)
        sua <- che %in% utente
        presa <- che %in% c('tryCatch', 'try', 'withCallingHandlers')
        if (che == '{') {
          return(blocco(e, NULL))
        }
        if (!sua && !presa && !che %in% TRASPARENTI) {
          return(e)
        }
        parti <- as.list(e)
        primo <- if (is.null(names(parti))) 2L else which(names(parti) %in% c('', 'expr'))[2L]
        for (i in seq_along(parti)[-1L]) {
          x <- parti[[i]]
          if (missing(x) || !is.call(x)) {
            next
          }
          x <- if (testa(x) %in% CHIUSE) x else chiamate(x)
          # An argument that could have effects says when it is computed.
          if (sua && !pura(x)) {
            numero_attese <<- numero_attese + 1L
            x <- gancio(visto, numero_attese, x)
          }
          if (presa && identical(i, primo)) {
            x <- gancio(sorvegliata, x)
          }
          parti[[i]] <- x
        }
        if (sua) {
          parti[[1L]] <- gancio(seguita, che)
        }
        as.call(parti)
      }
      visto <- function(k, valore) {
        chi <- if (length(pila)) pila[[corrente]]$id else 0L
        v <- valore
        attese[[as.character(k)]] <<- c(attese[[as.character(k)]], chi)
        v
      }
      blocco <- function(e, pos) {
        rif <- attr(e, 'srcref')
        nuove <- list(as.name('{'))
        for (i in seq_along(e)[-1L]) {
          nuove <- c(nuove, istruzione(e[[i]], if (length(rif) >= i) rif[[i]] else pos))
        }
        as.call(nuove)
      }
      corpo <- function(e, pos) {
        if (testa(e) == '{') blocco(e, pos) else as.call(c(list(as.name('{')), istruzione(e, pos)))
      }
      istruzione <- function(e, pos) {
        che <- testa(e)
        if (che == '{') {
          return(list(blocco(e, pos)))
        }
        if (che == 'if') {
          k <- frase(
            'If',
            pos,
            altro = if (length(e) > 3L) 'else' else '',
            testo = paste0('if (', scrivi(e[[2L]]), ')')
          )
          nuova <- list(as.name('if'), gancio(prova, k, chiamate(e[[2L]])), corpo(e[[3L]], pos))
          if (length(e) > 3L) {
            nuova[[4L]] <- corpo(e[[4L]], pos)
          }
          return(list(gancio(passo, k, citata(e[[2L]])), as.call(nuova)))
        }
        if (che == 'for') {
          k <- frase(
            'For',
            pos,
            as.character(e[[2L]]),
            testo = paste0('for (', e[[2L]], ' in ', scrivi(e[[3L]]), ')')
          )
          return(list(
            gancio(passo, k, citata(e[[3L]])),
            as.call(list(
              as.name('for'),
              e[[2L]],
              chiamate(e[[3L]]),
              as.call(list(as.name('{'), gancio(giro, k, as.character(e[[2L]])), corpo(e[[4L]], pos)))
            ))
          ))
        }
        if (che == 'while') {
          k <- frase('While', pos, testo = paste0('while (', scrivi(e[[2L]]), ')'))
          return(list(as.call(list(
            as.name('while'),
            as.call(list(
              as.name('{'),
              gancio(passo, k, citata(e[[2L]])),
              gancio(prova, k, chiamate(e[[2L]]))
            )),
            corpo(e[[3L]], pos)
          ))))
        }
        if (che == 'repeat') {
          return(list(as.call(list(as.name('repeat'), corpo(e[[2L]], pos)))))
        }
        if (che %in% c('<-', '=', '<<-') && length(e) == 3L) {
          nome <- bersaglio(e[[2L]])
          if (testa(e[[3L]]) == 'function') {
            return(list(gancio(passo, frase('FunctionDef', pos, nome), NULL), e))
          }
          parte <- is.call(e[[2L]])
          k <- frase(
            if (parte) 'Modifica' else 'Assign',
            pos,
            nome,
            if (parte) scrivi(e[[2L]]) else '',
            scrivi(e)
          )
          nuova <- e
          if (is.call(e[[3L]])) {
            nuova[[3L]] <- chiamate(e[[3L]])
          }
          return(list(gancio(passo, k, citata(e[[3L]]), citata(e[[2L]])), nuova))
        }
        if (che == 'return') {
          return(list(
            gancio(passo, frase('Return', pos, testo = scrivi(e)), if (length(e) > 1L) citata(e[[2L]])),
            chiamate(e)
          ))
        }
        list(
          gancio(
            passo,
            frase(if (che %in% c('break', 'next')) che else 'Expr', pos, altro = che, testo = scrivi(e)),
            citata(e)
          ),
          chiamate(e)
        )
      }
      # The copy of a function of the script, made the first time it is called.
      seguita <- function(nome) {
        f <- get(nome, envir = parent.frame(), mode = 'function')
        da <- attr(attr(f, 'srcref'), 'srcfile')
        if (spento || length(pila) > CHIAMATE || !is.environment(da) || is.null(da$passi)) {
          return(f)
        }
        for (c in copie) {
          if (identical(c[[1L]], f)) return(c[[2L]])
        }
        g <- f
        attributes(g) <- NULL
        body(g) <- as.call(list(
          as.name('{'),
          gancio(entrata, frase('FunctionDef', attr(f, 'srcref'), nome), nome),
          call('on.exit', gancio(uscita, call('returnValue', NIENTE))),
          corpo(body(f), attr(f, 'srcref'))
        ))
        environment(g) <- environment(f)
        copie[[length(copie) + 1L]] <<- list(f, g)
        g
      }

      # ---- The steps
      # pila: the calls in progress. corrente: the one that is working, usually the last; a block of code given as an
      # argument works among the variables of who has written it, while the function that uses it is still there. noti: the objects of the last state, by address: they are kept, so that R
      # cannot use their place for others nor change them without making a copy.
      eventi <- list()
      aperto <- NULL
      spento <- TRUE
      occupato <- FALSE
      oltre <- FALSE
      inizio <- 0
      errore <- NULL
      pila <- list()
      corrente <- 1L
      ordine <- character()
      prima <- character()
      noti <- new.env()
      numero <- 0L
      grafici <- 0L
      modificata <- NULL
      modificato <- 0L
      fermo <- NULL
      ultimi <- list()
      guasto <- ''
      # contati: the steps so far. da: the first one to record. fermate: lines before which the recording can begin, from
      # da on. arresto: whether a program longer than the recording stops there.
      contati <- 0
      da <- 0
      fermate <- integer()
      arresto <- FALSE
      salta <- FALSE
      pendente <- -1L
      collegamento <- lettura <- destinazione <- NULL
      livello <- 0L
      foglio <- ''
      lungo <- 0
      meta <- raw()
      pigri <- character()
      # What the program prints goes to a file, which stays open until the end: a call that is printing keeps the place
      # it was writing to, even when the recording stops. From there it goes on to where the program was writing
      # (destinazione), before the next step and before every message. sink(split = TRUE) would lose what R writes directly to
      # stdout(), as write.csv and dput do.
      inoltra <- function() {
        if (is.null(collegamento)) {
          return(invisible())
        }
        flush(collegamento)
        while (length(nuovi <- readBin(lettura, 'raw', 65536L))) {
          # A character can be written in two halves.
          nuovi <- c(meta, nuovi[nuovi != 0L])
          meta <<- raw()
          n <- length(nuovi)
          k <- n
          while (k > 0L && n - k < 4L && bitwAnd(as.integer(nuovi[k]), 0xC0L) == 0x80L) {
            k <- k - 1L
          }
          if (
            k > 0L &&
              as.integer(nuovi[k]) >= 0xC0L &&
              n - k + 1L <
                (if (as.integer(nuovi[k]) >= 0xF0L) {
                  4L
                } else if (as.integer(nuovi[k]) >= 0xE0L) {
                  3L
                } else {
                  2L
                })
          ) {
            meta <<- nuovi[k:n]
            nuovi <- nuovi[seq_len(k - 1L)]
          }
          if (length(nuovi)) {
            testo <- rawToChar(nuovi)
            Encoding(testo) <- 'UTF-8'
            cat(testo, file = destinazione, sep = '')
          }
        }
        if (!oltre) {
          lungo <<- file.size(foglio)
        }
        invisible()
      }
      scritti <- function() {
        inoltra()
        lungo
      }
      chiudi_foglio <- function() {
        if (!is.null(collegamento)) {
          inoltra()
          if (sink.number() == livello + 1L) {
            sink()
          }
          close(lettura)
          close(collegamento)
          collegamento <<- NULL
        }
      }
      apri <- function(evento, k, altro = '') {
        salta <<- !length(eventi) &&
          (contati < da || length(fermate) && !(evento %in% c('riga', 'giro') && linee[k + 1L] %in% fermate))
        contati <<- contati + 1
        if (salta) {
          return()
        }
        if (!length(eventi)) {
          da <<- contati - 1
          inizio <<- proc.time()[[3L]]
        }
        chiudi()
        if (length(eventi) > LIMITE || proc.time()[[3L]] - inizio > SECONDI) {
          scritti()
          spento <<- TRUE
          oltre <<- TRUE
          pendente <<- k
          if (arresto) invokeRestart('lab.oltre')
        } else {
          aperto <<- paste0('"event":', js(evento), ',"at":', k, altro)
        }
      }
      chiudi <- function() {
        if (spento || length(eventi) && is.null(aperto)) {
          return(invisible())
        }
        adesso <- stato()
        eventi[[length(eventi) + 1L]] <<- paste0(
          '{',
          if (is.null(aperto)) {
            ''
          } else {
            paste0(aperto, if (is.null(errore)) '' else paste0(',"error":', js(errore)), ',')
          },
          '"state":',
          adesso,
          '}'
        )
        aperto <<- NULL
        errore <<- NULL
      }
      aggiungi <- function(testo) if (!is.null(aperto)) aperto <<- paste0(aperto, testo)
      nota <- function(tipo, c) {
        if (is.null(aperto) || !grepl(paste0(',"', tipo, '":'), aperto, fixed = TRUE)) {
          aggiungi(paste0(',"', tipo, '":', js(taglia(conditionMessage(c), 300L))))
        }
      }
      # Everything that happens in these functions is not part of the script.
      protetto <- function(f) {
        if (spento || occupato) {
          return(invisible())
        }
        occupato <<- TRUE
        on.exit(occupato <<- FALSE)
        seme <- get0('.Random.seed', envir = globalenv(), inherits = FALSE)
        tryCatch(suppressWarnings(f()), error = function(c) guasto <<- conditionMessage(c))
        if (!is.null(seme)) {
          assign('.Random.seed', seme, envir = globalenv())
        }
        invisible()
      }
      # The calls above this one have ended, also when an error or a return has made them end.
      posto <- function(env) {
        for (i in rev(seq_along(pila))) {
          if (identical(pila[[i]]$env, env)) return(i)
        }
        length(pila)
      }
      trova <- function(env) {
        corrente <<- posto(env)
        if (corrente == length(pila)) {
          return(invisible())
        }
        attivi <- sys.frames()
        vive <- vapply(
          seq_along(pila),
          function(i) i <= corrente || any(vapply(attivi, identical, TRUE, pila[[i]]$env)),
          TRUE
        )
        if (!all(vive)) {
          pila <<- pila[vive]
        }
        invisible()
      }
      passo <- function(k, e, parte = NULL) {
        env <- parent.frame()
        protetto(function() {
          trova(env)
          apri('riga', k)
          if (spento) {
            return()
          }
          # A for that begins has made no turns yet.
          pila[[corrente]]$da <<- k
          pila[[corrente]]$giri[[as.character(k)]] <<- NULL
          if (!salta) aggiungi(spiega(e, parte, env))
        })
      }
      giro <- function(k, nome) {
        env <- parent.frame()
        # The step that ends here still had the value of the round before.
        protetto(function() {
          trova(env)
          fermo <<- nome
          apri('giro', k)
          fermo <<- NULL
          if (spento) {
            return()
          }
          quale <- as.character(k)
          fatti <- pila[[corrente]]$giri[[quale]]
          pila[[corrente]]$giri[[quale]] <<- if (is.null(fatti)) 1L else fatti + 1L
          pila[[corrente]]$da <<- k
          aggiungi(paste0(
            ',"round":',
            pila[[corrente]]$giri[[quale]],
            ',"loop":',
            js(breve(get(nome, envir = env, inherits = FALSE)))
          ))
        })
      }
      prova <- function(k, valore) {
        v <- valore
        protetto(function() {
          if (length(v) == 1L) {
            aggiungi(paste0(
              ',"test":',
              js(
                if (is.na(v)) {
                  'NA'
                } else if (as.logical(v)) {
                  'TRUE'
                } else {
                  'FALSE'
                }
              )
            ))
          }
        })
        v
      }
      entrata <- function(k, nome) {
        env <- parent.frame()
        da_dove <- parent.frame(2L)
        argomenti <- names(formals(sys.function(sys.parent())))
        protetto(function() {
          apri('entra', k, paste0(',"name":', js(nome)))
          numero <<- numero + 1L
          pila[[length(pila) + 1L]] <<- list(
            env = env,
            nome = nome,
            id = numero,
            args = argomenti,
            da = k,
            da_dove = da_dove,
            calcolati = new.env()
          )
          corrente <<- length(pila)
        })
      }
      uscita <- function(valore) {
        env <- parent.frame()
        v <- valore
        protetto(function() {
          trova(env)
          io <- pila[[corrente]]
          caduta <- inherits(v, 'niente')
          if (corrente == 1L || !identical(io$env, env)) {
            return()
          }
          pila <<- pila[seq_len(corrente)]
          chi <- min(posto(io$da_dove), corrente - 1L)
          apri(
            if (caduta) 'esce' else 'torna',
            pila[[chi]]$da,
            paste0(',"name":', js(io$nome), if (!caduta) paste0(',"result":', js(breve(v))))
          )
          pila <<- pila[-corrente]
          corrente <<- chi
        })
      }
      # An error or a warning born in a copy names the call as the script writes it.
      pulita <- function(e) {
        if (!is.call(e)) {
          return(e)
        }
        if (identical(e[[1L]], as.name('withCallingHandlers')) && identical(e[[2L]], as.name('protetta'))) {
          return(quote(doTryCatch(return(expr), name, parentenv, handler)))
        }
        if (is.call(e[[1L]]) && is.function(e[[1L]][[1L]])) {
          e[[1L]] <- as.name(e[[1L]][[2L]])
        }
        if (is.function(e[[1L]])) {
          return(pulita(e[[length(e)]]))
        }
        for (i in seq_along(e)[-1L]) {
          if (is.call(e[[i]])) e[[i]] <- pulita(e[[i]])
        }
        e
      }
      ripulita <- function(c) {
        chiamata <- conditionCall(c)
        giusta <- tryCatch(pulita(chiamata), error = function(c) chiamata)
        if (identical(chiamata, giusta)) {
          return()
        }
        c$call <- giusta
        if (inherits(c, 'error')) {
          stop(c)
        }
        warning(c)
        invokeRestart('muffleWarning')
      }
      sorvegliata <- function(protetta) withCallingHandlers(protetta, error = ripulita, warning = ripulita)

      # ---- The variables
      # How each number stands in memory and, when its text has fewer digits, its whole value.
      numero_vero <- function(v) {
        genere <- paste0(
          '"type":"',
          switch(typeof(v), double = 'f64', integer = 'i32', logical = 'lgl', 'altro'),
          '"'
        )
        if (!is.double(v)) {
          return(rep(paste0('{', genere, '}'), length(v)))
        }
        corto <- suppressWarnings(as.numeric(as.character(signif(v, 5L)))) == v
        paste0(
          '{',
          genere,
          ifelse(is.na(corto) | corto, '', paste0(',"exact":"', sprintf('%.17g', v), '"')),
          '}'
        )
      }
      stato <- function() {
        adesso <- new.env()
        oggetti <- character()
        coda <- list()
        registra <- function(v, vecchio) {
          chiave <- dove(v)
          if (is.null(adesso[[chiave]])) {
            uno <- noti[[chiave]]
            if (is.null(uno)) {
              if (!vecchio) {
                numero <<- numero + 1L
                vecchio <- numero
              }
              uno <- list(id = vecchio, v = v)
            }
            adesso[[chiave]] <<- uno
            coda[[length(coda) + 1L]] <<- chiave
          }
          adesso[[chiave]]$id
        }
        valore <- function(nome, v, vecchio = 0L) {
          dentro <- is.null(v) ||
            !is.atomic(v) && !is.list(v) ||
            !semplice(v) ||
            is.atomic(v) && length(v) == 1L && is.null(dim(v))
          if (dentro) {
            return(paste0(
              '[',
              js(nome),
              ',',
              js(breve(v)),
              ',0',
              if (length(v) == 1L && is.atomic(v) && !is.object(v) && !is.character(v)) {
                paste0(',', numero_vero(v))
              },
              ']'
            ))
          }
          paste0(
            '[',
            js(nome),
            ',',
            js(breve(v)),
            ',',
            if (length(coda) > 40L) 0L else registra(v, vecchio),
            ']'
          )
        }
        quadri <- vapply(
          c(seq_along(pila)[-corrente], corrente),
          function(i) {
            q <- pila[[i]]
            globale <- i == 1L
            sopra <- i == corrente
            nomi <- if (globale) {
              tutti <- ls(q$env)
              ordine <<- c(ordine[ordine %in% tutti], setdiff(tutti, c(ordine, prima)))
              ordine
            } else {
              tutti <- ls(q$env, sorted = FALSE)
              c(intersect(q$args, tutti), setdiff(tutti, q$args))
            }
            # The variable of a loop that is about to start another round.
            if (sopra && !is.null(fermo) && !fermo %in% names(ultimi)) {
              nomi <- setdiff(nomi, fermo)
            }
            mostrati <- primi(nomi, NOMI)
            valori <- list()
            righe <- vapply(
              mostrati,
              function(nome) {
                if (bindingIsActive(as.name(nome), q$env)) {
                  return(paste0('[', js(nome), ',"valore calcolato",0]'))
                }
                if (!globale && in_attesa(nome, q) || nome %in% pigri) {
                  return(paste0('[', js(nome), ',"\u2026",0]'))
                }
                v <- if (sopra && identical(nome, fermo)) {
                  ultimi[[nome]]
                } else {
                  tryCatch(get(nome, envir = q$env, inherits = FALSE), error = function(c) {
                    pigri <<- c(pigri, nome)
                    NULL
                  })
                }
                if (nome %in% pigri) {
                  return(paste0('[', js(nome), ',"\u2026",0]'))
                }
                if (sopra) {
                  valori[nome] <<- list(v)
                }
                # An element that changes stays in the same vector, also when R has moved it to another place.
                tryCatch(
                  valore(nome, v, if (sopra && identical(modificata, nome)) modificato else 0L),
                  error = function(c) paste0('[', js(nome), ',"?",0]')
                )
              },
              ''
            )
            if (sopra) {
              ultimi <<- valori
            }
            paste0(
              '[',
              q$id,
              ',',
              js(if (globale) 'ambiente globale' else paste0(q$nome, '()')),
              ',',
              js(if (globale) 'file' else 'funzione'),
              ',',
              arr(righe),
              ',',
              max(0L, length(nomi) - NOMI),
              ']'
            )
          },
          ''
        )
        while (length(coda)) {
          chiave <- coda[[1L]]
          coda <- coda[-1L]
          uno <- adesso[[chiave]]
          if (is.null(uno$testo) || is.list(uno$v)) {
            uno$testo <- tryCatch(descrivi(uno$id, uno$v, valore), error = function(c) {
              paste0('[', uno$id, ',"campi","oggetto",0,[],""]')
            })
          }
          adesso[[chiave]] <- uno
          oggetti <- c(oggetti, uno$testo)
        }
        noti <<- adesso
        modificata <<- NULL
        paste0(
          '{"stack":',
          arr(quadri),
          ',"heap":',
          arr(oggetti),
          ',"out":',
          scritti(),
          ',"plots":',
          grafici,
          '}'
        )
      }
      # An argument that R has not computed yet is not touched, unless computing it now changes nothing.
      in_attesa <- function(nome, q) {
        if (!nome %in% q$args || !is.null(q$calcolati[[nome]])) {
          return(FALSE)
        }
        scritto <- list(eval(call('substitute', as.name(nome)), q$env))
        if (identical(scritto, list(quote(expr = )))) {
          return(TRUE)
        }
        e <- scritto[[1L]]
        if (is.call(e) || is.symbol(e)) {
          if (is.call(e) && identical(e[[1L]], visto)) {
            if (!q$id %in% attese[[as.character(e[[2L]])]]) return(TRUE)
          } else {
            # A default value is computed in the function, the others where the function is called.
            qui <- if (eval(call('missing', as.name(nome)), q$env)) q$env else q$da_dove
            if (!pura(e)) {
              return(TRUE)
            }
            for (altro in setdiff(all.vars(e), if (identical(qui, q$env)) nome)) {
              for (p in pila) {
                if (
                  identical(p$env, qui) && exists(altro, envir = qui, inherits = FALSE) && in_attesa(altro, p)
                ) {
                  return(TRUE)
                }
              }
            }
            if (
              !tryCatch(
                {
                  eval(e, qui)
                  TRUE
                },
                error = function(c) FALSE
              )
            ) {
              return(TRUE)
            }
          }
        }
        q$calcolati[[nome]] <- TRUE
        FALSE
      }
      pura <- function(e) {
        !is.call(e) ||
          testa(e) %in% PURE && all(vapply(as.list(e)[-1L], function(x) missing(x) || pura(x), TRUE))
      }
      descrivi <- function(id, v, valore) {
        fuori <- function(forma, titolo, n, voci, altro = '') {
          paste0('[', id, ',', js(forma), ',', js(titolo), ',', n, ',', arr(voci), ',', js(altro), ']')
        }
        if (is.data.frame(v) || length(dim(v)) == 2L) {
          tabella <- is.data.frame(v)
          colonne <- primi(seq_len(ncol(v)), COLONNE)
          righe <- primi(seq_len(nrow(v)), RIGHE)
          celle <- lapply(colonne, function(j) {
            x <- if (tabella) v[[j]][righe] else v[righe, j]
            if (is.character(x)) taglia(ifelse(is.na(x), 'NA', x), 40L) else testi(x)
          })
          nomi <- if (is.null(colnames(v))) paste0('[,', colonne, ']') else colnames(v)[colonne]
          etichette <- if (tabella) {
            row.names(v)[righe]
          } else if (is.null(rownames(v))) {
            paste0('[', righe, ',]')
          } else {
            rownames(v)[righe]
          }
          voci <- if (length(righe)) {
            paste0('[', js(etichette), ',', js(do.call(paste, c(celle, sep = '\037'))), ',0]')
          } else {
            character()
          }
          return(fuori(
            'tabella',
            paste0(if (tabella) 'tabella ' else 'matrice ', nrow(v), ' \u00d7 ', ncol(v)),
            nrow(v),
            voci,
            paste(c(nomi, if (ncol(v) > COLONNE) '\u2026'), collapse = '\037')
          ))
        }
        qui <- primi(seq_along(v), ELEMENTI)
        nomi <- names(v)[qui]
        if (is.list(v)) {
          etichette <- paste0('[[', qui, ']]')
          if (!is.null(nomi)) {
            etichette[nzchar(nomi)] <- nomi[nzchar(nomi)]
          }
          return(fuori(
            'campi',
            'lista',
            length(v),
            vapply(qui, function(i) valore(etichette[i], v[[i]]), '')
          ))
        }
        fuori(
          'sequenza',
          tipo(v),
          length(v),
          if (length(qui)) {
            paste0(
              '[',
              js(if (is.null(nomi)) qui else nomi),
              ',',
              js(testi(v[qui])),
              ',0',
              if (is.object(v) || is.character(v)) {
                ''
              } else {
                paste0(',', numero_vero(unclass(as.vector(v[qui]))))
              },
              ']'
            )
          } else {
            character()
          }
        )
      }

      # ---- The parts of a statement
      operando <- function(e, v) {
        tabella <- is.data.frame(v)
        paste0(
          '{"e":',
          js(scrivi(e)),
          ',"n":',
          if (tabella) nrow(v) else length(v),
          ',"t":',
          js(breve(v)),
          ',"v":',
          arr(js(
            if (tabella) {
              primi(row.names(v), MOSTRATI)
            } else if (piana(v)) {
              testi(primi(v, MOSTRATI))
            } else {
              character()
            }
          )),
          if (tabella) ',"table":true' else '',
          '}'
        )
      }
      # What is read and what is computed, as far as it can be worked out again without effects.
      spiega <- function(e, parte, env) {
        letti <- list()
        conti <- character()
        cima <- pila[[corrente]]
        globale <- corrente == 1L
        leggi <- function(e, v) {
          chiave <- scrivi(e)
          if (is.null(letti[[chiave]])) {
            letti[[chiave]] <<- paste0(
              '[',
              js(chiave),
              ',',
              js(breve(v)),
              ',',
              if (is.null(noti[[dove(v)]])) 0L else noti[[dove(v)]]$id,
              ']'
            )
          }
        }
        nome_letto <- function(e, dillo) {
          nome <- as.character(e)
          if (
            !nzchar(nome) ||
              !exists(nome, envir = env) ||
              !globale && in_attesa(nome, cima) && exists(nome, envir = env, inherits = FALSE)
          ) {
            return(NIENTE)
          }
          v <- get(nome, envir = env)
          if (is.function(v)) {
            return(
              if (is.primitive(v) || isNamespace(environment(v)) || identical(environment(v), baseenv())) {
                v
              } else {
                NIENTE
              }
            )
          }
          if (!semplice(v) || length(v) > GRANDE) {
            return(NIENTE)
          }
          if (dillo && !nome %in% c('T', 'F', 'pi', 'letters', 'LETTERS', 'month.name')) {
            leggi(e, v)
          }
          v
        }
        valuta <- function(e) {
          if (is.symbol(e)) {
            return(nome_letto(e, TRUE))
          }
          if (!is.call(e)) {
            return(e)
          }
          che <- testa(e)
          if (che %in% CHIUSE || che %in% STRUTTURE) {
            return(NIENTE)
          }
          f <- if (nzchar(che)) get0(che, envir = env, mode = 'function') else NULL
          buona <- !is.null(originali[[che]]) && identical(f, originali[[che]])
          if (che == '$' && buona) {
            v <- if (is.symbol(e[[2L]])) nome_letto(e[[2L]], FALSE) else valuta(e[[2L]])
            r <- if (inherits(v, 'niente') || !is.list(v)) NULL else v[[as.character(e[[3L]])]]
            if (is.null(r)) {
              return(NIENTE)
            }
            leggi(e, r)
            return(r)
          }
          argomenti <- as.list(e)[-1L]
          valori <- argomenti
          ok <- buona
          for (i in seq_along(argomenti)) {
            x <- argomenti[[i]]
            if (missing(x)) {
              next
            }
            v <- valuta(x)
            if (inherits(v, 'niente')) ok <- FALSE else valori[i] <- list(v)
          }
          if (!ok) {
            return(NIENTE)
          }
          for (i in seq_along(argomenti)) {
            x <- argomenti[[i]]
            if (missing(x)) {
              next
            }
            if (is.language(valori[[i]])) valori[i] <- list(call('quote', valori[[i]]))
          }
          r <- eval(as.call(c(list(f), valori)), baseenv())
          if (
            che != '(' &&
              length(conti) < 12L &&
              !all(vapply(argomenti, function(x) !missing(x) && !is.call(x) && !is.symbol(x), TRUE))
          ) {
            conto(e, che, argomenti, valori, r)
          }
          r
        }
        conto <- function(e, che, argomenti, valori, r) {
          a <- character()
          lunghi <- integer()
          presi <- integer()
          specie <- 'altro'
          for (i in seq_along(argomenti)) {
            x <- argomenti[[i]]
            if (missing(x)) {
              a <- c(a, '{"e":"","n":0,"t":"","v":[]}')
              lunghi <- c(lunghi, -1L)
              next
            }
            v <- valori[[i]]
            a <- c(a, operando(x, v))
            lunghi <- c(
              lunghi,
              if (is.data.frame(v)) {
                nrow(v)
              } else if (piana(v)) {
                length(v)
              } else {
                -1L
              }
            )
          }
          uno <- valori[[1L]]
          if (che %in% OPERATORI && length(lunghi) == 2L && max(lunghi) > 1L && min(lunghi) > 0L) {
            specie <- 'vettori'
          } else if (che == '[' && length(lunghi) > 1L && lunghi[1L] > 0L && lunghi[2L] > 0L) {
            due <- valori[[2L]]
            if (!is.data.frame(uno) && length(lunghi) == 2L || is.data.frame(uno) && length(lunghi) > 2L) {
              posti <- seq_len(lunghi[1L])
              names(posti) <- if (is.data.frame(uno)) row.names(uno) else names(uno)
              presi <- unname(posti[due])
              presi[is.na(presi)] <- 0L
              specie <- if (is.logical(due)) 'filtro' else 'scelta'
            }
          } else if (lunghi[1L] > 1L && length(r) == 1L && is.atomic(r)) {
            specie <- 'riassunto'
          } else if (lunghi[1L] > 1L && piana(r) && length(r) == lunghi[1L]) {
            specie <- 'elementi'
          }
          conti <<- c(
            conti,
            paste0(
              '{"f":',
              js(che),
              ',"kind":',
              js(specie),
              ',"e":',
              js(scrivi(e)),
              ',"a":',
              arr(a),
              ',"r":',
              operando(e, r),
              ',"p":',
              arr(primi(presi, 2L * MOSTRATI)),
              '}'
            )
          )
        }
        prova_a <- function(e) tryCatch(valuta(e), error = function(c) NIENTE)
        if (is.call(parte)) {
          nome <- bersaglio(parte)
          if (exists(nome, envir = env, inherits = FALSE)) {
            # When another name has the same vector, R makes a copy and changes only the copy.
            questa <- dove(get(nome, envir = env, inherits = FALSE))
            id <- noti[[questa]]$id
            soli <- sum(unlist(lapply(seq_along(pila), function(i) {
              q <- pila[[i]]
              vapply(
                ls(q$env),
                function(altro) {
                  !altro %in% pigri &&
                    !bindingIsActive(as.name(altro), q$env) &&
                    (i == 1L || !in_attesa(altro, q)) &&
                    dove(get(altro, envir = q$env)) == questa
                },
                TRUE
              )
            })))
            if (!is.null(id) && soli == 1L) {
              modificata <<- nome
              modificato <<- id
            }
          }
          for (x in as.list(parte)[-(1:2)]) {
            if (!missing(x) && testa(parte) != '$') prova_a(x)
          }
        }
        tutto <- if (is.call(e) || is.symbol(e)) {
          prova_a(e)
        } else if (is.null(e)) {
          NIENTE
        } else {
          e
        }
        paste0(
          ',"reads":',
          arr(unlist(letti)),
          ',"sums":',
          arr(conti),
          if (!inherits(tutto, 'niente')) paste0(',"whole":', operando(e, tutto)),
          if (testa(e) %in% DISEGNO) ',"draws":true'
        )
      }

      # ---- The run
      list(
        esegui = function(testo, dal = 0, righe = integer(), ferma = FALSE) {
          file <- srcfilecopy('script', strsplit(testo, '\n', fixed = TRUE)[[1L]])
          file$passi <- TRUE
          codice <- parse(text = testo, keep.source = TRUE, srcfile = file)
          rif <- attr(codice, 'srcref')
          frasi <<- list()
          linee <<- integer()
          copie <<- list()
          eventi <<- list()
          contati <<- 0
          da <<- dal
          arresto <<- ferma
          salta <<- FALSE
          pendente <<- -1L
          aperto <<- NULL
          errore <<- NULL
          noti <<- new.env()
          scritte <<- new.env()
          attese <<- list()
          numero_attese <<- 0L
          ultimi <<- list()
          modificata <<- NULL
          numero <<- 1L
          grafici <<- 0L
          occupato <<- FALSE
          oltre <<- FALSE
          guasto <<- ''
          utente <<- unique(unlist(lapply(as.list(codice), definite)))
          possibili <<- sort(unique(c(
            vapply(rif, function(uno) as.integer(uno)[1L], 1L),
            unlist(lapply(as.list(codice), righe_di))
          )))
          fermate <<- unique(unlist(lapply(righe, function(una) possibili[possibili >= una][1L])))
          fermate <<- fermate[!is.na(fermate)]
          ordine <<- intersect(unique(unlist(lapply(as.list(codice), all.vars))), ls(globalenv()))
          prima <<- setdiff(ls(globalenv()), ordine)
          pila <<- list(list(env = globalenv(), nome = '', id = 1L, args = character(), da = -1L))
          corrente <<- 1L
          inizio <<- proc.time()[[3L]]
          foglio <<- tempfile('passi')
          lungo <<- 0
          collegamento <<- file(foglio, 'wb')
          lettura <<- file(foglio, 'rb')
          meta <<- raw()
          destinazione <<- stdout()
          livello <<- sink.number()
          sink(collegamento)
          # Values that R computes only when they are used: looking at them would compute them.
          pigri <<- c(
            pigri,
            gsub('.*["\']', '', regmatches(testo, gregexpr('delayedAssign\\(\\s*["\'][^"\']+', testo))[[1L]])
          )
          agganci <- list(plot.new = getHook('plot.new'), grid.newpage = getHook('grid.newpage'))
          for (g in names(agganci)) {
            setHook(g, function(...) grafici <<- grafici + 1L, 'append')
          }
          # A followed call takes a little more room than an ordinary one: a recursion gets as deep as without the recording.
          fondo <- getOption('expressions')
          options(expressions = fondo + 40L)
          spento <<- FALSE
          on.exit({
            if (getOption('expressions') == fondo + 40L) {
              options(expressions = fondo)
            }
            protetto(function() {
              pila <<- pila[1L]
              corrente <<- 1L
              if (!length(eventi)) {
                da <<- contati
              }
              chiudi()
            })
            spento <<- TRUE
            pila <<- list()
            noti <<- new.env()
            ultimi <<- list()
            copie <<- list()
            for (g in names(agganci)) {
              setHook(g, agganci[[g]], 'replace')
            }
            while (sink.number() > livello + 1L) {
              sink()
            }
            chiudi_foglio()
          })
          withCallingHandlers(
            {
              for (i in seq_along(codice)) {
                for (parte in istruzione(codice[[i]], rif[[i]])) {
                  r <- withVisible(eval(parte, globalenv()))
                  if (r$visible) {
                    if (isS4(r$value)) {
                      methods::show(r$value)
                    } else {
                      qui <- new.env(parent = globalenv())
                      qui$x <- r$value
                      eval(quote(print(x)), qui)
                    }
                  }
                }
              }
            },
            error = function(c) if (!spento && !occupato) errore <<- conditionMessage(c),
            warning = function(c) {
              if (!spento && !occupato) {
                nota('warning', c)
              }
              if (!occupato) inoltra()
            },
            message = function(c) {
              if (!spento && !occupato) {
                nota('message', c)
              }
              if (!occupato) inoltra()
            }
          )
          invisible()
        },
        # The call of an error or of a warning as the script writes it.
        scritta = function(chiamata) tryCatch(pulita(chiamata), error = function(c) chiamata),
        dati = function() {
          uscite <- if (file.exists(foglio)) {
            paste(readChar(foglio, if (oltre) lungo else file.size(foglio), useBytes = TRUE), collapse = '')
          } else {
            ''
          }
          Encoding(uscite) <- 'UTF-8'
          unlink(foglio)
          testo <- paste0(
            '{"statements":',
            arr(frasi),
            ',"events":',
            arr(eventi),
            ',"first":',
            format(da, scientific = FALSE),
            ',"lines":',
            arr(possibili),
            ',"pending":',
            pendente,
            ',"more":',
            if (oltre) 'true' else 'false',
            ',"fault":',
            js(guasto),
            ',"output":',
            js(uscite),
            '}'
          )
          eventi <<- list()
          testo
        }
      )
    },
    envir = base::new.env(parent = base::baseenv())
  )
)
