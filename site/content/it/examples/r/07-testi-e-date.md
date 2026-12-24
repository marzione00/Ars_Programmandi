---
titolo: Testi e date
obiettivo: Comporre, cercare e trasformare testi; contare i giorni.
---

## Comporre un testo {#paste}
`paste` unisce con uno spazio, `paste0` senza, `sprintf` secondo un modello.

```esempio
# Compone dei testi unendo parole, numeri e valori conservati in una variabile.

# Assegna alla variabile nome il testo Ada. I testi stanno fra virgolette.
nome <- "Ada"
# paste() unisce i pezzi mettendo uno spazio in mezzo.
paste("Buongiorno,", nome)
# paste0() unisce senza spazio: con i numeri da 1 a 3 produce tre nomi di file.
paste0("file", 1:3, ".csv")
# sprintf() riempie un modello: %s diventa un testo, %.1f un numero con un decimale.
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
# Misura una parola, ne prende una parte e divide un testo in pezzi.

# Assegna una parola alla variabile parola.
parola <- "statistica"
# nchar() conta i caratteri.
nchar(parola)
# substr() prende i caratteri da 1 a 4, toupper() li scrive in maiuscolo.
toupper(substr(parola, 1, 4))
# strsplit() divide dove trova il punto e virgola; [[1]] prende il primo risultato della lista.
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
# Conta le parole di una frase e mostra le tre più frequenti.

# Assegna la frase alla variabile.
frase <- "Il gatto dorme, il cane no: il gatto è pigro."
# gsub() toglie la punteggiatura, tolower() scrive in minuscolo, strsplit() divide dove ci sono spazi.
parole <- strsplit(tolower(gsub("[[:punct:]]", "", frase)), " +")[[1]]
# table() conta ogni parola, sort() mette prima le più frequenti, [1:3] prende le prime tre.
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
# Controlla se dei testi hanno la forma di un indirizzo e ne prende la parte prima della chiocciola.

# Crea un vettore con tre testi: il secondo non è un indirizzo.
email <- c("ada@example.org", "senza-chiocciola", "alan@example.com")
# grepl() dice se il testo segue il modello: qualcosa, una chiocciola, qualcosa, senza spazi.
grepl("^[^@ ]+@[^@ ]+$", email)
# sub() cancella la chiocciola e tutto ciò che la segue, negli indirizzi 1 e 3.
sub("@.*", "", email[c(1, 3)])
```
```uscita
[1]  TRUE FALSE  TRUE
[1] "ada"  "alan"
```

## Estrarre numeri da un testo {#estrarre}
`gregexpr` trova tutte le posizioni, `regmatches` restituisce i pezzi.

```esempio
# Prende i numeri che si trovano dentro una frase.

# Assegna la frase alla variabile testo.
testo <- "Milano 21.5 gradi, Roma 24 gradi"
# gregexpr() trova dove stanno i numeri, regmatches() ne prende il testo, as.numeric() li trasforma in numeri.
as.numeric(regmatches(testo, gregexpr("[0-9.]+[0-9]", testo))[[1]])
```
```uscita
[1] 21.5 24.0
```

## Palindromi {#palindromo}
Il testo ripulito si confronta con sé stesso rovesciato.

```esempio
# Controlla se una frase si legge uguale anche al contrario, senza badare a spazi e maiuscole.

# Crea la funzione, che riceve una frase.
palindromo <- function(frase) {
  # Toglie tutto ciò che non è una lettera, scrive in minuscolo e divide in lettere singole.
  lettere <- strsplit(tolower(gsub("[^A-Za-z]", "", frase)), "")[[1]]
  # rev() rovescia l’ordine; identical() risponde vero se le due file sono uguali.
  identical(lettere, rev(lettere))
}
# Una frase palindroma: la risposta è TRUE.
palindromo("I topi non avevano nipoti")
# Una frase qualunque: la risposta è FALSE.
palindromo("Domani piove")
```
```uscita
[1] TRUE
[1] FALSE
```

## Giorni fra due date {#giorni}
Le date si sottraggono come numeri; `format` sceglie come scriverle.

```esempio
# Conta i giorni fra due date e prepara un elenco di scadenze mensili.

# as.Date() trasforma un testo in una data; l’ordine è anno, mese, giorno.
inizio <- as.Date("2026-01-07")
# Crea la seconda data.
fine <- as.Date("2026-06-08")
# La differenza fra due date è un numero di giorni.
as.numeric(fine - inizio)
# format() scrive la data nella forma voluta: %d è il giorno, %m il mese, %Y l’anno.
format(fine, "%d/%m/%Y")
# seq() con by = "month" avanza di un mese alla volta e dà tre date.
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
# Somma le vendite mese per mese a partire dalle date.

# Parte dal primo gennaio e aggiunge un numero di giorni: ottiene cinque date.
giorni <- as.Date("2026-01-01") + c(0, 10, 40, 45, 70)
# Crea il vettore delle vendite, una per data.
vendite <- c(5, 8, 3, 9, 4)
# format() prende il mese da ogni data; tapply() somma le vendite che hanno lo stesso mese.
tapply(vendite, format(giorni, "%m"), sum)
```
```uscita
01 02 03 
13 12  4 
```
