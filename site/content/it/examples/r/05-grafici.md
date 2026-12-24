---
titolo: Grafici
obiettivo: Punti, linee, barre e curve con le funzioni di base.
---

## Punti {#punti}
Due variabili numeriche: ogni punto è un’automobile.

```esempio
# Disegna un punto per ogni automobile: il peso in orizzontale, il consumo in verticale.
# mtcars è una tabella già presente in R.

# plot() riceve prima i valori orizzontali, poi quelli verticali. pch = 19 sceglie il pallino pieno, col il colore.
plot(mtcars$wt, mtcars$mpg, pch = 19, col = "steelblue",
     # main scrive il titolo, xlab e ylab i nomi dei due assi.
     main = "Peso e consumo", xlab = "peso (migliaia di libbre)", ylab = "miglia per gallone")
```

## Punti con la retta {#retta}
La retta dei minimi quadrati riassume l’andamento.

```esempio
# Disegna peso e consumo delle automobili e aggiunge la retta che li riassume meglio.

# lm() trova la retta. La formula mpg ~ wt si legge «il consumo secondo il peso».
modello <- lm(mpg ~ wt, data = mtcars)
# Disegna i punti usando la stessa formula: a sinistra di ~ c’è l’asse verticale.
plot(mpg ~ wt, data = mtcars, pch = 19, main = "Retta di regressione")
# abline() aggiunge la retta al grafico già aperto; lwd è lo spessore della linea.
abline(modello, col = "firebrick", lwd = 2)
```

## Una serie nel tempo {#serie}
Il tipo `l` unisce i valori con una linea.

```esempio
# Disegna come sono cambiati i passeggeri degli aerei, mese dopo mese, fra il 1949 e il 1960.
# AirPassengers è una serie di dati già presente in R.

# type = "l" chiede una linea al posto dei punti.
plot(AirPassengers, type = "l", col = "darkgreen",
     # main scrive il titolo, xlab e ylab i nomi degli assi.
     main = "Passeggeri al mese", xlab = "anno", ylab = "migliaia")
```

## Barre {#barre}
L’altezza è il conteggio di ogni categoria.

```esempio
# Conta le automobili secondo il numero di cilindri e disegna una barra per ogni gruppo.

# table() conta quante automobili hanno 4, 6 oppure 8 cilindri.
conteggi <- table(mtcars$cyl)
# barplot() disegna le barre. I colori sono scritti con il codice esadecimale di rosso, verde e blu.
barplot(conteggi, col = c("#f2b84b", "#5bc8d8", "#e86a92"),
        # main scrive il titolo, xlab e ylab i nomi degli assi.
        main = "Automobili per numero di cilindri", xlab = "cilindri", ylab = "modelli")
```

## Una funzione {#funzione}
`curve` disegna un’espressione in `x`; `add` sovrappone la seconda.

```esempio
# Disegna seno e coseno sullo stesso grafico, da 0 a due volte pi greco.

# curve() calcola l’espressione per molti valori di x e unisce i risultati con una linea blu.
curve(sin(x), from = 0, to = 2 * pi, col = "blue", lwd = 2, ylab = "y", main = "Seno e coseno")
# add = TRUE disegna sopra il grafico già aperto invece di aprirne un altro.
curve(cos(x), add = TRUE, col = "red", lwd = 2)
# legend() scrive la legenda in alto a destra: un nome e un colore per ogni curva.
legend("topright", legend = c("seno", "coseno"), col = c("blue", "red"), lwd = 2)
```

## Più grafici insieme {#pannelli}
`mfrow` divide la finestra in righe e colonne.

```esempio
# Mette due grafici uno accanto all’altro: un istogramma e un diagramma a scatola degli stessi dati.

# par() cambia le impostazioni del disegno: mfrow = c(1, 2) prepara una riga con due posti.
par(mfrow = c(1, 2))
# L’istogramma della lunghezza dei petali occupa il primo posto.
hist(iris$Petal.Length, main = "Istogramma", xlab = "cm", ylab = "fiori")
# Le scatole, una per specie, occupano il secondo.
boxplot(Petal.Length ~ Species, data = iris, main = "Per specie", xlab = "", ylab = "cm")
```

## Colori per gruppo {#gruppi}
Un fattore usato come indice assegna un colore a ogni specie.

```esempio
# Disegna le misure dei petali di 150 fiori, con un colore diverso per ogni specie.

# Prepara tre colori, uno per specie.
colori <- c("orange", "purple", "darkgreen")
# La specie è una categoria: usata fra parentesi quadre vale 1, 2 o 3 e sceglie il colore di ogni punto.
plot(iris$Petal.Length, iris$Petal.Width, col = colori[iris$Species], pch = 19,
     # xlab e ylab danno il nome agli assi, main il titolo.
     xlab = "lunghezza del petalo", ylab = "larghezza del petalo", main = "Iris")
# Aggiunge la legenda in alto a sinistra; levels() dà i nomi delle specie.
legend("topleft", legend = levels(iris$Species), col = colori, pch = 19)
```

## Area sotto una curva {#area}
`polygon` riempie la zona che corrisponde a una probabilità.

```esempio
# Disegna la curva normale, la campana, e colora la parte oltre 1.96. Poi ne calcola l’area.

# dnorm() è l’altezza della campana in ogni punto x, qui da −4 a 4.
curve(dnorm(x), -4, 4, main = "P(X > 1.96)", ylab = "densità")
# Prepara 100 valori ravvicinati fra 1.96 e 4.
x <- seq(1.96, 4, length.out = 100)
# polygon() colora la figura chiusa che parte dall’asse, segue la curva e torna all’asse.
polygon(c(1.96, x, 4), c(0, dnorm(x), 0), col = "gold")
# pnorm() dà l’area a sinistra di 1.96; quella a destra è 1 meno quel valore, circa 2.5 per cento.
round(1 - pnorm(1.96), 4)
```
```uscita
[1] 0.025
```

## Tutte le coppie {#coppie}
Una matrice di grafici mostra in una volta le relazioni fra le variabili.

```esempio
# Confronta quattro misure dei fiori a due a due, in una sola figura.

# pairs() disegna un grafico per ogni coppia di colonne. cex rimpicciolisce i punti, il colore indica la specie.
pairs(iris[, 1:4], pch = 19, cex = 0.5, col = iris$Species)
```

## Insieme di Mandelbrot {#mandelbrot}
Un colore per ogni punto del piano: quante iterazioni servono perché la successione superi 2.

```esempio
# Disegna l’insieme di Mandelbrot. Per ogni punto del piano ripete la formula z² + c e conta quanti giri passano prima che il valore si allontani.

# Prepara 160 posizioni orizzontali.
x <- seq(-2, 0.6, length.out = 160)
# Prepara 140 posizioni verticali.
y <- seq(-1.2, 1.2, length.out = 140)
# outer() combina ogni x con ogni y e ne fa un numero complesso: è il valore c di ogni punto.
z0 <- outer(x, y, function(a, b) complex(real = a, imaginary = b))
# Tutti i valori z partono da zero.
z <- 0 * z0
# Prepara una tabella di zeri in cui contare i giri di ogni punto.
giri <- matrix(0, 160, 140)
# Ripete la formula 40 volte.
for (k in 1:40) {
  # Segna i punti che sono ancora vicini all’origine: Mod() dà la distanza.
  dentro <- Mod(z) < 2
  # Applica la formula soltanto a quei punti.
  z[dentro] <- z[dentro]^2 + z0[dentro]
  # Aggiunge un giro ai punti ancora vicini.
  giri[dentro] <- giri[dentro] + 1
}
# image() colora ogni punto secondo i giri contati; asp = 1 mantiene le proporzioni.
image(x, y, giri, col = hcl.colors(40, "Inferno"), asp = 1, main = "Mandelbrot", xlab = "", ylab = "")
```
