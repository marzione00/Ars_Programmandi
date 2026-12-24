---
titolo: Vectors
obiettivo: Creating, selecting and transforming sequences of values.
---

## Creating vectors {#creating-vectors}
Values written one by one, regular sequences, repetitions.

```esempio
# Shows four ways to create a vector, that is an ordered row of values of the same type. Every line
# produces a vector and R writes it on the screen.

# c() gathers the values written between parentheses in a single vector.
c(12, 7, 30)
# The colon gives all the integers from 1 to 8.
1:8
# seq() goes from 0 to 1, moving forward by 0.25 each time.
seq(0, 1, by = 0.25)
# rep() with times repeats the whole pair "a", "b" three times.
rep(c("a", "b"), times = 3)
# rep() with each repeats "a" twice and then "b" twice.
rep(c("a", "b"), each = 2)
```
```uscita
[1] 12  7 30
[1] 1 2 3 4 5 6 7 8
[1] 0.00 0.25 0.50 0.75 1.00
[1] "a" "b" "a" "b" "a" "b"
[1] "a" "a" "b" "b"
```

## Calculations on the whole vector {#calculations-on-the-whole-vector}
The operation acts on every element: no loop is needed.

```esempio
# Starts from the prices of three objects and computes the price with tax, the total and the share of each one in the total.

# Creates the vector of the prices. The arrow <- gives the name prices to the vector on its right.
prices <- c(12, 7.5, 30)
# Multiplies every price by 1.22, that is it adds 22 percent. The calculation touches all three values.
prices * 1.22
# sum() adds the elements and gives the total.
sum(prices)
# Divides every price by the total and turns it into a percentage; round(…, 1) keeps a single decimal digit.
round(prices / sum(prices) * 100, 1)
```
```uscita
[1] 14.64  9.15 36.60
[1] 49.5
[1] 24.2 15.2 60.6
```

## Selecting {#selecting}
By position, by exclusion, with a condition.

```esempio
# Chooses some elements of a vector: by position, by exclusion and according to a condition. In R
# positions are counted from 1.

# Creates a vector with five numbers and calls it v.
v <- c(18, 25, 21, 30, 27)
# The square brackets choose: here the second element.
v[2]
# A vector of positions chooses several elements together, the first and the fifth.
v[c(1, 5)]
# The minus sign excludes: all the elements except the first.
v[-1]
# v > 24 gives true or false for every element; those for which it is true remain.
v[v > 24]
# which() says in which positions the condition is true.
which(v > 24)
```
```uscita
[1] 25
[1] 18 27
[1] 25 21 30 27
[1] 25 30 27
[1] 2 4 5
```

## Elements with a name {#elements-with-a-name}
Names make it possible to look for a value without knowing its position.

```esempio
# Names every element and then uses the names to find a value, choose and sort. The numbers are the
# inhabitants of three cities, in thousands.

# Creates the vector: the name of the element is on the left of =, its value on the right.
inhabitants <- c(Milan = 1371, Rome = 2755, Turin = 846)
# Between square brackets the name can be written in place of the position.
inhabitants["Rome"]
# names() takes the names; the condition keeps those of the cities above 1000.
names(inhabitants)[inhabitants > 1000]
# sort() puts them in order; decreasing = TRUE starts from the largest value.
sort(inhabitants, decreasing = TRUE)
```
```uscita
Rome
2755
[1] "Milan" "Rome"
 Rome Milan Turin
 2755  1371   846
```

## Recycling {#recycling}
If a vector is shorter, R repeats it. This is convenient with a single value, dangerous when the lengths should have been equal.

```esempio
# Shows what R does when two vectors have different lengths: it repeats the shorter one.

# The vector of six numbers meets the one of two: R uses 10, 20, 10, 20, 10, 20.
1:6 + c(10, 20)
# A single number is repeated too: this is why a vector can be multiplied by 2.
1:6 * 2
```
```uscita
[1] 11 22 13 24 15 26
[1]  2  4  6  8 10 12
```

## Missing values {#missing-values}
`NA` marks a piece of data that is missing: calculations spread it, unless it is excluded.

```esempio
# Computes the mean of some temperatures when a measurement is missing. In R missing data are written
# NA.

# Creates the vector of the temperatures: the second one was not recorded.
temperatures <- c(21.5, NA, 19.8, 22.1)
# The mean of values that include NA is NA: R cannot know it.
mean(temperatures)
# na.rm = TRUE removes the missing values before computing the mean.
mean(temperatures, na.rm = TRUE)
# is.na() marks the missing values; adding the trues counts them.
sum(is.na(temperatures))
```
```uscita
[1] NA
[1] 21.13333
[1] 1
```

## Running sums {#running-sums}
The functions that begin with `cum` keep the intermediate results; `diff` does the opposite operation.

```esempio
# Follows the balance of an account after every movement, starting from the deposits and the withdrawals.

# Creates the vector of the movements: negative numbers are withdrawals.
movements <- c(100, -30, 50, -20)
# cumsum() adds the elements along the way: it gives the balance after every movement.
cumsum(movements)
# cummax() says what the highest balance has been up to that moment.
cummax(cumsum(movements))
# diff() computes the difference between every balance and the previous one: it finds again the movements from the second one on.
diff(cumsum(movements))
```
```uscita
[1] 100  70 120 100
[1] 100 100 120 120
[1] -30  50 -20
```

## Sorting {#sorting}
`sort` sorts the values, `order` returns the positions: it is used to sort one vector according to another.

```esempio
# Puts three scores in order and writes the names from the best to the worst.

# Creates the vector of the names.
names <- c("Ada", "Alan", "Grace")
# Creates the vector of the scores, in the same order as the names.
points <- c(41, 57, 49)
# sort() gives the scores in increasing order.
sort(points)
# order() gives the positions: first that of the highest score.
order(points, decreasing = TRUE)
# Uses those positions to choose the names, which end up sorted by points.
names[order(points, decreasing = TRUE)]
```
```uscita
[1] 41 49 57
[1] 2 3 1
[1] "Alan"  "Grace" "Ada"  
```

## Logical vectors {#logical-vectors}
True counts 1 and false 0: the sum counts, the mean gives a proportion.

```esempio
# Counts how many grades are sufficient and asks some questions about the whole vector. A comparison
# gives TRUE or FALSE. In calculations TRUE counts 1 and FALSE counts 0.

# Creates the vector of the grades.
grades <- c(28, 17, 30, 24, 15)
# The comparison gives a true for every grade from 18 up: the sum says how many there are.
sum(grades >= 18)
# The mean of the same values is the share of sufficient grades: 0.6 means 60 percent.
mean(grades >= 18)
# any() answers true if at least one grade is equal to 30. The comparison is written with two equals signs.
any(grades == 30)
# all() answers true only if all the grades are above 10.
all(grades > 10)
```
```uscita
[1] 3
[1] 0.6
[1] TRUE
[1] TRUE
```

## Dividing into classes {#dividing-into-classes}
`cut` assigns every value to an interval, `table` counts how many fall in each one.

```esempio
# Divides some people into age bands and counts how many belong to each one.

# Creates the vector of the ages.
age <- c(15, 22, 34, 41, 67, 70, 18)
# cut() assigns every age to an interval: breaks gives the boundaries, labels the names of the bands. Inf means infinity.
bands <- cut(age, breaks = c(0, 18, 65, Inf), labels = c("up to 18", "19-65", "over 65"))
# table() counts how many ages fall in every band.
table(bands)
```
```uscita
bands
up to 18    19-65  over 65
       2        3        2
```

## A single type {#a-single-type}
A vector contains values of the same type: R converts everything to the most general one.

```esempio
# Shows that a vector contains a single type: if the values are different, R converts them.

# class() gives the type. A number with decimals and an integer, written 2L, give a numeric vector.
class(c(1, 2L))
# A number and a true value still give a numeric vector: TRUE becomes 1.
class(c(1, TRUE))
# If a text appears everything becomes text: the quotes around every value show it.
c(1, TRUE, "three")
# as.numeric() goes the other way: it turns into numbers the texts that allow it.
as.numeric(c("12", "7.5"))
```
```uscita
[1] "numeric"
[1] "numeric"
[1] "1"     "TRUE"  "three"
[1] 12.0  7.5
```

## Sets {#sets}
Union, intersection and difference ignore duplicates.

```esempio
# Compares two groups of numbers as sets: which are in both, which in only one.

# Creates the first group: 7 appears twice.
a <- c(3, 7, 9, 7)
# Creates the second group.
b <- c(7, 1, 3)
# union() gives the values that are in at least one of the two, each one once.
union(a, b)
# intersect() gives the values present in both.
intersect(a, b)
# setdiff() gives the values of a that are missing in b.
setdiff(a, b)
# %in% asks whether 7 belongs to b: the answer is true or false.
7 %in% b
```
```uscita
[1] 3 7 9 1
[1] 3 7
[1] 9
[1] TRUE
```
