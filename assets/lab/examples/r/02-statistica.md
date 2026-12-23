---
titolo: Statistica descrittiva
obiettivo: Riassumere un insieme di dati con pochi numeri e con un grafico.
---

## Un riassunto immediato {#riassunto}
Minimo, quartili, media e massimo in una sola chiamata.

```esempio
tempi <- c(12.1, 11.8, 12.4, 13.0, 11.9, 12.6, 15.2)
summary(tempi)
sd(tempi)
```
```uscita
   Min. 1st Qu.  Median    Mean 3rd Qu.    Max. 
  11.80   12.00   12.40   12.71   12.80   15.20 
[1] 1.172502
```

## Media e mediana {#media-mediana}
Un valore estremo sposta la media e quasi non tocca la mediana.

```esempio
stipendi <- c(1400, 1500, 1550, 1600, 1700)
c(media = mean(stipendi), mediana = median(stipendi))
con_dirigente <- c(stipendi, 15000)
c(media = mean(con_dirigente), mediana = median(con_dirigente))
```
```uscita
  media mediana 
   1550    1550 
   media  mediana 
3791.667 1575.000 
```

## Quantili {#quantili}
Il quantile 0.9 lascia sotto di sé il 90 per cento dei dati.

```esempio
quantile(1:99, c(0.1, 0.5, 0.9))
IQR(1:99)
```
```uscita
 10%  50%  90% 
10.8 50.0 89.2 
[1] 49
```

## Tabella di frequenza {#frequenza}
Conteggi e percentuali di una variabile qualitativa.

```esempio
mezzo <- c("bici", "auto", "bici", "treno", "auto", "bici")
table(mezzo)
round(prop.table(table(mezzo)) * 100, 1)
```
```uscita
mezzo
 auto  bici treno 
    2     3     1 
mezzo
 auto  bici treno 
 33.3  50.0  16.7 
```

## Tabella doppia {#doppia}
Due variabili insieme: le righe sommano al totale di ciascun gruppo.

```esempio
sede <- c("Nord", "Nord", "Sud", "Sud", "Sud", "Nord")
esito <- c("sì", "no", "sì", "sì", "no", "sì")
tabella <- table(sede, esito)
addmargins(tabella)
round(prop.table(tabella, margin = 1), 2)
```
```uscita
      esito
sede   no sì Sum
  Nord  1  2   3
  Sud   1  2   3
  Sum   2  4   6
      esito
sede     no   sì
  Nord 0.33 0.67
  Sud  0.33 0.67
```

## Statistiche per gruppo {#gruppi}
`tapply` applica una funzione ai valori di ciascun gruppo.

```esempio
tapply(iris$Petal.Length, iris$Species, mean)
tapply(iris$Petal.Length, iris$Species, sd)
```
```uscita
    setosa versicolor  virginica 
     1.462      4.260      5.552 
    setosa versicolor  virginica 
 0.1736640  0.4699110  0.5518947 
```

## Correlazione {#correlazione}
Il coefficiente va da −1 a 1 e misura quanto i punti si avvicinano a una retta. Non dice che cosa causi che cosa.

```esempio
cor(mtcars$wt, mtcars$mpg)
round(cor(mtcars[, c("mpg", "wt", "hp")]), 2)
```
```uscita
[1] -0.8676594
      mpg    wt    hp
mpg  1.00 -0.87 -0.78
wt  -0.87  1.00  0.66
hp  -0.78  0.66  1.00
```

## Valori standardizzati {#standard}
Sottraendo la media e dividendo per la deviazione standard si confrontano misure con unità diverse.

```esempio
altezza <- c(158, 165, 172, 180, 175)
z <- scale(altezza)[, 1]
round(z, 2)
round(c(mean(z), sd(z)), 2)
```
```uscita
[1] -1.39 -0.58  0.23  1.16  0.58
[1] 0 1
```

## Istogramma {#istogramma}
L’altezza delle barre conta i valori di ogni intervallo; il numero delle classi cambia l’impressione che se ne ricava.

```esempio
hist(faithful$waiting, breaks = 20, col = "goldenrod",
     main = "Attesa fra due eruzioni", xlab = "minuti", ylab = "eruzioni")
```

## Diagrammi a scatola {#scatola}
La scatola contiene la metà centrale dei dati, la linea è la mediana, i punti isolati sono valori lontani.

```esempio
boxplot(count ~ spray, data = InsectSprays, col = "lightblue",
        main = "Insetti per insetticida", xlab = "prodotto", ylab = "insetti")
```

## La media campionaria {#campionaria}
Le medie di campioni estratti da una distribuzione asimmetrica si dispongono a campana.

```esempio
set.seed(1)
medie <- replicate(2000, mean(rexp(30)))
round(c(media = mean(medie), errore = sd(medie), teorico = 1 / sqrt(30)), 3)
hist(medie, breaks = 30, main = "Medie di 30 valori", xlab = "media")
```
```uscita
  media  errore teorico 
  1.004   0.186   0.183 
```
