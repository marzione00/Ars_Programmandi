---
titolo: Dictionaries and sets
obiettivo: Finding a value from its key, comparing collections without duplicates.
---

## A phonebook {#a-phonebook}
`get` answers with a fallback value when the key is missing.

```esempio
# Keeps some telephone numbers in a dictionary, which links a value to every name.

# Creates the dictionary: the key is on the left of the colon, the value on the right.
phonebook = {"Ada": "02 555 01", "Alan": "02 555 02"}
# Assigning to a new key adds an entry.
phonebook["Grace"] = "02 555 03"
# The key goes between square brackets to get the value.
print(phonebook["Alan"])
# get() avoids the error when the key is missing: it returns the given text.
print(phonebook.get("Edsger", "number not found"))
# in asks whether a key exists; len() counts the entries.
print("Ada" in phonebook, len(phonebook))
```
```uscita
02 555 02
number not found
True 3
```

## Going through keys and values {#going-through-keys-and-values}
`items` returns the pairs in the order in which they were inserted.

```esempio
# Writes the price list of the fruit and finds the most expensive one.

# Every fruit is linked to a price per kilo.
prices = {"apples": 2.4, "pears": 3.1, "grape": 4.8}
# items() gives one pair at a time: key and value.
for fruit, price in prices.items():
    # Writes the name on six places and the price with two decimals.
    print(f"{fruit:6} {price:.2f} €/kg")
# max() looks for the key whose price, given by get, is the highest.
print("most expensive:", max(prices, key=prices.get))
```
```uscita
apples 2.40 €/kg
pears  3.10 €/kg
grape  4.80 €/kg
most expensive: grape
```

## Counting the letters {#counting-the-letters}
Every letter that is met increases its own counter, which starts from zero.

```esempio
# Counts how many times every letter of a word appears.

# Begins with an empty dictionary.
count = {}
# Takes one letter at a time.
for letter in "mississippi":
    # get() gives the count so far, or 0 if the letter is new; then adds 1.
    count[letter] = count.get(letter, 0) + 1
# Writes the dictionary with all the counts.
print(count)
```
```uscita
{'m': 1, 'i': 4, 's': 4, 'p': 2}
```

## Grouping {#grouping}
`defaultdict` creates by itself the empty list for a new key.

```esempio
# Groups some words by their first letter.

# defaultdict is a dictionary that creates by itself the value of a new key.
from collections import defaultdict

# The words to group.
words = ["sun", "moon", "star", "mill", "lane", "river"]
# Every new key starts from an empty list.
by_initial = defaultdict(list)
# Takes one word at a time.
for word in words:
    # Adds it to the list of its first letter.
    by_initial[word[0]].append(word)
# dict() turns it into an ordinary dictionary, easier to read.
print(dict(by_initial))
```
```uscita
{'s': ['sun', 'star'], 'm': ['moon', 'mill'], 'l': ['lane'], 'r': ['river']}
```

## Inverting a dictionary {#inverting-a-dictionary}
Keys and values are exchanged: it works if the values are all different.

```esempio
# Exchanges keys and values: from code to city becomes from city to code.

# The initial dictionary.
codes = {"MI": "Milan", "TO": "Turin", "NA": "Naples"}
# Builds a new dictionary in which the name is the key and the code is the value.
names = {name: code for code, name in codes.items()}
# Asks for the code of Naples.
print(names["Naples"])
```
```uscita
NA
```

## Operations between sets {#operations-between-sets}
Union, intersection and difference answer questions about two groups.

```esempio
# Compares two groups of people with sets, collections without duplicates and without order.

# Who studies English. Braces without colons create a set.
english = {"Ada", "Alan", "Grace"}
# Who studies German.
german = {"Alan", "Edsger"}
# & keeps who is in both; sorted() puts them in alphabetical order.
print("both", sorted(english & german))
# | gathers who is in at least one.
print("at least one", sorted(english | german))
# - removes from the first those who are also in the second.
print("only English", sorted(english - german))
```
```uscita
both ['Alan']
at least one ['Ada', 'Alan', 'Edsger', 'Grace']
only English ['Ada', 'Grace']
```

## Nested dictionaries {#nested-dictionaries}
A value can itself be a dictionary: the data are reached one level at a time.

```esempio
# Keeps the cards of the students in a dictionary that contains other dictionaries, and computes their averages.

# The key is the code of the student, the value is their card.
students = {
    # Every card is itself a dictionary, with a name and a list of grades.
    "s01": {"name": "Ada", "grades": [28, 30]},
    # The second card has three grades.
    "s02": {"name": "Alan", "grades": [25, 27, 30]},
}
# Takes one code and its card at a time.
for code, card in students.items():
    # Adds the grades and divides by how many they are.
    average = sum(card["grades"]) / len(card["grades"])
    # Writes code, name and average with two decimals.
    print(code, card["name"], round(average, 2))
```
```uscita
s01 Ada 29.0
s02 Alan 27.33
```

## Sorting by value {#sorting-by-value}
The pairs are sorted with a key that looks at the second element.

```esempio
# Makes the ranking of three teams by their points.

# Every team is linked to its points.
points = {"reds": 41, "greens": 57, "blues": 49}
# Sorts the pairs by the second element, the points, from the highest to the lowest.
ranking = sorted(points.items(), key=lambda pair: pair[1], reverse=True)
# enumerate() numbers the places starting from 1; every pair is divided into team and points.
for place, (team, value) in enumerate(ranking, 1):
    # Writes place, team and points.
    print(place, team, value)
```
```uscita
1 greens 57
2 blues 49
3 reds 41
```

## Remembering the results {#remembering-the-results}
The dictionary keeps the values already computed: every element of the sequence is computed only once.

```esempio
# Computes the Fibonacci numbers remembering those already found, so that each one is computed only once.

# The first two numbers are already known.
remembered = {0: 0, 1: 1}

# The function receives the position of the number.
def fib(n):
    # Checks whether the result has not been computed yet.
    if n not in remembered:
        # In that case adds the two previous numbers and keeps the result.
        remembered[n] = fib(n - 1) + fib(n - 2)
    # Returns the value that was kept.
    return remembered[n]

# Asks for the number in position 80: without remembering it would take thousands of years.
print(fib(80))
# Writes how many values have been kept.
print(len(remembered), "values kept")
```
```uscita
23416728348467685
81 values kept
```

## Joining dictionaries {#joining-dictionaries}
With `|` the values of the dictionary on the right prevail.

```esempio
# Starts from the default settings and updates them with the choices of the person using the program.

# The default settings.
defaults = {"color": "black", "rows": 20, "margin": 2}
# The choices: only the color changes.
choices = {"color": "blues"}
# | joins the two dictionaries; for the keys in common the second one counts.
print(defaults | choices)
```
```uscita
{'color': 'blues', 'rows': 20, 'margin': 2}
```
