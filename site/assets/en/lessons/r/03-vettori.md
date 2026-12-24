---
titolo: Vectors
obiettivo: Gathering several values, computing on all of them together, choosing those that are needed.
---
In R a single value is already a **vector** of length 1. The function `c` puts many of them in a row, all of the same type, and the operations act on the whole row. It is the feature that distinguishes R from many other languages.

```esempio
# Computes the price with tax of four items and the total expense.

# c() gathers the prices in a vector.
prices <- c(12, 7.5, 30, 4.2)
# The multiplication touches every element: the result has four values.
with_tax <- prices * 1.22
# Shows the new vector.
with_tax
# sum() reduces the vector to a single number.
sum(with_tax)
# length() says how many elements it contains.
length(prices)
```
```uscita
[1] 14.640  9.150 36.600  5.124
[1] 65.514
[1] 4
```

Between two vectors of the same length the operation goes by pairs: the first with the first, the second with the second. If one is shorter R repeats it from the beginning; with `prices * 1.22` it repeated the number 1.22 four times.

## Choosing elements

Square brackets choose. Inside them there can be a position, several positions, a position to exclude or a condition. Positions start from 1.

```esempio
# Chooses some measurements from a vector in four ways.

# The vector of the measurements.
measurements <- c(18, 25, 21, 30, 27)
# The element in position 2.
measurements[2]
# The elements from position 2 to 4: the colon gives the numbers 2, 3, 4.
measurements[2:4]
# The minus sign excludes: all except the first.
measurements[-1]
# The comparison gives true or false for every element.
measurements > 24
# Between the square brackets it keeps the elements for which it is true.
measurements[measurements > 24]
```
```uscita
[1] 25
[1] 25 21 30
[1] 25 21 30 27
[1] FALSE  TRUE FALSE  TRUE  TRUE
[1] 25 30 27
```

The last form is the most used in data analysis: it is read “the measurements such that the measurement is greater than 24”.

## Counting with true and false

In calculations `TRUE` is 1 and `FALSE` is 0. Adding up a condition counts how many times it is true; averaging it gives the proportion.

```esempio
# Counts the passing grades and computes their proportion.

# The vector of the grades.
grades <- c(28, 17, 30, 24, 15)
# How many grades are at least 18.
sum(grades >= 18)
# Which part of the total: 0.6 means 60 percent.
mean(grades >= 18)
# In which positions they are.
which(grades >= 18)
```
```uscita
[1] 3
[1] 0.6
[1] 1 3 4
```

## Building and changing

```esempio
# Builds regular vectors and changes one.

# seq() goes from one end to the other with a fixed step.
seq(0, 10, by = 2.5)
# rep() repeats.
rep(c("yes", "no"), times = 2)
# A vector of three numbers.
v <- c(5, 8, 2)
# Assigning to a position changes its value.
v[3] <- 9
# c() adds elements at the end.
v <- c(v, 1)
# Shows the vector and then the same one in order.
v
# sort() gives a new vector, in order; the original one stays as it is.
sort(v)
```
```uscita
[1]  0.0  2.5  5.0  7.5 10.0
[1] "yes" "no"  "yes" "no"
[1] 5 8 9 1
[1] 1 5 8 9
```

## Esercizio: Above the average {#sopra-media}
The program reads a line of numbers separated by spaces. Complete the program: write with `cat` the values greater than the average, in the order in which they appear, separated by spaces.

```inizio
values <- scan(text = readline(), quiet = TRUE)
```
```soluzione
# Reads the numbers written on the line.
values <- scan(text = readline(), quiet = TRUE)
# Keeps those greater than the average.
cat(values[values > mean(values)], "\n")
```
```sbagliata
values <- scan(text = readline(), quiet = TRUE)
cat(values > mean(values), "\n")
```
```sbagliata
values <- scan(text = readline(), quiet = TRUE)
cat(sort(values[values > mean(values)]), "\n")
```
```prova ingresso="12 30 18 25 10\n"
30 25
```
```prova nome="Negative numbers and numbers with decimals." ingresso="-2.5 4 0.5 3\n"
4 3
```
```suggerimento
`values > mean(values)` gives a true or a false for every number.
```
```suggerimento
Put that condition between the square brackets of `values[...]`.
```

## Esercizio: How many and which {#quali}
The program reads a line of temperatures. Write on one line how many are below zero and on the next line their positions, separated by spaces.

```inizio
degrees <- scan(text = readline(), quiet = TRUE)
```
```soluzione
# Reads the temperatures.
degrees <- scan(text = readline(), quiet = TRUE)
# How many are negative.
cat(sum(degrees < 0), "\n")
# Where they are.
cat(which(degrees < 0), "\n")
```
```sbagliata
degrees <- scan(text = readline(), quiet = TRUE)
cat(sum(degrees[degrees < 0]), "\n")
cat(which(degrees < 0), "\n")
```
```prova ingresso="3 -1 4 -5 9\n"
2
2 4
```
```prova nome="Zero is not below zero." ingresso="0 -2 0\n"
1
2
```
```suggerimento
Adding up a condition counts how many times it is true.
```
```suggerimento
`which` gives the positions where a condition is true.
```
