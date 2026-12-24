---
titolo: Vettori
obiettivo: Creare, selezionare e trasformare sequenze di valori.
---

## Creare vettori {#creare}
Valori scritti uno per uno, sequenze regolari, ripetizioni.

```esempio
# Mostra quattro modi per creare un vettore, cioè una fila ordinata di valori dello stesso tipo.
# Ogni riga produce un vettore e R lo scrive sullo schermo.

# c() riunisce i valori scritti fra parentesi in un solo vettore.
c(12, 7, 30)
# I due punti danno tutti i numeri interi da 1 a 8.
1:8
# seq() va da 0 a 1 avanzando ogni volta di 0.25.
seq(0, 1, by = 0.25)
# rep() con times ripete l’intera coppia "a", "b" per tre volte.
rep(c("a", "b"), times = 3)
# rep() con each ripete due volte "a" e poi due volte "b".
rep(c("a", "b"), each = 2)
```
```uscita
[1] 12  7 30
[1] 1 2 3 4 5 6 7 8
[1] 0.00 0.25 0.50 0.75 1.00
[1] "a" "b" "a" "b" "a" "b"
[1] "a" "a" "b" "b"
```

## Calcoli su tutto il vettore {#calcoli}
L’operazione agisce su ogni elemento: non serve un ciclo.

```esempio
# Parte dai prezzi di tre oggetti e calcola il prezzo con l’imposta, il totale e il peso di ciascuno sul totale.

# Crea il vettore dei prezzi. La freccia <- dà il nome prezzi al vettore che sta alla sua destra.
prezzi <- c(12, 7.5, 30)
# Moltiplica ogni prezzo per 1.22, cioè aggiunge il 22 per cento. Il calcolo tocca tutti e tre i valori.
prezzi * 1.22
# sum() somma gli elementi e dà il totale.
sum(prezzi)
# Divide ogni prezzo per il totale e lo porta in percentuale; round(…, 1) tiene una sola cifra decimale.
round(prezzi / sum(prezzi) * 100, 1)
```
```uscita
[1] 14.64  9.15 36.60
[1] 49.5
[1] 24.2 15.2 60.6
```

## Selezionare {#selezionare}
Per posizione, per esclusione, con una condizione.

```esempio
# Sceglie alcuni elementi di un vettore: per posizione, per esclusione e secondo una condizione.
# In R le posizioni si contano a partire da 1.

# Crea un vettore con cinque numeri e lo chiama v.
v <- c(18, 25, 21, 30, 27)
# Le parentesi quadre scelgono: qui il secondo elemento.
v[2]
# Un vettore di posizioni sceglie più elementi insieme, il primo e il quinto.
v[c(1, 5)]
# Il segno meno esclude: tutti gli elementi tranne il primo.
v[-1]
# v > 24 dà vero o falso per ogni elemento; restano quelli per cui è vero.
v[v > 24]
# which() dice in quali posizioni la condizione è vera.
which(v > 24)
```
```uscita
[1] 25
[1] 18 27
[1] 25 21 30 27
[1] 25 30 27
[1] 2 4 5
```

## Elementi con un nome {#nomi}
I nomi permettono di cercare un valore senza conoscerne la posizione.

```esempio
# Dà un nome a ogni elemento e poi lo usa per trovare un valore, scegliere e ordinare.
# I numeri sono gli abitanti di tre città, in migliaia.

# Crea il vettore: a sinistra di = sta il nome dell’elemento, a destra il suo valore.
abitanti <- c(Milano = 1371, Roma = 2755, Torino = 846)
# Fra parentesi quadre si può scrivere il nome invece della posizione.
abitanti["Roma"]
# names() prende i nomi; la condizione tiene quelli delle città sopra 1000.
names(abitanti)[abitanti > 1000]
# sort() mette in ordine; decreasing = TRUE comincia dal valore più grande.
sort(abitanti, decreasing = TRUE)
```
```uscita
Roma 
2755 
[1] "Milano" "Roma"  
  Roma Milano Torino 
  2755   1371    846 
```

## Riciclo {#riciclo}
Se un vettore è più corto, R lo ripete. È comodo con un solo valore, pericoloso quando le lunghezze dovevano essere uguali.

```esempio
# Mostra che cosa fa R quando due vettori hanno lunghezze diverse: ripete il più corto.

# Il vettore di sei numeri incontra quello di due: R usa 10, 20, 10, 20, 10, 20.
1:6 + c(10, 20)
# Anche un numero solo viene ripetuto: per questo si può moltiplicare un vettore per 2.
1:6 * 2
```
```uscita
[1] 11 22 13 24 15 26
[1]  2  4  6  8 10 12
```

## Valori mancanti {#mancanti}
`NA` indica un dato che manca: i calcoli lo propagano, a meno di escluderlo.

```esempio
# Calcola la media di alcune temperature quando una misura manca.
# In R un dato che manca si scrive NA.

# Crea il vettore delle temperature: la seconda non è stata rilevata.
temperature <- c(21.5, NA, 19.8, 22.1)
# La media di valori che comprendono NA è NA: R non può conoscerla.
mean(temperature)
# na.rm = TRUE toglie i valori mancanti prima di calcolare la media.
mean(temperature, na.rm = TRUE)
# is.na() segna i valori mancanti; sommando i vero si contano.
sum(is.na(temperature))
```
```uscita
[1] NA
[1] 21.13333
[1] 1
```

## Somme progressive {#cumulate}
Le funzioni che cominciano con `cum` conservano i risultati intermedi; `diff` compie l’operazione inversa.

```esempio
# Segue il saldo di un conto dopo ogni movimento, a partire dai versamenti e dai prelievi.

# Crea il vettore dei movimenti: i numeri negativi sono prelievi.
movimenti <- c(100, -30, 50, -20)
# cumsum() somma via via gli elementi: dà il saldo dopo ogni movimento.
cumsum(movimenti)
# cummax() dice qual è stato il saldo più alto fino a quel momento.
cummax(cumsum(movimenti))
# diff() calcola la differenza fra ogni saldo e il precedente: ritrova i movimenti dal secondo in poi.
diff(cumsum(movimenti))
```
```uscita
[1] 100  70 120 100
[1] 100 100 120 120
[1] -30  50 -20
```

## Ordinare {#ordinare}
`sort` ordina i valori, `order` restituisce le posizioni: serve a ordinare un vettore secondo un altro.

```esempio
# Mette in ordine tre punteggi e scrive i nomi dal migliore al peggiore.

# Crea il vettore dei nomi.
nomi <- c("Ada", "Alan", "Grace")
# Crea il vettore dei punteggi, nello stesso ordine dei nomi.
punti <- c(41, 57, 49)
# sort() dà i punteggi in ordine crescente.
sort(punti)
# order() dà le posizioni: prima quella del punteggio più alto.
order(punti, decreasing = TRUE)
# Usa quelle posizioni per scegliere i nomi, che risultano ordinati secondo i punti.
nomi[order(punti, decreasing = TRUE)]
```
```uscita
[1] 41 49 57
[1] 2 3 1
[1] "Alan"  "Grace" "Ada"  
```

## Vettori logici {#logici}
Vero vale 1 e falso 0: la somma conta, la media dà una proporzione.

```esempio
# Conta quanti voti sono sufficienti e fa alcune domande sull’intero vettore.
# Un confronto dà TRUE, vero, oppure FALSE, falso. Nei calcoli TRUE vale 1 e FALSE vale 0.

# Crea il vettore dei voti.
voti <- c(28, 17, 30, 24, 15)
# Il confronto dà un vero per ogni voto da 18 in su: la somma dice quanti sono.
sum(voti >= 18)
# La media degli stessi valori è la parte di voti sufficienti: 0.6 significa 60 per cento.
mean(voti >= 18)
# any() risponde vero se almeno un voto è uguale a 30. Il confronto si scrive con due segni di uguale.
any(voti == 30)
# all() risponde vero soltanto se tutti i voti superano 10.
all(voti > 10)
```
```uscita
[1] 3
[1] 0.6
[1] TRUE
[1] TRUE
```

## Dividere in classi {#classi}
`cut` assegna ogni valore a un intervallo, `table` conta quanti ne cadono in ciascuno.

```esempio
# Divide alcune persone in fasce di età e conta quante appartengono a ciascuna.

# Crea il vettore delle età.
eta <- c(15, 22, 34, 41, 67, 70, 18)
# cut() assegna ogni età a un intervallo: breaks indica i confini, labels i nomi delle fasce. Inf significa infinito.
fasce <- cut(eta, breaks = c(0, 18, 65, Inf), labels = c("fino a 18", "19-65", "oltre 65"))
# table() conta quante età cadono in ogni fascia.
table(fasce)
```
```uscita
fasce
fino a 18     19-65  oltre 65 
        2         3         2 
```

## Un tipo solo {#tipi}
Un vettore contiene valori dello stesso tipo: R converte tutto nel più generale.

```esempio
# Mostra che un vettore contiene un tipo solo: se i valori sono diversi, R li converte.

# class() dice il tipo. Un numero con la virgola e un intero, scritto 2L, danno un vettore numerico.
class(c(1, 2L))
# Un numero e un valore vero danno ancora un vettore numerico: TRUE diventa 1.
class(c(1, TRUE))
# Se compare un testo tutto diventa testo: le virgolette attorno a ogni valore lo mostrano.
c(1, TRUE, "tre")
# as.numeric() fa la strada inversa: trasforma in numeri i testi che lo permettono.
as.numeric(c("12", "7.5"))
```
```uscita
[1] "numeric"
[1] "numeric"
[1] "1"    "TRUE" "tre" 
[1] 12.0  7.5
```

## Insiemi {#insiemi}
Unione, intersezione e differenza ignorano i doppioni.

```esempio
# Confronta due gruppi di numeri come insiemi: chi sta in entrambi, chi in uno solo.

# Crea il primo gruppo: il 7 compare due volte.
a <- c(3, 7, 9, 7)
# Crea il secondo gruppo.
b <- c(7, 1, 3)
# union() dà i valori che stanno in almeno uno dei due, ciascuno una volta.
union(a, b)
# intersect() dà i valori presenti in entrambi.
intersect(a, b)
# setdiff() dà i valori di a che in b mancano.
setdiff(a, b)
# %in% chiede se 7 appartiene a b: la risposta è vero o falso.
7 %in% b
```
```uscita
[1] 3 7 9 1
[1] 3 7
[1] 9
[1] TRUE
```
