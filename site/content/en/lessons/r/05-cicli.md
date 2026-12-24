---
titolo: Repeating
obiettivo: Using for and while, and recognizing when a loop is not needed.
---
`for` repeats a block, assigning to a variable, one after the other, the elements of a vector.

```esempio
# Writes the multiplication table of 7.

# i is 1, then 2, and so on up to 5.
for (i in 1:5) {
  # The block between curly brackets is executed once for every value.
  cat(i, "times 7 is", i * 7, "\n")
}
```
```uscita
1 times 7 is 7
2 times 7 is 14
3 times 7 is 21
4 times 7 is 28
5 times 7 is 35
```

The vector can contain anything, texts included.

```esempio
# Greets three people and counts how many letters each name has.

# name takes the three texts one at a time.
for (name in c("Ada", "Alan", "Grace")) {
  # nchar() counts the characters.
  cat("Hello", name, "-", nchar(name), "letters\n")
}
```
```uscita
Hello Ada - 3 letters
Hello Alan - 4 letters
Hello Grace - 5 letters
```

## Accumulating

To build a result one step at a time, start from an initial value and update it at every pass.

```esempio
# Adds the squares of the numbers from 1 to 10, first with a loop and then without.

# The sum starts from zero.
total <- 0
# At every pass adds the square of n.
for (n in 1:10) {
  # Adds the square of the number to the sum.
  total <- total + n^2
}
# Shows the total.
total
# The same calculation on the whole vector, in one line.
sum((1:10)^2)
```
```uscita
[1] 385
[1] 385
```

The two forms give the same result. In R the second one is preferable when it exists: it is shorter and faster, because the loop is executed inside the function, in code already translated for the processor. A loop is still necessary when every step depends on the previous one.

## When every step depends on the previous one

```esempio
# Computes the first ten Fibonacci numbers: each one is the sum of the two before it.

# Prepares a vector of ten zeros: filling it costs less than making it longer at every pass.
fib <- numeric(10)
# The first two values are known.
fib[1:2] <- 1
# The others are computed from the third on.
for (k in 3:10) {
  # Every number is the sum of the two before it.
  fib[k] <- fib[k - 1] + fib[k - 2]
}
# Shows the complete vector.
fib
```
```uscita
 [1]  1  1  2  3  5  8 13 21 34 55
```

## Repeating as long as needed

`while` repeats as long as the condition is true. It is used when the number of passes is not known in advance.

```esempio
# Counts how many days it takes for a leaf of algae that doubles every day to go beyond 1000 square centimeters.

# The initial surface and the count of the days.
surface <- 3
# The count of the days starts from zero.
days <- 0
# Goes on as long as the surface does not go beyond 1000.
while (surface <= 1000) {
  # One day: the surface doubles and the count increases.
  surface <- surface * 2
  # A day has passed.
  days <- days + 1
}
# Writes the result.
cat(days, "days,", surface, "cm²\n")
```
```uscita
9 days, 1536 cm²
```

If the condition never becomes false the program does not end: the Stop button interrupts it. `break` leaves a loop, `next` goes to the next pass.

## Esercizio: The balance that does not go down {#saldo}
The program reads a line of transactions of an account that starts from 100. Apply the transactions one at a time and skip those that would take the balance below zero. At the end write the balance.

```inizio
movements <- scan(text = readline(), quiet = TRUE)
balance <- 100
```
```soluzione
# Reads the transactions: negative numbers are expenses.
movements <- scan(text = readline(), quiet = TRUE)
balance <- 100
for (m in movements) {
  # An expense that is too large is not applied.
  if (balance + m < 0) next
  balance <- balance + m
}
cat(balance, "\n")
```
```sbagliata
movements <- scan(text = readline(), quiet = TRUE)
balance <- 100
balance <- balance + sum(movements)
cat(balance, "\n")
```
```sbagliata
movements <- scan(text = readline(), quiet = TRUE)
balance <- 100
for (m in movements) {
  if (balance + m < 0) break
  balance <- balance + m
}
cat(balance, "\n")
```
```prova ingresso="-30 -50 20\n"
40
```
```prova nome="An expense that is too large is skipped, those after it are not." ingresso="-150 -60 10\n"
50
```
```prova nome="The balance can reach zero." ingresso="-100 -1\n"
0
```
```suggerimento
Here the loop is really needed: every decision depends on the balance obtained so far.
```
```suggerimento
`next` jumps to the next transaction without running the rest of the block.
```

## Esercizio: How many divisions {#divisioni}
The program reads a positive integer. Count how many times it can be divided by 2 and still give an integer, and write the count.

```inizio
n <- as.numeric(readline())
times <- 0
```
```soluzione
# Reads the number.
n <- as.numeric(readline())
times <- 0
# As long as the remainder is zero the division is exact.
while (n %% 2 == 0) {
  n <- n / 2
  times <- times + 1
}
cat(times, "\n")
```
```sbagliata
n <- as.numeric(readline())
times <- 0
while (n > 1) {
  n <- n / 2
  times <- times + 1
}
cat(times, "\n")
```
```prova ingresso="40\n"
3
```
```prova nome="An odd number." ingresso="7\n"
0
```
```prova nome="A power of 2." ingresso="64\n"
6
```
```suggerimento
The division is exact when `n %% 2` is zero.
```
```suggerimento
The number of passes depends on `n`: `while` is needed.
```
