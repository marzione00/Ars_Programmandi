---
titolo: Files and errors
obiettivo: Reading a data file and handling values that are not valid.
---
The data of an analysis almost always come from a file. `open` opens it and `with` guarantees that it is closed at the end of the block, even if an error occurs in the meantime.

```file nome=temperatures.txt
Milan 4.5
Rome 11.2
Palermo 15.8
```

```esempio
# Reads a file of temperatures and writes them in an aligned table.

# Opens the file; with closes it at the end of the block.
with open("temperatures.txt") as archive:
    # A file is gone through one line at a time.
    for row in archive:
        # Divides the line into two parts and gives a name to each one.
        city, value = row.split()
        # :10 reserves ten characters for the name, :6.1f six for the number with one decimal.
        print(f"{city:10}{float(value):6.1f}")
```
```uscita
Milan        4.5
Rome        11.2
Palermo     15.8
```

The file `temperatures.txt` is added to the folder of the example and appears in the **Files** panel, from which you can load your own data. In the format, `:10` reserves ten characters for the text and `:6.1f` six characters for the number, with one decimal digit.

## Writing a file

Opening with `"w"` creates the file, or replaces its content. The character `\n` ends the line.

```esempio
# Writes a table in a file, then reads it back.

# "w" opens the file for writing: if it already existed, the previous content is lost.
with open("squares.csv", "w") as archive:
    # Writes the titles of the columns; \n starts a new line.
    archive.write("number,square\n")
    # Repeats for the numbers from 1 to 3.
    for n in range(1, 4):
        # Writes the number and its square, separated by a comma.
        archive.write(f"{n},{n * n}\n")
# Opens the file again, this time for reading.
with open("squares.csv") as archive:
    # read() gives all the content in a single text.
    print(archive.read())
```
```uscita
number,square
1,1
2,4
3,9
```

## Handling an error

An operation that can fail is written inside `try`. If the error named in `except` occurs, the program runs that block and goes on.

```esempio
# Converts some texts into numbers and goes on even when one is not a number.

# Examines the texts one at a time.
for text in ["12", "twenty-two", "30"]:
    try:
        # Tries to convert: with “twenty-two” Python reports an error.
        number = int(text)
    # except catches the error, so the program does not stop.
    except ValueError:
        # Says which text was skipped.
        print(text, "is not a number and is skipped")
    else:
        # The else block runs when there were no errors.
        print(number * 2)
```
```uscita
24
twenty-two is not a number and is skipped
60
```

It is always better to name the type of the error. A generic `except` would also hide programming errors, which instead have to emerge.

## Reporting an error

A function that receives an unacceptable value can interrupt the calculation with `raise`, explaining the reason.

```esempio
# A function that refuses wrong values, and a caller that handles the refusal.

# The function receives a number.
def root(x):
    # Checks the value before using it.
    if x < 0:
        # raise reports an error and interrupts the function.
        raise ValueError("the root requires a non-negative number")
    # Raising to 0.5 is equivalent to taking the square root.
    return x ** 0.5

# An acceptable value.
print(root(9))
try:
    # A refused value: the error is born here.
    root(-1)
# as gives a name to the error received.
except ValueError as error:
    # Writes its message.
    print("Error:", error)
```
```uscita
3.0
Error: the root requires a non-negative number
```

## Esercizio: Average with missing data {#media_file}
The file `measurements.txt` contains one value per line, but some lines have texts such as `n.d.` or are empty. Compute the average of the numeric values only and print two lines: `Valid values:` followed by the number of values read and `Average:` followed by the average with two decimals.

```file nome=measurements.txt
10.5
n.d.
11.5

9.0
error
13.0
```
```inizio
values = []
with open("measurements.txt") as archive:
    for row in archive:
        values.append(float(row))
```
```soluzione
values = []
with open("measurements.txt") as archive:
    for row in archive:
        try:
            values.append(float(row))
        except ValueError:
            continue
print("Valid values:", len(values))
print(f"Average: {sum(values) / len(values):.2f}")
```
```sbagliata
values = []
with open("measurements.txt") as archive:
    for row in archive:
        try:
            values.append(float(row))
        except ValueError:
            values.append(0)
print("Valid values:", len(values))
print(f"Average: {sum(values) / len(values):.2f}")
```
```prova
Valid values: 4
Average: 11.00
```
```verifica nome="With another file of measurements" uscita="Valid values: 2\nAverage: 3.50"
with open("measurements.txt", "w") as archive:
    archive.write("3\nabsent\n4\n")
exec(open("@PROGRAMMA@").read())
```
```suggerimento
`float` accepts the spaces and the end of the line, and reports with `ValueError` a text that is not a number.
```
```suggerimento
Enclose only the conversion in `try`; in `except ValueError` use `continue` to go to the next line.
```
