---
titolo: Data frame
obiettivo: Tabelle con una riga per osservazione e una colonna per variabile.
---

## Costruire una tabella {#costruire}
Ogni colonna è un vettore; `str` ne descrive la struttura.

```esempio
libri <- data.frame(
  titolo = c("Flatlandia", "Il nome della rosa", "Se questo è un uomo"),
  anno = c(1884, 1980, 1947),
  pagine = c(128, 503, 219)
)
str(libri)
libri
```
```uscita
'data.frame':	3 obs. of  3 variables:
 $ titolo: chr  "Flatlandia" "Il nome della rosa" "Se questo è un uomo"
 $ anno  : num  1884 1980 1947
 $ pagine: num  128 503 219
               titolo anno pagine
1          Flatlandia 1884    128
2  Il nome della rosa 1980    503
3 Se questo è un uomo 1947    219
```

## Righe e colonne {#selezionare}
Prima della virgola le righe, dopo le colonne; `$` sceglie una colonna per nome.

```esempio
mtcars[1:3, c("mpg", "cyl")]
head(mtcars$mpg)
mtcars["Fiat 128", "hp"]
```
```uscita
               mpg cyl
Mazda RX4     21.0   6
Mazda RX4 Wag 21.0   6
Datsun 710    22.8   4
[1] 21.0 21.0 22.8 21.4 18.7 18.1
[1] 66
```

## Filtrare {#filtrare}
`subset` riunisce la condizione sulle righe e la scelta delle colonne.

```esempio
subset(mtcars, mpg > 30, select = c(mpg, hp, wt))
nrow(mtcars[mtcars$cyl == 4, ])
```
```uscita
                mpg  hp    wt
Fiat 128       32.4  66 2.200
Honda Civic    30.4  52 1.615
Toyota Corolla 33.9  65 1.835
Lotus Europa   30.4 113 1.513
[1] 11
```

## Aggiungere una colonna {#colonna}
Il calcolo su una colonna intera produce la colonna nuova.

```esempio
corse <- data.frame(km = c(5, 10, 21.1), minuti = c(24, 52, 121))
corse$passo <- round(corse$minuti / corse$km, 2)
corse
corse[which.min(corse$passo), ]
```
```uscita
    km minuti passo
1  5.0     24  4.80
2 10.0     52  5.20
3 21.1    121  5.73
  km minuti passo
1  5     24   4.8
```

## Ordinare una tabella {#ordinare}
`order` indica le righe nell’ordine voluto; il segno meno inverte.

```esempio
auto <- mtcars[order(-mtcars$hp), c("hp", "mpg")]
head(auto, 4)
```
```uscita
                hp  mpg
Maserati Bora  335 15.0
Ford Pantera L 264 15.8
Duster 360     245 14.3
Camaro Z28     245 13.3
```

## Medie per gruppo {#aggregate}
La formula si legge «consumo secondo il numero di cilindri».

```esempio
aggregate(mpg ~ cyl, data = mtcars, FUN = mean)
aggregate(cbind(mpg, hp) ~ am, data = mtcars, FUN = median)
```
```uscita
  cyl      mpg
1   4 26.66364
2   6 19.74286
3   8 15.10000
  am  mpg  hp
1  0 17.3 175
2  1 22.8 109
```

## Unire due tabelle {#unire}
`merge` accoppia le righe con la stessa chiave; `all.x` conserva anche quelle senza corrispondenza.

```esempio
studenti <- data.frame(id = 1:3, nome = c("Ada", "Alan", "Grace"))
esami <- data.frame(id = c(1, 1, 3), voto = c(28, 30, 27))
merge(studenti, esami)
merge(studenti, esami, all.x = TRUE)
```
```uscita
  id  nome voto
1  1   Ada   28
2  1   Ada   30
3  3 Grace   27
  id  nome voto
1  1   Ada   28
2  1   Ada   30
3  2  Alan   NA
4  3 Grace   27
```

## Leggere un CSV {#csv}
Il separatore delle colonne e quello dei decimali dipendono dal paese: `read.csv2` è adatta ai file italiani.

```file nome=misure.csv
giorno;valore
lunedì;12,1
martedì;11,8
mercoledì;12,4
```
```esempio
misure <- read.csv2("misure.csv")
misure
mean(misure$valore)
```
```uscita
     giorno valore
1    lunedì   12.1
2   martedì   11.8
3 mercoledì   12.4
[1] 12.1
```

## Da larga a lunga {#lunga}
Una colonna per ogni prova diventa una riga per ogni prova: è la forma richiesta da molti modelli.

```esempio
larga <- data.frame(nome = c("Ada", "Alan"), prova1 = c(7, 6), prova2 = c(9, 8))
lunga <- reshape(larga, direction = "long", varying = c("prova1", "prova2"),
                 v.names = "voto", timevar = "prova", idvar = "nome")
rownames(lunga) <- NULL
lunga
```
```uscita
  nome prova voto
1  Ada     1    7
2 Alan     1    6
3  Ada     2    9
4 Alan     2    8
```

## Dati mancanti {#mancanti}
Si contano per colonna, poi si decide se escludere le righe incomplete.

```esempio
colSums(is.na(airquality))
complete <- na.omit(airquality)
c(prima = nrow(airquality), dopo = nrow(complete))
```
```uscita
  Ozone Solar.R    Wind    Temp   Month     Day 
     37       7       0       0       0       0 
prima  dopo 
  153   111 
```

## Dividere, applicare, riunire {#split}
`split` crea una tabella per gruppo, `sapply` applica a ciascuna la stessa funzione.

```esempio
gruppi <- split(iris, iris$Species)
sapply(gruppi, function(g) round(cor(g$Sepal.Length, g$Sepal.Width), 2))
```
```uscita
    setosa versicolor  virginica 
      0.74       0.53       0.46 
```

## Fattori {#fattori}
Un fattore conserva categorie con un ordine scelto da noi, che tabelle e grafici rispettano.

```esempio
risposte <- c("medio", "alto", "basso", "alto", "medio", "alto")
livello <- factor(risposte, levels = c("basso", "medio", "alto"))
table(livello)
as.integer(livello)
```
```uscita
livello
basso medio  alto 
    1     2     3 
[1] 2 3 1 3 2 3
```
