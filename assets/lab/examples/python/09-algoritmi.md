---
titolo: Algoritmi
obiettivo: Cercare, ordinare, esplorare: i procedimenti classici in poche righe.
---

## Ricerca lineare {#lineare}
Si guarda un elemento alla volta: con dati qualunque non c’è modo migliore.

```esempio
def cerca(valori, obiettivo):
    for i, valore in enumerate(valori):
        if valore == obiettivo:
            return i
    return -1

print(cerca([8, 3, 9, 1], 9))
print(cerca([8, 3, 9, 1], 5))
```
```uscita
2
-1
```

## Ricerca binaria {#binaria}
In un elenco ordinato ogni confronto elimina metà dei valori rimasti.

```esempio
def cerca(valori, obiettivo):
    basso, alto, passi = 0, len(valori) - 1, 0
    while basso <= alto:
        passi += 1
        centro = (basso + alto) // 2
        if valori[centro] == obiettivo:
            return centro, passi
        if valori[centro] < obiettivo:
            basso = centro + 1
        else:
            alto = centro - 1
    return -1, passi

numeri = list(range(0, 2_000_000, 2))
print(cerca(numeri, 777_778))
print(cerca(numeri, 5))
```
```uscita
(388889, 20)
(-1, 20)
```

## Ordinamento per inserzione {#inserzione}
Come le carte in mano: ogni valore scorre a sinistra fino al proprio posto.

```esempio
def ordina(v):
    for i in range(1, len(v)):
        valore, j = v[i], i
        while j > 0 and v[j - 1] > valore:
            v[j] = v[j - 1]
            j -= 1
        v[j] = valore
        print(v)

ordina([5, 2, 4, 6, 1])
```
```uscita
[2, 5, 4, 6, 1]
[2, 4, 5, 6, 1]
[2, 4, 5, 6, 1]
[1, 2, 4, 5, 6]
```

## Ordinamento per fusione {#fusione}
Si ordinano le due metà, poi si uniscono prendendo ogni volta il più piccolo dei due primi.

```esempio
def ordina(v):
    if len(v) < 2:
        return v
    centro = len(v) // 2
    a, b = ordina(v[:centro]), ordina(v[centro:])
    unito, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            unito.append(a[i]); i += 1
        else:
            unito.append(b[j]); j += 1
    return unito + a[i:] + b[j:]

print(ordina([38, 27, 43, 3, 9, 82, 10]))
```
```uscita
[3, 9, 10, 27, 38, 43, 82]
```

## Quicksort {#quicksort}
Un valore scelto come perno divide gli altri in minori e maggiori; le due parti si ordinano allo stesso modo.

```esempio
def quicksort(v):
    if len(v) < 2:
        return v
    perno = v[len(v) // 2]
    return (quicksort([x for x in v if x < perno])
            + [x for x in v if x == perno]
            + quicksort([x for x in v if x > perno]))

print(quicksort([33, 4, 15, 8, 42, 8, 1]))
```
```uscita
[1, 4, 8, 8, 15, 33, 42]
```

## Massimo comun divisore {#mcd}
L’algoritmo di Euclide sostituisce la coppia con il divisore e il resto, finché il resto è zero.

```esempio
def mcd(a, b):
    while b:
        print(a, b)
        a, b = b, a % b
    return a

print("MCD", mcd(1071, 462))
```
```uscita
1071 462
462 147
147 21
MCD 21
```

## Crivello di Eratostene {#crivello}
Si cancellano i multipli di ogni primo; ciò che resta è primo.

```esempio
def primi(limite):
    crivello = [True] * (limite + 1)
    crivello[0:2] = [False, False]
    for n in range(2, int(limite ** 0.5) + 1):
        if crivello[n]:
            for multiplo in range(n * n, limite + 1, n):
                crivello[multiplo] = False
    return [n for n, primo in enumerate(crivello) if primo]

print(primi(60))
print(len(primi(100_000)))
```
```uscita
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59]
9592
```

## Scomposizione in fattori primi {#fattori}
Si divide per il più piccolo fattore possibile finché si può.

```esempio
def fattori(n):
    trovati, d = [], 2
    while d * d <= n:
        while n % d == 0:
            trovati.append(d)
            n //= d
        d += 1
    return trovati + ([n] if n > 1 else [])

print(fattori(360))
print(fattori(2026))
```
```uscita
[2, 2, 2, 3, 3, 5]
[2, 1013]
```

## Parentesi equilibrate {#parentesi}
Ogni parentesi chiusa deve corrispondere all’ultima aperta: una pila le ricorda nell’ordine giusto.

```esempio
def equilibrate(testo):
    coppie, pila = {")": "(", "]": "[", "}": "{"}, []
    for c in testo:
        if c in "([{":
            pila.append(c)
        elif c in coppie and (not pila or pila.pop() != coppie[c]):
            return False
    return not pila

print(equilibrate("f(a[2], {x})"))
print(equilibrate("f(a[2)]"))
```
```uscita
True
False
```

## Labirinto: la via più breve {#labirinto}
La visita in ampiezza raggiunge prima le caselle vicine: il primo arrivo all’uscita è anche il più breve.

```esempio
from collections import deque

mappa = ["S.#.",
         "..#.",
         "#...",
         "#.#E"]
coda, distanza = deque([(0, 0)]), {(0, 0): 0}
while coda:
    r, c = coda.popleft()
    if mappa[r][c] == "E":
        print("uscita in", distanza[r, c], "passi")
        break
    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
        if 0 <= nr < 4 and 0 <= nc < 4 and mappa[nr][nc] != "#" and (nr, nc) not in distanza:
            distanza[nr, nc] = distanza[r, c] + 1
            coda.append((nr, nc))
```
```uscita
uscita in 6 passi
```

## Cammini minimi di Dijkstra {#dijkstra}
Si visita ogni volta la città raggiungibile con la strada più corta fra quelle note.

```esempio
import heapq

strade = {
    "A": {"B": 7, "C": 3}, "B": {"D": 2}, "C": {"B": 1, "D": 8}, "D": {},
}
distanze, coda = {"A": 0}, [(0, "A")]
while coda:
    km, citta = heapq.heappop(coda)
    if km > distanze[citta]:
        continue
    for vicina, tratto in strade[citta].items():
        nuova = km + tratto
        if nuova < distanze.get(vicina, float("inf")):
            distanze[vicina] = nuova
            heapq.heappush(coda, (nuova, vicina))
print(distanze)
```
```uscita
{'A': 0, 'B': 4, 'C': 3, 'D': 6}
```

## Resto con poche monete {#monete}
Programmazione dinamica: il numero minimo per ogni importo si ricava da quelli più piccoli.

```esempio
def monete_minime(importo, tagli):
    minimo = [0] + [importo + 1] * importo
    for valore in range(1, importo + 1):
        for taglio in tagli:
            if taglio <= valore:
                minimo[valore] = min(minimo[valore], minimo[valore - taglio] + 1)
    return minimo[importo]

print(monete_minime(63, [1, 5, 10, 21, 25]))
```
```uscita
3
```

## Otto regine {#regine}
Si prova una riga alla volta e si torna indietro quando nessuna colonna è libera.

```esempio
def regine(n, riga=0, scelte=()):
    if riga == n:
        return 1
    return sum(regine(n, riga + 1, scelte + (c,)) for c in range(n)
               if all(c != d and abs(c - d) != riga - r for r, d in enumerate(scelte)))

print([regine(n) for n in range(1, 8)])
```
```uscita
[1, 0, 0, 2, 10, 4, 40]
```

## Pi greco con il caso {#montecarlo}
La frazione di punti casuali che cade nel cerchio si avvicina a π/4. Il seme rende ripetibile l’esperimento.

```esempio
import random

random.seed(2026)
prove = 100_000
dentro = sum(random.random() ** 2 + random.random() ** 2 <= 1 for _ in range(prove))
print(round(4 * dentro / prove, 2))
```
```uscita
3.15
```
