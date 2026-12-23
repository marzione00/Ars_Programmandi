---
titolo: Vettori
obiettivo: Creare, selezionare e trasformare sequenze di valori.
---

## Creare vettori {#creare}
Valori scritti uno per uno, sequenze regolari, ripetizioni.

```esempio
c(12, 7, 30)
1:8
seq(0, 1, by = 0.25)
rep(c("a", "b"), times = 3)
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
prezzi <- c(12, 7.5, 30)
prezzi * 1.22
sum(prezzi)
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
v <- c(18, 25, 21, 30, 27)
v[2]
v[c(1, 5)]
v[-1]
v[v > 24]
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
abitanti <- c(Milano = 1371, Roma = 2755, Torino = 846)
abitanti["Roma"]
names(abitanti)[abitanti > 1000]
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
1:6 + c(10, 20)
1:6 * 2
```
```uscita
[1] 11 22 13 24 15 26
[1]  2  4  6  8 10 12
```

## Valori mancanti {#mancanti}
`NA` indica un dato che manca: i calcoli lo propagano, a meno di escluderlo.

```esempio
temperature <- c(21.5, NA, 19.8, 22.1)
mean(temperature)
mean(temperature, na.rm = TRUE)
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
movimenti <- c(100, -30, 50, -20)
cumsum(movimenti)
cummax(cumsum(movimenti))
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
nomi <- c("Ada", "Alan", "Grace")
punti <- c(41, 57, 49)
sort(punti)
order(punti, decreasing = TRUE)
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
voti <- c(28, 17, 30, 24, 15)
sum(voti >= 18)
mean(voti >= 18)
any(voti == 30)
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
eta <- c(15, 22, 34, 41, 67, 70, 18)
fasce <- cut(eta, breaks = c(0, 18, 65, Inf), labels = c("fino a 18", "19-65", "oltre 65"))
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
class(c(1, 2L))
class(c(1, TRUE))
c(1, TRUE, "tre")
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
a <- c(3, 7, 9, 7)
b <- c(7, 1, 3)
union(a, b)
intersect(a, b)
setdiff(a, b)
7 %in% b
```
```uscita
[1] 3 7 9 1
[1] 3 7
[1] 9
[1] TRUE
```
