---
titolo: Grafici
obiettivo: Punti, linee, barre e curve con le funzioni di base.
---

## Punti {#punti}
Due variabili numeriche: ogni punto è un’automobile.

```esempio
plot(mtcars$wt, mtcars$mpg, pch = 19, col = "steelblue",
     main = "Peso e consumo", xlab = "peso (migliaia di libbre)", ylab = "miglia per gallone")
```

## Punti con la retta {#retta}
La retta dei minimi quadrati riassume l’andamento.

```esempio
modello <- lm(mpg ~ wt, data = mtcars)
plot(mpg ~ wt, data = mtcars, pch = 19, main = "Retta di regressione")
abline(modello, col = "firebrick", lwd = 2)
```

## Una serie nel tempo {#serie}
Il tipo `l` unisce i valori con una linea.

```esempio
plot(AirPassengers, type = "l", col = "darkgreen",
     main = "Passeggeri al mese", xlab = "anno", ylab = "migliaia")
```

## Barre {#barre}
L’altezza è il conteggio di ogni categoria.

```esempio
conteggi <- table(mtcars$cyl)
barplot(conteggi, col = c("#f2b84b", "#5bc8d8", "#e86a92"),
        main = "Automobili per numero di cilindri", xlab = "cilindri", ylab = "modelli")
```

## Una funzione {#funzione}
`curve` disegna un’espressione in `x`; `add` sovrappone la seconda.

```esempio
curve(sin(x), from = 0, to = 2 * pi, col = "blue", lwd = 2, ylab = "y", main = "Seno e coseno")
curve(cos(x), add = TRUE, col = "red", lwd = 2)
legend("topright", legend = c("seno", "coseno"), col = c("blue", "red"), lwd = 2)
```

## Più grafici insieme {#pannelli}
`mfrow` divide la finestra in righe e colonne.

```esempio
par(mfrow = c(1, 2))
hist(iris$Petal.Length, main = "Istogramma", xlab = "cm", ylab = "fiori")
boxplot(Petal.Length ~ Species, data = iris, main = "Per specie", xlab = "", ylab = "cm")
```

## Colori per gruppo {#gruppi}
Un fattore usato come indice assegna un colore a ogni specie.

```esempio
colori <- c("orange", "purple", "darkgreen")
plot(iris$Petal.Length, iris$Petal.Width, col = colori[iris$Species], pch = 19,
     xlab = "lunghezza del petalo", ylab = "larghezza del petalo", main = "Iris")
legend("topleft", legend = levels(iris$Species), col = colori, pch = 19)
```

## Area sotto una curva {#area}
`polygon` riempie la zona che corrisponde a una probabilità.

```esempio
curve(dnorm(x), -4, 4, main = "P(X > 1.96)", ylab = "densità")
x <- seq(1.96, 4, length.out = 100)
polygon(c(1.96, x, 4), c(0, dnorm(x), 0), col = "gold")
round(1 - pnorm(1.96), 4)
```
```uscita
[1] 0.025
```

## Tutte le coppie {#coppie}
Una matrice di grafici mostra in una volta le relazioni fra le variabili.

```esempio
pairs(iris[, 1:4], pch = 19, cex = 0.5, col = iris$Species)
```

## Insieme di Mandelbrot {#mandelbrot}
Un colore per ogni punto del piano: quante iterazioni servono perché la successione superi 2.

```esempio
x <- seq(-2, 0.6, length.out = 160)
y <- seq(-1.2, 1.2, length.out = 140)
z0 <- outer(x, y, function(a, b) complex(real = a, imaginary = b))
z <- 0 * z0
giri <- matrix(0, 160, 140)
for (k in 1:40) {
  dentro <- Mod(z) < 2
  z[dentro] <- z[dentro]^2 + z0[dentro]
  giri[dentro] <- giri[dentro] + 1
}
image(x, y, giri, col = hcl.colors(40, "Inferno"), asp = 1, main = "Mandelbrot", xlab = "", ylab = "")
```
