---
titolo: Testi e date
obiettivo: Comporre, cercare e trasformare testi; contare i giorni.
---

## Comporre un testo {#paste}
`paste` unisce con uno spazio, `paste0` senza, `sprintf` secondo un modello.

```esempio
nome <- "Ada"
paste("Buongiorno,", nome)
paste0("file", 1:3, ".csv")
sprintf("%s ha una media di %.1f", nome, 28.456)
```
```uscita
[1] "Buongiorno, Ada"
[1] "file1.csv" "file2.csv" "file3.csv"
[1] "Ada ha una media di 28.5"
```

## Lunghezza e parti {#parti}
`substr` estrae per posizione, `strsplit` divide dove trova il separatore.

```esempio
parola <- "statistica"
nchar(parola)
toupper(substr(parola, 1, 4))
strsplit("12;7;30", ";")[[1]]
```
```uscita
[1] 10
[1] "STAT"
[1] "12" "7"  "30"
```

## Contare le parole {#parole}
Si toglie la punteggiatura, si divide e si conta.

```esempio
frase <- "Il gatto dorme, il cane no: il gatto è pigro."
parole <- strsplit(tolower(gsub("[[:punct:]]", "", frase)), " +")[[1]]
sort(table(parole), decreasing = TRUE)[1:3]
```
```uscita
parole
   il gatto  cane 
    3     2     1 
```

## Cercare e sostituire {#sostituire}
`grepl` dice se il modello compare, `sub` e `gsub` lo sostituiscono.

```esempio
email <- c("ada@example.org", "senza-chiocciola", "alan@example.com")
grepl("^[^@ ]+@[^@ ]+$", email)
sub("@.*", "", email[c(1, 3)])
```
```uscita
[1]  TRUE FALSE  TRUE
[1] "ada"  "alan"
```

## Estrarre numeri da un testo {#estrarre}
`gregexpr` trova tutte le posizioni, `regmatches` restituisce i pezzi.

```esempio
testo <- "Milano 21.5 gradi, Roma 24 gradi"
as.numeric(regmatches(testo, gregexpr("[0-9.]+[0-9]", testo))[[1]])
```
```uscita
[1] 21.5 24.0
```

## Palindromi {#palindromo}
Il testo ripulito si confronta con sé stesso rovesciato.

```esempio
palindromo <- function(frase) {
  lettere <- strsplit(tolower(gsub("[^A-Za-z]", "", frase)), "")[[1]]
  identical(lettere, rev(lettere))
}
palindromo("I topi non avevano nipoti")
palindromo("Domani piove")
```
```uscita
[1] TRUE
[1] FALSE
```

## Giorni fra due date {#giorni}
Le date si sottraggono come numeri; `format` sceglie come scriverle.

```esempio
inizio <- as.Date("2026-01-07")
fine <- as.Date("2026-06-08")
as.numeric(fine - inizio)
format(fine, "%d/%m/%Y")
seq(inizio, by = "month", length.out = 3)
```
```uscita
[1] 152
[1] "08/06/2026"
[1] "2026-01-07" "2026-02-07" "2026-03-07"
```

## Raggruppare per mese {#mesi}
`format` estrae il mese, che diventa il gruppo.

```esempio
giorni <- as.Date("2026-01-01") + c(0, 10, 40, 45, 70)
vendite <- c(5, 8, 3, 9, 4)
tapply(vendite, format(giorni, "%m"), sum)
```
```uscita
01 02 03 
13 12  4 
```
