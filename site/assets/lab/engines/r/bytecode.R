# The instructions of the R virtual machine for the statements of a script. Nothing is executed: each statement
# is compiled on its own, as R does with functions and loops.
base::options(
  lab.codice = base::local({
    # fmt: skip
    MUTE <- c(
      'GOTO', 'BRIFNOT', 'STEPFOR', 'RETURN', 'POP', 'INVISIBLE', 'ENDFOR', 'MAKECLOSURE',
      'STARTSUBASSIGN_N', 'STARTSUBASSIGN2_N', 'VECSUBASSIGN', 'VECSUBASSIGN2', 'MATSUBASSIGN',
      'MATSUBASSIGN2', 'SUBASSIGN_N', 'SUBASSIGN2_N', 'SETTER_CALL', 'GETTER_CALL', 'CHECKFUN', 'PUSHARG'
    )
    js <- function(x) {
      x <- iconv(enc2utf8(x), 'UTF-8', 'UTF-8', sub = '?')
      x <- gsub('[[:cntrl:]]', ' ', gsub('"', '\\"', gsub('\\', '\\\\', x, fixed = TRUE), fixed = TRUE))
      paste0('"', x, '"')
    }
    taglia <- function(x, n) if (nchar(x) > n) paste0(substr(x, 1L, n - 1L), '\u2026') else x
    scritta <- function(x) {
      if (is.symbol(x)) {
        as.character(x)
      } else {
        taglia(trimws(paste(deparse(x, width.cutoff = 200L, nlines = 2L), collapse = ' ')), 46L)
      }
    }
    # What a statement governs is shown when its turn comes.
    sola <- function(e) {
      if (!is.call(e) || !is.symbol(e[[1L]])) {
        return(e)
      }
      che <- as.character(e[[1L]])
      if (che == 'for') {
        e[4L] <- list(NULL)
      } else if (che == 'while') {
        e[3L] <- list(NULL)
      } else if (che == 'if') {
        e[3L] <- list(NULL)
        if (length(e) > 3L) e <- e[1:3]
      }
      e
    }
    righe <- function(testo) {
      e <- tryCatch(parse(text = testo, keep.source = FALSE), error = function(c) NULL)
      if (!length(e)) {
        return('[]')
      }
      # disassemble() also writes what it finds: here only its value is of use.
      parti <- NULL
      utils::capture.output(
        parti <- tryCatch(
          compiler::disassemble(compiler::compile(sola(e[[1L]]), options = list(suppressAll = TRUE))),
          error = function(c) NULL
        )
      )
      if (is.null(parti)) {
        return('[]')
      }
      codice <- parti[[2L]]
      costanti <- parti[[3L]]
      dove <- which(vapply(codice, is.symbol, NA))
      fatte <- character()
      for (k in seq_along(dove)) {
        op <- sub('[.]OP$', '', as.character(codice[[dove[k]]]))
        fine <- if (k < length(dove)) dove[k + 1L] - 1L else length(codice)
        dati <- if (fine > dove[k]) unlist(codice[(dove[k] + 1L):fine]) else integer()
        costante <- function(i) {
          if (length(dati) >= i && dati[i] + 1L <= length(costanti)) costanti[[dati[i] + 1L]]
        }
        # An argument to compute later is a small program of its own, whose first constant is how it is written.
        nota <- if (op == 'STARTFOR' || op == 'DOLLARGETS' || op == 'DOLLAR') {
          costante(2L)
        } else if (op == 'MAKEPROM') {
          v <- costante(1L)
          if (is.list(v) && length(v) > 2L) v[[3L]][[1L]] else v
        } else if (!op %in% MUTE) {
          costante(1L)
        }
        nota <- if (is.null(nota)) '' else scritta(nota)
        fatte <- c(fatte, structure(paste0('[0,0,', js(op), ',', js(nota), ']'), names = op))
      }
      # The end of the small program made of this statement alone, and the place left by what it governs.
      nomi <- names(fatte)
      vuoti <- if (is.call(e[[1L]]) && deparse(e[[1L]][[1L]])[1L] %in% c('for', 'while', 'if')) {
        which(nomi == 'LDNULL')
      } else {
        integer()
      }
      togli <- c(
        vuoti,
        intersect(vuoti + 1L, which(nomi == 'POP')),
        if (!(is.call(e[[1L]]) && identical(e[[1L]][[1L]], quote(return)))) {
          which(nomi %in% c('INVISIBLE', 'RETURN'))
        }
      )
      if (length(togli)) {
        fatte <- fatte[-togli]
      }
      paste0('[', paste(fatte, collapse = ','), ']')
    }
    function(testi) paste0('[', paste(vapply(testi, righe, ''), collapse = ','), ']')
  })
)
