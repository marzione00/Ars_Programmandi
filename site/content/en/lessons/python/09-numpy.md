---
titolo: Computing with NumPy
obiettivo: Processing vectors and numeric tables without writing loops.
---
NumPy is the library on which scientific computing in Python is based. Its main type, `ndarray`, contains many numbers of the same type and makes it possible to work on all of them with a single expression.

```esempio
# Does calculations on whole vectors with NumPy, without loops.

# Makes NumPy available under the short name np.
import numpy as np

# np.array() turns a list into a vector.
x = np.array([1.0, 2.0, 3.0, 4.0])
# The multiplication acts on every element.
print(x * 10)
# So does the power.
print(x ** 2)
# Two vectors of the same length are added element by element.
print(x + np.array([0.5, 0.5, 1.0, 1.0]))
# The roots of all the elements, rounded to three decimals.
print(np.sqrt(x).round(3))
```
```uscita
[10. 20. 30. 40.]
[ 1.  4.  9. 16.]
[1.5 2.5 4.  5. ]
[1.    1.414 1.732 2.   ]
```

With an ordinary list `v * 2` would repeat the elements twice; with a NumPy vector it multiplies them. Besides being shorter, the calculation is faster, because the loop takes place inside the library.

## Summary of a sample

```esempio
# Summarizes a sample of measurements.

# Makes NumPy available.
import numpy as np

# Five measurements of the same quantity.
sample = np.array([12.1, 11.8, 12.4, 12.0, 11.7])
# The average.
print("mean", sample.mean().round(3))
# ddof=1 divides by n − 1: it is the standard deviation of a sample.
print("standard deviation", sample.std(ddof=1).round(3))
# The smallest value and the largest.
print("minimum and maximum", sample.min(), sample.max())
# The comparison gives a series of true and false, which chooses the elements.
print("above the average", sample[sample > sample.mean()])
```
```uscita
mean 12.0
standard deviation 0.274
minimum and maximum 11.7 12.4
above the average [12.1 12.4]
```

The argument `ddof=1` divides by $n - 1$ and gives the correct estimate of the variance from a sample. The comparison `sample > sample.mean()` produces a vector of logical values that, written between square brackets, selects the corresponding elements.

## Tables

A matrix has rows and columns. The argument `axis` gives the dimension along which to summarize: `axis=0` goes through the rows and gives one value per column.

```esempio
# Computes the averages of a table by columns and by rows.

# Makes NumPy available.
import numpy as np

# A list of rows becomes a table of two rows and three columns.
table = np.array([[18, 24, 30],
                    [27, 21, 24]])
# shape gives the number of rows and of columns.
print(table.shape)
# axis=0 computes an average for every column.
print(table.mean(axis=0))
# axis=1 computes an average for every row.
print(table.mean(axis=1))
# First the row and then the column, starting from 0; the colon takes the whole column.
print(table[1, 2], table[:, 0])
```
```uscita
(2, 3)
[22.5 22.5 27. ]
[24. 24.]
24 [18 27]
```

## Reproducible random numbers

The generator receives a seed: with the same seed it produces the same numbers, and an analysis can be repeated exactly.

```esempio
# Rolls a simulated die six thousand times and checks that every face comes up about a sixth of the time.

# Makes NumPy available.
import numpy as np

# A generator of random numbers; with the same 1 it always gives the same series.
generator = np.random.default_rng(1)
# Six thousand numbers from 1 to 6: the 7 is excluded.
rolls = generator.integers(1, 7, size=6000)
# bincount() counts how many times every number appears; [1:] removes the zero.
frequencies = np.bincount(rolls)[1:] / 6000
# all() is true if all the faces are less than 0.02 away from a sixth.
print((abs(frequencies - 1 / 6) < 0.02).all())
```
```uscita
True
```

## Charts

Drawing uses matplotlib, which the laboratory downloads at the first request. `plt.show()` sends the figure to the output pane.

```
import matplotlib.pyplot as plt
plt.plot([1, 2, 3], [1, 4, 9])
plt.xlabel("x")
plt.show()
```

## Esercizio: Standardizing {#standardizza}
Write the function `standardize(x)` that receives a NumPy vector and returns the vector of the standardized values $z = \frac{x - m}{s}$, where $m$ is the average and $s$ the sample standard deviation. Do not use loops.

```inizio
import numpy as np

def standardize(x):
    """Subtracts the average and divides by the sample standard deviation."""
    
```
```soluzione
import numpy as np

def standardize(x):
    """Subtracts the average and divides by the sample standard deviation."""
    return (x - x.mean()) / x.std(ddof=1)
```
```sbagliata
import numpy as np

def standardize(x):
    return (x - x.mean()) / x.std()
```
```verifica nome="standardize of 2, 4, 6" uscita="[-1.0, 0.0, 1.0]"
import numpy as np
from @MODULO@ import standardize
print([float(z) for z in standardize(np.array([2.0, 4.0, 6.0]))])
```
```verifica nome="The average of the result is zero and the standard deviation is one" uscita="True True"
import numpy as np
from @MODULO@ import standardize
z = standardize(np.array([3.0, 8.5, 1.2, 9.9, 4.4]))
print(bool(abs(z.mean()) < 1e-12), bool(abs(z.std(ddof=1) - 1) < 1e-12))
```
```regola vieta="\b(for|while)\b"
The operations of NumPy work on the whole vector: here the loop is not needed.
```
```suggerimento
`x - x.mean()` subtracts the average from every element.
```
```suggerimento
The sample standard deviation is obtained with `x.std(ddof=1)`.
```
