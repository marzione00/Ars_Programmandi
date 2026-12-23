---
titolo: Vettori
obiettivo: Raccogliere più valori, calcolare su tutti insieme, scegliere quelli che servono.
---
In R un valore solo è già un **vettore** di lunghezza 1. La funzione `c` ne riunisce molti in fila, tutti dello stesso tipo, e le operazioni agiscono sull’intera fila. È la caratteristica che distingue R da molti altri linguaggi.

```esempio
# Calcola il prezzo con l’imposta di quattro oggetti e la spesa totale.

# c() riunisce i prezzi in un vettore.
prezzi <- c(12, 7.5, 30, 4.2)
# La moltiplicazione tocca ogni elemento: il risultato ha quattro valori.
con_imposta <- prezzi * 1.22
# Mostra il vettore nuovo.
con_imposta
# sum() riduce il vettore a un numero solo.
sum(con_imposta)
# length() dice quanti elementi contiene.
length(prezzi)
```
```uscita
[1] 14.640  9.150 36.600  5.124
[1] 65.514
[1] 4
```

Fra due vettori della stessa lunghezza l’operazione procede a coppie: il primo con il primo, il secondo con il secondo. Se uno è più corto R lo ripete dall’inizio; con `prezzi * 1.22` ha ripetuto quattro volte il numero 1.22.

## Scegliere elementi

Le parentesi quadre scelgono. Dentro si può scrivere una posizione, più posizioni, una posizione da escludere o una condizione. Le posizioni partono da 1.

```esempio
# Sceglie alcune misure da un vettore in quattro modi.

# Il vettore delle misure.
misure <- c(18, 25, 21, 30, 27)
# L’elemento in posizione 2.
misure[2]
# Gli elementi dalla posizione 2 alla 4: i due punti danno i numeri 2, 3, 4.
misure[2:4]
# Il segno meno esclude: tutti tranne il primo.
misure[-1]
# Il confronto dà vero o falso per ogni elemento.
misure > 24
# Fra le parentesi quadre tiene gli elementi per cui è vero.
misure[misure > 24]
```
```uscita
[1] 25
[1] 25 21 30
[1] 25 21 30 27
[1] FALSE  TRUE FALSE  TRUE  TRUE
[1] 25 30 27
```

L’ultima forma è la più usata nell’analisi dei dati: si legge «le misure tali che la misura è maggiore di 24».

## Contare con vero e falso

Nei calcoli `TRUE` vale 1 e `FALSE` vale 0. Sommare una condizione conta quante volte è vera; farne la media dà la proporzione.

```esempio
# Conta i voti sufficienti e ne calcola la proporzione.

# Il vettore dei voti.
voti <- c(28, 17, 30, 24, 15)
# Quanti voti sono almeno 18.
sum(voti >= 18)
# Quale parte del totale: 0.6 significa il 60 per cento.
mean(voti >= 18)
# In quali posizioni si trovano.
which(voti >= 18)
```
```uscita
[1] 3
[1] 0.6
[1] 1 3 4
```

## Costruire e modificare

```esempio
# Costruisce vettori regolari e ne modifica uno.

# seq() va da un estremo all’altro con un passo fisso.
seq(0, 10, by = 2.5)
# rep() ripete.
rep(c("sì", "no"), times = 2)
# Un vettore di tre numeri.
v <- c(5, 8, 2)
# Assegnare a una posizione ne cambia il valore.
v[3] <- 9
# c() aggiunge elementi in fondo.
v <- c(v, 1)
# Mostra il vettore e poi lo stesso in ordine.
v
# sort() dà un vettore nuovo, in ordine; quello originale resta com’è.
sort(v)
```
```uscita
[1]  0.0  2.5  5.0  7.5 10.0
[1] "sì" "no" "sì" "no"
[1] 5 8 9 1
[1] 1 5 8 9
```

## Esercizio: Sopra la media {#sopra-media}
Il programma legge una riga di numeri separati da spazi. Completa il programma: scrivi con `cat` i valori maggiori della media, nell’ordine in cui compaiono, separati da spazi.

```inizio
valori <- scan(text = readline(), quiet = TRUE)
```
```soluzione
# Legge i numeri scritti sulla riga.
valori <- scan(text = readline(), quiet = TRUE)
# Tiene quelli maggiori della media.
cat(valori[valori > mean(valori)], "\n")
```
```sbagliata
valori <- scan(text = readline(), quiet = TRUE)
cat(valori > mean(valori), "\n")
```
```sbagliata
valori <- scan(text = readline(), quiet = TRUE)
cat(sort(valori[valori > mean(valori)]), "\n")
```
```prova ingresso="12 30 18 25 10\n"
30 25
```
```prova nome="Numeri con la virgola e negativi." ingresso="-2.5 4 0.5 3\n"
4 3
```
```suggerimento
`valori > mean(valori)` dà un vero o un falso per ogni numero.
```
```suggerimento
Metti quella condizione fra le parentesi quadre di `valori[...]`.
```

## Esercizio: Quanti e quali {#quali}
Il programma legge una riga di temperature. Scrivi su una riga quante sono sotto zero e sulla riga seguente le loro posizioni, separate da spazi.

```inizio
gradi <- scan(text = readline(), quiet = TRUE)
```
```soluzione
# Legge le temperature.
gradi <- scan(text = readline(), quiet = TRUE)
# Quante sono negative.
cat(sum(gradi < 0), "\n")
# Dove si trovano.
cat(which(gradi < 0), "\n")
```
```sbagliata
gradi <- scan(text = readline(), quiet = TRUE)
cat(sum(gradi[gradi < 0]), "\n")
cat(which(gradi < 0), "\n")
```
```prova ingresso="3 -1 4 -5 9\n"
2
2 4
```
```prova nome="Lo zero non è sotto zero." ingresso="0 -2 0\n"
1
2
```
```suggerimento
Sommare una condizione conta quante volte è vera.
```
```suggerimento
`which` dà le posizioni in cui una condizione è vera.
```
