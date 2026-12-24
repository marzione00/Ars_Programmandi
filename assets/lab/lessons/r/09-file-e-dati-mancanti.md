---
titolo: File e dati mancanti
obiettivo: Leggere una tabella da un file, controllarla, decidere che cosa fare dei valori che mancano.
---
Un file **CSV** è una tabella scritta come testo: una riga per osservazione, con i valori separati da virgole. La prima riga contiene i nomi delle colonne.

```file nome="misure.csv"
stazione,giorno,pioggia
Nord,1,12.5
Nord,2,
Nord,3,0
Sud,1,3.2
Sud,2,8.1
Sud,3,
```

```esempio
# Legge le misure di pioggia di due stazioni e controlla se la lettura è riuscita.

# read.csv() legge il file, che sta nella stessa cartella del programma.
dati <- read.csv("misure.csv")
# str() mostra struttura e tipi: è il primo controllo da fare.
str(dati)
# I posti vuoti sono diventati NA. head() mostra le prime righe.
head(dati, 3)
# Conta quanti valori mancano in ogni colonna.
colSums(is.na(dati))
```
```uscita
'data.frame':	6 obs. of  3 variables:
 $ stazione: chr  "Nord" "Nord" "Nord" "Sud" ...
 $ giorno  : int  1 2 3 1 2 3
 $ pioggia : num  12.5 NA 0 3.2 8.1 NA
  stazione giorno pioggia
1     Nord      1    12.5
2     Nord      2      NA
3     Nord      3     0.0
stazione   giorno  pioggia 
       0        0        2 
```

Nei file italiani i valori sono spesso separati da punto e virgola e i decimali hanno la virgola: per quelli c’è `read.csv2`.

## Calcolare con dati mancanti

`NA` indica un valore che manca. Ogni calcolo che lo comprende dà `NA`, perché il risultato non si può conoscere. Escludere i mancanti è una scelta, e va dichiarata.

```esempio
# Calcola la pioggia media tenendo conto dei valori che mancano.

# Legge il file.
dati <- read.csv("misure.csv")
# Il risultato è NA: due valori mancano.
mean(dati$pioggia)
# na.rm = TRUE li esclude.
mean(dati$pioggia, na.rm = TRUE)
# Quanti valori sono serviti davvero al calcolo.
sum(!is.na(dati$pioggia))
# na.omit() toglie le righe incomplete.
completi <- na.omit(dati)
# Quante righe sono rimaste.
nrow(completi)
```
```uscita
[1] NA
[1] 5.95
[1] 4
[1] 4
```

Una misura mancante è diversa da una misura uguale a zero: nel giorno 3 la stazione Nord ha misurato assenza di pioggia, nel giorno 2 non ha misurato niente.

## Scrivere un risultato in un file

```esempio
# Riassume le misure per stazione, scrive il riassunto in un file e lo rilegge.

# Legge il file.
dati <- read.csv("misure.csv")
# La formula lascia da parte le righe con NA.
riassunto <- aggregate(pioggia ~ stazione, data = dati, FUN = mean)
# write.csv() scrive la tabella; row.names = FALSE evita una colonna di numeri di riga.
write.csv(riassunto, "riassunto.csv", row.names = FALSE)
# readLines() rilegge il file come testo, per vedere com’è fatto.
cat(readLines("riassunto.csv"), sep = "\n")
```
```uscita
"stazione","pioggia"
"Nord",6.25
"Sud",5.65
```

Il file scritto compare nel pannello File, da cui si può scaricare.

## Esercizio: Voti da controllare {#voti}
Il file `voti.csv` contiene le colonne `nome` e `voto`. Alcuni voti mancano. Scrivi con `cat` quanti studenti ci sono, sulla riga seguente quanti voti mancano, sulla terza la media dei voti presenti con un decimale.

```file nome="voti.csv"
nome,voto
Ada,30
Alan,27
Grace,
Edsger,24
Barbara,
Donald,28
```
```inizio
voti <- read.csv("voti.csv")
```
```soluzione
# Legge la tabella dal file.
voti <- read.csv("voti.csv")
# Una riga per studente.
cat(nrow(voti), "\n")
# Quanti valori mancano.
cat(sum(is.na(voti$voto)), "\n")
# La media di quelli presenti.
cat(round(mean(voti$voto, na.rm = TRUE), 1), "\n")
```
```sbagliata
voti <- read.csv("voti.csv")
cat(nrow(voti), "\n")
cat(sum(is.na(voti$voto)), "\n")
cat(round(sum(voti$voto, na.rm = TRUE) / nrow(voti), 1), "\n")
```
```prova
6
2
27.2
```
```suggerimento
`is.na` segna i valori mancanti, `sum` li conta.
```
```suggerimento
Dividere per il numero di tutti gli studenti tratterebbe i mancanti come zeri.
```

## Esercizio: Il reparto migliore {#reparto}
Il file `vendite.csv` ha le colonne `reparto` e `importo`. Scrivi con `cat` il reparto con la somma degli importi più alta e, sulla stessa riga, quella somma.

```file nome="vendite.csv"
reparto,importo
libri,120
musica,80
libri,45
giochi,150
musica,95
giochi,20
```
```inizio
vendite <- read.csv("vendite.csv")
```
```soluzione
vendite <- read.csv("vendite.csv")
# Una somma per ogni reparto.
somme <- tapply(vendite$importo, vendite$reparto, sum)
# Il nome e il valore della più alta.
cat(names(which.max(somme)), max(somme), "\n")
```
```sbagliata
vendite <- read.csv("vendite.csv")
migliore <- vendite[which.max(vendite$importo), ]
cat(migliore$reparto, migliore$importo, "\n")
```
```prova
musica 175
```
```suggerimento
`tapply(valori, gruppi, sum)` dà una somma per ogni gruppo, con il nome del gruppo.
```
```suggerimento
`names(which.max(somme))` è il nome dell’elemento più grande.
```
