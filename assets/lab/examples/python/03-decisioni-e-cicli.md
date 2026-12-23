---
titolo: Decisioni e cicli
obiettivo: Scegliere una strada, ripetere un lavoro, fermarsi al momento giusto.
---

## Pari o dispari {#pari}
Il resto della divisione per due è zero per i numeri pari.

```esempio
for n in (4, 7, 0, -3):
    if n % 2 == 0:
        print(n, "è pari")
    else:
        print(n, "è dispari")
```
```uscita
4 è pari
7 è dispari
0 è pari
-3 è dispari
```

## Dal voto al giudizio {#giudizio}
Le condizioni si leggono dall’alto: vale la prima che risulta vera.

```esempio
def giudizio(voto):
    if voto >= 9:
        return "ottimo"
    elif voto >= 7:
        return "buono"
    elif voto >= 6:
        return "sufficiente"
    return "da recuperare"

for voto in (10, 7.5, 6, 4):
    print(voto, giudizio(voto))
```
```uscita
10 ottimo
7.5 buono
6 sufficiente
4 da recuperare
```

## Anno bisestile {#bisestile}
Bisestile ogni quattro anni, ma i secoli lo sono soltanto se divisibili per 400.

```esempio
def bisestile(anno):
    return anno % 4 == 0 and (anno % 100 != 0 or anno % 400 == 0)

print([anno for anno in (1900, 2000, 2024, 2025, 2026) if bisestile(anno)])
```
```uscita
[2000, 2024]
```

## Tavola pitagorica {#tavola}
Un ciclo dentro l’altro: quello interno completa una riga per ogni giro di quello esterno.

```esempio
for riga in range(1, 6):
    for colonna in range(1, 6):
        print(f"{riga * colonna:4}", end="")
    print()
```
```uscita
   1   2   3   4   5
   2   4   6   8  10
   3   6   9  12  15
   4   8  12  16  20
   5  10  15  20  25
```

## Conto alla rovescia {#rovescia}
Il terzo valore di `range` è il passo, che può essere negativo.

```esempio
for secondi in range(5, 0, -1):
    print(secondi, end=" ")
print("via!")
```
```uscita
5 4 3 2 1 via!
```

## Quanti anni per raddoppiare {#raddoppio}
Con `while` il numero di giri dipende dal calcolo e si conosce soltanto alla fine.

```esempio
capitale = 1000
anni = 0
while capitale < 2000:
    capitale *= 1.04
    anni += 1
print(f"Dopo {anni} anni il capitale è {capitale:.2f} euro")
```
```uscita
Dopo 18 anni il capitale è 2025.82 euro
```

## FizzBuzz {#fizzbuzz}
I multipli di entrambi vanno controllati per primi, altrimenti la condizione più generale li intercetta.

```esempio
for n in range(1, 16):
    if n % 15 == 0:
        print("FizzBuzz")
    elif n % 3 == 0:
        print("Fizz")
    elif n % 5 == 0:
        print("Buzz")
    else:
        print(n)
```
```uscita
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
```

## Indovinare un numero {#indovina}
Il programma legge i tentativi e si ferma quando il numero è quello giusto.

```esempio
segreto = 42
tentativi = 0
while True:
    n = int(input())
    tentativi += 1
    if n == segreto:
        print(f"Trovato in {tentativi} tentativi")
        break
    print(n, "è troppo", "grande" if n > segreto else "piccolo")
```
```ingresso
50
25
42
```
```uscita
50 è troppo grande
25 è troppo piccolo
Trovato in 3 tentativi
```

## Saltare e fermarsi {#salta}
`continue` passa al giro seguente, `break` esce dal ciclo.

```esempio
for misura in [12, -1, 15, 0, 9, 100]:
    if misura < 0:
        continue
    if misura == 0:
        print("fine dei dati")
        break
    print("misura", misura)
```
```uscita
misura 12
misura 15
fine dei dati
```

## Un ciclo che non trova {#ciclo-else}
Il ramo `else` di un ciclo viene eseguito soltanto se nessun `break` lo ha interrotto.

```esempio
def primo_divisore(n):
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            print(n, "è divisibile per", d)
            break
    else:
        print(n, "è primo")

for n in (91, 97):
    primo_divisore(n)
```
```uscita
91 è divisibile per 7
97 è primo
```

## Triangolo di asterischi {#triangolo}
Il numero di spazi diminuisce mentre quello degli asterischi aumenta.

```esempio
altezza = 5
for riga in range(1, altezza + 1):
    print(" " * (altezza - riga) + "*" * (2 * riga - 1))
```
```uscita
    *
   ***
  *****
 *******
*********
```

## Congettura di Collatz {#collatz}
Un pari si dimezza, un dispari si triplica e si aumenta di uno. Nessuno ha ancora dimostrato che si arrivi sempre a 1.

```esempio
n = 27
passi = 0
massimo = n
while n != 1:
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    massimo = max(massimo, n)
    passi += 1
print(passi, "passi, valore più alto", massimo)
```
```uscita
111 passi, valore più alto 9232
```

## Scegliere con match {#match}
`match` confronta un valore con più forme e ne estrae le parti.

```esempio
def descrivi(comando):
    match comando.split():
        case ["avanti", passi]:
            return f"avanza di {passi}"
        case ["gira", ("destra" | "sinistra") as verso]:
            return f"si volta a {verso}"
        case []:
            return "nessun comando"
        case _:
            return "non capisco"

for comando in ("avanti 10", "gira sinistra", "salta", ""):
    print(descrivi(comando))
```
```uscita
avanza di 10
si volta a sinistra
non capisco
nessun comando
```
