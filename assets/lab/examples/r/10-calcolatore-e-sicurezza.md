---
titolo: Calcolatore e codice sicuro
obiettivo: Bit, precisione, copie, tempi e controllo dei dati ricevuti.
---

## Decimali e confronti {#decimali}
`==` fra numeri con la virgola inganna; `all.equal` ammette una piccola tolleranza.

```esempio
0.1 + 0.2 == 0.3
isTRUE(all.equal(0.1 + 0.2, 0.3))
print(0.1, digits = 20)
```
```uscita
[1] FALSE
[1] TRUE
[1] 0.10000000000000000555
```

## Interi e traboccamento {#interi}
Un intero ha 32 bit: oltre il massimo il risultato diventa `NA` e R avvisa.

```esempio
.Machine$integer.max
.Machine$integer.max + 1
class(5L + 1L)
class(5L + 1)
```
```uscita
[1] 2147483647
[1] 2147483648
[1] "integer"
[1] "numeric"
```

## Operazioni sui bit {#bit}
Ogni operazione confronta le cifre binarie nella stessa posizione.

```esempio
bitwAnd(12L, 10L)
bitwOr(12L, 10L)
bitwXor(12L, 10L)
rev(as.integer(intToBits(12))[1:8])
```
```uscita
[1] 8
[1] 14
[1] 6
[1] 0 0 0 0 1 1 0 0
```

## Basi di numerazione {#basi}
Dalla base 16 o 2 alla base 10, e ritorno.

```esempio
strtoi("7EA", base = 16)
strtoi("11111101010", base = 2)
format(as.hexmode(2026))
```
```uscita
[1] 2026
[1] 2026
[1] "7ea"
```

## La copia avviene quando serve {#copia}
Due nomi indicano lo stesso vettore finché uno dei due non lo modifica.

```esempio vista="perche"
a <- c(1, 2, 3)
b <- a
b[1] <- 99
a
b
```
```uscita
[1] 1 2 3
[1] 99  2  3
```

## Vettori contro cicli {#vettori}
Le due forme danno lo stesso risultato; quella vettoriale esegue il ciclo in codice già tradotto.

```esempio
x <- as.numeric(1:200000)
con_ciclo <- function(v) { s <- 0; for (e in v) s <- s + e^2; s }
con_ciclo(x) == sum(x^2)
tempo_ciclo <- system.time(for (k in 1:20) con_ciclo(x))["elapsed"]
tempo_vettore <- system.time(for (k in 1:20) sum(x^2))["elapsed"]
unname(tempo_ciclo > tempo_vettore)
```
```uscita
[1] TRUE
[1] TRUE
```

## Leggere un numero scritto da altri {#validare}
Si accetta soltanto ciò che ha la forma prevista; `eval(parse(...))` eseguirebbe qualunque comando.

```esempio
in_numero <- function(testo) {
  if (!grepl("^-?[0-9]{1,9}([.,][0-9]{1,6})?$", testo)) return(NA_real_)
  as.numeric(sub(",", ".", testo))
}
sapply(c("12,5", "-3", "unlink('dati')"), in_numero)
```
```uscita
          12,5             -3 unlink('dati') 
          12.5           -3.0             NA 
```

## Formule nelle celle {#csv-formule}
Un foglio di calcolo esegue una cella che comincia con `=`. Prima di scrivere un CSV destinato ad altri si antepone un apostrofo.

```esempio
rendi_innocuo <- function(x) ifelse(grepl("^[=+@-]", x), paste0("'", x), x)
commenti <- c("ottimo", "=1+1", "-5 giorni")
rendi_innocuo(commenti)
```
```uscita
[1] "ottimo"     "'=1+1"      "'-5 giorni"
```

## Dati anonimi {#anonimi}
Togliere il nome non basta: una combinazione rara di età e comune può indicare una persona sola.

```esempio
persone <- data.frame(eta = c(34, 34, 71, 34), comune = c("Milano", "Milano", "Ollolai", "Milano"))
gruppi <- table(paste(persone$eta, persone$comune))
gruppi
names(gruppi)[gruppi < 2]
```
```uscita

 34 Milano 71 Ollolai 
         3          1 
[1] "71 Ollolai"
```
