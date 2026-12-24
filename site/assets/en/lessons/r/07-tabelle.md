---
titolo: Tables
obiettivo: Building a data frame, choosing its rows and columns, adding a computed column.
---
The data of an analysis are almost always in a table: one row per observation, one column per variable. In R it is called a **data frame**, and every column is a vector.

```esempio
# Builds a table with four cities and examines it.

# data.frame() receives one column for every argument.
city <- data.frame(
  # The names, one text per row.
  name = c("Milan", "Rome", "Turin", "Naples"),
  # The inhabitants, in thousands, in the same order.
  inhabitants = c(1371, 2755, 846, 913),
  # The surface in square kilometers.
  surface = c(182, 1287, 130, 119)
)
# Shows the table.
city
# nrow() and ncol() say how many rows and how many columns there are.
nrow(city)
# ncol() gives the number of columns.
ncol(city)
# The sign $ takes a column: it is a vector like the others.
mean(city$inhabitants)
```
```uscita
    name inhabitants surface
1  Milan        1371     182
2   Rome        2755    1287
3  Turin         846     130
4 Naples         913     119
[1] 4
[1] 3
[1] 1471.25
```

The numbers on the left are the names of the rows: R adds them and they are not part of the data.

## Choosing rows and columns

Between square brackets there are two things separated by a comma: first the rows, then the columns. An empty place means “all”.

```esempio
# Chooses parts of the table mtcars, already present in R: 32 cars with their characteristics.

# The first three rows and two columns: miles per gallon and horsepower.
mtcars[1:3, c("mpg", "hp")]
# All the columns would be too many: it keeps the rows with more than 250 horsepower and three columns.
mtcars[mtcars$hp > 250, c("mpg", "hp", "cyl")]
# How many cars satisfy a condition.
sum(mtcars$cyl == 4)
```
```uscita
               mpg  hp
Mazda RX4     21.0 110
Mazda RX4 Wag 21.0 110
Datsun 710    22.8  93
                mpg  hp cyl
Ford Pantera L 15.8 264   8
Maserati Bora  15.0 335   8
[1] 11
```

Forgetting the comma is the most common error: `mtcars[mtcars$hp > 250]` chooses columns and produces `undefined columns selected`.

## Adding and sorting

```esempio
# Computes the density of inhabitants and sorts the cities.

# Four cities, with the inhabitants in thousands and the surface in square kilometers.
city <- data.frame(name = c("Milan", "Rome", "Turin", "Naples"),
                    inhabitants = c(1371, 2755, 846, 913),
                    surface = c(182, 1287, 130, 119))
# Assigning to a column that does not exist creates it. The calculation goes row by row.
city$density <- round(city$inhabitants * 1000 / city$surface)
# order() gives the positions in order; the minus sign begins from the highest value.
city[order(-city$density), c("name", "density")]
```
```uscita
    name density
4 Naples    7672
1  Milan    7533
3  Turin    6508
2   Rome    2141
```

## Summarizing by groups

```esempio
# Computes the average miles per gallon of the cars according to the number of cylinders.

# The formula mpg ~ cyl is read “miles per gallon by cylinders”.
averages <- aggregate(mpg ~ cyl, data = mtcars, FUN = mean)
# Shows the averages.
averages
# table() counts the rows of every group: an average over few data is worth less.
table(mtcars$cyl)
```
```uscita
  cyl      mpg
1   4 26.66364
2   6 19.74286
3   8 15.10000

 4  6  8 
11  7 14 
```

## Esercizio: The expense {#spesa}
The program has a table with product, price and quantity. Add the column `total`, price times quantity, and write with `cat` the name of the product with the highest total; on the next line write the overall expense.

```inizio
expense <- data.frame(product = c("bread", "oil", "coffee", "pasta"),
                    price = c(3.2, 9.5, 4.8, 1.1),
                    quantity = c(4, 2, 3, 10))
```
```soluzione
expense <- data.frame(product = c("bread", "oil", "coffee", "pasta"),
                    price = c(3.2, 9.5, 4.8, 1.1),
                    quantity = c(4, 2, 3, 10))
# The calculation goes row by row.
expense$total <- expense$price * expense$quantity
# The row with the highest total.
cat(expense$product[which.max(expense$total)], "\n")
cat(sum(expense$total), "\n")
```
```sbagliata
expense <- data.frame(product = c("bread", "oil", "coffee", "pasta"),
                    price = c(3.2, 9.5, 4.8, 1.1),
                    quantity = c(4, 2, 3, 10))
cat(expense$product[which.max(expense$price)], "\n")
cat(sum(expense$price), "\n")
```
```prova
oil
57.2
```
```regola richiede="\$\s*total|\"total\""
Add the column total to the table.
```
```suggerimento
`which.max` gives the position of the highest value.
```
```suggerimento
That position chooses the element of the column `product`.
```

## Esercizio: The light cars {#leggere}
From the table `mtcars` write with `cat` how many cars have `wt` less than 2 and, on the next line, their average `mpg` rounded to one decimal.

```inizio
# mtcars is already available
```
```soluzione
# Keeps only the rows with weight less than 2.
light_cars <- mtcars[mtcars$wt < 2, ]
cat(nrow(light_cars), "\n")
cat(round(mean(light_cars$mpg), 1), "\n")
```
```sbagliata
cat(nrow(mtcars[mtcars$wt < 2, ]), "\n")
cat(round(mean(mtcars$mpg), 1), "\n")
```
```prova
4 
30.5
```
```suggerimento
`mtcars[condition, ]` keeps the rows; the comma is necessary.
```
```suggerimento
Give a name to the reduced table and use it for both calculations.
```
