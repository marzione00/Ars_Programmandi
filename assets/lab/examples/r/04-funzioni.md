---
titolo: Funzioni e controllo
obiettivo: Scrivere funzioni, scegliere, ripetere, gestire gli errori.
---

## Una funzione propria {#funzione}
L’ultimo valore calcolato è il risultato.

```esempio
imc <- function(peso, altezza) {
  round(peso / altezza^2, 1)
}
imc(70, 1.75)
imc(c(60, 82), c(1.62, 1.8))
```
```uscita
[1] 22.9
[1] 22.9 25.3
```

## Argomenti con un valore predefinito {#predefiniti}
Gli argomenti si possono indicare per nome, in qualunque ordine.

```esempio
prezzo_finale <- function(prezzo, sconto = 0, iva = 22) {
  prezzo * (1 - sconto / 100) * (1 + iva / 100)
}
prezzo_finale(100)
prezzo_finale(100, iva = 10, sconto = 20)
```
```uscita
[1] 122
[1] 88
```

## Decidere {#decidere}
`if` guarda una condizione sola, `ifelse` agisce su un vettore intero.

```esempio
voto <- 17
if (voto >= 18) "superato" else "da ripetere"
voti <- c(28, 17, 30)
ifelse(voti >= 18, "superato", "da ripetere")
```
```uscita
[1] "da ripetere"
[1] "superato"    "da ripetere" "superato"   
```

## Ciclo for {#for}
Il risultato va in un vettore già pronto: aggiungere un elemento per volta costringerebbe R a copiarlo a ogni giro.

```esempio
fib <- numeric(12)
fib[1:2] <- 1
for (i in 3:12) {
  fib[i] <- fib[i - 1] + fib[i - 2]
}
fib
```
```uscita
 [1]   1   1   2   3   5   8  13  21  34  55  89 144
```

## Ciclo while {#while}
Il numero dei giri dipende dal calcolo.

```esempio
capitale <- 1000
anni <- 0
while (capitale < 2000) {
  capitale <- capitale * 1.04
  anni <- anni + 1
}
cat("Dopo", anni, "anni:", round(capitale, 2), "euro\n")
```
```uscita
Dopo 18 anni: 2025.82 euro
```

## La famiglia apply {#apply}
`sapply` semplifica il risultato, `lapply` restituisce una lista, `apply` lavora per righe o per colonne.

```esempio
sapply(c(4, 9, 16), sqrt)
lapply(list(a = 1:3, b = 4:6), sum)
apply(matrix(1:6, nrow = 2), 1, sum)
```
```uscita
[1] 2 3 4
$a
[1] 6

$b
[1] 15

[1]  9 12
```

## Scegliere fra molti casi {#switch}
`switch` confronta un testo con i nomi degli argomenti; l’ultimo senza nome vale per tutti gli altri.

```esempio
area <- function(figura, a, b = a) {
  switch(figura,
    cerchio = pi * a^2,
    rettangolo = a * b,
    triangolo = a * b / 2,
    stop("figura sconosciuta: ", figura)
  )
}
area("rettangolo", 3, 4)
area("cerchio", 1)
```
```uscita
[1] 12
[1] 3.141593
```

## Gestire un errore {#trycatch}
`tryCatch` sostituisce l’errore con un valore scelto da noi.

```esempio
logaritmo <- function(x) {
  tryCatch(
    log(x),
    error = function(e) { cat("Errore:", conditionMessage(e), "\n"); NA },
    warning = function(w) { cat("Avviso:", conditionMessage(w), "\n"); NA }
  )
}
logaritmo(10)
logaritmo(-1)
logaritmo("dieci")
```
```uscita
[1] 2.302585
Avviso: NaNs produced 
[1] NA
Errore: non-numeric argument to mathematical function 
[1] NA
```

## Controllare gli argomenti {#controllare}
`stopifnot` ferma la funzione prima che un dato sbagliato produca un risultato credibile.

```esempio
media_pesata <- function(x, pesi) {
  stopifnot(is.numeric(x), length(x) == length(pesi), all(pesi >= 0))
  sum(x * pesi) / sum(pesi)
}
media_pesata(c(28, 30, 24), c(6, 9, 12))
try(media_pesata(c(28, 30), 1), silent = TRUE)
cat("la seconda chiamata è stata rifiutata\n")
```
```uscita
[1] 26.88889
la seconda chiamata è stata rifiutata
```

## Ricorsione {#ricorsione}
La funzione chiama sé stessa con un numero più piccolo.

```esempio
fattoriale <- function(n) {
  if (n <= 1) return(1)
  n * fattoriale(n - 1)
}
sapply(0:7, fattoriale)
fattoriale(5) == factorial(5)
```
```uscita
[1]    1    1    2    6   24  120  720 5040
[1] TRUE
```

## Funzioni che creano funzioni {#chiusura}
La funzione restituita ricorda l’esponente con cui è nata.

```esempio
potenza <- function(esponente) {
  function(x) x^esponente
}
quadrato <- potenza(2)
cubo <- potenza(3)
quadrato(1:5)
cubo(1:5)
```
```uscita
[1]  1  4  9 16 25
[1]   1   8  27  64 125
```

## La pipe {#pipe}
`|>` passa il risultato di sinistra alla funzione di destra: i passaggi si leggono nell’ordine in cui avvengono.

```esempio
mtcars |>
  subset(cyl == 4) |>
  with(tapply(mpg, gear, mean)) |>
  round(1)
```
```uscita
   3    4    5 
21.5 26.9 28.2 
```
