---
titolo: NumPy
obiettivo: Calcoli su interi vettori e matrici, senza cicli scritti a mano.
---

## Operazioni elemento per elemento {#elementi}
Un’operazione fra vettori agisce su ogni coppia di elementi.

```esempio
# Calcola una spesa moltiplicando in una volta sola i prezzi per le quantità.

# Carica NumPy e gli dà il nome breve np.
import numpy as np

# Crea un vettore di prezzi: a differenza di una lista, permette calcoli su tutti gli elementi.
prezzi = np.array([12.0, 7.5, 30.0])
# Crea il vettore delle quantità.
quantita = np.array([3, 10, 1])
# Moltiplica ogni prezzo per la sua quantità.
print(prezzi * quantita)
# Somma i prodotti: è il totale.
print((prezzi * quantita).sum())
```
```uscita
[36. 75. 30.]
141.0
```

## Creare vettori {#creare}
Passo fisso, numero di punti fisso, valori uguali.

```esempio
# Mostra tre modi per creare un vettore senza scrivere gli elementi.

# Carica NumPy.
import numpy as np

# arange() va da 0 a 10, escluso, di 3 in 3.
print(np.arange(0, 10, 3))
# linspace() mette cinque valori a distanza uguale fra 0 e 1, estremi compresi.
print(np.linspace(0, 1, 5))
# zeros() crea tre zeri, full() due volte il 7.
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
# Sceglie le misure sopra una soglia e dà un’etichetta a tutte.

# Carica NumPy.
import numpy as np

# Il vettore delle misure.
misure = np.array([18, 25, 21, 30, 27])
# Il confronto dà vero o falso per ogni elemento.
print(misure > 24)
# Fra parentesi quadre la condizione tiene gli elementi per cui è vera.
print(misure[misure > 24])
# where() sceglie il primo testo dove è vera e il secondo dove è falsa.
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
# Calcola le medie di una tabella di voti, per colonna e per riga.

# Carica NumPy.
import numpy as np

# Una tabella: due studenti nelle righe, tre esami nelle colonne.
voti = np.array([[28, 30, 25], [24, 27, 30]])
# shape dice quante righe e quante colonne ci sono.
print(voti.shape)
# axis=0 scorre le righe: una media per ogni colonna, cioè per ogni esame.
print("media per esame", voti.mean(axis=0))
# axis=1 scorre le colonne: una media per ogni riga, cioè per ogni studente.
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
# Confronta il prodotto fra matrici e il prodotto elemento per elemento.

# Carica NumPy.
import numpy as np

# La prima matrice.
a = np.array([[1, 2], [3, 4]])
# La seconda matrice.
b = np.array([[0, 1], [1, 0]])
# @ è il prodotto fra matrici, righe per colonne.
print(a @ b)
# * moltiplica ogni elemento per quello nella stessa posizione.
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
# Risolve un sistema di due equazioni: 2x + y = 5 e x − 3y = −8.

# Carica NumPy.
import numpy as np

# I coefficienti delle incognite, un’equazione per riga.
coefficienti = np.array([[2, 1], [1, -3]])
# I termini a destra dell’uguale.
noti = np.array([5, -8])
# solve() trova le due incognite.
x, y = np.linalg.solve(coefficienti, noti)
# Le scrive arrotondate.
print(round(x, 6), round(y, 6))
```
```uscita
1.0 3.0
```

## Retta dei minimi quadrati {#retta}
`polyfit` cerca la retta più vicina ai punti misurati.

```esempio
# Trova la retta che passa più vicina a cinque punti.

# Carica NumPy.
import numpy as np

# Le posizioni orizzontali.
x = np.array([1, 2, 3, 4, 5])
# Le misure corrispondenti.
y = np.array([2.1, 3.9, 6.2, 7.8, 10.1])
# polyfit() con grado 1 trova pendenza e intercetta della retta.
pendenza, intercetta = np.polyfit(x, y, 1)
# Scrive l’equazione con due decimali.
print(f"y = {pendenza:.2f} x + {intercetta:.2f}")
```
```uscita
y = 1.99 x + 0.05
```

## Forme diverse che si adattano {#broadcast}
Una riga di pesi si applica a tutte le righe della tabella: NumPy la ripete senza copiarla.

```esempio
# Moltiplica una tabella per un vettore: NumPy applica il vettore a ogni riga.

# Carica NumPy.
import numpy as np

# I numeri da 0 a 5 disposti in due righe e tre colonne.
tabella = np.arange(6).reshape(2, 3)
# Un peso per ogni colonna.
pesi = np.array([1, 10, 100])
# Scrive la tabella.
print(tabella)
# Ogni riga viene moltiplicata per i tre pesi.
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
# Simula il gioco della vita: una casella vive o muore secondo quante delle otto vicine sono vive.

# Carica NumPy.
import numpy as np

# Una griglia di 5 per 5 caselle, tutte spente.
griglia = np.zeros((5, 5), dtype=int)
# Accende tre caselle in fila.
griglia[2, 1:4] = 1
# Calcola due generazioni.
for _ in range(2):
    # roll() sposta la griglia in ogni direzione; sommando le otto copie si contano le vicine vive.
    vicine = sum(np.roll(griglia, (r, c), (0, 1))
                 for r in (-1, 0, 1) for c in (-1, 0, 1) if (r, c) != (0, 0))
    # Nasce una casella con tre vicine; ne sopravvive una con due o tre.
    griglia = ((vicine == 3) | (griglia & (vicine == 2))).astype(int)
    # Disegna la griglia: un punto per le spente, # per le accese.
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
# Mostra che una sezione di un vettore NumPy guarda gli stessi dati, mentre una copia ha i suoi.

# Carica NumPy.
import numpy as np

# I numeri da 0 a 5.
v = np.arange(6)
# Prende gli elementi dal secondo al quarto.
sezione = v[1:4]
# Cambia il primo della sezione: cambia anche il vettore.
sezione[0] = 99
# copy() crea dati nuovi.
copia = v[1:4].copy()
# Cambia la copia: il vettore resta com’è.
copia[1] = -1
# Scrive il vettore: contiene 99 ma non −1.
print(v)
# Chiede se condividono la memoria: sì per la sezione, no per la copia.
print(np.shares_memory(v, sezione), np.shares_memory(v, copia))
```
```uscita
[ 0 99  2  3  4  5]
True False
```
