---
titolo: NumPy
obiettivo: Calcoli su interi vettori e matrici, senza cicli scritti a mano.
---

## Operazioni elemento per elemento {#elementi}
Un’operazione fra vettori agisce su ogni coppia di elementi.

```esempio
import numpy as np

prezzi = np.array([12.0, 7.5, 30.0])
quantita = np.array([3, 10, 1])
print(prezzi * quantita)
print((prezzi * quantita).sum())
```
```uscita
[36. 75. 30.]
141.0
```

## Creare vettori {#creare}
Passo fisso, numero di punti fisso, valori uguali.

```esempio
import numpy as np

print(np.arange(0, 10, 3))
print(np.linspace(0, 1, 5))
print(np.zeros(3), np.full(2, 7))
```
```uscita
[0 3 6 9]
[0.   0.25 0.5  0.75 1.  ]
[0. 0. 0.] [7 7]
```

## Selezionare con una condizione {#condizione}
Il confronto produce un vettore di veri e falsi, che sceglie gli elementi.

```esempio
import numpy as np

misure = np.array([18, 25, 21, 30, 27])
print(misure > 24)
print(misure[misure > 24])
print(np.where(misure > 24, "alta", "normale"))
```
```uscita
[False  True False  True  True]
[25 30 27]
['normale' 'alta' 'normale' 'alta' 'alta']
```

## Righe e colonne {#assi}
`axis=0` scende lungo le colonne, `axis=1` percorre le righe.

```esempio
import numpy as np

voti = np.array([[28, 30, 25], [24, 27, 30]])
print(voti.shape)
print("media per esame", voti.mean(axis=0))
print("media per studente", voti.mean(axis=1).round(2))
```
```uscita
(2, 3)
media per esame [26.  28.5 27.5]
media per studente [27.67 27.  ]
```

## Prodotto di matrici {#prodotto}
`@` moltiplica righe per colonne; `*` moltiplica elemento per elemento.

```esempio
import numpy as np

a = np.array([[1, 2], [3, 4]])
b = np.array([[0, 1], [1, 0]])
print(a @ b)
print(a * b)
```
```uscita
[[2 1]
 [4 3]]
[[0 2]
 [3 0]]
```

## Sistema lineare {#sistema}
Due equazioni in due incognite: 2x + y = 5 e x − 3y = −8.

```esempio
import numpy as np

coefficienti = np.array([[2, 1], [1, -3]])
noti = np.array([5, -8])
x, y = np.linalg.solve(coefficienti, noti)
print(round(x, 6), round(y, 6))
```
```uscita
1.0 3.0
```

## Retta dei minimi quadrati {#retta}
`polyfit` cerca la retta più vicina ai punti misurati.

```esempio
import numpy as np

x = np.array([1, 2, 3, 4, 5])
y = np.array([2.1, 3.9, 6.2, 7.8, 10.1])
pendenza, intercetta = np.polyfit(x, y, 1)
print(f"y = {pendenza:.2f} x + {intercetta:.2f}")
```
```uscita
y = 1.99 x + 0.05
```

## Forme diverse che si adattano {#broadcast}
Una riga di pesi si applica a tutte le righe della tabella: NumPy la ripete senza copiarla.

```esempio
import numpy as np

tabella = np.arange(6).reshape(2, 3)
pesi = np.array([1, 10, 100])
print(tabella)
print(tabella * pesi)
```
```uscita
[[0 1 2]
 [3 4 5]]
[[  0  10 200]
 [  3  40 500]]
```

## Gioco della vita {#vita}
Ogni cella guarda le otto vicine: sopravvive con due o tre, nasce con tre.

```esempio
import numpy as np

griglia = np.zeros((5, 5), dtype=int)
griglia[2, 1:4] = 1
for _ in range(2):
    vicine = sum(np.roll(griglia, (r, c), (0, 1))
                 for r in (-1, 0, 1) for c in (-1, 0, 1) if (r, c) != (0, 0))
    griglia = ((vicine == 3) | (griglia & (vicine == 2))).astype(int)
    print("\n".join("".join(".#"[v] for v in riga) for riga in griglia), "\n")
```
```uscita
.....
..#..
..#..
..#..
..... 

.....
.....
.###.
.....
..... 
```

## Vista o copia {#vista}
Una sezione di un vettore è una vista degli stessi dati: modificarla cambia anche l’originale.

```esempio
import numpy as np

v = np.arange(6)
sezione = v[1:4]
sezione[0] = 99
copia = v[1:4].copy()
copia[1] = -1
print(v)
print(np.shares_memory(v, sezione), np.shares_memory(v, copia))
```
```uscita
[ 0 99  2  3  4  5]
True False
```
