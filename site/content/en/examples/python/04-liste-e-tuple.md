---
titolo: Lists and tuples
obiettivo: Gathering values in order, transforming them and selecting them.
---

## Adding and removing {#adding-and-removing}
The operations at the end of the list are the fastest.

```esempio
# Changes a shopping list by adding and removing elements.

# Creates a list with two texts.
expense = ["bread", "milk"]
# append() adds at the end.
expense.append("apples")
# insert(0, …) adds in the first place: positions are counted from 0.
expense.insert(0, "eggs")
# pop() removes the last element and returns it.
removed = expense.pop()
# remove() looks for a value and removes it.
expense.remove("bread")
# Writes what is left and what pop() has removed.
print(expense, "removed:", removed)
```
```uscita
['eggs', 'milk'] removed: apples
```

## Sections of a list {#sections-of-a-list}
`[start:end:step]` creates a new list; the final bound is excluded.

```esempio
# Takes parts of a list by giving where they start and end. The final element is always excluded.

# Creates the list of the numbers from 0 to 7.
v = [0, 1, 2, 3, 4, 5, 6, 7]
# From position 2 to position 4.
print(v[2:5])
# The first three and the last three: a negative number counts from the end.
print(v[:3], v[-3:])
# Every other element.
print(v[::2])
# The whole list backwards.
print(v[::-1])
```
```uscita
[2, 3, 4]
[0, 1, 2] [5, 6, 7]
[0, 2, 4, 6]
[7, 6, 5, 4, 3, 2, 1, 0]
```

## Transforming and filtering {#transforming-and-filtering}
In a single expression: what to compute, on which values, on what condition.

```esempio
# Applies a discount of 10 percent to the prices above 5 euros.

# The initial prices.
prices = [12.0, 7.5, 30.0, 4.2]
# Builds a new list: for every price p greater than 5 computes 90 percent of it and rounds it.
discounted = [round(p * 0.9, 2) for p in prices if p > 5]
# Writes the discounted prices.
print(discounted)
```
```uscita
[10.8, 6.75, 27.0]
```

## Sorting by a criterion {#sorting-by-a-criterion}
`key` says what to compare; `reverse` inverts the order.

```esempio
# Sorts some cities, first by name and then by number of inhabitants.

# Every city is a pair: name and inhabitants in thousands.
city = [("Milan", 1371), ("Rome", 2755), ("Turin", 846)]
# sorted() puts them in order by the first element of the pair, the name.
print(sorted(city))
# key says what to sort by: lambda is a small function that takes from every pair the inhabitants, c[1]. reverse=True starts from the largest.
print(sorted(city, key=lambda c: c[1], reverse=True))
```
```uscita
[('Milan', 1371), ('Rome', 2755), ('Turin', 846)]
[('Rome', 2755), ('Milan', 1371), ('Turin', 846)]
```

## Two lists in parallel {#two-lists-in-parallel}
`zip` pairs the elements, `enumerate` adds their position.

```esempio
# Goes through two lists together and numbers the lines.

# The list of the names.
names = ["Ada", "Alan", "Grace"]
# The list of the years of birth, in the same order.
years = [1815, 1912, 1906]
# zip() pairs the elements of the two lists, enumerate() adds a number starting from 1.
for number, (name, year) in enumerate(zip(names, years), start=1):
    # Writes number, name and year.
    print(number, name, year)
```
```uscita
1 Ada 1815
2 Alan 1912
3 Grace 1906
```

## Maximum and position {#maximum-and-position}
The position is obtained by looking for the maximum among the indices.

```esempio
# Finds the largest value and the position where it is.

# The list of the sizes.
sizes = [18, 25, 21, 30, 27]
# Among all the positions chooses the one with the largest size.
position = max(range(len(sizes)), key=lambda i: sizes[i])
# Writes the value and the position, counted from 0.
print("maximum", sizes[position], "in position", position)
```
```uscita
maximum 30 in position 3
```

## One list, two names {#one-list-two-names}
Assignment does not copy: `b` refers to the same list as `a`. An independent list needs `copy`.

```esempio
# Shows the difference between giving a list a second name and making a copy of it.

# Creates a list and calls it a.
a = [1, 2, 3]
# b is a second name of the same list: no copy.
b = a
# copy() creates a new list with the same values.
c = a.copy()
# Adds an element to the list called a.
a.append(4)
# The change can be seen from b too, because the list is the same.
print(b)
# The copy has stayed as it was.
print(c)
```
```uscita
[1, 2, 3, 4]
[1, 2, 3]
```

## Table of numbers {#table-of-numbers}
A list of rows; the transposed table swaps rows and columns.

```esempio
# Swaps the rows and columns of a table of numbers.

# A table is a list of rows, and every row is a list.
table = [[1, 2, 3], [4, 5, 6]]
# zip(*table) takes the first element of every row, then the second, and so on: they are the columns.
transposed = [list(column) for column in zip(*table)]
# Goes through the rows of the new table.
for row in transposed:
    # Writes them one at a time.
    print(row)
# Adds the values of every row of the initial table.
print("sum of the rows", [sum(row) for row in table])
```
```uscita
[1, 4]
[2, 5]
[3, 6]
sum of the rows [6, 15]
```

## Removing duplicates {#removing-duplicates}
The keys of a dictionary are unique and keep the order of arrival.

```esempio
# Removes the repeated values from a list and keeps the order in which they appeared.

# The list with some repeated codes.
codes = [7, 3, 7, 9, 3, 1]
# A dictionary keeps every key only once: fromkeys() uses the codes as keys, list() takes them back.
print(list(dict.fromkeys(codes)))
```
```uscita
[7, 3, 9, 1]
```

## Tuples {#tuples}
A tuple cannot change: it is right for data that belong together, such as coordinates.

```esempio
# Uses tuples, rows of values that do not change after they are created.

# Creates a tuple with the two coordinates of a point.
point = (3, 4)
# Assigns the two values to two names at once.
x, y = point
# Computes the distance with the Pythagorean theorem; ** 0.5 is the square root.
print("distance from the origin", (x * x + y * y) ** 0.5)
# Separates the first and the last value; the asterisk gathers all the others in a list.
first, *others, last = (10, 20, 30, 40)
# Writes the three parts.
print(first, others, last)
```
```uscita
distance from the origin 5.0
10 [20, 30] 40
```

## Moving average {#moving-average}
Every value is the average of three consecutive sizes: it softens the oscillations.

```esempio
# Makes a row of sizes more regular by replacing every group of three with its average.

# The sizes.
sizes = [10, 12, 17, 13, 9, 11, 15]
# How many sizes to consider at a time.
window = 3
# For every position takes three neighboring sizes, adds them and divides by three.
average = [round(sum(sizes[i:i + window]) / window, 2)
         # The last useful position is the one from which three sizes are still left.
         for i in range(len(sizes) - window + 1)]
# Writes the averages.
print(average)
```
```uscita
[13.0, 14.0, 13.0, 11.0, 11.67]
```

## Flattening {#flattening}
From a list of lists to a single list: the two `for` are read in the order in which they would be written one inside the other.

```esempio
# Turns a list of groups into a single list of people.

# Four groups, one of which is empty.
groups = [["Ada", "Alan"], ["Grace"], [], ["Edsger", "Barbara"]]
# Takes every group and, inside every group, every name.
people = [name for group in groups for name in group]
# Writes how many people there are and the list.
print(len(people), people)
```
```uscita
5 ['Ada', 'Alan', 'Grace', 'Edsger', 'Barbara']
```
