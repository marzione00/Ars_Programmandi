---
titolo: Computer and secure code
obiettivo: Bits, precision, copies, times and checks on the data received.
---

## Decimals and comparisons {#decimals-and-comparisons}
`==` between numbers with decimals is misleading; `all.equal` allows a small tolerance.

```esempio
# Shows why two calculations that are equal on paper can be different for the computer. Numbers with
# decimals are kept in base 2, and 0.1 in base 2 has no finite form.

# Compares 0.1 + 0.2 with 0.3: the answer is false, because of a tiny difference.
0.1 + 0.2 == 0.3
# all.equal() accepts a small difference: it is the right comparison for decimals.
isTRUE(all.equal(0.1 + 0.2, 0.3))
# Asks for twenty digits: they show the number that the computer really keeps in place of 0.1.
print(0.1, digits = 20)
```
```uscita
[1] FALSE
[1] TRUE
[1] 0.10000000000000000555
```

## Integers and overflow {#integers-and-overflow}
An integer has 32 bits: beyond the maximum the result becomes `NA` and R gives a warning.

```esempio
# Shows what happens when an integer becomes too large.

# It is the largest integer that R can keep in 32 bits.
.Machine$integer.max
# Adding 1 written without L produces a number with decimals, which can be larger.
.Machine$integer.max + 1
# The L marks an integer: the sum of two integers is an integer.
class(5L + 1L)
# An integer plus a number with decimals gives a number with decimals, called numeric.
class(5L + 1)
```
```uscita
[1] 2147483647
[1] 2147483648
[1] "integer"
[1] "numeric"
```

## Operations on bits {#operations-on-bits}
Every operation compares the binary digits in the same position.

```esempio
# Compares two numbers bit by bit. In base 2, 12 is written 1100 and 10 is written 1010.

# AND: keeps the bits that are 1 in both, 1000, that is 8.
bitwAnd(12L, 10L)
# OR: keeps the bits that are 1 in at least one, 1110, that is 14.
bitwOr(12L, 10L)
# XOR: keeps the bits that differ between the two, 0110, that is 6.
bitwXor(12L, 10L)
# intToBits() gives the bits of 12; it takes the first eight and reverses them to read them as they are written.
rev(as.integer(intToBits(12))[1:8])
```
```uscita
[1] 8
[1] 14
[1] 6
[1] 0 0 0 0 1 1 0 0
```

## Number bases {#number-bases}
From base 16 or 2 to base 10, and back.

```esempio
# Converts the same number, 2026, between base 16, base 2 and base 10.

# strtoi() reads the text as a number in base 16, which also uses the letters from A to F.
strtoi("7EA", base = 16)
# Reads another text in base 2, made of zeros and ones.
strtoi("11111101010", base = 2)
# as.hexmode() goes the other way: it writes 2026 in base 16.
format(as.hexmode(2026))
```
```uscita
[1] 2026
[1] 2026
[1] "7ea"
```

## The copy happens when it is needed {#the-copy-happens-when-it-is-needed}
Two names refer to the same vector until one of them changes it.

```esempio vista="perche"
# Shows what happens when a vector is assigned to a second name and then changed.

# Creates a vector and calls it a.
a <- c(1, 2, 3)
# Gives the same vector a second name, b: for now it copies nothing.
b <- a
# Changes the first element of b: now R makes a copy and changes that one.
b[1] <- 99
# a still contains the initial values.
a
# b contains the changed value.
b
```
```uscita
[1] 1 2 3
[1] 99  2  3
```

## Vectors against loops {#vectors-against-loops}
The two forms give the same result; the vector one runs the loop in code already translated.

```esempio
# Computes the sum of the squares in two ways and compares the times.

# Prepares two hundred thousand numbers.
x <- as.numeric(1:200000)
# A function that adds one element at a time with a loop.
with_loop <- function(v) { s <- 0; for (e in v) s <- s + e^2; s }
# Checks that the two ways give the same result.
with_loop(x) == sum(x^2)
# Measures the time of twenty runs with the loop; elapsed is the time that has passed.
loop_time <- system.time(for (k in 1:20) with_loop(x))["elapsed"]
# Measures the time of twenty runs with the calculation on the whole vector.
vector_time <- system.time(for (k in 1:20) sum(x^2))["elapsed"]
# Answers true if the loop took longer.
unname(loop_time > vector_time)
```
```uscita
[1] TRUE
[1] TRUE
```

## Reading a number written by others {#reading-a-number-written-by-others}
Only what has the expected form is accepted; `eval(parse(...))` would run any command.

```esempio
# Turns into a number a text written by someone else, accepting only what has the form of a number.

# Creates the function, which receives a text.
to_number <- function(text) {
  # Checks the form: an optional sign, up to nine digits, an optional decimal part. If it does not match, returns NA.
  if (!grepl("^-?[0-9]{1,9}([.,][0-9]{1,6})?$", text)) return(NA_real_)
  # Replaces the comma with the point and converts.
  as.numeric(sub(",", ".", text))
}
# Tries three texts: two numbers and a command. The command is refused, without being run.
sapply(c("12,5", "-3", "unlink('data')"), to_number)
```
```uscita
          12,5             -3 unlink('data')
          12.5           -3.0             NA
```

## Formulas in the cells {#formulas-in-the-cells}
A spreadsheet runs a cell that begins with `=`. Before writing a CSV meant for others, put an apostrophe in front.

```esempio
# Prepares some comments for a CSV file so that a spreadsheet does not take them for formulas.

# If the text begins with =, +, @ or −, puts an apostrophe in front; otherwise leaves it as it is.
make_harmless <- function(x) ifelse(grepl("^[=+@-]", x), paste0("'", x), x)
# Creates three comments: two begin with a dangerous sign.
comments <- c("excellent", "=1+1", "-5 days")
# Shows the comments made harmless.
make_harmless(comments)
```
```uscita
[1] "excellent" "'=1+1"     "'-5 days"
```

## Anonymous data {#anonymous-data}
Removing the name is not enough: a rare combination of age and town can point to a single person.

```esempio
# Checks whether a table without names still makes it possible to recognize someone.

# Creates the table with the age and town of four people.
people <- data.frame(age = c(34, 34, 71, 34), town = c("Milan", "Milan", "Ollolai", "Milan"))
# Joins age and town in a text and counts how many people have the same combination.
groups <- table(paste(people$age, people$town))
# Shows the counts.
groups
# Lists the combinations that appear only once: they point to a precise person.
names(groups)[groups < 2]
```
```uscita
  34 Milan 71 Ollolai
         3          1
[1] "71 Ollolai"
```
