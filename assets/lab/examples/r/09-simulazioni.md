---
titolo: Simulazioni e algoritmi
obiettivo: Esperimenti ripetuti con il calcolatore e procedimenti classici.
---

## Lancio di due dadi {#dadi}
La frequenza osservata si avvicina alla probabilità 1/6.

```esempio
# Lancia due dadi diecimila volte e guarda quanto spesso la somma è 7.

# Fissa i numeri casuali, così il risultato si ripete uguale.
set.seed(1)
# sample() estrae diecimila numeri fra 1 e 6 per ogni dado; le due file si sommano lancio per lancio.
somme <- sample(1:6, 10000, replace = TRUE) + sample(1:6, 10000, replace = TRUE)
# Il confronto dà vero quando la somma è 7; la media dei vero è la frequenza.
round(mean(somme == 7), 3)
# Mostra la probabilità calcolata, 1 su 6, da confrontare.
round(1 / 6, 3)
```
```uscita
[1] 0.161
[1] 0.167
```

## Stessa data di nascita {#compleanni}
In un gruppo di 23 persone la probabilità di un compleanno comune supera un mezzo.

```esempio
# Stima quanto è probabile che in un gruppo di 23 persone due compiano gli anni lo stesso giorno.

# Fissa i numeri casuali.
set.seed(1)
# Estrae 23 giorni su 365 e chiede se ce n’è uno ripetuto; replicate fa la prova 5000 volte.
comune <- replicate(5000, any(duplicated(sample(365, 23, replace = TRUE))))
# La parte di prove con un giorno ripetuto è la stima: circa metà.
round(mean(comune), 2)
# La stessa probabilità con la formula: 1 meno quella che tutti i giorni siano diversi.
round(1 - prod((365:343) / 365), 3)
```
```uscita
[1] 0.5
[1] 0.507
```

## Le tre porte {#porte}
Cambiare porta conviene: si vince ogni volta che la prima scelta era sbagliata.

```esempio
# Simula il gioco delle tre porte: conviene cambiare porta dopo che il conduttore ne ha aperta una vuota?

# Fissa i numeri casuali.
set.seed(1)
# Decide diecimila volte dietro quale porta sta il premio.
premio <- sample(3, 10000, replace = TRUE)
# Decide diecimila volte quale porta sceglie il giocatore.
scelta <- sample(3, 10000, replace = TRUE)
# Chi resta vince se aveva scelto bene; chi cambia vince in tutti gli altri casi, circa due su tre.
c(resta = mean(premio == scelta), cambia = mean(premio != scelta))
```
```uscita
 resta cambia 
 0.335  0.665 
```

## Passeggiata casuale {#passeggiata}
Ogni passo vale +1 o −1; `cumsum` dà la posizione.

```esempio
# Simula una passeggiata: a ogni passo si va avanti o indietro di uno, a caso.

# Fissa i numeri casuali.
set.seed(3)
# Estrae mille volte −1 oppure 1 e somma via via: ottiene la posizione dopo ogni passo.
posizione <- cumsum(sample(c(-1, 1), 1000, replace = TRUE))
# Disegna la posizione con una linea.
plot(posizione, type = "l", col = "purple", main = "Passeggiata casuale", xlab = "passo")
# Aggiunge una linea orizzontale allo zero; lty = 2 la disegna tratteggiata.
abline(h = 0, lty = 2)
# range() dà la posizione più bassa e la più alta.
range(posizione)
```
```uscita
[1] -4 29
```

## Pi greco con il caso {#pi}
La frazione di punti che cade nel quarto di cerchio vale circa π/4.

```esempio
# Stima pi greco gettando punti a caso in un quadrato e contando quelli che cadono dentro un quarto di cerchio.

# Fissa i numeri casuali.
set.seed(1)
# runif() estrae centomila numeri fra 0 e 1: sono le posizioni orizzontali.
x <- runif(100000)
# Estrae altrettante posizioni verticali.
y <- runif(100000)
# Un punto è nel cerchio se x² + y² non supera 1. La parte di punti dentro, per 4, si avvicina a pi greco.
round(4 * mean(x^2 + y^2 <= 1), 2)
```
```uscita
[1] 3.15
```

## Copertura di un intervallo {#copertura}
Su molti campioni l’intervallo al 95 per cento contiene la media vera circa 95 volte su 100.

```esempio
# Verifica una promessa: un intervallo di confidenza al 95 per cento deve contenere il valore vero circa 95 volte su 100.

# Fissa i numeri casuali.
set.seed(1)
# Ripete 4000 volte ciò che sta fra graffe.
contiene <- replicate(4000, {
  # Estrae 20 valori con media vera 5 e calcola l’intervallo di confidenza.
  intervallo <- t.test(rnorm(20, mean = 5))$conf.int
  # Risponde vero se 5 sta fra i due limiti; && significa «e».
  intervallo[1] < 5 && 5 < intervallo[2]
})
# La parte di vero dice quante volte la promessa è stata mantenuta.
round(mean(contiene), 2)
```
```uscita
[1] 0.95
```

## Numeri primi {#primi}
Il crivello cancella i multipli di ogni primo trovato.

```esempio
# Trova i numeri primi fino a 50 con il crivello di Eratostene: parte da tutti i numeri e cancella i multipli.

# Crea la funzione, che riceve il limite n.
primi <- function(n) {
  # All’inizio considera primi tutti i numeri.
  candidato <- rep(TRUE, n)
  # Cancella l’1, che per definizione non è primo.
  candidato[1] <- FALSE
  # Prova i numeri da 2 fino alla radice quadrata di n: oltre non serve.
  for (k in 2:floor(sqrt(n))) {
    # Se k non è stato cancellato, cancella i suoi multipli a partire da k per k.
    if (candidato[k]) candidato[seq(k * k, n, by = k)] <- FALSE
  }
  # which() dà le posizioni rimaste vere, cioè i numeri primi.
  which(candidato)
}
# Chiama la funzione con 50.
primi(50)
```
```uscita
 [1]  2  3  5  7 11 13 17 19 23 29 31 37 41 43 47
```

## Zero di una funzione {#zero}
Il metodo di Newton segue la tangente; `uniroot` ottiene lo stesso valore restringendo un intervallo.

```esempio
# Cerca il numero il cui quadrato è 2, cioè la radice di 2, con il metodo di Newton.

# Crea la funzione da azzerare: vale zero quando x² è uguale a 2.
f <- function(x) x^2 - 2
# Comincia da una stima qualunque, 1.
x <- 1
# Ripete cinque volte la correzione: divide il valore della funzione per la sua pendenza, 2x, e lo sottrae.
for (i in 1:5) x <- x - f(x) / (2 * x)
# Mostra il risultato con dodici cifre.
print(x, digits = 12)
# uniroot() cerca lo zero fra 0 e 2 per conto suo: il risultato coincide.
round(uniroot(f, c(0, 2), tol = 1e-9)$root, 6)
```
```uscita
[1] 1.41421356237
[1] 1.414214
```

## Minimo di una funzione {#minimo}
`optimize` cerca il punto più basso in un intervallo, `optim` in più dimensioni.

```esempio
# Cerca il punto in cui una funzione è più bassa, prima con una variabile e poi con due.

# optimize() cerca il minimo fra 0 e 10 di una parabola che ha il punto più basso in 3.
optimize(function(x) (x - 3)^2 + 1, c(0, 10))$minimum
# optim() parte dal punto (−1, 2) e scende verso il minimo di una funzione di due variabili.
esito <- optim(c(-1, 2), function(p) (p[1] - 1)^2 + (p[2] + 2)^2)
# Mostra il punto trovato, arrotondato: vicino a (1, −2).
round(esito$par, 2)
```
```uscita
[1] 3
[1]  1 -2
```

## Epidemia {#epidemia}
Il modello SIR divide la popolazione in suscettibili, infetti e guariti e avanza un giorno alla volta.

```esempio
# Simula cento giorni di un’epidemia. La popolazione si divide in tre parti: suscettibili, infetti e guariti.

# All’inizio il 99 per cento può ammalarsi, l’1 per cento è infetto, nessuno è guarito. Il punto e virgola separa le istruzioni.
s <- 0.99; i <- 0.01; r <- 0
# Prepara un vettore di cento zeri per ricordare gli infetti di ogni giorno.
infetti <- numeric(100)
# Ripete le righe fra graffe per cento giorni.
for (giorno in 1:100) {
  # I nuovi infetti crescono con gli incontri fra suscettibili e infetti.
  nuovi <- 0.4 * s * i
  # Ogni giorno guarisce un infetto su dieci.
  guariti <- 0.1 * i
  # Sposta le persone da una parte all’altra.
  s <- s - nuovi; i <- i + nuovi - guariti; r <- r + guariti
  # Ricorda quanti sono gli infetti di oggi.
  infetti[giorno] <- i
}
# Disegna l’andamento degli infetti.
plot(infetti, type = "l", lwd = 2, col = "firebrick", xlab = "giorno", ylab = "quota di infetti")
# which.max() dice in quale giorno gli infetti sono di più.
which.max(infetti)
# Mostra quanta parte della popolazione è guarita alla fine.
round(r, 2)
```
```uscita
[1] 21
[1] 0.98
```
