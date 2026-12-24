---
titolo: Standard library
obiettivo: Modules ready to use: dates, combinations, queues, randomness.
---

## Days between two dates {#days-between-two-dates}
The difference between two dates is a duration, which can be counted in days.

```esempio
# Counts the days between two dates and computes other dates by adding weeks or days.

# Loads the types for dates and for time intervals.
from datetime import date, timedelta

# Creates a date: year, month, day.
start = date(2026, 1, 7)
# Creates the second date.
finish = date(2026, 6, 8)
# The difference between two dates is an interval; days gives its days.
print((finish - start).days, "days")
# Adds two weeks to the first date.
print(start + timedelta(weeks=2))
# 2024 is a leap year: February 28 is followed by the 29th.
print(date(2024, 2, 28) + timedelta(days=1))
```
```uscita
152 days
2026-01-21
2024-02-29
```

## Combinations and permutations {#combinations-and-permutations}
In combinations the order does not matter, in permutations it does.

```esempio
# Lists the combinations of some letters and counts in how many orders they can be arranged.

# Loads three tools to combine elements.
from itertools import combinations, permutations, product

# All the pairs of letters, ignoring the order: AB and BA count only once.
print(["".join(c) for c in combinations("ABCD", 2)])
# permutations() gives all the possible orders of four letters: 24.
print(len(list(permutations("ABCD"))))
# product() combines 0 and 1 in two positions, repetitions included.
print(["".join(p) for p in product("01", repeat=2)])
```
```uscita
['AB', 'AC', 'AD', 'BC', 'BD', 'CD']
24
['00', '01', '10', '11']
```

## Priority queue {#priority-queue}
`heapq` always delivers the smallest element, here the highest urgency.

```esempio
# Treats the patients of an emergency room by urgency and not by arrival.

# heapq maintains a list from which the smallest element always comes out.
import heapq

# The wait list is empty.
wait = []
# Adds a pair: the number gives the urgency, 1 is the highest.
heapq.heappush(wait, (3, "checkup"))
# An emergency arrives.
heapq.heappush(wait, (1, "emergency"))
# A case of medium urgency arrives.
heapq.heappush(wait, (2, "fever"))
# Goes on as long as someone is waiting.
while wait:
    # heappop() removes the most urgent one; the asterisk separates the pair into two values to write.
    print(*heapq.heappop(wait))
```
```uscita
1 emergency
2 fever
3 checkup
```

## A limited queue {#a-limited-queue}
With `maxlen` the oldest elements leave by themselves: useful for the latest events.

```esempio
# Keeps only the latest three events: the oldest ones leave by themselves.

# Loads deque, a queue.
from collections import deque

# maxlen=3 fixes how many elements it can contain.
latest = deque(maxlen=3)
# Generates six events, numbered from 1 to 6.
for event in range(1, 7):
    # Adds the event; when the queue is full, the oldest one leaves.
    latest.append(event)
# Writes the latest three.
print(list(latest))
```
```uscita
[4, 5, 6]
```

## Repeatable random numbers {#repeatable-random-numbers}
With the same seed the sequence is always the same: it helps to check an experiment. For passwords and codes use `secrets` instead.

```esempio
# Rolls a die a thousand times and shows that the same start gives the same numbers.

# Loads the module of random numbers.
import random

# Creates a generator that starts from the number 7, called seed.
generator = random.Random(7)
# Draws a thousand numbers from 1 to 6.
dice = [generator.randint(1, 6) for _ in range(1000)]
# Computes their mean, close to 3.5.
print(sum(dice) / 1000)
# Two generators with the same seed give the same number.
print(random.Random(7).random() == random.Random(7).random())
```
```uscita
3.435
True
```

## Running sums {#running-sums}
`accumulate` keeps the intermediate results of a repeated operation.

```esempio
# Follows the balance of an account after every movement.

# Loads accumulate, which combines the elements along the way.
from itertools import accumulate

# The movements: negative numbers are expenses.
movements = [100, -30, 50, -20]
# Adds step by step: gives the balance after every movement.
print(list(accumulate(movements)))
# With max it keeps the highest value met up to that point.
print(list(accumulate([3, 1, 4, 1, 5], max)))
```
```uscita
[100, 70, 120, 100]
[3, 3, 4, 4, 5]
```

## Measuring time {#measuring-time}
`timeit` repeats an instruction many times. Here ratios are compared, because the values change from computer to computer.

```esempio
# Compares how long it takes to look for a value in a list and in a set.

# timeit measures the time of an operation repeated many times.
from timeit import timeit

# A list of five thousand numbers.
listing = list(range(5000))
# A set with the same numbers.
together = set(listing)
# Looks for the last number in the list three hundred times: Python must look at them all.
in_the_list = timeit(lambda: 4999 in listing, number=300)
# Looks for it in the set: gets there directly.
in_the_set = timeit(lambda: 4999 in together, number=300)
# Writes whether the second one is at least ten times faster.
print("the set is at least ten times faster:", in_the_list > 10 * in_the_set)
```
```uscita
the set is at least ten times faster: True
```

## Calculations already done {#calculations-already-done}
`lru_cache` keeps the results of a function: calls with the same arguments do not repeat the calculation.

```esempio
# Counts the paths that cross a grid, remembering the results already found.

# lru_cache keeps the results of a function.
from functools import lru_cache

# Applies it to the function that follows; None means without limit.
@lru_cache(maxsize=None)
# The function receives the size of the grid.
def paths(rows, columns):
    # Along an edge there is only one way.
    if rows == 0 or columns == 0:
        # So the result is 1.
        return 1
    # Otherwise adds the paths of those who start by going down and of those who start by going right.
    return paths(rows - 1, columns) + paths(rows, columns - 1)

# Counts the paths in a grid of 16 by 16.
print(paths(16, 16))
# Writes how many calculations were really made: a few hundred instead of hundreds of millions.
print(paths.cache_info().misses, "calculations")
```
```uscita
601080390
288 calculations
```

## Texts from a template {#texts-from-a-template}
`Template` replaces the names and ignores anything else: it suits texts written by others.

```esempio
# Fills in a letter that is already prepared with the name and the day.

# Template is a text with places to fill.
from string import Template

# The places begin with the sign $.
model = Template("Dear $name, your order will be ready on $day.")
# substitute() puts the values in their places.
print(model.substitute(name="Ada", day="Tuesday"))
```
```uscita
Dear Ada, your order will be ready on Tuesday.
```

## Tables in a database {#tables-in-a-database}
`sqlite3` is a complete database in a single module. The values are passed separately from the request, never pasted into the text.

```esempio
# Creates a small database, puts three books in it and asks for those published after 1900.

# Loads the module for SQLite databases.
import sqlite3

# Creates a database in memory, without files.
db = sqlite3.connect(":memory:")
# Creates the table books with two columns.
db.execute("CREATE TABLE books (title TEXT, year INTEGER)")
# Inserts several rows at once; every ? is filled with a value.
db.executemany("INSERT INTO books VALUES (?, ?)",
               [("Flatland", 1884), ("The Name of the Rose", 1980), ("If This Is a Man", 1947)])
# SELECT asks for the rows, WHERE sets the condition, ORDER BY puts them in order.
for title, year in db.execute("SELECT * FROM books WHERE year > ? ORDER BY year", (1900,)):
    # Writes the year and the title of every row found.
    print(year, title)
```
```uscita
1947 If This Is a Man
1980 The Name of the Rose
```
