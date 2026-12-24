---
titolo: Ripetere
obiettivo: Usare for e while, e riconoscere quando un ciclo non serve.
---
`for` ripete un blocco assegnando a una variabile, uno dopo l’altro, gli elementi di un vettore.

```esempio
# Scrive la tabellina del 7.

# i vale 1, poi 2, e così via fino a 5.
for (i in 1:5) {
  # Il blocco fra graffe viene eseguito una volta per ogni valore.
  cat(i, "per 7 fa", i * 7, "\n")
}
```
```uscita
1 per 7 fa 7 
2 per 7 fa 14 
3 per 7 fa 21 
4 per 7 fa 28 
5 per 7 fa 35 
```

Il vettore può contenere qualunque cosa, anche dei testi.

```esempio
# Saluta tre persone e conta quante lettere ha ogni nome.

# nome prende uno alla volta i tre testi.
for (nome in c("Ada", "Alan", "Grace")) {
  # nchar() conta i caratteri.
  cat("Ciao", nome, "-", nchar(nome), "lettere\n")
}
```
```uscita
Ciao Ada - 3 lettere
Ciao Alan - 4 lettere
Ciao Grace - 5 lettere
```

## Accumulare

Per costruire un risultato un passo alla volta si parte da un valore iniziale e lo si aggiorna a ogni giro.

```esempio
# Somma i quadrati dei numeri da 1 a 10, prima con un ciclo e poi senza.

# La somma parte da zero.
somma <- 0
# A ogni giro aggiunge il quadrato di n.
for (n in 1:10) {
  # Aggiunge il quadrato del numero alla somma.
  somma <- somma + n^2
}
# Mostra il totale.
somma
# Lo stesso calcolo su tutto il vettore, in una riga.
sum((1:10)^2)
```
```uscita
[1] 385
[1] 385
```

Le due forme danno lo stesso risultato. In R la seconda è da preferire quando esiste: è più breve e più veloce, perché il ciclo viene eseguito dentro la funzione, in codice già tradotto per il processore. Un ciclo resta necessario quando ogni passo dipende dal precedente.

## Quando ogni passo dipende dal precedente

```esempio
# Calcola i primi dieci numeri di Fibonacci: ognuno è la somma dei due precedenti.

# Prepara un vettore di dieci zeri: riempirlo costa meno che allungarlo a ogni giro.
fib <- numeric(10)
# I primi due valori sono noti.
fib[1:2] <- 1
# Gli altri si calcolano dal terzo in poi.
for (k in 3:10) {
  # Ogni numero è la somma dei due precedenti.
  fib[k] <- fib[k - 1] + fib[k - 2]
}
# Mostra il vettore completo.
fib
```
```uscita
 [1]  1  1  2  3  5  8 13 21 34 55
```

## Ripetere finché serve

`while` ripete finché la condizione è vera. Si usa quando il numero dei giri non è noto in anticipo.

```esempio
# Conta quanti giorni servono perché una foglia d’alga che raddoppia ogni giorno superi 1000 centimetri quadrati.

# La superficie iniziale e il conto dei giorni.
superficie <- 3
# Il conto dei giorni parte da zero.
giorni <- 0
# Continua finché la superficie non supera 1000.
while (superficie <= 1000) {
  # Un giorno: la superficie raddoppia e il conto aumenta.
  superficie <- superficie * 2
  # È passato un giorno.
  giorni <- giorni + 1
}
# Scrive il risultato.
cat(giorni, "giorni,", superficie, "cm²\n")
```
```uscita
9 giorni, 1536 cm²
```

Se la condizione non diventa mai falsa il programma non termina: il pulsante Ferma lo interrompe. `break` esce da un ciclo, `next` passa al giro successivo.

## Esercizio: Il saldo che non scende {#saldo}
Il programma legge una riga di movimenti di un conto che parte da 100. Applica i movimenti uno alla volta e salta quelli che porterebbero il saldo sotto zero. Alla fine scrivi il saldo.

```inizio
movimenti <- scan(text = readline(), quiet = TRUE)
saldo <- 100
```
```soluzione
# Legge i movimenti: i numeri negativi sono spese.
movimenti <- scan(text = readline(), quiet = TRUE)
saldo <- 100
for (m in movimenti) {
  # Una spesa troppo grande non viene applicata.
  if (saldo + m < 0) next
  saldo <- saldo + m
}
cat(saldo, "\n")
```
```sbagliata
movimenti <- scan(text = readline(), quiet = TRUE)
saldo <- 100
saldo <- saldo + sum(movimenti)
cat(saldo, "\n")
```
```sbagliata
movimenti <- scan(text = readline(), quiet = TRUE)
saldo <- 100
for (m in movimenti) {
  if (saldo + m < 0) break
  saldo <- saldo + m
}
cat(saldo, "\n")
```
```prova ingresso="-30 -50 20\n"
40
```
```prova nome="Una spesa troppo grande viene saltata, quelle dopo no." ingresso="-150 -60 10\n"
50
```
```prova nome="Il saldo può arrivare a zero." ingresso="-100 -1\n"
0
```
```suggerimento
Qui il ciclo serve davvero: ogni decisione dipende dal saldo ottenuto fino a quel momento.
```
```suggerimento
`next` salta al movimento seguente senza eseguire il resto del blocco.
```

## Esercizio: Quante divisioni {#divisioni}
Il programma legge un numero intero positivo. Conta quante volte si può dividere per 2 ottenendo ancora un numero intero, e scrivi il conto.

```inizio
n <- as.numeric(readline())
volte <- 0
```
```soluzione
# Legge il numero.
n <- as.numeric(readline())
volte <- 0
# Finché il resto è zero la divisione è esatta.
while (n %% 2 == 0) {
  n <- n / 2
  volte <- volte + 1
}
cat(volte, "\n")
```
```sbagliata
n <- as.numeric(readline())
volte <- 0
while (n > 1) {
  n <- n / 2
  volte <- volte + 1
}
cat(volte, "\n")
```
```prova ingresso="40\n"
3
```
```prova nome="Un numero dispari." ingresso="7\n"
0
```
```prova nome="Una potenza di 2." ingresso="64\n"
6
```
```suggerimento
La divisione è esatta quando `n %% 2` vale zero.
```
```suggerimento
Il numero dei giri dipende da `n`: serve `while`.
```
