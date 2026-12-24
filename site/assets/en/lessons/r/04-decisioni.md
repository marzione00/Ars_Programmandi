---
titolo: Making decisions
obiettivo: Choosing among several cases with if, else and ifelse.
---
`if` runs a block only when the condition between parentheses is true. `else` says what to do in the other cases. The curly brackets enclose the instructions of each block.

```esempio
# Decides whether a grade is a pass and how much is missing.

# The grade to examine.
grade <- 16
# The condition is true if the grade is at least 18.
if (grade >= 18) {
  # This part is executed only if the condition is true.
  cat("passed\n")
} else {
  # This one only if it is false.
  cat("to repeat\n")
  # The second block runs if the condition is false.
  cat("missing", 18 - grade, "points\n")
}
```
```uscita
to repeat
missing 2 points
```

`else` goes on the same line as the curly bracket that closes the first block. On a line of its own R reports it as an error, because it considers the `if` already finished.

The comparisons are `==` equal, `!=` different, `<`, `>`, `<=`, `>=`. A single `=` assigns a value and does not compare.

## More than two cases

```esempio
# Turns a score into a verdict by trying the conditions from the highest one.

# The score.
points <- 74
# The first true condition decides, the others are not looked at.
if (points >= 90) {
  # The highest verdict.
  verdict <- "excellent"
# “Otherwise, if”: it is checked only when the first condition is false.
} else if (points >= 70) {
  # Here it is already known that the points are less than 90.
  verdict <- "good"
# Another check, if the second one is false too.
} else if (points >= 60) {
  # The third verdict.
  verdict <- "sufficient"
} else {
  # The last case gathers all the other scores.
  verdict <- "fail"
}
# Writes the chosen verdict.
verdict
```
```uscita
[1] "good"
```

## Joining conditions

`&&` means “and”, `||` means “or”, `!` inverts a condition.

```esempio
# Checks whether a date has a possible month and day.

# The day and the month to check.
day <- 31
# A month that does not exist.
month <- 13
# All four conditions must be true.
if (day >= 1 && day <= 31 && month >= 1 && month <= 12) {
  # Written if the date is possible.
  cat("possible\n")
} else {
  # Written in the other cases: here.
  cat("impossible\n")
}
```
```uscita
impossible
```

## Deciding for a whole vector

`if` looks at a single value. For a vector there is `ifelse`, which decides element by element and returns a vector.

```esempio
# Assigns a label to every temperature.

# The temperatures of five days.
degrees <- c(12, 31, 25, 8, 34)
# Where the condition is true it puts the first text, elsewhere the second.
ifelse(degrees > 30, "hot", "normal")
# With cut() there can be more than two intervals.
as.character(cut(degrees, breaks = c(-Inf, 10, 30, Inf), labels = c("cold", "normal", "hot")))
```
```uscita
[1] "normal" "hot"    "normal" "normal" "hot"
[1] "normal" "hot"    "normal" "cold"   "hot"
```

Using `if` with a vector of several elements produces the error `the condition has length > 1`.

## Esercizio: The ticket {#biglietto}
The program reads an age and writes the price of the ticket: 0 up to 5 years included, 6 up to 17 included, 12 from 18 to 64, 8 from 65 up. Write only the number, with `cat`.

```inizio
age <- as.numeric(readline())
```
```soluzione
# Reads the age.
age <- as.numeric(readline())
# Tries the limits from the lowest.
if (age <= 5) {
  price <- 0
} else if (age <= 17) {
  price <- 6
} else if (age <= 64) {
  price <- 12
} else {
  price <- 8
}
cat(price, "\n")
```
```sbagliata
age <- as.numeric(readline())
if (age < 5) {
  price <- 0
} else if (age < 17) {
  price <- 6
} else if (age < 64) {
  price <- 12
} else {
  price <- 8
}
cat(price, "\n")
```
```prova ingresso="30\n"
12
```
```prova nome="A boundary: 5 years included." ingresso="5\n"
0
```
```prova nome="A boundary: 17 years included." ingresso="17\n"
6
```
```prova nome="From 65 up." ingresso="65\n"
8
```
```suggerimento
Write the conditions from the lowest limit: each one can rely on the fact that the previous ones were false.
```
```suggerimento
“Included” means that the comparison is `<=`.
```

## Esercizio: Even and odd {#pari}
The program reads a line of integers. Write on one line, for each of them, `even` or `odd`, separated by spaces. No loop is needed.

```inizio
n <- scan(text = readline(), quiet = TRUE)
```
```soluzione
# Reads the numbers.
n <- scan(text = readline(), quiet = TRUE)
# The remainder of the division by 2 is zero in even numbers.
cat(ifelse(n %% 2 == 0, "even", "odd"), "\n")
```
```sbagliata
n <- scan(text = readline(), quiet = TRUE)
cat(ifelse(n %% 2 == 0, "odd", "even"), "\n")
```
```prova ingresso="4 7 10 3\n"
even odd even odd
```
```prova nome="Zero is even." ingresso="0 -5\n"
even odd
```
```suggerimento
The remainder of the division is written `%%`.
```
```suggerimento
`ifelse(condition, "even", "odd")` decides for all the elements together.
```
