---
titolo: Ripetere
obiettivo: Usare for e while, accumulare un risultato.
---
Un ciclo esegue più volte lo stesso blocco. Quando il numero di ripetizioni è noto si usa `for` con `range`: a ogni giro la variabile del ciclo assume il valore successivo.

```esempio
# Scrive i quadrati dei numeri da 1 a 5.

# range(1, 6) dà i numeri da 1 a 5: l’ultimo è escluso. A ogni giro i vale uno di essi.
for i in range(1, 6):
    # La riga rientrata si ripete a ogni giro.
    print(i, "al quadrato fa", i * i)
```
```uscita
1 al quadrato fa 1
2 al quadrato fa 4
3 al quadrato fa 9
4 al quadrato fa 16
5 al quadrato fa 25
```

`range(1, 6)` produce i numeri da 1 a 5: il primo estremo è compreso, il secondo è escluso. Con un solo argomento si parte da zero, e un terzo argomento indica il passo.

## Accumulare

Per ottenere un unico risultato da molti valori si prepara una variabile prima del ciclo e la si aggiorna a ogni giro.

```esempio
# Somma i numeri da 1 a 100.

# La somma parte da zero, prima del ciclo.
somma = 0
# Prende uno per uno i numeri da 1 a 100.
for i in range(1, 101):
    # Aggiunge il numero alla somma precedente.
    somma = somma + i
# Fuori dal ciclo: scrive il risultato una volta sola.
print(somma)
```
```uscita
5050
```

La scrittura `somma += i` è equivalente e più breve.

## Ripetere finché serve

`while` ripete il blocco finché la condizione resta vera. È la scelta adatta quando il numero di giri dipende dai dati. Qui si divide un numero per due finché è possibile:

```esempio
# Divide un numero per 2 finché si può e conta le divisioni.

# Il numero di partenza.
n = 96
# Il contatore delle divisioni.
passi = 0
# while ripete finché la condizione è vera: % dà il resto, che è zero se n è pari.
while n % 2 == 0:
    # // divide e tiene soltanto la parte intera.
    n = n // 2
    # += aggiunge 1 al contatore.
    passi += 1
# Scrive ciò che è rimasto e quante divisioni sono servite.
print(f"Resta {n} dopo {passi} divisioni")
```
```uscita
Resta 3 dopo 5 divisioni
```

Dentro il blocco deve accadere qualcosa che, prima o poi, renda falsa la condizione. In caso contrario il ciclo non termina e il pulsante **Ferma** interrompe il programma.

## Uscire prima

`break` abbandona il ciclo. Il programma seguente cerca il più piccolo divisore di un numero maggiore di 1:

```esempio
# Cerca il più piccolo divisore di un numero, escluso 1.

# Il numero da esaminare.
n = 91
# Prova i divisori da 2 fino al numero stesso.
for d in range(2, n + 1):
    # Un resto uguale a zero significa che d divide n.
    if n % d == 0:
        # Lo scrive.
        print("Il primo divisore è", d)
        # break interrompe il ciclo: cercare ancora non serve.
        break
```
```uscita
Il primo divisore è 7
```

## Esercizio: Tabellina {#tabellina}
Leggi un numero intero e stampa la sua tabellina da 1 a 10, una riga per prodotto, in questo formato: `7 x 1 = 7`.

```inizio
n = int(input())
```
```soluzione
n = int(input())
for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")
```
```sbagliata
n = int(input())
for i in range(1, 10):
    print(f"{n} x {i} = {n * i}")
```
```prova ingresso="7\n"
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
```
```prova nome="La tabellina di un altro numero." ingresso="12\n"
12 x 1 = 12
12 x 2 = 24
12 x 3 = 36
12 x 4 = 48
12 x 5 = 60
12 x 6 = 72
12 x 7 = 84
12 x 8 = 96
12 x 9 = 108
12 x 10 = 120
```
```regola richiede="\b(for|while)\b"
Usa un ciclo: la riga di stampa va scritta una volta sola.
```
```suggerimento
Per arrivare a 10 compreso, il secondo estremo di `range` è 11.
```

## Esercizio: Somma delle cifre {#cifre}
Leggi un numero intero positivo e stampa la somma delle sue cifre. Per 4096 il risultato è 19. Usa un ciclo `while`, il resto e la divisione intera per 10.

```inizio
n = int(input())
somma = 0
```
```soluzione
n = int(input())
somma = 0
while n > 0:
    somma += n % 10
    n = n // 10
print(somma)
```
```sbagliata
n = int(input())
somma = 0
while n > 10:
    somma += n % 10
    n = n // 10
print(somma)
```
```prova ingresso="4096\n"
19
```
```prova nome="Un numero di una sola cifra." ingresso="8\n"
8
```
```prova ingresso="1000000\n"
1
```
```regola richiede="\bwhile\b"
L’esercizio chiede di usare while.
```
```suggerimento
`n % 10` è l’ultima cifra, `n // 10` è il numero senza l’ultima cifra.
```
```suggerimento
Il ciclo continua finché restano cifre, cioè finché `n` è maggiore di zero.
```
