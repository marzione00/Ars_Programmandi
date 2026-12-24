---
titolo: Calcolo con NumPy
obiettivo: Elaborare vettori e tabelle numeriche senza scrivere cicli.
---
NumPy è la libreria su cui si fonda il calcolo scientifico in Python. Il suo tipo principale, `ndarray`, contiene molti numeri dello stesso tipo e permette di operare su tutti con una sola espressione.

```esempio
# Esegue calcoli su interi vettori con NumPy, senza cicli.

# Rende disponibile NumPy con il nome breve np.
import numpy as np

# np.array() trasforma una lista in un vettore.
x = np.array([1.0, 2.0, 3.0, 4.0])
# La moltiplicazione agisce su ogni elemento.
print(x * 10)
# Anche la potenza.
print(x ** 2)
# Due vettori della stessa lunghezza si sommano elemento per elemento.
print(x + np.array([0.5, 0.5, 1.0, 1.0]))
# Le radici di tutti gli elementi, arrotondate a tre decimali.
print(np.sqrt(x).round(3))
```
```uscita
[10. 20. 30. 40.]
[ 1.  4.  9. 16.]
[1.5 2.5 4.  5. ]
[1.    1.414 1.732 2.   ]
```

Con una lista ordinaria `v * 2` ripeterebbe gli elementi due volte; con un vettore NumPy li moltiplica. Oltre a essere più breve, il calcolo è più rapido, perché il ciclo si svolge dentro la libreria.

## Sintesi di un campione

```esempio
# Riassume un campione di misure.

# Rende disponibile NumPy.
import numpy as np

# Cinque misure della stessa grandezza.
campione = np.array([12.1, 11.8, 12.4, 12.0, 11.7])
# La media.
print("media", campione.mean().round(3))
# ddof=1 divide per n − 1: è la deviazione standard di un campione.
print("deviazione standard", campione.std(ddof=1).round(3))
# Il valore più piccolo e il più grande.
print("minimo e massimo", campione.min(), campione.max())
# Il confronto dà una serie di vero e falso, che sceglie gli elementi.
print("sopra la media", campione[campione > campione.mean()])
```
```uscita
media 12.0
deviazione standard 0.274
minimo e massimo 11.7 12.4
sopra la media [12.1 12.4]
```

L’argomento `ddof=1` divide per $n - 1$ e fornisce la stima corretta della varianza a partire da un campione. Il confronto `campione > campione.mean()` produce un vettore di valori logici che, scritto fra parentesi quadre, seleziona gli elementi corrispondenti.

## Tabelle

Una matrice ha righe e colonne. L’argomento `axis` indica la dimensione lungo la quale si riassume: `axis=0` percorre le righe e dà un valore per colonna.

```esempio
# Calcola le medie di una tabella per colonne e per righe.

# Rende disponibile NumPy.
import numpy as np

# Una lista di righe diventa una tabella di due righe e tre colonne.
tabella = np.array([[18, 24, 30],
                    [27, 21, 24]])
# shape dà il numero di righe e di colonne.
print(tabella.shape)
# axis=0 calcola una media per ogni colonna.
print(tabella.mean(axis=0))
# axis=1 calcola una media per ogni riga.
print(tabella.mean(axis=1))
# Prima la riga e poi la colonna, a partire da 0; i due punti prendono tutta la colonna.
print(tabella[1, 2], tabella[:, 0])
```
```uscita
(2, 3)
[22.5 22.5 27. ]
[24. 24.]
24 [18 27]
```

## Numeri casuali riproducibili

Il generatore riceve un seme: con lo stesso seme produce gli stessi numeri, e un’analisi si può ripetere identica.

```esempio
# Lancia seimila volte un dado simulato e controlla che ogni faccia esca circa un sesto delle volte.

# Rende disponibile NumPy.
import numpy as np

# Un generatore di numeri casuali; con lo stesso 1 dà sempre la stessa serie.
generatore = np.random.default_rng(1)
# Seimila numeri da 1 a 6: il 7 è escluso.
lanci = generatore.integers(1, 7, size=6000)
# bincount() conta quante volte compare ogni numero; [1:] toglie lo zero.
frequenze = np.bincount(lanci)[1:] / 6000
# all() è vero se tutte le facce distano meno di 0.02 da un sesto.
print((abs(frequenze - 1 / 6) < 0.02).all())
```
```uscita
True
```

## Grafici

Per disegnare si usa matplotlib, che il laboratorio scarica alla prima richiesta. `plt.show()` manda la figura nel riquadro dell’uscita.

```
import matplotlib.pyplot as plt
plt.plot([1, 2, 3], [1, 4, 9])
plt.xlabel("x")
plt.show()
```

## Esercizio: Standardizzare {#standardizza}
Scrivi la funzione `standardizza(x)` che riceve un vettore NumPy e restituisce il vettore dei valori standardizzati $z = \frac{x - m}{s}$, dove $m$ è la media e $s$ la deviazione standard campionaria. Non usare cicli.

```inizio
import numpy as np

def standardizza(x):
    """Sottrae la media e divide per la deviazione standard campionaria."""
    
```
```soluzione
import numpy as np

def standardizza(x):
    """Sottrae la media e divide per la deviazione standard campionaria."""
    return (x - x.mean()) / x.std(ddof=1)
```
```sbagliata
import numpy as np

def standardizza(x):
    return (x - x.mean()) / x.std()
```
```verifica nome="standardizza di 2, 4, 6" uscita="[-1.0, 0.0, 1.0]"
import numpy as np
from @MODULO@ import standardizza
print([float(z) for z in standardizza(np.array([2.0, 4.0, 6.0]))])
```
```verifica nome="La media del risultato è zero e la deviazione standard è uno" uscita="True True"
import numpy as np
from @MODULO@ import standardizza
z = standardizza(np.array([3.0, 8.5, 1.2, 9.9, 4.4]))
print(bool(abs(z.mean()) < 1e-12), bool(abs(z.std(ddof=1) - 1) < 1e-12))
```
```regola vieta="\b(for|while)\b"
Le operazioni di NumPy lavorano su tutto il vettore: qui il ciclo non serve.
```
```suggerimento
`x - x.mean()` sottrae la media da ogni elemento.
```
```suggerimento
La deviazione standard campionaria si ottiene con `x.std(ddof=1)`.
```
