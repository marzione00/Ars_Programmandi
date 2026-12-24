---
titolo: Texts, lists and categories
obiettivo: Splitting and counting words, gathering data of different types, giving an order to categories.
---
The functions for texts act, like the others, on whole vectors.

```esempio
# Examines and transforms three names at once.

# Three names in a vector of texts.
labels <- c("Ada", "Alan", "Grace")
# How many letters each one has.
nchar(labels)
# All in uppercase.
toupper(labels)
# substr() takes a part: from character 1 to character 1.
substr(labels, 1, 1)
# paste0() joins the pieces: every name receives the same ending.
paste0(tolower(labels), "@example.org")
# With collapse the vector becomes a single text.
paste(labels, collapse = " and ")
```
```uscita
[1] 3 4 5
[1] "ADA"   "ALAN"  "GRACE"
[1] "A" "A" "G"
[1] "ada@example.org"   "alan@example.org"  "grace@example.org"
[1] "Ada and Alan and Grace"
```

## Splitting and counting

```esempio
# Counts the words of a sentence.

# The sentence to examine.
sentence <- "The cat sleeps, the dog does not: the cat is lazy."
# gsub() replaces: here it removes the punctuation marks by putting nothing in their place.
clean <- gsub("[[:punct:]]", "", tolower(sentence))
# strsplit() splits where it finds a space. It returns a list: [[1]] takes its first element.
words <- strsplit(clean, " ")[[1]]
# How many words there are.
length(words)
# How many times each one appears, from the most frequent.
sort(table(words), decreasing = TRUE)
```
```uscita
[1] 11
words
   the    cat   does    dog     is   lazy    not sleeps
     3      2      1      1      1      1      1      1
```

## Lists

A vector contains values of the same type. A **list** can contain anything, including other vectors and tables, each with its own name.

```esempio
# Gathers in a list what is known about an experiment.

# A list can contain elements of different type and length, each with a name.
test <- list(title = "Pendulum", measurements = c(1.42, 1.44, 1.41), valid = TRUE)
# The sign $ takes an element by name.
test$title
# The element measurements is a vector: it can be used in a calculation.
mean(test$measurements)
# Assigning to a new name adds an element.
test$error <- sd(test$measurements)
# names() lists what the list contains.
names(test)
```
```uscita
[1] "Pendulum"
[1] 1.423333
[1] "title"        "measurements" "valid"        "error"
```

Many statistical functions return a list: the result of `t.test`, for example, contains the p-value, the confidence interval and more, and every part is taken with `$`.

## Categories

A **factor** keeps a closed set of categories, with the order chosen by whoever analyzes the data.

```esempio
# Counts some answers respecting their natural order.

# The answers as they arrived.
answers <- c("medium", "high", "low", "high", "medium", "high")
# Without an order, table() uses the alphabetical one.
table(answers)
# levels sets the categories and their order.
level <- factor(answers, levels = c("low", "medium", "high"))
# Counts the answers by level, in the chosen order.
table(level)
```
```uscita
answers
  high    low medium
     3      1      2
level
   low medium   high
     1      2      3
```

## Esercizio: The initials {#iniziali}
The program reads a full name, written all in lowercase, and writes the uppercase initials joined together. For `rita levi montalcini` it writes `RLM`.

```inizio
name <- readline()
```
```soluzione
# Reads the name.
name <- readline()
# Splits it into words.
words <- strsplit(name, " ")[[1]]
# First letter of each, in uppercase, all joined.
cat(paste(toupper(substr(words, 1, 1)), collapse = ""), "\n")
```
```sbagliata
name <- readline()
cat(toupper(substr(name, 1, 1)), "\n")
```
```sbagliata
name <- readline()
words <- strsplit(name, " ")[[1]]
cat(toupper(substr(words, 1, 1)), "\n")
```
```prova ingresso="rita levi montalcini\n"
RLM
```
```prova nome="Two words." ingresso="ada lovelace\n"
AL
```
```suggerimento
`substr` works on all the words together.
```
```suggerimento
`paste(..., collapse = "")` joins the elements of a vector without spaces.
```

## Esercizio: The longest word {#lunga}
The program reads a sentence without punctuation and writes the longest word; if there is more than one, the first.

```inizio
words <- strsplit(readline(), " ")[[1]]
```
```soluzione
# Splits the sentence into words.
words <- strsplit(readline(), " ")[[1]]
# which.max() gives the position of the first highest value.
cat(words[which.max(nchar(words))], "\n")
```
```sbagliata
words <- strsplit(readline(), " ")[[1]]
cat(max(words), "\n")
```
```prova ingresso="the library opens at nine\n"
library
```
```prova nome="Several words of the same length: the first one counts." ingresso="rain star moon\n"
rain
```
```suggerimento
`nchar(words)` gives the length of every word.
```
```suggerimento
`max` on texts follows the alphabetical order: look for the maximum of the lengths.
```
