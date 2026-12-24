---
titolo: Grafici e modelli
obiettivo: Disegnare i dati prima di calcolare, trovare una retta e leggerne i numeri.
---
Un grafico mostra in un momento ciò che una tabella nasconde. In R bastano poche parole: `plot` per due variabili, `hist` per una sola, `boxplot` per confrontare gruppi.

```esempio
# Disegna il consumo delle automobili secondo il loro peso.

# Prima i valori orizzontali, poi i verticali. xlab e ylab danno il nome agli assi.
plot(mtcars$wt, mtcars$mpg, pch = 19, col = "steelblue",
     xlab = "peso (migliaia di libbre)", ylab = "miglia con un gallone",
     main = "Le automobili pesanti consumano di più")
# Il coefficiente di correlazione riassume il disegno in un numero fra −1 e 1.
round(cor(mtcars$wt, mtcars$mpg), 2)
```
```uscita
[1] -0.87
```

I punti scendono da sinistra a destra: più peso, meno strada con la stessa benzina. La correlazione lo conferma, ma non dice quale delle due cose causi l’altra.

## La retta che riassume

`lm` trova la retta che passa più vicina ai punti. La formula `y ~ x` si legge «y secondo x».

```esempio
# Trova la retta del consumo secondo il peso e la aggiunge al grafico.

# Calcola la retta.
modello <- lm(mpg ~ wt, data = mtcars)
# Due numeri: dove la retta incontra l’asse verticale e di quanto cambia per ogni unità di peso.
round(coef(modello), 2)
# Disegna i punti con la stessa formula.
plot(mpg ~ wt, data = mtcars, pch = 19, xlab = "peso", ylab = "miglia con un gallone")
# abline() aggiunge la retta al grafico aperto.
abline(modello, col = "firebrick", lwd = 2)
```
```uscita
(Intercept)          wt 
      37.29       -5.34 
```

Il secondo numero è la pendenza: ogni mille libbre in più tolgono circa 5.3 miglia.

## Quanto fidarsi

```esempio
# Prevede il consumo di un’automobile da 3000 libbre e mostra l’incertezza.

# Costruisce la retta che prevede il consumo dal peso.
modello <- lm(mpg ~ wt, data = mtcars)
# La previsione con l’intervallo in cui dovrebbe stare una singola automobile.
round(predict(modello, data.frame(wt = 3), interval = "prediction"), 1)
# R quadro: la parte delle differenze di consumo che il peso spiega.
round(summary(modello)$r.squared, 2)
```
```uscita
   fit  lwr  upr
1 21.3 14.9 27.6
[1] 0.75
```

La previsione è un numero, l’intervallo dice quanto può sbagliare. Fuori dai pesi osservati, qui da 1.5 a 5.4, la retta non ha dati su cui poggiare.

## Confrontare due gruppi

```esempio
# Confronta il consumo delle automobili con cambio automatico e manuale.

# La colonna am vale 0 per l’automatico e 1 per il manuale: factor() le dà dei nomi.
cambio <- factor(mtcars$am, labels = c("automatico", "manuale"))
# Una scatola per gruppo: la linea in mezzo è la mediana.
boxplot(mtcars$mpg ~ cambio, col = c("grey80", "goldenrod"), xlab = "", ylab = "miglia con un gallone")
# La media di ciascun gruppo.
round(tapply(mtcars$mpg, cambio, mean), 1)
# Il valore p del test: la probabilità di una differenza così grande se i gruppi fossero uguali.
signif(t.test(mtcars$mpg ~ cambio)$p.value, 2)
```
```uscita
automatico    manuale 
      17.1       24.4 
[1] 0.0014
```

Il valore p è piccolo, quindi la differenza difficilmente è un caso. Resta una domanda che il test non vede: le automobili con cambio manuale di questa tabella sono anche più leggere.

## Esercizio: La pendenza {#pendenza}
Il programma legge due righe di numeri: le ore di studio e i voti ottenuti. Calcola la retta dei voti secondo le ore e scrivi con `cat` la pendenza con due decimali.

```inizio
ore <- scan(text = readline(), quiet = TRUE)
voti <- scan(text = readline(), quiet = TRUE)
```
```soluzione
ore <- scan(text = readline(), quiet = TRUE)
voti <- scan(text = readline(), quiet = TRUE)
# Il voto dipende dalle ore: sta a sinistra della tilde.
modello <- lm(voti ~ ore)
# Il secondo coefficiente è la pendenza.
cat(round(coef(modello)[2], 2), "\n")
```
```sbagliata
ore <- scan(text = readline(), quiet = TRUE)
voti <- scan(text = readline(), quiet = TRUE)
modello <- lm(ore ~ voti)
cat(round(coef(modello)[2], 2), "\n")
```
```sbagliata
ore <- scan(text = readline(), quiet = TRUE)
voti <- scan(text = readline(), quiet = TRUE)
cat(round(coef(lm(voti ~ ore))[1], 2), "\n")
```
```prova ingresso="1 2 3 4 5\n18 21 22 26 28\n"
2.5
```
```prova nome="Punti esattamente su una retta." ingresso="0 2 4\n10 16 22\n"
3
```
```suggerimento
`coef` restituisce due numeri: prima l’intercetta, poi la pendenza.
```
```suggerimento
A sinistra di `~` va la variabile da spiegare, qui i voti.
```

## Esercizio: Quale gruppo varia di più {#varia}
Dalla tabella `iris`, già presente in R, scrivi con `cat` il nome della specie in cui `Petal.Length` ha la deviazione standard più alta e, sulla stessa riga, quella deviazione standard con due decimali.

```inizio
# iris ha le colonne Petal.Length e Species
```
```soluzione
# Una deviazione standard per ogni specie.
variazioni <- tapply(iris$Petal.Length, iris$Species, sd)
cat(names(which.max(variazioni)), round(max(variazioni), 2), "\n")
```
```sbagliata
medie <- tapply(iris$Petal.Length, iris$Species, mean)
cat(names(which.max(medie)), round(max(medie), 2), "\n")
```
```prova
virginica 0.55
```
```suggerimento
`sd` calcola la deviazione standard, `tapply` la ripete per ogni gruppo.
```
```suggerimento
`which.max` conserva il nome del gruppo.
```
