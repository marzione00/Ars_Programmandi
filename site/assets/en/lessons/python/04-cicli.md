---
titolo: Repeating
obiettivo: Using for and while, accumulating a result.
---
A loop runs the same block several times. When the number of repetitions is known, `for` is used with `range`: at every pass the variable of the loop takes the next value.

```esempio
# Writes the squares of the numbers from 1 to 5.

# range(1, 6) gives the numbers from 1 to 5: the last one is excluded. At every pass i is one of them.
for i in range(1, 6):
    # The indented line is repeated at every pass.
    print(i, "squared is", i * i)
```
```uscita
1 squared is 1
2 squared is 4
3 squared is 9
4 squared is 16
5 squared is 25
```

`range(1, 6)` produces the numbers from 1 to 5: the first end is included, the second is excluded. With a single argument it starts from zero, and a third argument gives the step.

## Accumulating

To get a single result from many values, prepare a variable before the loop and update it at every pass.

```esempio
# Adds the numbers from 1 to 100.

# The sum starts from zero, before the loop.
total = 0
# Takes the numbers from 1 to 100 one by one.
for i in range(1, 101):
    # Adds the number to the previous sum.
    total = total + i
# Outside the loop: writes the result only once.
print(total)
```
```uscita
5050
```

The form `total += i` is equivalent and shorter.

## Repeating as long as needed

`while` repeats the block as long as the condition stays true. It is the right choice when the number of passes depends on the data. Here a number is divided by two as long as possible:

```esempio
# Divides a number by 2 as long as it can and counts the divisions.

# The starting number.
n = 96
# The counter of the divisions.
steps = 0
# while repeats as long as the condition is true: % gives the remainder, which is zero if n is even.
while n % 2 == 0:
    # // divides and keeps only the integer part.
    n = n // 2
    # += adds 1 to the counter.
    steps += 1
# Writes what is left and how many divisions were needed.
print(f"{n} is left after {steps} divisions")
```
```uscita
3 is left after 5 divisions
```

Inside the block something must happen that sooner or later makes the condition false. Otherwise the loop never ends, and the **Stop** button interrupts the program.

## Leaving early

`break` leaves the loop. The following program looks for the smallest divisor of a number greater than 1:

```esempio
# Looks for the smallest divisor of a number, excluding 1.

# The number to examine.
n = 91
# Tries the divisors from 2 up to the number itself.
for d in range(2, n + 1):
    # A remainder equal to zero means that d divides n.
    if n % d == 0:
        # Writes it.
        print("The first divisor is", d)
        # break interrupts the loop: there is no need to look any further.
        break
```
```uscita
The first divisor is 7
```

## Esercizio: Multiplication table {#tabellina}
Read an integer and print its multiplication table from 1 to 10, one line per product, in this format: `7 x 1 = 7`.

```inizio
n = int(input())
```
```soluzione
n = int(input())
for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")
```
```sbagliata
n = int(input())
for i in range(1, 10):
    print(f"{n} x {i} = {n * i}")
```
```prova ingresso="7\n"
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
```
```prova nome="The multiplication table of another number." ingresso="12\n"
12 x 1 = 12
12 x 2 = 24
12 x 3 = 36
12 x 4 = 48
12 x 5 = 60
12 x 6 = 72
12 x 7 = 84
12 x 8 = 96
12 x 9 = 108
12 x 10 = 120
```
```regola richiede="\b(for|while)\b"
Use a loop: the line that prints is written only once.
```
```suggerimento
To reach 10 included, the second end of `range` is 11.
```

## Esercizio: Sum of the digits {#cifre}
Read a positive integer and print the sum of its digits. For 4096 the result is 19. Use a `while` loop, the remainder and the integer division by 10.

```inizio
n = int(input())
total = 0
```
```soluzione
n = int(input())
total = 0
while n > 0:
    total += n % 10
    n = n // 10
print(total)
```
```sbagliata
n = int(input())
total = 0
while n > 10:
    total += n % 10
    n = n // 10
print(total)
```
```prova ingresso="4096\n"
19
```
```prova nome="A number with a single digit." ingresso="8\n"
8
```
```prova ingresso="1000000\n"
1
```
```regola richiede="\bwhile\b"
The exercise asks for while.
```
```suggerimento
`n % 10` is the last digit, `n // 10` is the number without the last digit.
```
```suggerimento
The loop goes on as long as digits are left, that is as long as `n` is greater than zero.
```
