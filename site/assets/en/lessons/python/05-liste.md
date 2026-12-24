---
titolo: Lists
obiettivo: Gathering many values and processing them in sequence.
---
A list contains several values in order. It is written between square brackets and every element is reached through its position, called index. The first element has index 0.

```esempio
# Creates a list of measurements, reads it and changes it.

# The square brackets gather several values in a list.
measurements = [12.1, 11.8, 12.4, 12.0]
# The first element has position 0.
print(measurements[0])
# A negative position counts from the end: −1 is the last one.
print(measurements[-1])
# len() gives the number of elements.
print(len(measurements))
# append() adds an element at the end.
measurements.append(11.9)
# Replaces the second element.
measurements[1] = 11.7
# Shows the list as it has become.
print(measurements)
```
```uscita
12.1
12.0
4
[12.1, 11.7, 12.4, 12.0, 11.9]
```

The index `-1` refers to the last element. After `append` the list has five elements and the valid indexes go from 0 to 4: asking for `measurements[5]` produces an `IndexError`.

## Going through a list

`for` assigns to the variable, one after the other, the elements of the list. If the position is needed too, use `enumerate`.

```esempio
# Goes through a list, first with the values only and then with the position too.

# Three texts in a list.
names = ["Ada", "Alan", "Grace"]
# At every pass name is an element of the list.
for name in names:
    # Greets the person.
    print("Hello", name)
# enumerate() also gives the order number, here starting from 1.
for i, name in enumerate(names, start=1):
    # Writes number and name.
    print(i, name)
```
```uscita
Hello Ada
Hello Alan
Hello Grace
1 Ada
2 Alan
3 Grace
```

## Building a list from another one

The long way prepares an empty list and adds the elements. The compact form, called a comprehension, writes the same procedure on one line.

```esempio
# Builds two new lists from one: with a loop and in a single line.

# The initial numbers.
numbers = [3, 8, 5, 12, 7]
# An empty list to fill.
even = []
# Examines one number at a time.
for n in numbers:
    # Checks whether it is even.
    if n % 2 == 0:
        # If it is, adds it.
        even.append(n)
# Shows the even numbers.
print(even)

# The same idea in one line: computes n * n for every odd n.
squares = [n * n for n in numbers if n % 2 == 1]
# Shows the squares.
print(squares)
```
```uscita
[8, 12]
[9, 25, 49]
```

## Slices and ready-made operations

`v[1:4]` is the list of the elements with index 1, 2 and 3. The functions `sum`, `min`, `max` and `sorted` work on the whole list.

```esempio
# Takes a part of a list, summarizes it and puts it in order.

# The values.
v = [4, 9, 1, 7, 3]
# The elements from position 1 to 3: 4 is excluded.
print(v[1:4])
# The sum, the minimum and the maximum.
print(sum(v), min(v), max(v))
# sorted() gives a new list, in order.
print(sorted(v))
# The original has not changed.
print(v)
```
```uscita
[9, 1, 7]
24 1 9
[1, 3, 4, 7, 9]
[4, 9, 1, 7, 3]
```

`sorted` returns a new list and leaves the initial one intact; `v.sort()` instead reorders the list itself.

## Esercizio: Average of the measurements {#media}
The program reads a line with some numbers separated by spaces and puts them in the list `measurements`. Complete the program: print the average with two decimal digits and, on the next line, how many measurements are greater than the average.

```inizio
measurements = [float(x) for x in input().split()]
```
```soluzione
measurements = [float(x) for x in input().split()]
average = sum(measurements) / len(measurements)
above = 0
for m in measurements:
    if m > average:
        above += 1
print(f"{average:.2f}")
print(above)
```
```sbagliata
measurements = [float(x) for x in input().split()]
average = sum(measurements) / len(measurements)
above = 0
for m in measurements:
    if m >= average:
        above += 1
print(f"{average:.2f}")
print(above)
```
```prova ingresso="12.1 11.8 12.4 12.5\n"
12.20
2
```
```prova nome="All the values are equal: none is above the average." ingresso="5 5 5\n"
5.00
0
```
```suggerimento
The average is the sum divided by the number of elements, `len(measurements)`.
```
```suggerimento
Compute the average before the loop that counts the elements.
```

## Esercizio: The largest value {#massimo}
Write a program that finds the largest value of a list without using `max`, `sorted` and `sort`, and prints the value and its position, counted from 0, on the same line. If the value appears several times give the first position.

```inizio
values = [int(x) for x in input().split()]
```
```soluzione
values = [int(x) for x in input().split()]
best = 0
for i in range(1, len(values)):
    if values[i] > values[best]:
        best = i
print(values[best], best)
```
```sbagliata
values = [int(x) for x in input().split()]
large = 0
position = 0
for i in range(len(values)):
    if values[i] > large:
        large = values[i]
        position = i
print(large, position)
```
```prova ingresso="4 9 1 7 9\n"
9 1
```
```prova nome="All the values are negative." ingresso="-8 -3 -5\n"
-3 1
```
```prova nome="A single element." ingresso="6\n"
6 0
```
```regola vieta="\b(max|sorted)\s*\(|\.sort\b"
The exercise asks you to find the value with a loop, without max, sorted and sort.
```
```suggerimento
Keep in a variable the position of the largest value met so far.
```
```suggerimento
The starting point is the first element of the list: starting from 0 would give a wrong result when all the numbers are negative.
```
