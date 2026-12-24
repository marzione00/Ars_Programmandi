---
titolo: Algorithms
obiettivo: Searching, sorting, exploring: the classic procedures in a few lines.
---

## Linear search {#linear-search}
One element is looked at after the other: with arbitrary data there is no better way.

```esempio
# Looks for a value in a list by looking at the elements one after the other.

# The function receives the list and the value to look for.
def search(values, target):
    # enumerate() gives the position and the value of every element.
    for i, value in enumerate(values):
        # Compares the value with the one to look for.
        if value == target:
            # If it is the one, returns the position and stops searching.
            return i
    # If the loop ends, the value is not there: −1 is the agreed answer.
    return -1

# The 9 is in position 2.
print(search([8, 3, 9, 1], 9))
# The 5 is not there.
print(search([8, 3, 9, 1], 5))
```
```uscita
2
-1
```

## Binary search {#binary-search}
In a sorted list every comparison eliminates half of the remaining values.

```esempio
# Looks for a value in a sorted list, halving at every step the part where it can be.

# The function receives the sorted list and the value to look for.
def search(values, target):
    # The area to examine goes from the first to the last position; steps counts the attempts.
    low, high, steps = 0, len(values) - 1, 0
    # Goes on as long as the area is not empty.
    while low <= high:
        # Counts an attempt.
        steps += 1
        # Finds the position in the middle of the area.
        center = (low + high) // 2
        # Looks at the element that is there.
        if values[center] == target:
            # If it is the one being looked for, returns position and steps.
            return center, steps
        # If it is smaller, the value being looked for is further on.
        if values[center] < target:
            # Keeps only the right half.
            low = center + 1
        else:
            # Otherwise keeps only the left half.
            high = center - 1
    # The area is empty: the value is not there.
    return -1, steps

# Prepares a million even numbers, already in order.
numbers = list(range(0, 2_000_000, 2))
# Finds the value in about twenty steps.
print(search(numbers, 777_778))
# 5 is odd: it is missing, and this too is found out in about twenty steps.
print(search(numbers, 5))
```
```uscita
(388889, 20)
(-1, 20)
```

## Insertion sort {#insertion-sort}
Like cards in the hand: every value slides to the left as far as its own place.

```esempio
# Puts a list in order the way cards are sorted in the hand: takes a value and inserts it in its place among the previous ones.

# The function changes the list it receives.
def sort_items(v):
    # Begins from the second element.
    for i in range(1, len(v)):
        # Takes the value to place and remembers its position.
        value, j = v[i], i
        # As long as the value before it is larger.
        while j > 0 and v[j - 1] > value:
            # Moves that value one place to the right.
            v[j] = v[j - 1]
            # Moves back by one position.
            j -= 1
        # It has found the place: puts the value there.
        v[j] = value
        # Writes the list after every insertion.
        print(v)

# Sorts five numbers.
sort_items([5, 2, 4, 6, 1])
```
```uscita
[2, 5, 4, 6, 1]
[2, 4, 5, 6, 1]
[2, 4, 5, 6, 1]
[1, 2, 4, 5, 6]
```

## Merge sort {#merge-sort}
The two halves are sorted, then merged by taking each time the smaller of their two first elements.

```esempio
# Puts a list in order by dividing it in half, sorting the two parts and merging them.

# The function returns a new list.
def sort_items(v):
    # A list with fewer than two elements is already in order.
    if len(v) < 2:
        # Returns it as it is.
        return v
    # Finds the half.
    center = len(v) // 2
    # Sorts the two halves by calling itself.
    a, b = sort_items(v[:center]), sort_items(v[center:])
    # Prepares the list of the result and a position for each half.
    united, i, j = [], 0, 0
    # As long as both halves still have elements.
    while i < len(a) and j < len(b):
        # Compares the first two not used yet.
        if a[i] <= b[j]:
            # Takes the smaller one and moves forward in that half.
            united.append(a[i]); i += 1
        else:
            # The same for the other half.
            united.append(b[j]); j += 1
    # One of the two is finished: adds at the end what is left of the other.
    return united + a[i:] + b[j:]

# Sorts seven numbers.
print(sort_items([38, 27, 43, 3, 9, 82, 10]))
```
```uscita
[3, 9, 10, 27, 38, 43, 82]
```

## Quicksort {#quicksort}
A value chosen as pivot divides the others into smaller and larger ones; the two parts are sorted in the same way.

```esempio
# Puts a list in order by choosing a value, the pivot, and separating the smaller ones from the larger ones.

# The function returns a new list.
def quicksort(v):
    # With fewer than two elements there is nothing to sort.
    if len(v) < 2:
        # Returns the list as it is.
        return v
    # The pivot is the middle element.
    pivot = v[len(v) // 2]
    # First come the smaller ones, sorted in the same way.
    return (quicksort([x for x in v if x < pivot])
            # Then those equal to the pivot.
            + [x for x in v if x == pivot]
            # Finally the larger ones, sorted in the same way.
            + quicksort([x for x in v if x > pivot]))

# Sorts seven numbers.
print(quicksort([33, 4, 15, 8, 42, 8, 1]))
```
```uscita
[1, 4, 8, 8, 15, 33, 42]
```

## Greatest common divisor {#greatest-common-divisor}
Euclid’s algorithm replaces the pair with the divisor and the remainder, until the remainder is zero.

```esempio
# Finds the greatest common divisor of two numbers with Euclid’s method.

# The function receives the two numbers.
def gcd(a, b):
    # Goes on as long as the second number is different from zero.
    while b:
        # Writes the pair, to follow the steps.
        print(a, b)
        # The first becomes the second; the second becomes the remainder of the division.
        a, b = b, a % b
    # When the remainder is zero, the first number is the result.
    return a

# Computes the greatest common divisor of 1071 and 462.
print("GCD", gcd(1071, 462))
```
```uscita
1071 462
462 147
147 21
GCD 21
```

## Sieve of Eratosthenes {#sieve-of-eratosthenes}
The multiples of every prime are crossed out; what is left is prime.

```esempio
# Finds the primes with the sieve of Eratosthenes: starts from all the numbers and crosses out the multiples.

# The function receives the limit.
def primes(limit):
    # Prepares a list of True: at the beginning all the numbers are candidates.
    sieve = [True] * (limit + 1)
    # 0 and 1 are not primes.
    sieve[0:2] = [False, False]
    # Tries the numbers up to the square root of the limit.
    for n in range(2, int(limit ** 0.5) + 1):
        # If n has not been crossed out, it is prime.
        if sieve[n]:
            # Goes through its multiples starting from n times n.
            for multiple in range(n * n, limit + 1, n):
                # Crosses them out.
                sieve[multiple] = False
    # Gathers the numbers that are left.
    return [n for n, first in enumerate(sieve) if first]

# Writes the primes up to 60.
print(primes(60))
# Counts those up to one hundred thousand.
print(len(primes(100_000)))
```
```uscita
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59]
9592
```

## Factoring into primes {#factoring-into-primes}
Divide by the smallest possible factor as long as it works.

```esempio
# Breaks a number into prime factors: 360 becomes 2, 2, 2, 3, 3, 5.

# The function receives the number.
def factors(n):
    # The list of the factors is empty and the first divisor to try is 2.
    found_items, d = [], 2
    # Beyond the square root there is no need to search.
    while d * d <= n:
        # As long as d divides n without remainder.
        while n % d == 0:
            # Adds d to the factors.
            found_items.append(d)
            # Divides n by d.
            n //= d
        # Goes to the next divisor.
        d += 1
    # If a number greater than 1 is left, it is the last factor.
    return found_items + ([n] if n > 1 else [])

# Factors 360.
print(factors(360))
# Factors 2026.
print(factors(2026))
```
```uscita
[2, 2, 2, 3, 3, 5]
[2, 1013]
```

## Balanced parentheses {#balanced-parentheses}
Every closed parenthesis must match the last one opened: a stack remembers them in the right order.

```esempio
# Checks that every parenthesis opened in a text is closed, and in the right order.

# The function receives the text.
def balanced(text):
    # A dictionary links every closing sign to its opening one; the stack remembers the parentheses still open.
    pairs, stack = {")": "(", "]": "[", "}": "{"}, []
    # Looks at one character at a time.
    for c in text:
        # Is it an open parenthesis?
        if c in "([{":
            # Puts it on top of the stack.
            stack.append(c)
        # If it is a closing one, it must match the last one opened.
        elif c in pairs and (not stack or stack.pop() != pairs[c]):
            # Otherwise the text is wrong.
            return False
    # At the end nothing must be left open.
    return not stack

# A correct text.
print(balanced("f(a[2], {x})"))
# A wrong text: the square bracket has not been closed.
print(balanced("f(a[2)]"))
```
```uscita
True
False
```

## Maze: the shortest way {#maze-the-shortest-way}
A breadth-first visit reaches the nearest squares first: the first arrival at the exit is also the shortest.

```esempio
# Finds the shortest way out of a maze by exploring the nearest squares first and then the distant ones.

# deque is a queue: elements are added at the end and taken from the beginning.
from collections import deque

# The grid: S is the start, E the exit, # a wall.
grid = ["S.#.",
         # Second row of the grid.
         "..#.",
         # Third row.
         "#...",
         # Fourth row.
         "#.#E"]
# The queue contains the start; distance remembers how many steps every square needs.
queue, distance = deque([(0, 0)]), {(0, 0): 0}
# As long as there are squares to explore.
while queue:
    # Takes the first one in the queue: row and column.
    r, c = queue.popleft()
    # Is it the exit?
    if grid[r][c] == "E":
        # Writes how many steps were needed.
        print("exit in", distance[r, c], "steps")
        # It is done.
        break
    # Looks at the four neighboring squares: below, above, to the right, to the left.
    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
        # It is fine if it is in the grid, is not a wall and has not been seen yet.
        if 0 <= nr < 4 and 0 <= nc < 4 and grid[nr][nc] != "#" and (nr, nc) not in distance:
            # It is one step further than the square it is reached from.
            distance[nr, nc] = distance[r, c] + 1
            # Puts it in the queue.
            queue.append((nr, nc))
```
```uscita
exit in 6 steps
```

## Dijkstra’s shortest paths {#dijkstras-shortest-paths}
Each time the city visited is the one reachable by the shortest road among those known.

```esempio
# Finds the shortest road from one city to all the others with Dijkstra’s method.

# heapq maintains a list from which the smallest element is always taken.
import heapq

# For every city, its neighbors and the kilometers.
roads = {
    # From A to B it takes 7 and to C 3; from C, B can be reached in 1.
    "A": {"B": 7, "C": 3}, "B": {"D": 2}, "C": {"B": 1, "D": 8}, "D": {},
}
# The distance of A is zero; the queue contains only the start.
distances, queue = {"A": 0}, [(0, "A")]
# As long as there is something in the queue.
while queue:
    # Takes the nearest city, near, among those waiting.
    km, city = heapq.heappop(queue)
    # If a shorter road has been found in the meantime, this entry is old.
    if km > distances[city]:
        # Goes to the next one.
        continue
    # Goes through the roads that start from here.
    for near, segment in roads[city].items():
        # Computes the distance passing through this city.
        new_one = km + segment
        # Is it shorter than the known one? inf is infinite, for cities never reached.
        if new_one < distances.get(near, float("inf")):
            # Keeps the better distance.
            distances[near] = new_one
            # Puts the city in the queue.
            heapq.heappush(queue, (new_one, near))
# Writes the distances: for B it is better to pass through C.
print(distances)
```
```uscita
{'A': 0, 'B': 4, 'C': 3, 'D': 6}
```

## Change with few coins {#change-with-few-coins}
Dynamic programming: the minimum number for every amount is obtained from the smaller ones.

```esempio
# Finds the minimum number of coins that make up a sum.

# The function receives the amount and the values of the coins.
def fewest_coins(amount, cuts):
    # smallest[v] will say how many coins are needed for v; at the beginning it holds a number that is too large.
    smallest = [0] + [amount + 1] * amount
    # Solves the small amounts first, then the larger ones.
    for value in range(1, amount + 1):
        # Tries every coin.
        for cut in cuts:
            # The coin must fit in the amount.
            if cut <= value:
                # Using it costs one coin plus those for the rest, already computed: keeps the best choice.
                smallest[value] = min(smallest[value], smallest[value - cut] + 1)
    # Returns the answer for the whole amount.
    return smallest[amount]

# For 63 three coins of 21 are enough.
print(fewest_coins(63, [1, 5, 10, 21, 25]))
```
```uscita
3
```

## Eight queens {#eight-queens}
One row is tried at a time, going back when no column is free.

```esempio
# Counts in how many ways n queens can be placed on a chessboard without threatening one another.

# row is the one to fill, choices contains the columns already taken.
def queens(n, row=0, choices=()):
    # All the rows have been filled.
    if row == n:
        # It has found a way.
        return 1
    # Tries every column of this row and adds the ways that come from it.
    return sum(queens(n, row + 1, choices + (c,)) for c in range(n)
               # A column is fine if no queen is on the same column or on the same diagonal.
               if all(c != d and abs(c - d) != row - r for r, d in enumerate(choices)))

# Counts the ways for chessboards from 1 to 7.
print([queens(n) for n in range(1, 8)])
```
```uscita
[1, 0, 0, 2, 10, 4, 40]
```

## Pi by chance {#pi-by-chance}
The fraction of random points that falls in the circle approaches π/4. The seed makes the experiment repeatable.

```esempio
# Estimates pi by throwing random points in a square and counting those inside a quarter of a circle.

# Loads the module of random numbers.
import random

# seed() fixes the starting point: the result repeats itself exactly.
random.seed(2026)
# The number of points; the underscore separates the thousands.
tests = 100_000
# A point is inside if x² + y² does not go over 1. Every true counts 1, and sum() counts them.
inside = sum(random.random() ** 2 + random.random() ** 2 <= 1 for _ in range(tests))
# The share of the points inside, multiplied by 4, approaches pi.
print(round(4 * inside / tests, 2))
```
```uscita
3.15
```
