---
titolo: First steps
obiettivo: Computing, writing results and reading an error message.
---
A program in R is a **script**: a list of instructions that R reads and runs one at a time, from the first to the last. The lines that begin with `#` are comments: they are there for the reader, R skips them.

```esempio
# Does four calculations and writes their results.

# The addition. R shows the result of an expression by itself.
12 + 30
# The asterisk multiplies.
7 * 6
# The slash divides. The decimal separator is the point.
85 / 2
# The sign ^ raises to a power: 2 multiplied by itself ten times.
2^10
```
```uscita
[1] 42
[1] 42
[1] 42.5
[1] 1024
```

The number `[1]` before every result is the position of the first value written on that line. With a single value it is always 1; with many values it helps to count.

## Writing texts

Texts go between quotation marks. `print` writes an object as it is, quotation marks included; `cat` writes only the content and starts a new line where it finds `\n`.

```esempio
# Writes the same greeting in two ways and then a result with its unit of measurement.

# print() shows the quotation marks too.
print("Good morning")
# cat() writes the plain text; "\n" starts a new line.
cat("Good morning\n")
# cat() puts a space between one piece and the next: text, number, text.
cat("Area:", 12.5 * 8, "cm²\n")
```
```uscita
[1] "Good morning"
Good morning
Area: 100 cm²
```

## Ready-made functions

A function receives some values between parentheses, the **arguments**, and returns a result. R contains thousands of them.

```esempio
# Uses four ready-made functions.

# The square root.
sqrt(144)
# round() rounds; the second argument says how many decimals to keep.
round(3.14159, 2)
# The arguments can be given by name: this makes their meaning clear.
round(3.14159, digits = 3)
# The largest of several values.
max(18, 25, 21)
```
```uscita
[1] 12
[1] 3.14
[1] 3.142
[1] 25
```

## Reading an error

When R cannot run an instruction it stops and writes a message. The previous instructions have already been executed, the following ones have not.

```esempio errore="object 'height' not found"
# A program with an error: it uses a name that does not exist.

# This line works.
cat("beginning\n")
# height has never received a value: R stops here.
12 * height
# This line is not executed.
cat("finished\n")
```

The message `object 'height' not found` says that R does not find the object with that name. The most common causes are a misspelled name, an uppercase letter in place of a lowercase one, a text without quotation marks.

## Esercizio: The price with tax {#imposta}
An item costs 80 euros without tax. Write a program that computes the price with a tax of 22 percent and writes on one line `Final price: 97.6 euros`.

```inizio
# Write the program here
```
```soluzione
# Computes the price with tax and writes it with its unit.
cat("Final price:", 80 * 1.22, "euros\n")
```
```sbagliata
cat("Final price:", 80 * 0.22, "euros\n")
```
```sbagliata
print("Final price: 97.6 euros")
```
```prova
Final price: 97.6 euros
```
```regola richiede="\*|\+|/"
Let R do the calculation: the result has to be computed, without writing it by hand.
```
```suggerimento
Adding 22 percent is the same as multiplying by 1.22.
```
```suggerimento
`cat` puts a space between the pieces separated by commas and does not write the quotation marks.
```

## Esercizio: The hypotenuse {#ipotenusa}
The short sides of a right triangle measure 5 and 12. Write the length of the hypotenuse, that is the square root of the sum of the squares.

```inizio
# Use sqrt() and the sign ^
```
```soluzione
# The Pythagorean theorem: root of the sum of the squares.
sqrt(5^2 + 12^2)
```
```sbagliata
sqrt(5 + 12)
```
```sbagliata
sqrt(5^2) + sqrt(12^2)
```
```prova uscita="[1] 13"
```
```suggerimento
The square of 5 is written `5^2`.
```
```suggerimento
The whole sum goes inside the parentheses of `sqrt`.
```
