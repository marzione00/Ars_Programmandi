---
titolo: Matrici e liste
obiettivo: Tabelle di numeri, sistemi lineari, raccolte di oggetti diversi.
---

## Costruire una matrice {#matrice}
R riempie per colonne; `byrow` chiede di procedere per righe.

```esempio
# Costruisce una matrice, cioè una tabella di numeri con righe e colonne.

# matrix() dispone i numeri da 1 a 6 su due righe, riempiendo una colonna dopo l’altra.
matrix(1:6, nrow = 2)
# byrow = TRUE riempie invece una riga dopo l’altra.
m <- matrix(1:6, nrow = 2, byrow = TRUE)
# Mostra la matrice.
m
# t() scambia righe e colonne, dim() dice quante sono: ora tre righe e due colonne.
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
# Mostra due modi diversi di moltiplicare le matrici.

# Crea la prima matrice, due righe per due colonne.
a <- matrix(c(1, 3, 2, 4), 2)
# Crea la seconda matrice: scambia le colonne di quella che la precede.
b <- matrix(c(0, 1, 1, 0), 2)
# Il segno * moltiplica ogni elemento per quello nella stessa posizione.
a * b
# Il segno %*% fa il prodotto fra matrici, righe per colonne.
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
# Risolve un sistema di due equazioni: 2x + y = 5 e x − 3y = −8.

# Scrive i coefficienti in una matrice, una colonna per ogni incognita.
coefficienti <- matrix(c(2, 1, 1, -3), 2)
# solve() trova x e y; il secondo argomento contiene i termini a destra dell’uguale.
solve(coefficienti, c(5, -8))
# det() calcola il determinante: è diverso da zero, quindi la soluzione è una sola.
det(coefficienti)
```
```uscita
[1] 1 3
[1] -7
```

## Minimi quadrati con le matrici {#minimi}
La formula matriciale dà gli stessi coefficienti di `lm`.

```esempio
# Calcola la retta di regressione con le matrici e la confronta con quella di lm.

# cbind() affianca una colonna di uno e la colonna dei pesi.
x <- cbind(1, mtcars$wt)
# Prende la colonna dei consumi.
y <- mtcars$mpg
# Applica la formula dei minimi quadrati: t() è la trasposta, solve() risolve il sistema.
stima <- solve(t(x) %*% x, t(x) %*% y)
# drop() trasforma la matrice di una colonna in un vettore; poi arrotonda.
round(drop(stima), 4)
# lm() fa lo stesso calcolo da sé: i due numeri coincidono.
round(unname(coef(lm(mpg ~ wt, mtcars))), 4)
```
```uscita
[1] 37.2851 -5.3445
[1] 37.2851 -5.3445
```

## Autovalori {#autovalori}
Lungo gli autovettori la matrice si limita ad allungare o accorciare.

```esempio
# Trova le direzioni che una matrice si limita ad allungare, gli autovettori, e di quanto, gli autovalori.

# Crea una matrice simmetrica.
s <- matrix(c(2, 1, 1, 2), 2)
# eigen() calcola tutto; $values prende gli autovalori, qui 3 e 1.
eigen(s)$values
# $vectors prende gli autovettori, uno per colonna.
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
# Prevede il tempo che farà fra trenta giorni sapendo quanto è probabile passare dal sole alla pioggia e viceversa.

# Ogni riga dice che cosa può succedere domani: dopo il sole, ancora sole con probabilità 0.8.
p <- matrix(c(0.8, 0.2, 0.4, 0.6), 2, byrow = TRUE,
            # dimnames dà i nomi a righe e colonne.
            dimnames = list(c("sole", "pioggia"), c("sole", "pioggia")))
# Oggi piove: la probabilità di pioggia è 1.
stato <- c(sole = 0, pioggia = 1)
# Ripete trenta volte: moltiplica lo stato per la matrice e ottiene quello del giorno dopo.
for (giorno in 1:30) stato <- drop(stato %*% p)
# Mostra le probabilità finali: circa due giorni di sole ogni tre.
round(stato, 3)
```
```uscita
   sole pioggia 
  0.667   0.333 
```

## Liste {#liste}
Una lista contiene oggetti di tipo e lunghezza diversi.

```esempio
# Riunisce in una lista informazioni di tipo diverso su una persona.
# Un vettore contiene valori dello stesso tipo, una lista può contenere qualunque cosa.

# list() crea la lista con un testo, un vettore di voti e un valore vero.
studente <- list(nome = "Ada", voti = c(28, 30), attiva = TRUE)
# Il segno $ prende un elemento per nome.
studente$nome
# L’elemento voti è un vettore: se ne può calcolare la media.
mean(studente$voti)
# Le doppie parentesi quadre con un nome nuovo aggiungono un elemento.
studente[["corso"]] <- "Fisica"
# names() elenca i nomi degli elementi, che ora sono quattro.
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
# Calcola una retta di regressione per ogni gruppo di automobili e confronta le pendenze.

# split() divide la tabella secondo i cilindri; lapply() calcola un modello per ogni parte e li riunisce in una lista.
modelli <- lapply(split(mtcars, mtcars$cyl), function(d) lm(mpg ~ wt, data = d))
# sapply() prende da ogni modello la pendenza, cioè il coefficiente di wt.
round(sapply(modelli, function(m) coef(m)["wt"]), 2)
```
```uscita
 4.wt  6.wt  8.wt 
-5.65 -2.78 -2.19 
```

## Immagine come matrice {#immagine}
Un’immagine in toni di grigio è una matrice; rovesciarla significa invertire l’ordine delle righe.

```esempio
# Disegna una lettera F partendo da una tabella di zeri e uno.

# rbind() mette una riga sotto l’altra: 1 è un punto nero, 0 un punto bianco.
lettera <- rbind(c(1, 1, 1), c(1, 0, 0), c(1, 1, 0), c(1, 0, 0))
# image() disegna la tabella. Rovescia le righe perché il disegno comincia dal basso.
image(t(lettera[4:1, ]), col = c("white", "black"), axes = FALSE, asp = 4 / 3, main = "F")
# Sommando gli uno conta i punti neri.
sum(lettera)
```
```uscita
[1] 7
```
