---
titolo: Matrici e liste
obiettivo: Tabelle di numeri, sistemi lineari, raccolte di oggetti diversi.
---

## Costruire una matrice {#matrice}
R riempie per colonne; `byrow` chiede di procedere per righe.

```esempio
matrix(1:6, nrow = 2)
m <- matrix(1:6, nrow = 2, byrow = TRUE)
m
dim(t(m))
```
```uscita
     [,1] [,2] [,3]
[1,]    1    3    5
[2,]    2    4    6
     [,1] [,2] [,3]
[1,]    1    2    3
[2,]    4    5    6
[1] 3 2
```

## Prodotti {#prodotti}
`*` moltiplica elemento per elemento, `%*%` righe per colonne.

```esempio
a <- matrix(c(1, 3, 2, 4), 2)
b <- matrix(c(0, 1, 1, 0), 2)
a * b
a %*% b
```
```uscita
     [,1] [,2]
[1,]    0    2
[2,]    3    0
     [,1] [,2]
[1,]    2    1
[2,]    4    3
```

## Sistema lineare {#sistema}
2x + y = 5 e x − 3y = −8.

```esempio
coefficienti <- matrix(c(2, 1, 1, -3), 2)
solve(coefficienti, c(5, -8))
det(coefficienti)
```
```uscita
[1] 1 3
[1] -7
```

## Minimi quadrati con le matrici {#minimi}
La formula matriciale dà gli stessi coefficienti di `lm`.

```esempio
x <- cbind(1, mtcars$wt)
y <- mtcars$mpg
stima <- solve(t(x) %*% x, t(x) %*% y)
round(drop(stima), 4)
round(unname(coef(lm(mpg ~ wt, mtcars))), 4)
```
```uscita
[1] 37.2851 -5.3445
[1] 37.2851 -5.3445
```

## Autovalori {#autovalori}
Lungo gli autovettori la matrice si limita ad allungare o accorciare.

```esempio
s <- matrix(c(2, 1, 1, 2), 2)
eigen(s)$values
round(eigen(s)$vectors, 3)
```
```uscita
[1] 3 1
      [,1]   [,2]
[1,] 0.707 -0.707
[2,] 0.707  0.707
```

## Catena di Markov {#markov}
Le probabilità di domani si ottengono moltiplicando quelle di oggi per la matrice; dopo molti giorni non dipendono più dall’inizio.

```esempio
p <- matrix(c(0.8, 0.2, 0.4, 0.6), 2, byrow = TRUE,
            dimnames = list(c("sole", "pioggia"), c("sole", "pioggia")))
stato <- c(sole = 0, pioggia = 1)
for (giorno in 1:30) stato <- drop(stato %*% p)
round(stato, 3)
```
```uscita
   sole pioggia 
  0.667   0.333 
```

## Liste {#liste}
Una lista contiene oggetti di tipo e lunghezza diversi.

```esempio
studente <- list(nome = "Ada", voti = c(28, 30), attiva = TRUE)
studente$nome
mean(studente$voti)
studente[["corso"]] <- "Fisica"
names(studente)
```
```uscita
[1] "Ada"
[1] 29
[1] "nome"   "voti"   "attiva" "corso" 
```

## Lista di risultati {#risultati}
Un modello per ogni gruppo, poi un solo valore da ciascuno.

```esempio
modelli <- lapply(split(mtcars, mtcars$cyl), function(d) lm(mpg ~ wt, data = d))
round(sapply(modelli, function(m) coef(m)["wt"]), 2)
```
```uscita
 4.wt  6.wt  8.wt 
-5.65 -2.78 -2.19 
```

## Immagine come matrice {#immagine}
Un’immagine in toni di grigio è una matrice; rovesciarla significa invertire l’ordine delle righe.

```esempio
lettera <- rbind(c(1, 1, 1), c(1, 0, 0), c(1, 1, 0), c(1, 0, 0))
image(t(lettera[4:1, ]), col = c("white", "black"), axes = FALSE, asp = 4 / 3, main = "F")
sum(lettera)
```
```uscita
[1] 7
```
