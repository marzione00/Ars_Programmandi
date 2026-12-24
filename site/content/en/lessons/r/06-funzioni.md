---
titolo: Functions
obiettivo: Giving a name to a calculation and using it again, on its own or on many data.
---
When the same calculation is needed several times it is better to make a function of it. `function` lists between parentheses the data it receives; the curly brackets enclose the instructions; the last value computed is the result.

```esempio
# Creates a function that computes the price after a discount and uses it twice.

# The function is called discounted and receives two values.
discounted <- function(price, percent) {
  # This is the last value computed, so it is the result.
  price * (1 - percent / 100)
}
# A call with a single price.
discounted(80, 25)
# The same function accepts a whole vector of prices.
discounted(c(80, 120, 45), 10)
```
```uscita
[1] 60
[1]  72.0 108.0  40.5
```

Defining a function does not run it: its code works only when somebody calls it.

## Default values

An argument written with `=` has a ready-made value, which the call can leave out or change by giving it by name.

```esempio
# Computes how much a sum yields in some years, with a predefined rate.

# If the call says nothing else, the rate is 3 and the years are 1.
efficiency <- function(capital, rate = 3, years = 1) {
  # Every year the capital is multiplied by 1 plus the rate.
  final <- capital * (1 + rate / 100)^years
  # Rounds to cents: it is the returned value.
  round(final, 2)
}
# Uses both predefined values.
efficiency(1000)
# Changes only the years, by name.
efficiency(1000, years = 10)
```
```uscita
[1] 1030
[1] 1343.92
```

The names created inside the function, such as `final`, disappear when it ends. They do not change equal names that are outside.

## Leaving early and refusing a piece of data

`return` returns a value at once. `stop` stops the function with a message: it is the right choice when the data received make no sense.

```esempio
# Computes an average speed and refuses impossible times.

# The function receives kilometers and hours.
speed <- function(km, hours) {
  # Without any movement the answer is ready: it leaves at once.
  if (km == 0) return(0)
  # A zero or negative time is a mistake of the caller.
  if (hours <= 0) stop("the time must be positive")
  # The last line is the returned value.
  km / hours
}
# A correct call.
speed(150, 2.5)
# tryCatch() catches the error and writes its message, so the program goes on.
tryCatch(speed(10, 0), error = function(e) cat("Refused:", conditionMessage(e), "\n"))
```
```uscita
[1] 60
Refused: the time must be positive
```

## Applying a function to many elements

`sapply` calls a function on every element of a vector and gathers the results. It is needed when the function works on one value at a time.

```esempio
# Counts the divisors of some numbers.

# n %% (1:n) gives all the remainders together; those equal to zero show the divisors.
divisors <- function(n) sum(n %% (1:n) == 0)
# Applies it to every number from 1 to 12.
how_many <- sapply(1:12, divisors)
# Outside the function the name still has the same value as before.
how_many
# A prime number has exactly two divisors.
which(how_many == 2)
```
```uscita
 [1] 1 2 2 3 2 4 2 4 3 4 2 6
[1]  2  3  5  7 11
```

## Esercizio: The daily range {#escursione}
Complete the function `daily_range`: it receives a vector of temperatures and returns the difference between the highest and the lowest.

```inizio
daily_range <- function(degrees) {
  
}
```
```soluzione
# Returns the difference between the highest value and the lowest.
daily_range <- function(degrees) {
  max(degrees) - min(degrees)
}
```
```sbagliata
daily_range <- function(degrees) {
  cat(max(degrees) - min(degrees), "\n")
}
```
```sbagliata
daily_range <- function(degrees) {
  degrees[length(degrees)] - degrees[1]
}
```
```verifica nome="Three temperatures." uscita="returns 16"
source("program.R")
result <- daily_range(c(12, 25, 9))
cat("returns", result, "\n")
```
```verifica nome="Negative values." uscita="returns 13"
source("program.R")
result <- daily_range(c(-8, 5, 0))
cat("returns", result, "\n")
```
```suggerimento
`max` and `min` find the ends of a vector.
```
```suggerimento
The function must return the number: it is enough for it to be the last value computed, without `cat`.
```

## Esercizio: The check code {#controllo}
Write a function `valid` that receives an integer and returns `TRUE` if the sum of its digits is divisible by 10, otherwise `FALSE`. The digits are obtained with `as.numeric(strsplit(as.character(n), "")[[1]])`.

```inizio
valid <- function(n) {
  digits <- as.numeric(strsplit(as.character(n), "")[[1]])
  
}
```
```soluzione
# Divides the number into digits, adds them and looks at the remainder of the division by 10.
valid <- function(n) {
  digits <- as.numeric(strsplit(as.character(n), "")[[1]])
  sum(digits) %% 10 == 0
}
```
```sbagliata
valid <- function(n) {
  digits <- as.numeric(strsplit(as.character(n), "")[[1]])
  sum(digits) == 10
}
```
```verifica nome="7 + 3 = 10." uscita="TRUE\n"
source("program.R")
cat(valid(73), "\n")
```
```verifica nome="9 + 9 + 2 = 20." uscita="TRUE\n"
source("program.R")
cat(valid(992), "\n")
```
```verifica nome="1 + 2 + 3 = 6." uscita="FALSE\n"
source("program.R")
cat(valid(123), "\n")
```
```suggerimento
`sum(digits) %% 10` is the remainder of the division by 10.
```
```suggerimento
A comparison is already `TRUE` or `FALSE`: `if` is not needed.
```
