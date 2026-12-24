---
titolo: Texts and dates
obiettivo: Composing, searching and transforming texts; counting days.
---

## Composing a text {#composing-a-text}
`paste` joins with a space, `paste0` without one, `sprintf` according to a template.

```esempio
# Composes texts by joining words, numbers and values kept in a variable.

# Assigns the text Ada to the variable name. Texts go between quotes.
name <- "Ada"
# paste() joins the pieces putting a space in between.
paste("Good morning,", name)
# paste0() joins without a space: with the numbers from 1 to 3 it produces three file names.
paste0("file", 1:3, ".csv")
# sprintf() fills in a template: %s becomes a text, %.1f a number with one decimal.
sprintf("%s has an average of %.1f", name, 28.456)
```
```uscita
[1] "Good morning, Ada"
[1] "file1.csv" "file2.csv" "file3.csv"
[1] "Ada has an average of 28.5"
```

## Length and parts {#length-and-parts}
`substr` extracts by position, `strsplit` divides where it finds the separator.

```esempio
# Measures a word, takes a part of it and divides a text into pieces.

# Assigns a word to the variable word.
word <- "statistics"
# nchar() counts the characters.
nchar(word)
# substr() takes the characters from 1 to 4, toupper() writes them in uppercase.
toupper(substr(word, 1, 4))
# strsplit() divides where it finds the semicolon; [[1]] takes the first result of the list.
strsplit("12;7;30", ";")[[1]]
```
```uscita
[1] 10
[1] "STAT"
[1] "12" "7"  "30"
```

## Counting the words {#counting-the-words}
Punctuation is removed, then the text is divided and counted.

```esempio
# Counts the words of a sentence and shows the three most frequent ones.

# Assigns the sentence to the variable.
sentence <- "The cat sleeps, the dog does not: the cat is lazy."
# gsub() removes the punctuation, tolower() writes in lowercase, strsplit() divides where there are spaces.
words <- strsplit(tolower(gsub("[[:punct:]]", "", sentence)), " +")[[1]]
# table() counts every word, sort() puts the most frequent ones first, [1:3] takes the first three.
sort(table(words), decreasing = TRUE)[1:3]
```
```uscita
words
 the  cat does
   3    2    1
```

## Searching and replacing {#searching-and-replacing}
`grepl` says whether the pattern appears, `sub` and `gsub` replace it.

```esempio
# Checks whether some texts have the form of an address and takes their part before the at sign.

# Creates a vector with three texts: the second one is not an address.
email <- c("ada@example.org", "without-at-sign", "alan@example.com")
# grepl() says whether the text follows the pattern: something, an at sign, something, without spaces.
grepl("^[^@ ]+@[^@ ]+$", email)
# sub() deletes the at sign and everything after it, in addresses 1 and 3.
sub("@.*", "", email[c(1, 3)])
```
```uscita
[1]  TRUE FALSE  TRUE
[1] "ada"  "alan"
```

## Extracting numbers from a text {#extracting-numbers-from-a-text}
`gregexpr` finds all the positions, `regmatches` returns the pieces.

```esempio
# Takes the numbers that are inside a sentence.

# Assigns the sentence to the variable text.
text <- "Milan 21.5 degrees, Rome 24 degrees"
# gregexpr() finds where the numbers are, regmatches() takes their text, as.numeric() turns them into numbers.
as.numeric(regmatches(text, gregexpr("[0-9.]+[0-9]", text))[[1]])
```
```uscita
[1] 21.5 24.0
```

## Palindromes {#palindromes}
The cleaned text is compared with itself reversed.

```esempio
# Checks whether a sentence reads the same backwards, ignoring spaces and capitals.

# Creates the function, which receives a sentence.
palindrome <- function(sentence) {
  # Removes everything that is not a letter, writes in lowercase and divides into single letters.
  letters <- strsplit(tolower(gsub("[^A-Za-z]", "", sentence)), "")[[1]]
  # rev() reverses the order; identical() answers true if the two rows are equal.
  identical(letters, rev(letters))
}
# A palindrome sentence: the answer is TRUE.
palindrome("Never odd or even")
# Any other sentence: the answer is FALSE.
palindrome("Tomorrow it rains")
```
```uscita
[1] TRUE
[1] FALSE
```

## Days between two dates {#days-between-two-dates}
Dates are subtracted like numbers; `format` chooses how to write them.

```esempio
# Counts the days between two dates and prepares a list of monthly deadlines.

# as.Date() turns a text into a date; the order is year, month, day.
start <- as.Date("2026-01-07")
# Creates the second date.
finish <- as.Date("2026-06-08")
# The difference between two dates is a number of days.
as.numeric(finish - start)
# format() writes the date in the form we want: %d is the day, %m the month, %Y the year.
format(finish, "%d/%m/%Y")
# seq() with by = "month" moves forward one month at a time and gives three dates.
seq(start, by = "month", length.out = 3)
```
```uscita
[1] 152
[1] "08/06/2026"
[1] "2026-01-07" "2026-02-07" "2026-03-07"
```

## Grouping by month {#grouping-by-month}
`format` extracts the month, which becomes the group.

```esempio
# Adds up the sales month by month starting from the dates.

# Starts from January 1 and adds a number of days: it obtains five dates.
days <- as.Date("2026-01-01") + c(0, 10, 40, 45, 70)
# Creates the vector of the sales, one per date.
sales <- c(5, 8, 3, 9, 4)
# format() takes the month from every date; tapply() adds the sales that have the same month.
tapply(sales, format(days, "%m"), sum)
```
```uscita
01 02 03 
13 12  4 
```
