---
titolo: Simulazioni e algoritmi
obiettivo: Esperimenti ripetuti con il calcolatore e procedimenti classici.
---

## Lancio di due dadi {#dadi}
La frequenza osservata si avvicina alla probabilità 1/6.

```esempio
set.seed(1)
somme <- sample(1:6, 10000, replace = TRUE) + sample(1:6, 10000, replace = TRUE)
round(mean(somme == 7), 3)
round(1 / 6, 3)
```
```uscita
[1] 0.161
[1] 0.167
```

## Stessa data di nascita {#compleanni}
In un gruppo di 23 persone la probabilità di un compleanno comune supera un mezzo.

```esempio
set.seed(1)
comune <- replicate(5000, any(duplicated(sample(365, 23, replace = TRUE))))
round(mean(comune), 2)
round(1 - prod((365:343) / 365), 3)
```
```uscita
[1] 0.5
[1] 0.507
```

## Le tre porte {#porte}
Cambiare porta conviene: si vince ogni volta che la prima scelta era sbagliata.

```esempio
set.seed(1)
premio <- sample(3, 10000, replace = TRUE)
scelta <- sample(3, 10000, replace = TRUE)
c(resta = mean(premio == scelta), cambia = mean(premio != scelta))
```
```uscita
 resta cambia 
 0.335  0.665 
```

## Passeggiata casuale {#passeggiata}
Ogni passo vale +1 o −1; `cumsum` dà la posizione.

```esempio
set.seed(3)
posizione <- cumsum(sample(c(-1, 1), 1000, replace = TRUE))
plot(posizione, type = "l", col = "purple", main = "Passeggiata casuale", xlab = "passo")
abline(h = 0, lty = 2)
range(posizione)
```
```uscita
[1] -4 29
```

## Pi greco con il caso {#pi}
La frazione di punti che cade nel quarto di cerchio vale circa π/4.

```esempio
set.seed(1)
x <- runif(100000)
y <- runif(100000)
round(4 * mean(x^2 + y^2 <= 1), 2)
```
```uscita
[1] 3.15
```

## Copertura di un intervallo {#copertura}
Su molti campioni l’intervallo al 95 per cento contiene la media vera circa 95 volte su 100.

```esempio
set.seed(1)
contiene <- replicate(4000, {
  intervallo <- t.test(rnorm(20, mean = 5))$conf.int
  intervallo[1] < 5 && 5 < intervallo[2]
})
round(mean(contiene), 2)
```
```uscita
[1] 0.95
```

## Numeri primi {#primi}
Il crivello cancella i multipli di ogni primo trovato.

```esempio
primi <- function(n) {
  candidato <- rep(TRUE, n)
  candidato[1] <- FALSE
  for (k in 2:floor(sqrt(n))) {
    if (candidato[k]) candidato[seq(k * k, n, by = k)] <- FALSE
  }
  which(candidato)
}
primi(50)
```
```uscita
 [1]  2  3  5  7 11 13 17 19 23 29 31 37 41 43 47
```

## Zero di una funzione {#zero}
Il metodo di Newton segue la tangente; `uniroot` ottiene lo stesso valore restringendo un intervallo.

```esempio
f <- function(x) x^2 - 2
x <- 1
for (i in 1:5) x <- x - f(x) / (2 * x)
print(x, digits = 12)
round(uniroot(f, c(0, 2), tol = 1e-9)$root, 6)
```
```uscita
[1] 1.41421356237
[1] 1.414214
```

## Minimo di una funzione {#minimo}
`optimize` cerca il punto più basso in un intervallo, `optim` in più dimensioni.

```esempio
optimize(function(x) (x - 3)^2 + 1, c(0, 10))$minimum
esito <- optim(c(-1, 2), function(p) (p[1] - 1)^2 + (p[2] + 2)^2)
round(esito$par, 2)
```
```uscita
[1] 3
[1]  1 -2
```

## Epidemia {#epidemia}
Il modello SIR divide la popolazione in suscettibili, infetti e guariti e avanza un giorno alla volta.

```esempio
s <- 0.99; i <- 0.01; r <- 0
infetti <- numeric(100)
for (giorno in 1:100) {
  nuovi <- 0.4 * s * i
  guariti <- 0.1 * i
  s <- s - nuovi; i <- i + nuovi - guariti; r <- r + guariti
  infetti[giorno] <- i
}
plot(infetti, type = "l", lwd = 2, col = "firebrick", xlab = "giorno", ylab = "quota di infetti")
which.max(infetti)
round(r, 2)
```
```uscita
[1] 21
[1] 0.98
```
