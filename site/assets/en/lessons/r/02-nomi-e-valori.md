---
titolo: Names and values
obiettivo: Keeping a value under a name, recognizing its type, reading it from the keyboard.
---
To use a value several times, give it a name with the arrow `<-`, which is read “receives”. From that moment on the name is as good as the value.

```esempio
# Computes how much a trip costs, keeping every piece of data under a name.

# distance receives 340: the kilometers of the trip.
distance <- 340
# The kilometers covered with one liter.
consumption <- 17
# The price of one liter.
price <- 1.75
# The calculation uses the names; the result receives a name in turn.
expense <- distance / consumption * price
# When only the name is written, R shows its value.
expense
```
```uscita
[1] 35
```

The assignment writes nothing on the screen. A name can contain letters, digits, points and underscores, and cannot begin with a digit. R distinguishes between uppercase and lowercase: `expense` and `Expense` are two different names.

## Changing a value

A name can receive a new value, even one computed from the previous value. R first computes what is on the right of the arrow, then assigns.

```esempio
# Follows the balance of an account after two transactions.

# The initial balance.
balance <- 100
# On the right it uses the old value, on the left it puts the new one.
balance <- balance + 50
# The same for an expense.
balance <- balance - 30
# Shows the final value.
balance
```
```uscita
[1] 120
```

## Types

Every value has a type, and the type decides what can be done with it. `class` shows it.

```esempio
# Shows the three most used types.

# Numbers are of type numeric.
class(12.5)
# Texts, between quotation marks, are of type character.
class("12.5")
# True and false, TRUE and FALSE, are of type logical.
class(12.5 > 10)
# as.numeric() turns a text into a number, when the text allows it.
as.numeric("12.5") * 2
```
```uscita
[1] "numeric"
[1] "character"
[1] "logical"
[1] 25
```

`"12.5"` between quotation marks is a text: adding it to a number produces an error. The conversion is requested explicitly.

## Reading from the keyboard

`readline` writes a question, waits for an answer and returns it as a text.

```esempio
# Asks for a name and an age and answers.

# readline() returns what was typed, as a text.
name <- readline("What is your name? ")
# The age is needed for a calculation: as.numeric() turns it into a number.
age <- as.numeric(readline("How old are you? "))
# Writes the name and the result of the calculation.
cat("\n", name, ", in ten years you will be ", age + 10, "\n", sep = "")
```
```ingresso
Ada
36
```
```uscita
What is your name? How old are you?
Ada, in ten years you will be 46
```

With `sep = ""` the pieces are joined without spaces in between. When you try the example, the two values are already in the Input tab: if you remove them, the laboratory asks for them while the program works.

## Esercizio: Minutes and seconds {#durata}
The program reads a number of seconds. Complete the program: write on one line how many whole minutes it contains and how many seconds are left, separated by a space. Integer division is written `%/%`, the remainder `%%`.

```inizio
seconds <- as.numeric(readline())
```
```soluzione
# Reads the duration in seconds.
seconds <- as.numeric(readline())
# The integer part of the division by 60 and its remainder.
cat(seconds %/% 60, seconds %% 60, "\n")
```
```sbagliata
seconds <- as.numeric(readline())
cat(seconds / 60, seconds %% 60, "\n")
```
```prova ingresso="135\n"
2 15
```
```prova nome="Less than a minute." ingresso="45\n"
0 45
```
```prova nome="An exact number of minutes." ingresso="180\n"
3 0
```
```suggerimento
`135 %/% 60` is 2.
```
```suggerimento
`cat` writes the two values with a space in between.
```

## Esercizio: From Celsius to Fahrenheit {#gradi}
The program reads a temperature in degrees Celsius and writes the value in degrees Fahrenheit, with the formula F = C × 9 / 5 + 32. Use `cat`.

```inizio
celsius <- readline()
```
```soluzione
# readline() gives a text: calculations need a number.
celsius <- as.numeric(readline())
cat(celsius * 9 / 5 + 32, "\n")
```
```sbagliata
celsius <- as.numeric(readline())
cat((celsius + 32) * 9 / 5, "\n")
```
```prova ingresso="100\n"
212
```
```prova nome="Zero." ingresso="0\n"
32
```
```prova nome="A negative temperature with decimals." ingresso="-12.5\n"
9.5
```
```suggerimento
If `non-numeric argument to binary operator` appears, the value read is still a text.
```
```suggerimento
Enclose `readline()` in `as.numeric(...)`.
```
