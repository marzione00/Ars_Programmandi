---
titolo: Texts and dictionaries
obiettivo: Splitting a text and associating values with keys.
---
A text is a sequence of characters and is gone through like a list. Its methods return new texts, because the initial one cannot change.

```esempio
# Cleans a sentence and examines it.

# A text with useless spaces at the beginning and at the end.
sentence = "  The size comes before the model  "
# strip() removes the spaces at the two ends and gives a new text.
clean = sentence.strip()
# upper() writes it in uppercase.
print(clean.upper())
# replace() replaces a word.
print(clean.replace("model", "calculation"))
# split() divides the text into a list of words.
print(clean.split())
# in says whether a word is present, count() how many times a letter appears.
print("size" in clean, clean.count("e"))
# join() joins several texts with a separator.
print("-".join(["2026", "12", "22"]))
```
```uscita
THE SIZE COMES BEFORE THE MODEL
The size comes before the calculation
['The', 'size', 'comes', 'before', 'the', 'model']
True 7
2026-12-22
```

`split` divides a text where it finds spaces, or the separator given between parentheses; `join` does the opposite.

## Dictionaries

A list associates a value with a position, a dictionary associates it with a key chosen by the programmer.

```esempio
# A dictionary associates every material with its density, in grams per cubic centimeter.

# Curly brackets gather pairs: key, colon, value.
density = {"water": 1.00, "iron": 7.87, "oro": 19.32}
# Between square brackets there is the key, not a position.
print(density["iron"])
# A new key adds a pair.
density["aluminum"] = 2.70
# items() gives the key and the value at every pass.
for material, value in density.items():
    # Writes the pair with two decimals.
    print(f"{material}: {value:.2f}")
# in checks whether a key exists.
print("copper" in density)
# get() makes it possible to give an answer when the key is missing.
print(density.get("copper", "value not available"))
```
```uscita
7.87
water: 1.00
iron: 7.87
oro: 19.32
aluminum: 2.70
False
value not available
```

The form `density["copper"]` would interrupt the program with a `KeyError`. `get` instead returns the second argument when the key is missing.

## Counting

Counting how many times each element appears is the most frequent use of a dictionary: the keys are the elements, the values are the counts.

```esempio
# Counts how many times every letter of a word appears.

# An empty dictionary.
counts = {}
# A text is gone through one letter at a time.
for letter in "banana":
    # get() gives the current count, or 0 the first time; then 1 is added.
    counts[letter] = counts.get(letter, 0) + 1
# Shows the counts.
print(counts)
```
```uscita
{'b': 1, 'a': 3, 'n': 2}
```

## Esercizio: Word count {#parole}
Read a sentence and count how many times each word appears, without distinguishing between uppercase and lowercase. Print the words in alphabetical order, one per line, in the format `word: count`.

```inizio
sentence = input()
```
```soluzione
sentence = input()
counts = {}
for word in sentence.lower().split():
    counts[word] = counts.get(word, 0) + 1
for word in sorted(counts):
    print(f"{word}: {counts[word]}")
```
```sbagliata
sentence = input()
counts = {}
for word in sentence.split():
    counts[word] = counts.get(word, 0) + 1
for word in sorted(counts):
    print(f"{word}: {counts[word]}")
```
```sbagliata
sentence = input()
counts = {}
for word in sentence.lower().split():
    counts[word] = counts.get(word, 0) + 1
for word in counts:
    print(f"{word}: {counts[word]}")
```
```prova ingresso="the cat and the mouse\n"
and: 1
cat: 1
mouse: 1
the: 2
```
```prova nome="Uppercase and lowercase refer to the same word." ingresso="One king one day one Kingdom\n"
day: 1
king: 1
kingdom: 1
one: 3
```
```suggerimento
`sentence.lower()` is the sentence in lowercase; `split()` divides it into words.
```
```suggerimento
`sorted(counts)` returns the keys in alphabetical order.
```

## Esercizio: Palindromes {#palindromo}
Write the function `palindrome(text)` that returns `True` if the text reads the same in both directions. Spaces and differences between uppercase and lowercase do not count: `Anna` and `never odd or even` are palindromes.

```inizio
def palindrome(text):
    """True if the text is the same when read backwards."""
    
```
```soluzione
def palindrome(text):
    """True if the text is the same when read backwards."""
    letters = text.lower().replace(" ", "")
    return letters == letters[::-1]
```
```sbagliata
def palindrome(text):
    return text == text[::-1]
```
```verifica nome="palindrome(\"Anna\")" uscita="True"
from @MODULO@ import palindrome
print(palindrome("Anna"))
```
```verifica nome="A sentence with spaces" uscita="True"
from @MODULO@ import palindrome
print(palindrome("never odd or even"))
```
```verifica nome="A text that is not a palindrome" uscita="False"
from @MODULO@ import palindrome
print(palindrome("laboratory"))
```
```suggerimento
First prepare the text: lowercase and without spaces.
```
```suggerimento
`t[::-1]` is the text `t` read from the end to the beginning.
```
