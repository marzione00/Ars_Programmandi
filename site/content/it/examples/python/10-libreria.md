---
titolo: Libreria standard
obiettivo: Moduli già pronti: date, combinazioni, code, casualità.
---

## Giorni fra due date {#date}
La differenza fra due date è una durata, che si può contare in giorni.

```esempio
# Conta i giorni fra due date e ne calcola altre aggiungendo settimane o giorni.

# Carica i tipi per le date e per gli intervalli di tempo.
from datetime import date, timedelta

# Crea una data: anno, mese, giorno.
inizio = date(2026, 1, 7)
# Crea la seconda data.
fine = date(2026, 6, 8)
# La differenza fra due date è un intervallo; days ne dà i giorni.
print((fine - inizio).days, "giorni")
# Aggiunge due settimane alla prima data.
print(inizio + timedelta(weeks=2))
# Il 2024 è bisestile: dopo il 28 febbraio viene il 29.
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
# Elenca le combinazioni di alcune lettere e conta in quanti ordini si possono disporre.

# Carica tre strumenti per combinare elementi.
from itertools import combinations, permutations, product

# Tutte le coppie di lettere, senza badare all’ordine: AB e BA contano una volta sola.
print(["".join(c) for c in combinations("ABCD", 2)])
# permutations() dà tutti gli ordini possibili di quattro lettere: 24.
print(len(list(permutations("ABCD"))))
# product() combina 0 e 1 in due posizioni, ripetizioni comprese.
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
# Serve i pazienti di un pronto soccorso secondo l’urgenza e non secondo l’arrivo.

# heapq mantiene una lista da cui esce sempre l’elemento più piccolo.
import heapq

# La lista d’attesa è vuota.
attesa = []
# Aggiunge una coppia: il numero indica l’urgenza, 1 è la più alta.
heapq.heappush(attesa, (3, "controllo"))
# Arriva un’emergenza.
heapq.heappush(attesa, (1, "emergenza"))
# Arriva un caso di urgenza media.
heapq.heappush(attesa, (2, "febbre"))
# Continua finché qualcuno aspetta.
while attesa:
    # heappop() toglie il più urgente; l’asterisco separa la coppia in due valori da scrivere.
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
# Conserva soltanto gli ultimi tre eventi: i più vecchi escono da soli.

# Carica deque, una coda.
from collections import deque

# maxlen=3 fissa quanti elementi può contenere.
ultimi = deque(maxlen=3)
# Genera sei eventi, numerati da 1 a 6.
for evento in range(1, 7):
    # Aggiunge l’evento; quando la coda è piena, esce il più vecchio.
    ultimi.append(evento)
# Scrive gli ultimi tre.
print(list(ultimi))
```
```uscita
[4, 5, 6]
```

## Numeri casuali ripetibili {#casuali}
Con lo stesso seme la sequenza è sempre uguale: serve per controllare un esperimento. Per password e codici si usa invece `secrets`.

```esempio
# Lancia un dado mille volte e mostra che la stessa partenza dà gli stessi numeri.

# Carica il modulo dei numeri casuali.
import random

# Crea un generatore che parte dal numero 7, detto seme.
generatore = random.Random(7)
# Estrae mille numeri da 1 a 6.
dadi = [generatore.randint(1, 6) for _ in range(1000)]
# Ne calcola la media, vicina a 3.5.
print(sum(dadi) / 1000)
# Due generatori con lo stesso seme danno lo stesso numero.
print(random.Random(7).random() == random.Random(7).random())
```
```uscita
3.435
True
```

## Somme progressive {#accumulate}
`accumulate` conserva i risultati intermedi di un’operazione ripetuta.

```esempio
# Segue il saldo di un conto dopo ogni movimento.

# Carica accumulate, che combina gli elementi via via.
from itertools import accumulate

# I movimenti: i numeri negativi sono spese.
movimenti = [100, -30, 50, -20]
# Somma progressivamente: dà il saldo dopo ogni movimento.
print(list(accumulate(movimenti)))
# Con max tiene il valore più alto incontrato fino a quel punto.
print(list(accumulate([3, 1, 4, 1, 5], max)))
```
```uscita
[100, 70, 120, 100]
[3, 3, 4, 4, 5]
```

## Misurare il tempo {#tempo}
`timeit` ripete un’istruzione molte volte. Qui si confrontano i rapporti, perché i valori cambiano a ogni computer.

```esempio
# Confronta quanto tempo serve per cercare un valore in una lista e in un insieme.

# timeit misura il tempo di un’operazione ripetuta molte volte.
from timeit import timeit

# Una lista di cinquemila numeri.
elenco = list(range(5000))
# Un insieme con gli stessi numeri.
insieme = set(elenco)
# Cerca trecento volte l’ultimo numero nella lista: Python deve guardarli tutti.
nella_lista = timeit(lambda: 4999 in elenco, number=300)
# Lo cerca nell’insieme: ci arriva direttamente.
nell_insieme = timeit(lambda: 4999 in insieme, number=300)
# Scrive se il secondo è almeno dieci volte più rapido.
print("l’insieme è almeno dieci volte più rapido:", nella_lista > 10 * nell_insieme)
```
```uscita
l’insieme è almeno dieci volte più rapido: True
```

## Calcoli già fatti {#cache}
`lru_cache` conserva i risultati di una funzione: le chiamate con gli stessi argomenti non ripetono il calcolo.

```esempio
# Conta i cammini che attraversano una griglia ricordando i risultati già trovati.

# lru_cache conserva i risultati di una funzione.
from functools import lru_cache

# Lo applica alla funzione che segue; None significa senza limite.
@lru_cache(maxsize=None)
# La funzione riceve le dimensioni della griglia.
def cammini(righe, colonne):
    # Lungo un bordo c’è una sola via.
    if righe == 0 or colonne == 0:
        # Quindi il risultato è 1.
        return 1
    # Altrimenti somma i cammini di chi parte scendendo e di chi parte andando a destra.
    return cammini(righe - 1, colonne) + cammini(righe, colonne - 1)

# Conta i cammini in una griglia di 16 per 16.
print(cammini(16, 16))
# Scrive quanti calcoli sono stati fatti davvero: poche centinaia invece di centinaia di milioni.
print(cammini.cache_info().misses, "calcoli")
```
```uscita
601080390
288 calcoli
```

## Testi da un modello {#modello}
`Template` sostituisce i nomi e ignora qualunque altra cosa: adatto a testi scritti da altri.

```esempio
# Riempie una lettera già pronta con il nome e il giorno.

# Template è un testo con dei posti da riempire.
from string import Template

# I posti cominciano con il segno $.
modello = Template("Gentile $nome, il ritiro è previsto per $giorno.")
# substitute() mette i valori al loro posto.
print(modello.substitute(nome="Ada", giorno="martedì"))
```
```uscita
Gentile Ada, il ritiro è previsto per martedì.
```

## Tabelle in un database {#sqlite}
`sqlite3` è un database completo in un solo modulo. I valori si passano separati dalla richiesta, mai incollati nel testo.

```esempio
# Crea un piccolo database, ci mette tre libri e chiede quelli usciti dopo il 1900.

# Carica il modulo per i database SQLite.
import sqlite3

# Crea un database nella memoria, senza file.
db = sqlite3.connect(":memory:")
# Crea la tabella libri con due colonne.
db.execute("CREATE TABLE libri (titolo TEXT, anno INTEGER)")
# Inserisce più righe in una volta; ogni ? viene riempito da un valore.
db.executemany("INSERT INTO libri VALUES (?, ?)",
               [("Flatlandia", 1884), ("Il nome della rosa", 1980), ("Se questo è un uomo", 1947)])
# SELECT chiede le righe, WHERE pone la condizione, ORDER BY le mette in ordine.
for titolo, anno in db.execute("SELECT * FROM libri WHERE anno > ? ORDER BY anno", (1900,)):
    # Scrive anno e titolo di ogni riga trovata.
    print(anno, titolo)
```
```uscita
1947 Se questo è un uomo
1980 Il nome della rosa
```
