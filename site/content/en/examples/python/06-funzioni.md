---
titolo: Functions
obiettivo: Naming a calculation, reusing it, passing it to other functions.
---

## Parameters and default values {#parameters-and-default-values}
A parameter with a default value can be omitted or given by name.

```esempio
# Computes the final price of an object. Discount and tax have a value ready, which the call can change.

# def creates the function. discount=0 and vat=22 are the values used when the call gives no others.
def final_price(price, discount=0, vat=22):
    # Takes away the discount, written as a percentage.
    net = price * (1 - discount / 100)
    # Adds the tax, rounds to two decimals and returns the result.
    return round(net * (1 + vat / 100), 2)

# Gives only the price.
print(final_price(100))
# Gives the discount by name.
print(final_price(100, discount=20))
# Gives all three values, in the order of the definition.
print(final_price(100, 20, 10))
```
```uscita
122.0
97.6
88.0
```

## Several results {#several-results}
A function can return a tuple, which the caller divides into several variables.

```esempio
# Returns together the smallest and the largest value of a list.

# The function receives a list of values.
def bounds(values):
    # With a comma two results are returned at once.
    return min(values), max(values)

# The two results end up in two variables, in the same order.
smallest, largest = bounds([18, 25, 21, 30])
# Writes them.
print("to", smallest, "a", largest)
```
```uscita
to 18 a 30
```

## Variable number of arguments {#variable-number-of-arguments}
`*` gathers the arguments in a tuple, `**` gathers those with a name in a dictionary.

```esempio
# A function that accepts as many authors and as many details as you like.

# *authors gathers the extra arguments, **details gathers those written with a name.
def card(title, *authors, **details):
    # join() joins the authors, putting “ and ” between one and the next.
    print(title, "by", " and ".join(authors))
    # details is a dictionary: goes through it one entry at a time.
    for name, value in details.items():
        # Writes the name and the value of the detail.
        print("  ", name, "=", value)

# Calls the function with two authors and two details.
card("Algorithms", "Ada", "Alan", year=2026, pages=320)
```
```uscita
Algorithms by Ada and Alan
   year = 2026
   pages = 320
```

## Functions as values {#functions-as-values}
A function can be put in a dictionary and called later.

```esempio
# A small calculator: every sign is linked to the function that performs the calculation.

# In Python a function is a value like the others: here it is in a dictionary.
operations = {
    # lambda creates a short function without a name: it receives a and b and gives their sum.
    "+": lambda a, b: a + b,
    # The minus sign is linked to subtraction.
    "-": lambda a, b: a - b,
    # The asterisk is linked to multiplication.
    "*": lambda a, b: a * b,
}
# Takes one sign at a time.
for sign in "+-*":
    # Looks for the function of that sign and calls it with 8 and 3.
    print(f"8 {sign} 3 =", operations[sign](8, 3))
```
```uscita
8 + 3 = 11
8 - 3 = 5
8 * 3 = 24
```

## Recursive factorial {#recursive-factorial}
The function calls itself on a smaller number, down to the case that it can already solve.

```esempio
# Computes the factorial, the product of the numbers from 1 to n, with a function that calls itself.

# The function receives n.
def factorial(n):
    # When n is 1 or less the chain stops.
    if n <= 1:
        # In that case the result is 1.
        return 1
    # Otherwise multiplies n by the factorial of the previous number.
    return n * factorial(n - 1)

# Builds the list of the factorials from 0 to 7.
print([factorial(n) for n in range(8)])
```
```uscita
[1, 1, 2, 6, 24, 120, 720, 5040]
```

## Tower of Hanoi {#tower-of-hanoi}
To move n disks, move n−1 of them, then the largest one, then the n−1 again.

```esempio
# Solves the game of the Tower of Hanoi: moving a stack of disks from one peg to another, one at a time, never putting a disk on a smaller one.

# Receives the number of disks, the starting peg, the final one and the support one, temp.
def hanoi(n, start, end, temp):
    # With zero disks the work is over.
    if n == 0:
        # No moves.
        return 0
    # Moves all the disks except the largest one to the support peg, temp, by calling itself.
    moves = hanoi(n - 1, start, temp, end)
    # Moves the largest disk.
    print(f"disk {n}: {start} → {end}")
    # Puts the other disks back on top of it and returns the total number of moves.
    return moves + 1 + hanoi(n - 1, temp, end, start)

# Solves the game with three disks and writes how many moves were needed.
print(hanoi(3, "A", "C", "B"), "moves")
```
```uscita
disk 1: A → C
disk 2: A → B
disk 1: C → B
disk 3: A → C
disk 1: B → A
disk 2: B → C
disk 1: A → C
7 moves
```

## Functions that remember {#functions-that-remember}
The inner function keeps the variable of the one that created it: every counter has its own.

```esempio
# Builds independent counters: each one remembers its own number.

# Every call to this function prepares a new counter.
def counter():
    # The number to remember starts from zero.
    n = 0
    # A function defined inside another one sees its variables.
    def forward():
        # nonlocal says that n is the one of the outer function and that we want to change it.
        nonlocal n
        # Increases the number.
        n += 1
        # Returns the new value.
        return n
    # Returns the inner function, without calling it.
    return forward

# The first counter.
a = counter()
# The second counter, with its own n.
b = counter()
# The first one reaches 3; the second one begins from 1.
print(a(), a(), a(), b())
```
```uscita
1 2 3 1
```

## Generators {#generators}
`yield` delivers a value and suspends the function, which resumes from there at the next request.

```esempio
# Produces the Fibonacci numbers one at a time, without end, and stops when they go over 100.

# A function that contains yield is a generator: it delivers a value and suspends itself.
def fibonacci():
    # The first two numbers of the series.
    a, b = 0, 1
    # Repeats without end.
    while True:
        # yield delivers the number and waits for another one to be requested.
        yield a
        # Prepares the next pair: the second number and the sum of the two.
        a, b = b, a + b

# Asks for one number at a time.
for number in fibonacci():
    # Checks whether it is too large.
    if number > 100:
        # Leaves the loop: the generator stops working.
        break
    # Writes the number followed by a space.
    print(number, end=" ")
# At the end starts a new line.
print()
```
```uscita
0 1 1 2 3 5 8 13 21 34 55 89 
```

## Decorator {#decorator}
A decorator receives a function and returns a new one, which here announces every call.

```esempio
# Makes a function write its result without changing its code.

# wraps keeps the name of the original function.
from functools import wraps

# A decorator receives a function and returns a new one.
def announce(function):
    # Copies the name from the old one to the new one.
    @wraps(function)
    # The new function accepts any number of arguments.
    def new_one(*arguments):
        # Calls the original function.
        result = function(*arguments)
        # Writes name, arguments and result.
        print(f"{function.__name__}{arguments} = {result}")
        # Returns the result, as the original did.
        return result
    # Delivers the new function.
    return new_one

# The line with @ applies the decorator to the function that follows.
@announce
# A simple function, with two numbers.
def total(a, b):
    # Returns the sum.
    return a + b

# When it is called, the writing happens by itself.
total(2, 3)
# The same with other numbers.
total(10, -4)
```
```uscita
total(2, 3) = 5
total(10, -4) = 6
```

## The shared default value {#the-shared-default-value}
A list used as a default value is created only once and keeps its elements between one call and the next. The right form, correct_one, starts from `None`.

```esempio
# Shows a frequent error: a list used as a default value is created only once.

# The empty list is created when the function is defined, and it is always that one.
def wrong_one(entry, listing=[]):
    # Adds the entry to that list.
    listing.append(entry)
    # Returns it.
    return listing

# The version correct_one uses None, that is “no value”.
def correct_one(entry, listing=None):
    # If the list is missing, creates a new one at every call.
    listing = [] if listing is None else listing
    # Adds the entry.
    listing.append(entry)
    # Returns it.
    return listing

# The second call still finds the entry of the first one, and the two answers are the same list.
print(wrong_one("a"), wrong_one("b"))
# Here every call has its own list.
print(correct_one("a"), correct_one("b"))
```
```uscita
['a', 'b'] ['a', 'b']
['a'] ['b']
```

## Declaring types {#declaring-types}
Annotations do not change the run: they help the reader and the tools that check the code.

```esempio
# Computes an average and declares the type of the data it receives and of the result.

# Receives a list of numbers; after the arrow, the result is a number or None.
def average(values: list[float]) -> float | None:
    # The text between triple quotes describes the function: it helps whoever will read it.
    """Arithmetic mean, or None if there are no values."""
    # Adds and divides if the list contains something, otherwise gives None.
    return sum(values) / len(values) if values else None

# The average of three measurements.
print(average([12.1, 11.8, 12.4]))
# An empty list: the answer is None.
print(average([]))
# __doc__ contains the description written in the function.
print(average.__doc__)
```
```uscita
12.1
None
Arithmetic mean, or None if there are no values.
```

## map, filter, reduce {#map-filter-reduce}
Three general operations: transforming every element, choosing some of them, reducing them to a single one.

```esempio
# Transforms, filters and summarizes a list by passing a small function to each job.

# reduce is in the module functools.
from functools import reduce

# The initial list.
numbers = [3, 8, 5, 12, 7]
# map() applies the function to every element: here the square.
print(list(map(lambda n: n * n, numbers)))
# filter() keeps the elements for which the function gives true: the remainder of the division by 2 is 1 for odd numbers.
print(list(filter(lambda n: n % 2, numbers)))
# reduce() combines the elements two at a time: here it multiplies them all.
print(reduce(lambda a, b: a * b, numbers))
```
```uscita
[9, 64, 25, 144, 49]
[3, 5, 7]
10080
```
