---
titolo: Functions and control
obiettivo: Writing functions, choosing, repeating, handling errors.
---

## A function of your own {#a-function-of-your-own}
The last value computed is the result.

```esempio
# Creates a function that computes the body mass index: the weight in kilos divided by the height in meters squared.

# function() creates the function; the names of the data it receives are between parentheses.
bmi <- function(weight, height) {
  # Does the calculation and rounds it to one decimal. The sign ^ is the power. The last value is the result.
  round(weight / height^2, 1)
}
# Calls the function with a weight and a height.
bmi(70, 1.75)
# The same function accepts whole vectors: it computes the index of two people together.
bmi(c(60, 82), c(1.62, 1.8))
```
```uscita
[1] 22.9
[1] 22.9 25.3
```

## Arguments with a default value {#arguments-with-a-default-value}
Arguments can be given by name, in any order.

```esempio
# Computes the final price of an object. Discount and tax have a value ready, which can be changed.

# discount = 0 and vat = 22 are the values used when the call gives no others.
final_price <- function(price, discount = 0, vat = 22) {
  # Takes away the discount and adds the tax, both written as percentages.
  price * (1 - discount / 100) * (1 + vat / 100)
}
# Gives only the price: the discount stays 0 and the tax 22.
final_price(100)
# Gives the other two by name: this way the order does not matter.
final_price(100, vat = 10, discount = 20)
```
```uscita
[1] 122
[1] 88
```

## Deciding {#deciding}
`if` looks at a single condition, `ifelse` acts on a whole vector.

```esempio
# Decides whether a grade is sufficient, first for a single grade and then for three.

# Gives grade the value 17.
grade <- 17
# if looks at the condition: if it is true it gives the first text, otherwise the one after else.
if (grade >= 18) "passed" else "to be repeated"
# Creates a vector with three grades.
grades <- c(28, 17, 30)
# ifelse() decides for every element of the vector and gives three answers.
ifelse(grades >= 18, "passed", "to be repeated")
```
```uscita
[1] "to be repeated"
[1] "passed"         "to be repeated" "passed"
```

## The for loop {#the-for-loop}
The result goes into a vector that is already prepared: adding one element at a time would force R to copy it at every iteration.

```esempio
# Computes the first twelve Fibonacci numbers: each one is the sum of the two before it.

# numeric(12) prepares a vector of twelve zeros, to be filled.
fib <- numeric(12)
# The first two numbers are 1.
fib[1:2] <- 1
# Repeats the line between braces with i equal to 3, then 4, and so on up to 12.
for (i in 3:12) {
  # Puts in position i the sum of the two numbers before it.
  fib[i] <- fib[i - 1] + fib[i - 2]
}
# Shows the complete vector.
fib
```
```uscita
 [1]   1   1   2   3   5   8  13  21  34  55  89 144
```

## The while loop {#the-while-loop}
The number of iterations depends on the calculation.

```esempio
# Counts in how many years a sum doubles if it grows by 4 percent a year.

# The initial capital is 1000.
capital <- 1000
# The count of the years starts from zero.
years <- 0
# Repeats the lines between braces as long as the capital stays below 2000.
while (capital < 2000) {
  # Increases the capital by 4 percent: multiplying by 1.04 is the same as adding that share.
  capital <- capital * 1.04
  # Counts one more year.
  years <- years + 1
}
# cat() writes texts and numbers one after the other; "\n" starts a new line.
cat("After", years, "years:", round(capital, 2), "euros\n")
```
```uscita
After 18 years: 2025.82 euros
```

## The apply family {#the-apply-family}
`sapply` simplifies the result, `lapply` returns a list, `apply` works by rows or by columns.

```esempio
# Applies a function to many elements without writing a loop.

# sapply() computes the square root, sqrt, of every number and gives a vector.
sapply(c(4, 9, 16), sqrt)
# lapply() adds up every element of a list and gives a list, with the same names.
lapply(list(a = 1:3, b = 4:6), sum)
# matrix() arranges the numbers from 1 to 6 in two rows; apply(…, 1, sum) adds up every row. With 2 it would add up the columns.
apply(matrix(1:6, nrow = 2), 1, sum)
```
```uscita
[1] 2 3 4
$a
[1] 6

$b
[1] 15

[1]  9 12
```

## Choosing among many cases {#choosing-among-many-cases}
`switch` compares a text with the names of the arguments; the last one, without a name, holds for all the others.

```esempio
# Computes the area of a shape chosen by name.

# The function receives the name of the shape and two sizes; if the second one is missing, b is equal to a.
area <- function(shape, a, b = a) {
  # switch() compares the name with those listed and uses the corresponding formula.
  switch(shape,
    # For the circle: pi times the radius squared.
    circle = pi * a^2,
    # For the rectangle: base times height.
    rectangle = a * b,
    # For the triangle: base times height divided by two.
    triangle = a * b / 2,
    # The last entry has no name: it holds for all the other cases, and stop() stops the function with a message.
    stop("unknown shape: ", shape)
  )
}
# Asks for the area of a rectangle with sides 3 and 4.
area("rectangle", 3, 4)
# Asks for the area of a circle with radius 1.
area("circle", 1)
```
```uscita
[1] 12
[1] 3.141593
```

## Handling an error {#handling-an-error}
`tryCatch` replaces the error with a value of our choice.

```esempio
# Computes a logarithm without stopping when the data are not suitable.

# Creates a function that receives x.
logarithm <- function(x) {
  # tryCatch() tries to run the first expression and says what to do if something goes wrong.
  tryCatch(
    # It is the calculation to try: the logarithm of x.
    log(x),
    # In case of an error it writes the message and returns NA, that is no value.
    error = function(e) { cat("Error:", conditionMessage(e), "\n"); NA },
    # In case of a warning it does the same. The logarithm of a negative number produces a warning.
    warning = function(w) { cat("Warning:", conditionMessage(w), "\n"); NA }
  )
}
# A positive number: the calculation succeeds.
logarithm(10)
# A negative number: the warning is triggered.
logarithm(-1)
# A text: the error is triggered, and the program goes on all the same.
logarithm("ten")
```
```uscita
[1] 2.302585
Warning: NaNs produced
[1] NA
Error: non-numeric argument to mathematical function
[1] NA
```

## Checking the arguments {#checking-the-arguments}
`stopifnot` stops the function before a wrong piece of data produces a believable result.

```esempio
# Computes a weighted mean, for example of grades by credits, and refuses wrong data.

# The function receives the values and their weights.
weighted_mean <- function(x, weights) {
  # stopifnot() stops everything if a condition is false: x must contain numbers, the weights must be as many and never negative.
  stopifnot(is.numeric(x), length(x) == length(weights), all(weights >= 0))
  # Multiplies every value by its weight, adds them up and divides by the sum of the weights.
  sum(x * weights) / sum(weights)
}
# A correct call: three grades and three weights.
weighted_mean(c(28, 30, 24), c(6, 9, 12))
# A wrong call, with two grades and one weight. try() prevents the error from stopping the program.
try(weighted_mean(c(28, 30), 1), silent = TRUE)
# The program gets this far and says so.
cat("the second call was refused\n")
```
```uscita
[1] 26.88889
the second call was refused
```

## Recursion {#recursion}
The function calls itself with a smaller number.

```esempio
# Computes the factorial, that is the product of all the numbers from 1 to n, with a function, fact, that calls itself.

# Creates the function, which receives the number n.
fact <- function(n) {
  # When n is 1 or less the result is 1: it is the case where the chain stops.
  if (n <= 1) return(1)
  # Otherwise multiplies n by the factorial of the previous number, which it computes by calling itself again.
  n * fact(n - 1)
}
# Applies the function to the numbers from 0 to 7.
sapply(0:7, fact)
# Compares the result with factorial(), the function already present in R.
fact(5) == factorial(5)
```
```uscita
[1]    1    1    2    6   24  120  720 5040
[1] TRUE
```

## Functions that create functions {#functions-that-create-functions}
The function that is returned remembers the exponent it was created with.

```esempio
# Creates a function that builds others: one for squares, one for cubes.

# power receives an exponent.
power <- function(exponent) {
  # Returns a new function, which raises x to that exponent and remembers it.
  function(x) x^exponent
}
# Builds the function that raises to the second power.
square <- power(2)
# Builds the function that raises to the third power.
cube <- power(3)
# Uses the first one on the numbers from 1 to 5.
square(1:5)
# Uses the second one on the same numbers.
cube(1:5)
```
```uscita
[1]  1  4  9 16 25
[1]   1   8  27  64 125
```

## The pipe {#the-pipe}
`|>` passes the result on the left to the function on the right: the steps are read in the order in which they happen.

```esempio
# Computes the average fuel consumption of four-cylinder cars by number of gears. The sign |> passes
# what is on its left to the function that follows: the steps are read from top to bottom.

# Starts from the table mtcars, already present in R.
mtcars |>
  # Keeps the cars with four cylinders. Two equals signs make a comparison.
  subset(cyl == 4) |>
  # with() makes it possible to write the names of the columns by themselves; tapply() computes the mean of mpg for every value of gear.
  with(tapply(mpg, gear, mean)) |>
  # Rounds the results to one decimal digit.
  round(1)
```
```uscita
   3    4    5 
21.5 26.9 28.2 
```
