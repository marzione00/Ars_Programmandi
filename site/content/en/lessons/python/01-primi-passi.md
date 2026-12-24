---
titolo: First steps
obiettivo: Printing texts and results, reading an error message.
---
A Python program is a text that the interpreter reads from top to bottom, one instruction per line. The simplest instruction is `print`, which writes in the output pane what it finds between the parentheses.

```esempio
# The first program: it writes a greeting and the result of an addition.

# print() writes on the screen; a text goes between quotation marks.
print("Welcome to the laboratory")
# Without quotation marks it is a calculation: Python writes the result.
print(7 + 5)
```
```uscita
Welcome to the laboratory
12
```

Quotation marks tell a text from a calculation: `"7 + 5"` is a sequence of characters, `7 + 5` is an operation whose result is printed. Several values separated by commas are written on the same line, with a space in between.

```esempio
# Writes three calculations, each beside an explanation.

# The comma separates the things to write and puts a space in between.
print("7 + 5 =", 7 + 5)
# The slash divides; the result can have decimals.
print("A quarter:", 1 / 4)
# Two asterisks raise to a power.
print("Two to the tenth:", 2 ** 10)
```
```uscita
7 + 5 = 12
A quarter: 0.25
Two to the tenth: 1024
```

## Operations

| Symbol | Meaning | Example | Result |
|---|---|---|---|
| `+` `-` `*` | addition, subtraction, product | `3 * 4` | `12` |
| `/` | division, always with decimals | `7 / 2` | `3.5` |
| `//` | integer division | `7 // 2` | `3` |
| `%` | remainder of the division | `7 % 2` | `1` |
| `**` | raising to a power | `7 ** 2` | `49` |

The order of the operations is that of algebra, and parentheses change it.

## Comments

Everything that follows the character `#` is ignored by the interpreter and is meant for whoever reads the program.

```esempio
# Computes an area. The sign # opens a comment: Python ignores it, it is there for the reader.

# Area of a triangle with base 6 and height 4
print(6 * 4 / 2)
```
```uscita
12.0
```

## When something goes wrong

Errors are part of the work. Python stops, shows the line and writes the type of the error. Remove a parenthesis from the first example, run the program and read the message: below the output the laboratory explains its meaning.

## Esercizio: The first message {#messaggio}
Write a program that prints two lines: the first contains the text `Result:`, the second the product of 123 and 45, computed by Python.

```inizio
# Write the two instructions here
```
```soluzione
print("Result:")
print(123 * 45)
```
```sbagliata
print("Result:", 123 * 45)
```
```sbagliata
print("Result:")
print("123 * 45")
```
```sbagliata
print("Result:")
print("5535")
```
```prova
Result:
5535
```
```regola vieta="5535" ovunque=si
The product must be computed by the program: write the operation, not the finished result.
```
```suggerimento
Two `print` instructions are needed, one for each line.
```
```suggerimento
In the second instruction the operation goes without quotation marks.
```

## Esercizio: Hours and minutes {#minuti}
A film lasts 137 minutes. Print how many whole hours and how many remaining minutes this duration corresponds to, on a single line and in this format: `2 hours and 17 minutes`. Use integer division and the remainder.

```inizio
# 137 minutes in hours and minutes
print()
```
```soluzione
print(137 // 60, "hours and", 137 % 60, "minutes")
```
```sbagliata
print(137 / 60, "hours and", 137 % 60, "minutes")
```
```sbagliata
hours = 137 // 60
remainder = 137 % 60
print("2 hours and 17 minutes")
```
```prova
2 hours and 17 minutes
```
```regola vieta="\b17\b" ovunque=si
The minutes must be computed by the program: write the operation, not the finished result.
```
```regola richiede="//"
To get the whole hours use integer division, written with two slashes.
```
```regola richiede="%"
The remaining minutes are the remainder of the division by 60, computed with the operator %.
```
```suggerimento
`137 // 60` gives the number of hours, `137 % 60` the minutes left over.
```
