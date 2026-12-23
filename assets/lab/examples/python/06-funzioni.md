---
titolo: Funzioni
obiettivo: Dare un nome a un calcolo, riusarlo, passarlo ad altre funzioni.
---

## Parametri e valori predefiniti {#predefiniti}
Un parametro con un valore predefinito si può omettere o indicare per nome.

```esempio
def prezzo_finale(prezzo, sconto=0, iva=22):
    netto = prezzo * (1 - sconto / 100)
    return round(netto * (1 + iva / 100), 2)

print(prezzo_finale(100))
print(prezzo_finale(100, sconto=20))
print(prezzo_finale(100, 20, 10))
```
```uscita
122.0
97.6
88.0
```

## Più risultati {#piu-risultati}
Una funzione può restituire una tupla, che chi chiama divide in più variabili.

```esempio
def estremi(valori):
    return min(valori), max(valori)

minimo, massimo = estremi([18, 25, 21, 30])
print("da", minimo, "a", massimo)
```
```uscita
da 18 a 30
```

## Numero variabile di argomenti {#variabili}
`*` raccoglie gli argomenti in una tupla, `**` quelli con un nome in un dizionario.

```esempio
def scheda(titolo, *autori, **dettagli):
    print(titolo, "di", " e ".join(autori))
    for nome, valore in dettagli.items():
        print("  ", nome, "=", valore)

scheda("Algoritmi", "Ada", "Alan", anno=2026, pagine=320)
```
```uscita
Algoritmi di Ada e Alan
   anno = 2026
   pagine = 320
```

## Funzioni come valori {#valori}
Una funzione si può mettere in un dizionario e chiamare più tardi.

```esempio
operazioni = {
    "+": lambda a, b: a + b,
    "-": lambda a, b: a - b,
    "*": lambda a, b: a * b,
}
for segno in "+-*":
    print(f"8 {segno} 3 =", operazioni[segno](8, 3))
```
```uscita
8 + 3 = 11
8 - 3 = 5
8 * 3 = 24
```

## Fattoriale ricorsivo {#fattoriale}
La funzione chiama sé stessa su un numero più piccolo, fino al caso che sa già risolvere.

```esempio
def fattoriale(n):
    if n <= 1:
        return 1
    return n * fattoriale(n - 1)

print([fattoriale(n) for n in range(8)])
```
```uscita
[1, 1, 2, 6, 24, 120, 720, 5040]
```

## Torre di Hanoi {#hanoi}
Per spostare n dischi se ne spostano n−1, poi il più grande, poi di nuovo gli n−1.

```esempio
def hanoi(n, da, verso, appoggio):
    if n == 0:
        return 0
    mosse = hanoi(n - 1, da, appoggio, verso)
    print(f"disco {n}: {da} → {verso}")
    return mosse + 1 + hanoi(n - 1, appoggio, verso, da)

print(hanoi(3, "A", "C", "B"), "mosse")
```
```uscita
disco 1: A → C
disco 2: A → B
disco 1: C → B
disco 3: A → C
disco 1: B → A
disco 2: B → C
disco 1: A → C
7 mosse
```

## Funzioni che ricordano {#chiusura}
La funzione interna conserva la variabile di quella che l’ha creata: ogni contatore ha la propria.

```esempio
def contatore():
    n = 0
    def avanti():
        nonlocal n
        n += 1
        return n
    return avanti

a = contatore()
b = contatore()
print(a(), a(), a(), b())
```
```uscita
1 2 3 1
```

## Generatori {#generatori}
`yield` consegna un valore e sospende la funzione, che riprende da lì alla richiesta seguente.

```esempio
def fibonacci():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

for numero in fibonacci():
    if numero > 100:
        break
    print(numero, end=" ")
print()
```
```uscita
0 1 1 2 3 5 8 13 21 34 55 89 
```

## Decoratore {#decoratore}
Un decoratore riceve una funzione e ne restituisce una nuova, che qui annuncia ogni chiamata.

```esempio
from functools import wraps

def annuncia(funzione):
    @wraps(funzione)
    def nuova(*argomenti):
        risultato = funzione(*argomenti)
        print(f"{funzione.__name__}{argomenti} = {risultato}")
        return risultato
    return nuova

@annuncia
def somma(a, b):
    return a + b

somma(2, 3)
somma(10, -4)
```
```uscita
somma(2, 3) = 5
somma(10, -4) = 6
```

## Il valore predefinito condiviso {#tranello}
Una lista come valore predefinito nasce una volta sola e conserva gli elementi fra una chiamata e l’altra. La forma corretta parte da `None`.

```esempio
def sbagliata(voce, elenco=[]):
    elenco.append(voce)
    return elenco

def corretta(voce, elenco=None):
    elenco = [] if elenco is None else elenco
    elenco.append(voce)
    return elenco

print(sbagliata("a"), sbagliata("b"))
print(corretta("a"), corretta("b"))
```
```uscita
['a', 'b'] ['a', 'b']
['a'] ['b']
```

## Dichiarare i tipi {#tipi}
Le annotazioni non cambiano l’esecuzione: servono a chi legge e agli strumenti che controllano il codice.

```esempio
def media(valori: list[float]) -> float | None:
    """Media aritmetica, oppure None se non ci sono valori."""
    return sum(valori) / len(valori) if valori else None

print(media([12.1, 11.8, 12.4]))
print(media([]))
print(media.__doc__)
```
```uscita
12.1
None
Media aritmetica, oppure None se non ci sono valori.
```

## map, filter, reduce {#map}
Tre operazioni generali: trasformare ogni elemento, sceglierne alcuni, ridurli a uno solo.

```esempio
from functools import reduce

numeri = [3, 8, 5, 12, 7]
print(list(map(lambda n: n * n, numeri)))
print(list(filter(lambda n: n % 2, numeri)))
print(reduce(lambda a, b: a * b, numeri))
```
```uscita
[9, 64, 25, 144, 49]
[3, 5, 7]
10080
```
