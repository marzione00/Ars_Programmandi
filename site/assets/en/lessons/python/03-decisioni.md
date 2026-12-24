---
titolo: Making decisions
obiettivo: Choosing among several cases with if, elif and else.
---
The instruction `if` runs a group of lines only if a condition is true. The group, called a block, is recognized by its indentation: four spaces with respect to the line that opens it, which ends with a colon.

```esempio
# Reads a grade and says whether the exam is passed.

# Reads the grade and turns it into a number.
grade = int(input("Grade: "))
# Checks the condition: greater than or equal to 18.
if grade >= 18:
    # The indented lines run only if the condition is true.
    print("Exam passed")
    # This one is part of the same block too.
    print("Credits earned")
else:
    # The else block runs when the condition is false.
    print("Exam to repeat")
# This line is not indented: it runs in any case.
print("End")
```
```ingresso
17
```
```uscita
Grade: Exam to repeat
End
```

The last instruction has no indentation, so it belongs to the main program and runs in any case.

## Comparisons

| Form | Meaning |
|---|---|
| `a == b` | equal |
| `a != b` | different |
| `a < b`, `a <= b` | less, less than or equal |
| `a > b`, `a >= b` | greater, greater than or equal |

The sign `=` alone assigns a value; the comparison requires `==`.

## More than two cases

`elif` adds other conditions. Python examines them in the order in which they are written and stops at the first true one: this is why in the second case there is no need to repeat that the temperature is at least zero.

```esempio
# Describes a temperature with a word, choosing among four cases.

# The temperature to describe.
temperature = 12
# The first case: below zero.
if temperature < 0:
    # It is written only if the first case is true.
    print("freezing")
# elif means “otherwise, if”: it is checked when the previous cases are false.
elif temperature < 15:
    # The second case.
    print("cold")
# The third check.
elif temperature < 25:
    # The third case.
    print("mild")
else:
    # None of the conditions was true.
    print("hot")
```
```uscita
cold
```

## Combining conditions

`and` is true when both conditions are, `or` when at least one is true, `not` inverts the value.

```esempio
# Combines several conditions with and, or and not.

# The age of the person.
age = 20
# True and False are the two logical values.
student = True
# and requires both conditions to be true.
if age < 26 and student:
    # It happens if the person is under 26 and is a student.
    print("reduced fare")
# or is satisfied with one true condition.
if age < 6 or age > 75:
    # It happens for children and for the elderly: here it does not.
    print("free admission")
# not inverts the value: from true to false.
print(not student)
```
```uscita
reduced fare
False
```

## Esercizio: Sign of a number {#segno}
Read an integer and print `positive`, `negative` or `zero`.

```inizio
n = int(input())
if n > 0:
    print("positive")
```
```soluzione
n = int(input())
if n > 0:
    print("positive")
elif n < 0:
    print("negative")
else:
    print("zero")
```
```sbagliata
n = int(input())
if n > 0:
    print("positive")
else:
    print("negative")
```
```prova nome="A number greater than zero." ingresso="7\n"
positive
```
```prova nome="A number less than zero." ingresso="-3\n"
negative
```
```prova nome="The case of zero." ingresso="0\n"
zero
```
```suggerimento
There are three cases: `if`, `elif` and `else` are needed.
```

## Esercizio: Leap year {#bisestile}
Read a year and print `leap` or `common`. A year is a leap year if it is divisible by 4, with one exception: years divisible by 100 are leap years only if they are also divisible by 400.

```inizio
year = int(input())
```
```soluzione
year = int(input())
if year % 400 == 0 or (year % 4 == 0 and year % 100 != 0):
    print("leap")
else:
    print("common")
```
```sbagliata
year = int(input())
if year % 4 == 0:
    print("leap")
else:
    print("common")
```
```sbagliata
year = int(input())
if year % 4 == 0 and year % 100 != 0:
    print("leap")
else:
    print("common")
```
```prova ingresso="2024\n"
leap
```
```prova ingresso="2023\n"
common
```
```prova nome="A year divisible by 100 and not by 400." ingresso="1900\n"
common
```
```prova nome="A year divisible by 400." ingresso="2000\n"
leap
```
```suggerimento
`year % 4 == 0` is true when the year is divisible by 4.
```
```suggerimento
Begin with the case of the years divisible by 400, then deal with those divisible by 100, and finally with those divisible by 4.
```
