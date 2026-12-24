---
titolo: Data frame
obiettivo: Tabelle con una riga per osservazione e una colonna per variabile.
---

## Costruire una tabella {#costruire}
Ogni colonna è un vettore; `str` ne descrive la struttura.

```esempio
# Costruisce una tabella di libri. In R una tabella si chiama data frame: una riga per libro, una colonna per informazione.

# data.frame() crea la tabella; ogni argomento è una colonna.
libri <- data.frame(
  # La colonna titolo contiene tre testi.
  titolo = c("Flatlandia", "Il nome della rosa", "Se questo è un uomo"),
  # La colonna anno contiene tre numeri, nello stesso ordine dei titoli.
  anno = c(1884, 1980, 1947),
  # La colonna pagine contiene altri tre numeri.
  pagine = c(128, 503, 219)
)
# str() descrive la struttura: quante righe, quali colonne e di che tipo.
str(libri)
# Scrivendo il nome della tabella, R la mostra per intero.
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
# Prende alcune righe e alcune colonne da mtcars, una tabella di automobili già presente in R.
# Fra parentesi quadre si scrivono prima le righe, poi una virgola, poi le colonne.

# Le righe da 1 a 3 e soltanto le colonne mpg e cyl, cioè consumo e cilindri.
mtcars[1:3, c("mpg", "cyl")]
# Il segno $ sceglie una colonna per nome; head() ne mostra i primi sei valori.
head(mtcars$mpg)
# Anche le righe hanno un nome: qui i cavalli, hp, della Fiat 128.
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
# Tiene soltanto le automobili che rispettano una condizione.

# subset() tiene le righe con mpg maggiore di 30; select indica quali colonne mostrare.
subset(mtcars, mpg > 30, select = c(mpg, hp, wt))
# Lascia vuoto il posto delle colonne, quindi le tiene tutte. nrow() conta le righe con 4 cilindri.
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
# Dalla distanza e dal tempo di tre corse calcola il passo, cioè i minuti per chilometro.

# Crea la tabella con due colonne: chilometri e minuti.
corse <- data.frame(km = c(5, 10, 21.1), minuti = c(24, 52, 121))
# Divide le due colonne riga per riga e mette il risultato in una colonna nuova, passo.
corse$passo <- round(corse$minuti / corse$km, 2)
# Mostra la tabella, che ora ha tre colonne.
corse
# which.min() trova la riga con il passo più piccolo; le parentesi quadre la mostrano intera.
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
# Mette in ordine le automobili dalla più potente alla meno potente.

# order() dà l’ordine delle righe; il segno meno davanti ai cavalli comincia dal valore più alto. Tiene due colonne.
auto <- mtcars[order(-mtcars$hp), c("hp", "mpg")]
# head(…, 4) mostra le prime quattro righe.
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
# Calcola un valore riassuntivo per ogni gruppo di automobili.

# La formula mpg ~ cyl si legge «il consumo secondo i cilindri»; FUN = mean chiede la media di ogni gruppo.
aggregate(mpg ~ cyl, data = mtcars, FUN = mean)
# cbind() riunisce due colonne: calcola la mediana di consumo e cavalli secondo il tipo di cambio, am.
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
# Unisce due tabelle che hanno in comune la colonna id: gli studenti e i loro esami.

# Crea la tabella degli studenti, ciascuno con un numero.
studenti <- data.frame(id = 1:3, nome = c("Ada", "Alan", "Grace"))
# Crea la tabella degli esami: lo studente 1 ne ha due, il 2 nessuno.
esami <- data.frame(id = c(1, 1, 3), voto = c(28, 30, 27))
# merge() accoppia le righe con lo stesso id. Alan non compare perché non ha esami.
merge(studenti, esami)
# all.x = TRUE conserva anche le righe della prima tabella senza corrispondenza: al posto del voto c’è NA.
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
# Legge una tabella da un file di testo scritto all’italiana: punto e virgola fra le colonne, virgola nei decimali.

# read.csv2() legge il file e ne fa una tabella.
misure <- read.csv2("misure.csv")
# Mostra la tabella letta.
misure
# Calcola la media della colonna valore.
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
# Cambia la forma di una tabella: da una colonna per ogni prova a una riga per ogni prova.

# Crea la tabella larga: ogni persona ha i due voti sulla stessa riga.
larga <- data.frame(nome = c("Ada", "Alan"), prova1 = c(7, 6), prova2 = c(9, 8))
# reshape() la trasforma in lunga; varying indica le colonne da mettere una sotto l’altra.
lunga <- reshape(larga, direction = "long", varying = c("prova1", "prova2"),
                 # v.names dà il nome alla colonna dei voti, timevar a quella che dice quale prova, idvar indica la persona.
                 v.names = "voto", timevar = "prova", idvar = "nome")
# Toglie i nomi che R ha dato alle righe, qui inutili.
rownames(lunga) <- NULL
# Mostra la tabella lunga: quattro righe, una per ogni voto.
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
# Cerca i dati mancanti in airquality, una tabella già presente in R con misure dell’aria.

# is.na() segna le caselle vuote; colSums() le conta colonna per colonna.
colSums(is.na(airquality))
# na.omit() toglie tutte le righe che hanno almeno una casella vuota.
complete <- na.omit(airquality)
# Confronta il numero di righe prima e dopo.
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
# Calcola una correlazione per ogni specie di iris, dividendo la tabella in tre.

# split() crea una lista con una tabella per specie.
gruppi <- split(iris, iris$Species)
# sapply() applica la stessa funzione a ogni tabella. La funzione, scritta qui sul momento, chiama g la tabella che riceve.
sapply(gruppi, function(g) round(cor(g$Sepal.Length, g$Sepal.Width), 2))
```
```uscita
    setosa versicolor  virginica 
      0.74       0.53       0.46 
```

## Fattori {#fattori}
Un fattore conserva categorie con un ordine scelto da noi, che tabelle e grafici rispettano.

```esempio
# Conta delle risposte che hanno un ordine naturale: basso, medio, alto.

# Crea il vettore delle risposte, in ordine sparso.
risposte <- c("medio", "alto", "basso", "alto", "medio", "alto")
# factor() le trasforma in categorie; levels stabilisce l’ordine, che altrimenti sarebbe alfabetico.
livello <- factor(risposte, levels = c("basso", "medio", "alto"))
# table() conta e rispetta l’ordine stabilito.
table(livello)
# Dietro ogni categoria c’è un numero: 1 per basso, 2 per medio, 3 per alto.
as.integer(livello)
```
```uscita
livello
basso medio  alto 
    1     2     3 
[1] 2 3 1 3 2 3
```
