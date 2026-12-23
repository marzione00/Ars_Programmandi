---
titolo: Libreria standard
obiettivo: Moduli già pronti: date, combinazioni, code, casualità.
---

## Giorni fra due date {#date}
La differenza fra due date è una durata, che si può contare in giorni.

```esempio
from datetime import date, timedelta

inizio = date(2026, 1, 7)
fine = date(2026, 6, 8)
print((fine - inizio).days, "giorni")
print(inizio + timedelta(weeks=2))
print(date(2024, 2, 28) + timedelta(days=1))
```
```uscita
152 giorni
2026-01-21
2024-02-29
```

## Combinazioni e permutazioni {#combinazioni}
Nelle combinazioni l’ordine non conta, nelle permutazioni sì.

```esempio
from itertools import combinations, permutations, product

print(["".join(c) for c in combinations("ABCD", 2)])
print(len(list(permutations("ABCD"))))
print(["".join(p) for p in product("01", repeat=2)])
```
```uscita
['AB', 'AC', 'AD', 'BC', 'BD', 'CD']
24
['00', '01', '10', '11']
```

## Coda di priorità {#priorita}
`heapq` consegna sempre l’elemento più piccolo, qui l’urgenza più alta.

```esempio
import heapq

attesa = []
heapq.heappush(attesa, (3, "controllo"))
heapq.heappush(attesa, (1, "emergenza"))
heapq.heappush(attesa, (2, "febbre"))
while attesa:
    print(*heapq.heappop(attesa))
```
```uscita
1 emergenza
2 febbre
3 controllo
```

## Una coda limitata {#deque}
Con `maxlen` gli elementi più vecchi escono da soli: utile per gli ultimi eventi.

```esempio
from collections import deque

ultimi = deque(maxlen=3)
for evento in range(1, 7):
    ultimi.append(evento)
print(list(ultimi))
```
```uscita
[4, 5, 6]
```

## Numeri casuali ripetibili {#casuali}
Con lo stesso seme la sequenza è sempre uguale: serve per controllare un esperimento. Per password e codici si usa invece `secrets`.

```esempio
import random

generatore = random.Random(7)
dadi = [generatore.randint(1, 6) for _ in range(1000)]
print(sum(dadi) / 1000)
print(random.Random(7).random() == random.Random(7).random())
```
```uscita
3.435
True
```

## Somme progressive {#accumulate}
`accumulate` conserva i risultati intermedi di un’operazione ripetuta.

```esempio
from itertools import accumulate

movimenti = [100, -30, 50, -20]
print(list(accumulate(movimenti)))
print(list(accumulate([3, 1, 4, 1, 5], max)))
```
```uscita
[100, 70, 120, 100]
[3, 3, 4, 4, 5]
```

## Misurare il tempo {#tempo}
`timeit` ripete un’istruzione molte volte. Qui si confrontano i rapporti, perché i valori cambiano a ogni computer.

```esempio
from timeit import timeit

elenco = list(range(5000))
insieme = set(elenco)
nella_lista = timeit(lambda: 4999 in elenco, number=300)
nell_insieme = timeit(lambda: 4999 in insieme, number=300)
print("l’insieme è almeno dieci volte più rapido:", nella_lista > 10 * nell_insieme)
```
```uscita
l’insieme è almeno dieci volte più rapido: True
```

## Calcoli già fatti {#cache}
`lru_cache` conserva i risultati di una funzione: le chiamate con gli stessi argomenti non ripetono il calcolo.

```esempio
from functools import lru_cache

@lru_cache(maxsize=None)
def cammini(righe, colonne):
    if righe == 0 or colonne == 0:
        return 1
    return cammini(righe - 1, colonne) + cammini(righe, colonne - 1)

print(cammini(16, 16))
print(cammini.cache_info().misses, "calcoli")
```
```uscita
601080390
288 calcoli
```

## Testi da un modello {#modello}
`Template` sostituisce i nomi e ignora qualunque altra cosa: adatto a testi scritti da altri.

```esempio
from string import Template

modello = Template("Gentile $nome, il ritiro è previsto per $giorno.")
print(modello.substitute(nome="Ada", giorno="martedì"))
```
```uscita
Gentile Ada, il ritiro è previsto per martedì.
```

## Tabelle in un database {#sqlite}
`sqlite3` è un database completo in un solo modulo. I valori si passano separati dalla richiesta, mai incollati nel testo.

```esempio
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE libri (titolo TEXT, anno INTEGER)")
db.executemany("INSERT INTO libri VALUES (?, ?)",
               [("Flatlandia", 1884), ("Il nome della rosa", 1980), ("Se questo è un uomo", 1947)])
for titolo, anno in db.execute("SELECT * FROM libri WHERE anno > ? ORDER BY anno", (1900,)):
    print(anno, titolo)
```
```uscita
1947 Se questo è un uomo
1980 Il nome della rosa
```
