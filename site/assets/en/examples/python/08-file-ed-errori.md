---
titolo: Files and errors
obiettivo: Reading, writing, checking what can go wrong.
---

## Writing and reading back {#writing-and-reading-back}
`with` closes the file at the end of the block, even if an error occurs in between.

```esempio
# Writes two lines in a file and then reads it back.

# open() with "w" opens the file for writing and creates it if it is not there; with closes it by itself at the end.
with open("notes.txt", "w", encoding="utf-8") as f:
    # Writes the first line; \n starts a new line.
    f.write("first line\n")
    # Writes the second one.
    f.write("second line\n")

# Opens the same file again to read it.
with open("notes.txt", encoding="utf-8") as f:
    # A file is gone through one line at a time; enumerate numbers them from 1.
    for number, row in enumerate(f, 1):
        # rstrip() removes the final line break.
        print(number, row.rstrip())
```
```uscita
1 first line
2 second line
```

## Reading a CSV {#reading-a-csv}
`DictReader` uses the first row as the names of the columns.

```file nome=grades.csv
name,grade
Ada,29
Alan,27
Grace,30
```
```esempio
# Reads a table of grades from a CSV file and computes their average.

# Loads the module that reads CSV files.
import csv

# Opens the file.
with open("grades.csv", encoding="utf-8") as f:
    # DictReader uses the first row as the names of the columns: every row becomes a dictionary.
    rows = list(csv.DictReader(f))
# float() turns every grade into a number; then it adds them and divides by the number of rows.
average = sum(float(r["grade"]) for r in rows) / len(rows)
# Writes how many rows there are and the average.
print(len(rows), "rows, average", round(average, 2))
# Finds the row with the highest grade and writes its name.
print(max(rows, key=lambda r: float(r["grade"]))["name"])
```
```uscita
3 rows, average 28.67
Grace
```

## Data in JSON {#data-in-json}
Lists and dictionaries become text and come back as they were: it is the most used format between different programs.

```esempio
# Turns some data into JSON, a text format that many programs can read, and then rebuilds them.

# Loads the module json.
import json

# The data: a text, a list and a true value.
data = {"city": "Milan", "sizes": [12.1, 11.8], "complete": True}
# dumps() turns them into text; indent=2 spreads them over several lines.
text = json.dumps(data, indent=2)
# Writes the text.
print(text)
# loads() goes the other way: the rebuilt data are equal to the initial ones.
print(json.loads(text) == data)
```
```uscita
{
  "city": "Milan",
  "sizes": [
    12.1,
    11.8
  ],
  "complete": true
}
True
```

## Handling an error {#handling-an-error}
Catch only the exception that you know how to deal with.

```esempio
# Turns texts into numbers without stopping when it is not possible.

# The function receives a text.
def to_number(text):
    try:
        # try attempts: int() converts the text.
        return int(text)
    # If the text is not a number, int() reports a ValueError and we arrive here.
    except ValueError:
        # Returns None, that is no value.
        return None

# Tries three texts.
for text in ("42", "forty", " 7 "):
    # repr() shows the text with its quotes, so that the spaces can be seen.
    print(repr(text), "→", to_number(text))
```
```uscita
'42' → 42
'forty' → None
' 7 ' → 7
```

## else and finally {#else-and-finally}
`else` follows a block that succeeded, `finally` runs in any case.

```esempio
# Shows in which order the four parts of an error check run.

# The function receives two numbers.
def divide(a, b):
    try:
        # The part to try: the division.
        result = a / b
    # It runs if the divisor is zero.
    except ZeroDivisionError:
        # Writes the reason.
        print("division by zero")
    else:
        # else runs only if everything went well.
        print("result", result)
    # finally runs in any case.
    finally:
        # Writes that the calculation is over.
        print("end of the calculation")

# A division that is possible.
divide(10, 4)
# A division by zero.
divide(1, 0)
```
```uscita
result 2.5
end of the calculation
division by zero
end of the calculation
```

## An exception of your own {#an-exception-of-your-own}
A class derived from `Exception` names the problem and carries the useful data with it.

```esempio
# Creates an error type of its own, which carries the missing amount with it.

# The new error is a particular type of Exception.
class InsufficientBalance(Exception):
    # It is created with the amount that is missing.
    def __init__(self, missing):
        # Prepares the message.
        super().__init__(f"{missing} euros are missing")
        # Also keeps the number, for whoever will catch the error.
        self.missing = missing

# The function pay.
def pay(balance, amount):
    # Checks whether there is enough money.
    if amount > balance:
        # If it is not enough, reports the error with the difference.
        raise InsufficientBalance(amount - balance)
    # Otherwise returns what is left.
    return balance - amount

try:
    # Tries to pay more than there is.
    pay(20, 35)
# Catches exactly that type of error.
except InsufficientBalance as error:
    # Writes the message and the number.
    print(error, error.missing)
```
```uscita
15 euros are missing 15
```

## An error that nobody catches {#an-error-that-nobody-catches}
Without `try` the program stops: the last line of the message gives the type of the error, those before it show where it started.

```esempio errore="IndexError"
# A program that breaks off: it asks for an element that the list does not have.

# The list has three elements, in positions 0, 1 and 2.
values = [10, 20, 30]
# The loop goes from 0 to 3: one position too many.
for i in range(4):
    # At the fourth iteration position 3 does not exist and Python stops with an error, IndexError.
    print(values[i])
```

## Searching a log {#searching-a-log}
The lines are examined one at a time: the file can be much larger than the memory.

```file nome=events.log
08:00 INFO start
08:05 WARNING little space left
08:09 ERROR disk not reachable
08:10 INFO new attempt
08:11 ERROR write failed
```
```esempio
# Reads a log of events, counts the levels and shows the lines with an error.

# The dictionary of the counts starts empty.
count = {}
# Opens the log.
with open("events.log", encoding="utf-8") as f:
    # Takes one line at a time.
    for row in f:
        # Divides the line into words and takes the second: it is the level.
        level = row.split()[1]
        # Adds 1 to the count of that level.
        count[level] = count.get(level, 0) + 1
        # Checks whether it is an error.
        if level == "ERROR":
            # In that case writes the line.
            print(row.strip())
# At the end writes all the counts.
print(count)
```
```uscita
08:09 ERROR disk not reachable
08:11 ERROR write failed
{'INFO': 2, 'WARNING': 1, 'ERROR': 2}
```

## A file that is missing {#a-file-that-is-missing}
Asking for permission first is not enough: the file can disappear between the check and the use. It is better to try and handle the error.

```esempio
# Reads a file and, if it is missing, uses a text in its place.

# Path represents the path of a file.
from pathlib import Path

# The function receives the name of the file.
def read(name):
    try:
        # Tries to read the whole content.
        return Path(name).read_text(encoding="utf-8")
    # If the file is missing, it arrives here.
    except FileNotFoundError:
        # Returns a text that says so.
        return "(missing)"

# Creates a file with a word inside.
Path("note.txt").write_text("reminder", encoding="utf-8")
# Reads the one that exists.
print(read("note.txt"))
# Reads the one that is missing.
print(read("other.txt"))
```
```uscita
reminder
(missing)
```
