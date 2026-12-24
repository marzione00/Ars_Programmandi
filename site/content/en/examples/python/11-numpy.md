---
titolo: NumPy
obiettivo: Calculations on whole vectors and matrices, without loops written by hand.
---

## Operations element by element {#operations-element-by-element}
An operation between vectors acts on every pair of elements.

```esempio
# Computes an expense by multiplying all at once the prices by the quantities.

# Loads NumPy and gives it the short name np.
import numpy as np

# Creates a vector of prices: unlike a list, it allows calculations on all the elements.
prices = np.array([12.0, 7.5, 30.0])
# Creates the vector of the quantities.
quantity = np.array([3, 10, 1])
# Multiplies every price by its quantity.
print(prices * quantity)
# Adds the products: it is the total.
print((prices * quantity).sum())
```
```uscita
[36. 75. 30.]
141.0
```

## Creating vectors {#creating-vectors}
Fixed step, fixed number of points, equal values.

```esempio
# Shows three ways to create a vector without writing its elements.

# Loads NumPy.
import numpy as np

# arange() goes from 0 to 10, excluded, in steps of 3.
print(np.arange(0, 10, 3))
# linspace() puts five values at equal distances between 0 and 1, ends included.
print(np.linspace(0, 1, 5))
# zeros() creates three zeros, full() two copies of 7.
print(np.zeros(3), np.full(2, 7))
```
```uscita
[0 3 6 9]
[0.   0.25 0.5  0.75 1.  ]
[0. 0. 0.] [7 7]
```

## Selecting with a condition {#selecting-with-a-condition}
The comparison produces a vector of trues and falses, which chooses the elements.

```esempio
# Chooses the sizes above a threshold and gives all of them a label.

# Loads NumPy.
import numpy as np

# The vector of the sizes.
sizes = np.array([18, 25, 21, 30, 27])
# The comparison gives true or false for every element.
print(sizes > 24)
# Between square brackets the condition keeps the elements for which it is true.
print(sizes[sizes > 24])
# where() chooses the first text where it is true and the second where it is false.
print(np.where(sizes > 24, "high", "normal"))
```
```uscita
[False  True False  True  True]
[25 30 27]
['normal' 'high' 'normal' 'high' 'high']
```

## Rows and columns {#rows-and-columns}
`axis=0` goes down along the columns, `axis=1` goes through the rows.

```esempio
# Computes the averages of a table of grades, by column and by row.

# Loads NumPy.
import numpy as np

# A table: two students in the rows, three exams in the columns.
grades = np.array([[28, 30, 25], [24, 27, 30]])
# shape says how many rows and how many columns there are.
print(grades.shape)
# axis=0 runs along the rows: one average for every column, that is for every exam.
print("average per exam", grades.mean(axis=0))
# axis=1 runs along the columns: one average for every row, that is for every student.
print("average per student", grades.mean(axis=1).round(2))
```
```uscita
(2, 3)
average per exam [26.  28.5 27.5]
average per student [27.67 27.  ]
```

## Matrix product {#matrix-product}
`@` multiplies rows by columns; `*` multiplies element by element.

```esempio
# Compares the matrix product and the product element by element.

# Loads NumPy.
import numpy as np

# The first matrix.
a = np.array([[1, 2], [3, 4]])
# The second matrix.
b = np.array([[0, 1], [1, 0]])
# @ is the matrix product, rows by columns.
print(a @ b)
# * multiplies every element by the one in the same position.
print(a * b)
```
```uscita
[[2 1]
 [4 3]]
[[0 2]
 [3 0]]
```

## Linear system {#linear-system}
Two equations in two unknowns: 2x + y = 5 and x − 3y = −8.

```esempio
# Solves a system of two equations: 2x + y = 5 and x − 3y = −8.

# Loads NumPy.
import numpy as np

# The coefficients of the unknowns, one equation per row.
coefficients = np.array([[2, 1], [1, -3]])
# The terms on the right of the equals sign.
known = np.array([5, -8])
# solve() finds the two unknowns.
x, y = np.linalg.solve(coefficients, known)
# Writes them rounded.
print(round(x, 6), round(y, 6))
```
```uscita
1.0 3.0
```

## Least squares line {#least-squares-line}
`polyfit` looks for the line closest to the measured points.

```esempio
# Finds the line that passes closest to five points.

# Loads NumPy.
import numpy as np

# The horizontal positions.
x = np.array([1, 2, 3, 4, 5])
# The corresponding measurements.
y = np.array([2.1, 3.9, 6.2, 7.8, 10.1])
# polyfit() with degree 1 finds the slope and the intercept of the line.
slope, intercept = np.polyfit(x, y, 1)
# Writes the equation with two decimals.
print(f"y = {slope:.2f} x + {intercept:.2f}")
```
```uscita
y = 1.99 x + 0.05
```

## Different shapes that adapt {#different-shapes-that-adapt}
A row of weights is applied to all the rows of the table: NumPy repeats it without copying it.

```esempio
# Multiplies a table by a vector: NumPy applies the vector to every row.

# Loads NumPy.
import numpy as np

# The numbers from 0 to 5 arranged in two rows and three columns.
table = np.arange(6).reshape(2, 3)
# A weight for every column.
weights = np.array([1, 10, 100])
# Writes the table.
print(table)
# Every row is multiplied by the three weights.
print(table * weights)
```
```uscita
[[0 1 2]
 [3 4 5]]
[[  0  10 200]
 [  3  40 500]]
```

## Game of life {#game-of-life}
Every cell looks at its eight neighbors: it survives with two or three, it is born with three.

```esempio
# Simulates the game of life: a square lives or dies depending on how many of its eight neighbors are alive.

# Loads NumPy.
import numpy as np

# A grid of 5 by 5 squares, all off.
grid = np.zeros((5, 5), dtype=int)
# Turns on three squares in a row.
grid[2, 1:4] = 1
# Computes two generations.
for _ in range(2):
    # roll() moves the grid in every direction; adding the eight copies counts the live neighbors.
    neighbors = sum(np.roll(grid, (r, c), (0, 1))
                 for r in (-1, 0, 1) for c in (-1, 0, 1) if (r, c) != (0, 0))
    # A square with three neighbors is born; one with two or three survives.
    grid = ((neighbors == 3) | (grid & (neighbors == 2))).astype(int)
    # Draws the grid: a point for those that are off, # for those that are on.
    print("\n".join("".join(".#"[v] for v in row) for row in grid), "\n")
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

## View or copy {#view-or-copy}
A section of a vector is a view of the same data: changing it also changes the original.

```esempio
# Shows that a section of a NumPy vector looks at the same data, while a duplicate has its own.

# Loads NumPy.
import numpy as np

# The numbers from 0 to 5.
v = np.arange(6)
# Takes the elements from the second to the fourth.
section = v[1:4]
# Changes the first one of the section: the vector changes too.
section[0] = 99
# copy() creates new data.
duplicate = v[1:4].copy()
# Changes the duplicate: the vector stays as it is.
duplicate[1] = -1
# Writes the vector: it contains 99 but not −1.
print(v)
# Asks whether they share memory: yes for the section, no for the duplicate.
print(np.shares_memory(v, section), np.shares_memory(v, duplicate))
```
```uscita
[ 0 99  2  3  4  5]
True False
```
