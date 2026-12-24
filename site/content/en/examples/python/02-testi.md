---
titolo: Texts
obiettivo: Searching, splitting, counting and formatting characters and words.
---

## Capital initials {#capital-initials}
From the full name to the initials, taking the first character of every word.

```esempio
# Takes a full name and gets its initials, then writes it again with capital letters.

# The name, all in lowercase.
name = "rita levi montalcini"
# split() divides it into words; it takes the first letter of each, [0], and makes it uppercase; join() puts them together without spaces.
initials = "".join(word[0].upper() for word in name.split())
# Writes the initials.
print(initials)
# title() puts a capital letter at the beginning of every word.
print(name.title())
```
```uscita
RLM
Rita Levi Montalcini
```

## Counting the vowels {#counting-the-vowels}
The operator `in` checks whether a character belongs to a group.

```esempio
# Counts how many vowels a sentence contains.

# The sentence to examine.
text = "The library opens at nine"
# Looks at one character at a time, in lowercase; every vowel counts 1, and sum() adds them.
vowels = sum(1 for character in text.lower() if character in "aeiou")
# Writes the count and the total number of characters, which len() counts with the spaces included.
print(vowels, "vowels out of", len(text), "characters")
```
```uscita
8 vowels out of 25 characters
```

## Palindrome {#palindrome}
Only the letters are compared, without spaces or capitals, with the reversed sequence.

```esempio
# Checks whether a sentence reads the same backwards, ignoring spaces and capitals.

# Creates the function palindrome, which receives a sentence.
def palindrome(sentence):
    # Builds the list of the letters only, in lowercase; isalpha() recognizes the letters.
    letters = [c for c in sentence.lower() if c.isalpha()]
    # [::-1] reverses the list; the comparison answers true if it is equal to the initial one.
    return letters == letters[::-1]

# A palindrome sentence: writes True.
print(palindrome("Never odd or even"))
# Any other sentence: writes False.
print(palindrome("Tomorrow it rains"))
```
```uscita
True
False
```

## Most frequent words {#most-frequent-words}
`Counter` counts the elements and returns them from the most common.

```esempio
# Finds the three most used words in a text.

# Takes from the module collections the tool Counter, which counts.
from collections import Counter

# The text to examine.
text = "the cat and the dog and the mouse and the moon"
# split() divides it into words, Counter counts them, most_common(3) gives the first three with their number.
for word, times in Counter(text.split()).most_common(3):
    # Writes the word, on six places, and how many times it appears.
    print(f"{word:6} {times}")
```
```uscita
the    4
and    3
cat    1
```

## An aligned table {#an-aligned-table}
After the colon come width, alignment and decimals.

```esempio
# Writes a list of articles in aligned columns.

# Every article is a triple: name, price, number of pieces. The triples are in a list.
rows = [("Pencil", 0.8, 12), ("Notebook", 2.35, 4), ("Backpack", 39.9, 1)]
# Writes the titles: < aligns to the left, > to the right, the number says how many places to reserve.
print(f"{'Article':<10}{'Price':>8}{'Pieces':>7}")
# Takes one triple at a time and names its three values.
for name, price, pieces in rows:
    # Writes the row with the same widths; .2f asks for two decimal digits.
    print(f"{name:<10}{price:>8.2f}{pieces:>7}")
```
```uscita
Article      Price Pieces
Pencil        0.80     12
Notebook      2.35      4
Backpack     39.90      1
```

## Caesar cipher {#caesar-cipher}
Every letter moves forward by a fixed number of places. It is a historical exercise: it is broken in moments.

```esempio
# Encrypts a message by moving every letter a few places along the alphabet. It is an ancient method, easy to break.

# The function receives the text and the key, that is how many places to shift.
def caesar(text, key):
    # The result starts empty.
    result = ""
    # Takes one character at a time.
    for c in text:
        # Works only on letters without accents; spaces and signs stay as they are.
        if c.isascii() and c.isalpha():
            # ord() gives the number of a character: here that of A, uppercase or lowercase like the letter.
            base = ord("A") if c.isupper() else ord("a")
            # Moves the letter; % 26 makes it start again from A after Z; chr() turns the number back into a letter.
            c = chr((ord(c) - base + key) % 26 + base)
        # Adds the character to the result.
        result += c
    # Returns the encrypted text.
    return result

# Encrypts a sentence, moving it by three places.
secret = caesar("Cross the river", 3)
# Writes it.
print(secret)
# With the opposite key the initial sentence comes back.
print(caesar(secret, -3))
```
```uscita
Furvv wkh ulyhu
Cross the river
```

## Anagrams {#anagrams}
Two words are anagrams when their letters, once sorted, match.

```esempio
# Says whether two words are made of the same letters.

# The function receives the two words.
def anagrams(a, b):
    # sorted() puts the letters of each in order: if the two rows are equal, they are anagrams.
    return sorted(a.lower()) == sorted(b.lower())

# listen and silent have the same letters: writes True.
print(anagrams("listen", "silent"))
# lake and lane do not: writes False.
print(anagrams("lake", "lane"))
```
```uscita
True
False
```

## Separating a file name {#separating-a-file-name}
The module `pathlib` knows the parts of a path.

```esempio
# Divides the path of a file into its parts: folder, name, extension.

# Takes the tool that knows the form of paths, without opening the files.
from pathlib import PurePosixPath

# Creates the path to examine.
path = PurePosixPath("data/2026/sizes.january.csv")
# name is the full name of the file.
print(path.name)
# stem is the name without the last extension.
print(path.stem)
# suffix is the last extension, with the point.
print(path.suffix)
# parent is the folder that contains the file.
print(path.parent)
```
```uscita
sizes.january.csv
sizes.january
.csv
data/2026
```

## Regular expressions {#regular-expressions}
The pattern describes the form of a date; the groups between parentheses return its parts.

```esempio
# Looks for dates inside a text and writes them again with the year in front.

# Loads the module of regular expressions, which describe the form of a text.
import re

# The text that contains two dates.
text = "Delivery 14/03/2026, review 02/04/2026."
# \d{2} means two digits; the parentheses separate day, month and year. findall() gives all the dates it finds.
for day, month, year in re.findall(r"(\d{2})/(\d{2})/(\d{4})", text):
    # Writes every date in the order year, month, day.
    print(f"{year}-{month}-{day}")
```
```uscita
2026-03-14
2026-04-02
```

## Characters and codes {#characters-and-codes}
Every character has a Unicode number and, in UTF-8, one or more bytes.

```esempio
# Shows the number that corresponds to every character and the bytes that keep it in UTF-8.

# Examines four characters, one at a time.
for c in "Aè€😀":
    # encode() turns the character into the bytes that end up in memory or in files.
    encoding_of = c.encode("utf-8")
    # ord() gives the number of the character, len() how many bytes it takes, hex() writes them in base 16.
    print(c, ord(c), len(encoding_of), encoding_of.hex(" "))
```
```uscita
A 65 1 41
è 232 2 c3 a8
€ 8364 3 e2 82 ac
😀 128512 4 f0 9f 98 80
```

## Compressing repetitions {#compressing-repetitions}
`groupby` gathers equal consecutive characters: the string gets shorter when the repetitions are long.

```esempio
# Shortens a text by writing how many times each character is repeated: aaa becomes 3a.

# Takes groupby, which gathers equal neighboring elements.
from itertools import groupby

# The function receives the text.
def compress(text):
    # For every group writes how many elements it contains and the character, then joins everything.
    return "".join(f"{len(list(group))}{c}" for c, group in groupby(text))

# A text with many repetitions gets shorter.
print(compress("aaabbbbccd"))
# A text without repetitions gets longer: the method does not always pay off.
print(compress("abcd"))
```
```uscita
3a4b2c1d
1a1b1c1d
```

## Breaking lines {#breaking-lines}
`textwrap` divides a long text into lines of a maximum width.

```esempio
# Divides a long sentence into lines of limited width without breaking the words.

# Loads the module that arranges texts in lines.
import textwrap

# The sentence; two quoted texts written one after the other become a single one.
text = ("A program is read many more times than it is written: "
         "clarity is worth more than a line saved.")
# fill() starts a new line before going over 36 characters.
print(textwrap.fill(text, width=36))
```
```uscita
A program is read many more times
than it is written: clarity is worth
more than a line saved.
```
