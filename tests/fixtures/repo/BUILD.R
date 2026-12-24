# Source of the test repository read by tests/browser/bench_attacks.py: a package of plain R code,
# installed without a shell, and its index, laid out like the webR binary repository.
#
# To rebuild it (for instance after an update of the bundled R), paste this script into the console
# of the laboratory, download the folder "repo" from the Files panel and replace
# tests/fixtures/repo/bin with its content.
local({
  version <- paste(R.version$major, strsplit(R.version$minor, ".", fixed = TRUE)[[1]][1], sep = ".")
  src <- file.path(tempdir(), "src", "minipkg")
  lib <- file.path(tempdir(), "lib")
  out <- file.path(lib, "minipkg")
  repo <- file.path("repo", "bin", "emscripten", "contrib", version)
  unlink(c(file.path(tempdir(), "src"), lib, "repo"), recursive = TRUE)
  for (dir in c(file.path(src, "R"), file.path(out, "R"), repo)) dir.create(dir, recursive = TRUE)

  writeLines(c(
    "Package: minipkg", "Type: Package", "Title: Pacchetto di Prova del Laboratorio", "Version: 1.0",
    "Author: Lab_R", "Maintainer: Lab_R <lab-r@example.org>",
    "Description: Pacchetto minimo, in solo codice R, usato dalle prove automatiche di installazione.",
    "License: GPL-3", "Encoding: UTF-8", "NeedsCompilation: no"
  ), file.path(src, "DESCRIPTION"))
  writeLines("export(saluto)", file.path(src, "NAMESPACE"))
  writeLines('saluto <- function() "ciao dal pacchetto di prova"', file.path(src, "R", "minipkg.R"))

  # The steps of R CMD INSTALL that a package without compiled code needs.
  tools:::.install_package_description(src, out)
  tools:::.install_package_namespace_info(src, out)
  file.copy(file.path(src, "NAMESPACE"), out)
  code <- new.env(parent = baseenv())
  sys.source(file.path(src, "R", "minipkg.R"), envir = code, keep.source = FALSE)
  tools:::makeLazyLoadDB(code, file.path(out, "R", "minipkg"))
  file.copy(file.path(R.home("share"), "R", "nspackloader.R"), file.path(out, "R", "minipkg"))

  repo <- normalizePath(repo)
  old <- setwd(lib)
  on.exit(setwd(old))
  tar(file.path(repo, "minipkg_1.0.tgz"), "minipkg", compression = "gzip", tar = "internal")
  fields <- c("Package", "Version", "License", "NeedsCompilation", "Built")
  write.dcf(read.dcf(file.path(out, "DESCRIPTION"), fields = fields), file.path(repo, "PACKAGES"))
})
