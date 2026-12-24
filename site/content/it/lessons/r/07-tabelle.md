---
titolo: Tabelle
obiettivo: Costruire un data frame, sceglierne righe e colonne, aggiungere una colonna calcolata.
---
I dati di un’analisi stanno quasi sempre in una tabella: una riga per osservazione, una colonna per variabile. In R si chiama **data frame**, e ogni colonna è un vettore.

```esempio
# Costruisce una tabella con quattro città e la esamina.

# data.frame() riceve una colonna per ogni argomento.
citta <- data.frame(
  # I nomi, un testo per riga.
  nome = c("Milano", "Roma", "Torino", "Napoli"),
  # Gli abitanti, in migliaia, nello stesso ordine.
  abitanti = c(1371, 2755, 846, 913),
  # La superficie in chilometri quadrati.
  superficie = c(182, 1287, 130, 119)
)
# Mostra la tabella.
citta
# nrow() e ncol() dicono quante righe e quante colonne ci sono.
nrow(citta)
# ncol() dà il numero delle colonne.
ncol(citta)
# Il segno $ prende una colonna: è un vettore come gli altri.
mean(citta$abitanti)
```
```uscita
    nome abitanti superficie
1 Milano     1371        182
2   Roma     2755       1287
3 Torino      846        130
4 Napoli      913        119
[1] 4
[1] 3
[1] 1471.25
```

I numeri a sinistra sono i nomi delle righe: li aggiunge R e non fanno parte dei dati.

## Scegliere righe e colonne

Fra parentesi quadre si scrivono due cose separate da una virgola: prima le righe, poi le colonne. Un posto vuoto significa «tutte».

```esempio
# Sceglie parti della tabella mtcars, già presente in R: 32 automobili con le loro caratteristiche.

# Le prime tre righe e due colonne: consumo e cavalli.
mtcars[1:3, c("mpg", "hp")]
# Tutte le colonne sarebbero troppe: tiene le righe con più di 250 cavalli e tre colonne.
mtcars[mtcars$hp > 250, c("mpg", "hp", "cyl")]
# Quante automobili rispettano una condizione.
sum(mtcars$cyl == 4)
```
```uscita
               mpg  hp
Mazda RX4     21.0 110
Mazda RX4 Wag 21.0 110
Datsun 710    22.8  93
                mpg  hp cyl
Ford Pantera L 15.8 264   8
Maserati Bora  15.0 335   8
[1] 11
```

Dimenticare la virgola è l’errore più comune: `mtcars[mtcars$hp > 250]` sceglie colonne e produce `undefined columns selected`.

## Aggiungere e ordinare

```esempio
# Calcola la densità di abitanti e ordina le città.

# Quattro città, con gli abitanti in migliaia e la superficie in chilometri quadrati.
citta <- data.frame(nome = c("Milano", "Roma", "Torino", "Napoli"),
                    abitanti = c(1371, 2755, 846, 913),
                    superficie = c(182, 1287, 130, 119))
# Assegnare a una colonna che non esiste la crea. Il calcolo avviene riga per riga.
citta$densita <- round(citta$abitanti * 1000 / citta$superficie)
# order() dà le posizioni in ordine; il segno meno comincia dal valore più alto.
citta[order(-citta$densita), c("nome", "densita")]
```
```uscita
    nome densita
4 Napoli    7672
1 Milano    7533
3 Torino    6508
2   Roma    2141
```

## Riassumere per gruppi

```esempio
# Calcola il consumo medio delle automobili secondo il numero di cilindri.

# La formula mpg ~ cyl si legge «il consumo secondo i cilindri».
medie <- aggregate(mpg ~ cyl, data = mtcars, FUN = mean)
# Mostra le medie.
medie
# table() conta le righe di ogni gruppo: una media su pochi dati vale meno.
table(mtcars$cyl)
```
```uscita
  cyl      mpg
1   4 26.66364
2   6 19.74286
3   8 15.10000

 4  6  8 
11  7 14 
```

## Esercizio: La spesa {#spesa}
Il programma ha una tabella con prodotto, prezzo e quantità. Aggiungi la colonna `totale`, prezzo per quantità, e scrivi con `cat` il nome del prodotto con il totale più alto; sulla riga seguente la spesa complessiva.

```inizio
spesa <- data.frame(prodotto = c("pane", "olio", "caffè", "pasta"),
                    prezzo = c(3.2, 9.5, 4.8, 1.1),
                    quantita = c(4, 2, 3, 10))
```
```soluzione
spesa <- data.frame(prodotto = c("pane", "olio", "caffè", "pasta"),
                    prezzo = c(3.2, 9.5, 4.8, 1.1),
                    quantita = c(4, 2, 3, 10))
# Il calcolo procede riga per riga.
spesa$totale <- spesa$prezzo * spesa$quantita
# La riga con il totale più alto.
cat(spesa$prodotto[which.max(spesa$totale)], "\n")
cat(sum(spesa$totale), "\n")
```
```sbagliata
spesa <- data.frame(prodotto = c("pane", "olio", "caffè", "pasta"),
                    prezzo = c(3.2, 9.5, 4.8, 1.1),
                    quantita = c(4, 2, 3, 10))
cat(spesa$prodotto[which.max(spesa$prezzo)], "\n")
cat(sum(spesa$prezzo), "\n")
```
```prova
olio
57.2
```
```regola richiede="\$\s*totale|\"totale\""
Aggiungi alla tabella la colonna totale.
```
```suggerimento
`which.max` dà la posizione del valore più alto.
```
```suggerimento
Quella posizione sceglie l’elemento della colonna `prodotto`.
```

## Esercizio: Le automobili leggere {#leggere}
Dalla tabella `mtcars` scrivi con `cat` quante automobili hanno `wt` minore di 2 e, sulla riga seguente, il loro consumo medio `mpg` arrotondato a un decimale.

```inizio
# mtcars è già disponibile
```
```soluzione
# Tiene soltanto le righe con peso minore di 2.
leggere <- mtcars[mtcars$wt < 2, ]
cat(nrow(leggere), "\n")
cat(round(mean(leggere$mpg), 1), "\n")
```
```sbagliata
cat(nrow(mtcars[mtcars$wt < 2, ]), "\n")
cat(round(mean(mtcars$mpg), 1), "\n")
```
```prova
4 
30.5
```
```suggerimento
`mtcars[condizione, ]` tiene le righe; la virgola è necessaria.
```
```suggerimento
Dai un nome alla tabella ridotta e usala per entrambi i calcoli.
```
