---
titolo: Matrices and lists
obiettivo: Tables of numbers, linear systems, collections of different objects.
---

## Building a matrix {#building-a-matrix}
R fills by columns; `byrow` asks to proceed by rows.

```esempio
# Builds a matrix, that is a table of numbers with rows and columns.

# matrix() arranges the numbers from 1 to 6 on two rows, filling one column after the other.
matrix(1:6, nrow = 2)
# byrow = TRUE fills one row after the other instead.
m <- matrix(1:6, nrow = 2, byrow = TRUE)
# Shows the matrix.
m
# t() swaps rows and columns, dim() says how many there are: now three rows and two columns.
dim(t(m))
```
```uscita
     [,1] [,2] [,3]
[1,]    1    3    5
[2,]    2    4    6
     [,1] [,2] [,3]
[1,]    1    2    3
[2,]    4    5    6
[1] 3 2
```

## Products {#products}
`*` multiplies element by element, `%*%` rows by columns.

```esempio
# Shows two different ways of multiplying matrices.

# Creates the first matrix, two rows by two columns.
a <- matrix(c(1, 3, 2, 4), 2)
# Creates the second matrix: it swaps the columns of the one before it.
b <- matrix(c(0, 1, 1, 0), 2)
# The sign * multiplies every element by the one in the same position.
a * b
# The sign %*% makes the matrix product, rows by columns.
a %*% b
```
```uscita
     [,1] [,2]
[1,]    0    2
[2,]    3    0
     [,1] [,2]
[1,]    2    1
[2,]    4    3
```

## Linear system {#linear-system}
2x + y = 5 e x − 3y = −8.

```esempio
# Solves a system of two equations: 2x + y = 5 and x − 3y = −8.

# Writes the coefficients in a matrix, one column for every unknown.
coefficients <- matrix(c(2, 1, 1, -3), 2)
# solve() finds x and y; the second argument contains the terms on the right of the equals sign.
solve(coefficients, c(5, -8))
# det() computes the determinant: it is different from zero, so there is a single solution.
det(coefficients)
```
```uscita
[1] 1 3
[1] -7
```

## Least squares with matrices {#least-squares-with-matrices}
The matrix formula gives the same coefficients as `lm`.

```esempio
# Computes the regression line with matrices and compares it with that of lm.

# cbind() puts a column of ones beside the column of the weights.
x <- cbind(1, mtcars$wt)
# Takes the column of the fuel consumption.
y <- mtcars$mpg
# Applies the least squares formula: t() is the transpose, solve() solves the system.
estimate <- solve(t(x) %*% x, t(x) %*% y)
# drop() turns the matrix with one column into a vector; then it rounds.
round(drop(estimate), 4)
# lm() does the same calculation by itself: the two numbers match.
round(unname(coef(lm(mpg ~ wt, mtcars))), 4)
```
```uscita
[1] 37.2851 -5.3445
[1] 37.2851 -5.3445
```

## Eigenvalues {#eigenvalues}
Along the eigenvectors the matrix only stretches or shortens.

```esempio
# Finds the directions that a matrix only stretches, the eigenvectors, and by how much, the eigenvalues.

# Creates a symmetric matrix.
s <- matrix(c(2, 1, 1, 2), 2)
# eigen() computes everything; $values takes the eigenvalues, here 3 and 1.
eigen(s)$values
# $vectors takes the eigenvectors, one per column.
round(eigen(s)$vectors, 3)
```
```uscita
[1] 3 1
      [,1]   [,2]
[1,] 0.707 -0.707
[2,] 0.707  0.707
```

## Markov chain {#markov-chain}
Tomorrow’s probabilities are obtained by multiplying today’s by the matrix; after many days they no longer depend on the start.

```esempio
# Predicts the weather thirty days from now knowing how likely it is to go from sun to rain and back.

# Every row says what can happen tomorrow: after sun, sun again with probability 0.8.
p <- matrix(c(0.8, 0.2, 0.4, 0.6), 2, byrow = TRUE,
            # dimnames names the rows and the columns.
            dimnames = list(c("sun", "rain"), c("sun", "rain")))
# Today it rains: the probability of rain is 1.
state <- c(sun = 0, rain = 1)
# Repeats thirty times: multiplies the state by the matrix and obtains that of the next day.
for (day in 1:30) state <- drop(state %*% p)
# Shows the final probabilities: about two days of sun out of three.
round(state, 3)
```
```uscita
  sun  rain
0.667 0.333
```

## Lists {#lists}
A list contains objects of different type and length.

```esempio
# Gathers in a list pieces of information of different types about a person. A vector contains values
# of the same type, a list can contain anything.

# list() creates the list with a text, a vector of grades and a true value.
student <- list(name = "Ada", grades = c(28, 30), active = TRUE)
# The sign $ takes an element by name.
student$name
# The element grades is a vector: its mean can be computed.
mean(student$grades)
# The double square brackets with a new name add an element.
student[["course"]] <- "Physics"
# names() lists the names of the elements, which are now four.
names(student)
```
```uscita
[1] "Ada"
[1] 29
[1] "name"   "grades" "active" "course"
```

## List of results {#list-of-results}
A model for every group, then a single value from each one.

```esempio
# Computes a regression line for every group of cars and compares the slopes.

# split() divides the table by cylinders; lapply() computes a model for every part and gathers them in a list.
models <- lapply(split(mtcars, mtcars$cyl), function(d) lm(mpg ~ wt, data = d))
# sapply() takes from every model the slope, that is the coefficient of wt.
round(sapply(models, function(m) coef(m)["wt"]), 2)
```
```uscita
 4.wt  6.wt  8.wt 
-5.65 -2.78 -2.19 
```

## Image as a matrix {#image-as-a-matrix}
A grayscale image is a matrix; turning it upside down means inverting the order of the rows.

```esempio
# Draws a letter F starting from a table of zeros and ones.

# rbind() puts one row under the other: 1 is a black point, 0 a white point.
letter <- rbind(c(1, 1, 1), c(1, 0, 0), c(1, 1, 0), c(1, 0, 0))
# image() draws the table. It turns the rows upside down because the drawing starts from the bottom.
image(t(letter[4:1, ]), col = c("white", "black"), axes = FALSE, asp = 4 / 3, main = "F")
# Adding the ones counts the black points.
sum(letter)
```
```uscita
[1] 7
```
