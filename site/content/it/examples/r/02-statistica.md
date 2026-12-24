---
titolo: Statistica descrittiva
obiettivo: Riassumere un insieme di dati con pochi numeri e con un grafico.
---

## Un riassunto immediato {#riassunto}
Minimo, quartili, media e massimo in una sola chiamata.

```esempio
# Riassume sette tempi, in secondi, con pochi numeri.

# Crea il vettore dei tempi.
tempi <- c(12.1, 11.8, 12.4, 13.0, 11.9, 12.6, 15.2)
# summary() dà minimo, primo quartile, mediana, media, terzo quartile e massimo.
summary(tempi)
# sd() dà la deviazione standard: quanto i valori si allontanano di solito dalla media.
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
# Confronta media e mediana di alcuni stipendi, prima e dopo l’arrivo di uno molto alto.
# La mediana è il valore che sta a metà quando si mettono in ordine.

# Crea il vettore con cinque stipendi.
stipendi <- c(1400, 1500, 1550, 1600, 1700)
# Calcola media e mediana e dà un nome a ciascuna, per leggere meglio il risultato.
c(media = mean(stipendi), mediana = median(stipendi))
# Crea un secondo vettore: gli stipendi di prima più quello di 15000.
con_dirigente <- c(stipendi, 15000)
# Ripete il calcolo: la media sale molto, la mediana quasi non cambia.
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
# Trova i valori che lasciano sotto di sé una parte stabilita dei dati.

# Dei numeri da 1 a 99 cerca i valori che lasciano sotto il 10, il 50 e il 90 per cento.
quantile(1:99, c(0.1, 0.5, 0.9))
# IQR() dà la distanza fra il primo e il terzo quartile: quanto è larga la metà centrale.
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
# Conta quante persone usano ciascun mezzo e calcola le percentuali.

# Crea il vettore delle risposte, una per persona.
mezzo <- c("bici", "auto", "bici", "treno", "auto", "bici")
# table() conta quante volte compare ogni risposta.
table(mezzo)
# prop.table() trasforma i conteggi in parti di 1; moltiplicate per 100 sono percentuali, qui con una cifra decimale.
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
# Incrocia due informazioni sulle stesse sei persone: la sede e l’esito.

# Crea il vettore delle sedi, una per persona.
sede <- c("Nord", "Nord", "Sud", "Sud", "Sud", "Nord")
# Crea il vettore degli esiti, nello stesso ordine.
esito <- c("sì", "no", "sì", "sì", "no", "sì")
# table() con due vettori conta ogni combinazione: le sedi nelle righe, gli esiti nelle colonne.
tabella <- table(sede, esito)
# addmargins() aggiunge i totali di riga e di colonna, chiamati Sum.
addmargins(tabella)
# Calcola le parti: margin = 1 fa sommare a 1 ogni riga. L’ultimo 2 è il numero di cifre decimali.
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
# Calcola media e deviazione standard della lunghezza dei petali per tre specie di iris.
# iris è una tabella già presente in R, con le misure di 150 fiori.

# tapply() divide le lunghezze secondo la specie e applica mean a ogni gruppo. Il segno $ sceglie una colonna.
tapply(iris$Petal.Length, iris$Species, mean)
# Fa lo stesso con sd, la deviazione standard.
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
# Misura quanto il peso di un’automobile e il suo consumo cambiano insieme.
# mtcars è una tabella già presente in R: wt è il peso, mpg le miglia percorse con un gallone, hp i cavalli.

# cor() dà un numero fra −1 e 1. Qui è vicino a −1: chi pesa di più percorre meno strada.
cor(mtcars$wt, mtcars$mpg)
# Con tre colonne cor() dà una tabella: ogni casella confronta la riga con la colonna.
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
# Trasforma alcune altezze in valori standardizzati: quante deviazioni standard ciascuna dista dalla media.

# Crea il vettore delle altezze, in centimetri.
altezza <- c(158, 165, 172, 180, 175)
# scale() toglie la media e divide per la deviazione standard. Il risultato ha una colonna: [, 1] la prende come vettore.
z <- scale(altezza)[, 1]
# Scrive i valori con due decimali: quelli negativi stanno sotto la media.
round(z, 2)
# Controlla: la nuova media è 0 e la nuova deviazione standard è 1.
round(c(mean(z), sd(z)), 2)
```
```uscita
[1] -1.39 -0.58  0.23  1.16  0.58
[1] 0 1
```

## Istogramma {#istogramma}
L’altezza delle barre conta i valori di ogni intervallo; il numero delle classi cambia l’impressione che se ne ricava.

```esempio
# Disegna quanto si aspetta fra due eruzioni di un geyser.
# faithful è una tabella già presente in R, waiting la colonna con i minuti di attesa.

# hist() divide i valori in intervalli e disegna una barra per ciascuno. breaks chiede circa 20 barre, col sceglie il colore.
hist(faithful$waiting, breaks = 20, col = "goldenrod",
     # main scrive il titolo, xlab e ylab i nomi dei due assi.
     main = "Attesa fra due eruzioni", xlab = "minuti", ylab = "eruzioni")
```

## Diagrammi a scatola {#scatola}
La scatola contiene la metà centrale dei dati, la linea è la mediana, i punti isolati sono valori lontani.

```esempio
# Confronta sei insetticidi con un disegno a scatola per ciascuno.
# InsectSprays è una tabella già presente in R: count è il numero di insetti, spray il prodotto.

# La formula count ~ spray si legge «il conteggio secondo il prodotto». La scatola contiene la metà centrale dei valori.
boxplot(count ~ spray, data = InsectSprays, col = "lightblue",
        # main scrive il titolo, xlab e ylab i nomi degli assi.
        main = "Insetti per insetticida", xlab = "prodotto", ylab = "insetti")
```

## La media campionaria {#campionaria}
Le medie di campioni estratti da una distribuzione asimmetrica si dispongono a campana.

```esempio
# Estrae 2000 volte un campione di 30 valori, calcola ogni volta la media e guarda come si distribuiscono le medie.

# set.seed() fissa il punto di partenza dei numeri casuali: ripetendo il programma si ottengono gli stessi.
set.seed(1)
# rexp(30) estrae 30 valori casuali, mean ne fa la media, replicate ripete tutto 2000 volte.
medie <- replicate(2000, mean(rexp(30)))
# Confronta tre numeri: la media delle medie, la loro deviazione standard e il valore previsto dalla teoria, 1/√30.
round(c(media = mean(medie), errore = sd(medie), teorico = 1 / sqrt(30)), 3)
# Disegna le medie: la forma è quella di una campana, anche se i valori di partenza non la seguono.
hist(medie, breaks = 30, main = "Medie di 30 valori", xlab = "media")
```
```uscita
  media  errore teorico 
  1.004   0.186   0.183 
```
