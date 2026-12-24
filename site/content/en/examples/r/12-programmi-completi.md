---
titolo: Complete programs
obiettivo: Longer scripts, from the problem to the result: bills, games, simulations.
---

## The plan of a mortgage {#the-plan-of-a-mortgage}
How much is paid every month, how much of it is interest, how much is left to pay back.

```esempio
# Computes the plan of a loan with constant installments and shows how interest and principal change
# over time. Every installment first pays the interest on the remaining debt; the rest reduces the
# debt.

# The three data of the problem: sum received, yearly rate as a percentage, duration in years.
total <- 120000
# The yearly rate, as a percentage.
percentage <- 3.6
# The duration.
years <- 20
# The rate of a month and the number of installments.
monthly <- percentage / 100 / 12
# There are twelve installments in a year.
installments <- years * 12
# The formula of the constant installment.
installment <- total * monthly / (1 - (1 + monthly)^-installments)
# Writes the installment rounded to cents.
cat("Monthly installment:", round(installment, 2), "euros\n")

# Prepares two empty vectors, one place for every month.
interests <- numeric(installments)
# The second vector will contain the debt left at the end of every month.
debt <- numeric(installments)
# At the beginning the whole sum must be paid back.
remains <- total
# Repeats the calculation for every month.
for (month in 1:installments) {
  # The interest of this month is computed on the remaining debt.
  interests[month] <- remains * monthly
  # The rest of the installment reduces the debt.
  remains <- remains - (installment - interests[month])
  # Remembers the debt at the end of the month.
  debt[month] <- remains
}
# The cost of the loan is the sum of all the interests.
cat("Interest paid in all:", round(sum(interests)), "euros\n")
# which() finds the months in which the debt has gone below the half; min() takes the first one.
half <- min(which(debt < total / 2))
# Divides the months by twelve and writes the years.
cat("Half of the debt paid back after", round(half / 12, 1), "years\n")

# One row every five years.
chosen_rows <- seq(60, installments, by = 60)
# Composes the table; cumsum() gives the interest paid up to that moment.
data.frame(year = chosen_rows / 12, debt = round(debt[chosen_rows]), interests = round(cumsum(interests)[chosen_rows]))
# The curve goes down slowly at the beginning, when the installment is made mostly of interest.
plot(1:installments / 12, debt / 1000, type = "l", lwd = 2, col = "tomato", xlab = "years", ylab = "debt (thousands of euros)", main = "How much is left to pay back")
```
```uscita
Monthly installment: 702.13 euros
Interest paid in all: 48512 euros
Half of the debt paid back after 11.8 years
  year  debt interests
1    5 97545     19673
2   10 70669     34925
3   15 38501     44886
4   20     0     48512
```

## A receipt {#a-receipt}
Small functions, each with one task, which together produce a document.

```esempio
# Prepares a receipt starting from a list of products, with discounts and change.

# The products bought: name, price of one, quantity, discount as a percentage.
purchases <- data.frame(
  name = c("Wholemeal bread", "Olive oil", "Apples", "Coffee"),
  price = c(3.20, 9.90, 2.40, 4.75),
  quantity = c(1, 2, 1.5, 3),
  discount = c(0, 20, 0, 10)
)

# Writes an amount always with two decimals and a comma, as on Italian receipts.
euro <- function(x) format(round(x, 2), nsmall = 2, decimal.mark = ",")
# Writes a line 34 characters wide: the text on the left, the amount on the right.
row <- function(text, amount) cat(formatC(text, width = -24), formatC(euro(amount), width = 9), "\n")
# Writes a line of dashes.
line <- function() cat(strrep("-", 34), "\n", sep = "")

# The price of every row before and after the discount.
purchases$full <- purchases$price * purchases$quantity
# Takes away the discount percentage.
purchases$net <- purchases$full * (1 - purchases$discount / 100)

# The heading.
cat("      THE CORNER SHOP\n")
# A line under the heading.
line()
# seq_len() gives the numbers of the rows: the loop takes one at a time.
for (i in seq_len(nrow(purchases))) {
  # One row of the table, used like a small card.
  entry <- purchases[i, ]
  # Writes the product with its full price.
  row(entry$name, entry$full)
  # If the quantity is different from 1, explains the calculation.
  if (entry$quantity != 1) cat("   ", format(entry$quantity, decimal.mark = ","), "x", euro(entry$price), "\n")
  # If there is a discount, writes it as a negative number.
  if (entry$discount > 0) row(paste0("   discount ", entry$discount, "%"), entry$net - entry$full)
}
# A line before the totals.
line()
# The total, the money received and the change.
total <- sum(purchases$net)
# Writes the total.
row("TOTAL", total)
# The money handed over.
row("Cash", 50)
# The money to give back.
row("Change", 50 - total)
```
```uscita
      THE CORNER SHOP
----------------------------------
Wholemeal bread               3,20
Olive oil                    19,80
    2 x 9,90
   discount 20%              -3,96
Apples                        3,60
    1,5 x 2,40
Coffee                       14,25
    3 x 4,75
   discount 10%              -1,42
----------------------------------
TOTAL                        35,47
Cash                         50,00
Change                       14,53
```

## The game of hangman {#the-game-of-hangman}
A game that reads letters from the keyboard, checks the attempts and recognizes the end.

```esempio
# The game of hangman: the player proposes one letter at a time and can get at most six wrong.

# The word to guess, divided into letters.
secret_word <- strsplit("statistics", "")[[1]]
# The letters already proposed and the count of the errors.
tried <- character()
# No errors, for now.
errors <- 0

# Shows the letters found and a dash in place of the others.
show <- function() cat(ifelse(secret_word %in% tried, secret_word, "_"), "\n")

# Goes on as long as some letter is missing and there are attempts left.
while (!all(secret_word %in% tried) && errors < 6) {
  # Shows the word as it is now.
  show()
  # Reads a letter, removes the spaces and writes it in lowercase.
  letter <- tolower(trimws(readline("Letter? ")))
  # Accepts only a single letter; next makes the question repeat.
  if (!grepl("^[a-z]$", letter)) { cat("\nWrite a single letter\n"); next }
  # A repeated letter costs nothing.
  if (letter %in% tried) { cat("\nAlready tried\n"); next }
  # Adds the letter to those proposed.
  tried <- c(tried, letter)
  # Says how it went and, if needed, counts an error.
  if (letter %in% secret_word) {
    # sum() counts in how many places the letter appears.
    cat("\nFound. Places filled:", sum(secret_word == letter), "\n")
  } else {
    # Adds an error.
    errors <- errors + 1
    # Says so.
    cat("\nNot there. Errors:", errors, "out of 6\n")
  }
}
# The loop is over: because of a victory or of too many errors?
show()
# Writes the result of the game.
if (errors < 6) cat("Guessed with", length(tried), "letters\n") else cat("It was", paste(secret_word, collapse = ""), "\n")
```
```ingresso
a
e
s
st
t
i
c
```
```uscita
_ _ _ _ _ _ _ _ _ _
Letter?
Found. Places filled: 1
_ _ a _ _ _ _ _ _ _
Letter?
Not there. Errors: 1 out of 6
_ _ a _ _ _ _ _ _ _
Letter?
Found. Places filled: 3
s _ a _ _ s _ _ _ s
Letter?
Write a single letter
s _ a _ _ s _ _ _ s
Letter?
Found. Places filled: 3
s t a t _ s t _ _ s
Letter?
Found. Places filled: 2
s t a t i s t i _ s
Letter?
Found. Places filled: 1
s t a t i s t i c s
Guessed with 6 letters
```

## The Vigenère cipher {#the-vigenere-cipher}
Every letter moves by a different quantity, decided by a key word.

```esempio
# Encrypts and decrypts a message with Vigenère’s method. Every letter of the text moves forward in
# the alphabet by as many places as the letter of the key below it says. It is a historical method:
# today it is easily broken.

# direction is 1 to encrypt and -1 to decrypt.
vigenere <- function(text, key, direction = 1) {
  # Keeps only the letters and writes them in uppercase.
  letters <- strsplit(toupper(gsub("[^A-Za-z]", "", text)), "")[[1]]
  # LETTERS is the alphabet, already present in R; match() gives the position of every letter, from 1 to 26.
  shifts <- match(letters, LETTERS) - 1
  # The same for the key: A shifts by 0, B by 1, and so on.
  steps <- match(strsplit(toupper(key), "")[[1]], LETTERS) - 1
  # rep_len() repeats the key up to the length of the text.
  steps <- rep_len(steps, length(shifts))
  # Adds or subtracts; the remainder of the division by 26 makes it start again from A after Z.
  new_items <- (shifts + direction * steps) %% 26
  # From the shifts goes back to the letters and joins them.
  paste(LETTERS[new_items + 1], collapse = "")
}

# The text to encrypt.
message <- "Meet me at the station"
# Encrypts.
secret <- vigenere(message, "LEMON")
# Shows the encrypted text.
secret
# With the right key the text comes back, without spaces.
vigenere(secret, "LEMON", direction = -1)
# With a wrong key it stays unreadable.
vigenere(secret, "ORANGE", direction = -1)
# The same letter becomes a different one each time: it is the strong point of the method.
strsplit(vigenere("aaaaaa", "LEMON"), "")[[1]]
```
```uscita
[1] "XIQHZPEFHUPWFOGTSZ"
[1] "MEETMEATTHESTATION"
[1] "JRQUTLQOHHJSRXGGMV"
[1] "L" "E" "M" "O" "N" "L"
```

## The game of life {#the-game-of-life}
Simple rules, squares that are born and die: the whole matrix is updated without loops over the squares.

```esempio
# Conway’s game of life on a grid of 12 by 12. A live square stays alive with two or three live
# neighbors; an empty one is born with exactly three.

# A grid of zeros: all the squares are empty.
n <- 12
# The matrix has n rows and n columns.
grid <- matrix(0, n, n)
# Turns on five squares that form a glider, a figure that walks diagonally.
grid[cbind(c(1, 2, 3, 3, 3), c(2, 3, 1, 2, 3))] <- 1

# Shifts the grid by some rows and columns; what leaves on one side comes back on the other.
shift <- function(m, r, k) m[(seq_len(n) - 1 - r) %% n + 1, (seq_len(n) - 1 - k) %% n + 1]
# Computes the next generation.
advance <- function(m) {
  # The count of the neighbors starts from zero in all the squares.
  neighbors <- matrix(0, n, n)
  # Adds the eight copies shifted by one step in every direction: this way every square counts its neighbors.
  for (r in -1:1) for (k in -1:1) if (r != 0 || k != 0) neighbors <- neighbors + shift(m, r, k)
  # Applies the two rules to the whole grid together; the sign + turns true and false into 1 and 0.
  +(neighbors == 3 | (m == 1 & neighbors == 2))
}

# Four panels to see four moments; mar removes almost all the margin.
par(mfrow = c(2, 2), mar = c(1, 1, 2, 1))
# Twenty-four steps, plus the initial situation.
for (generation in 0:24) {
  # Draws one generation every eight. t() and the reversed order put the first row at the top.
  if (generation %% 8 == 0)
    # image() colors the squares according to their value.
    image(t(grid[n:1, ]), col = c("grey15", "goldenrod"), axes = FALSE, asp = 1, main = paste("Generation", generation))
  # Goes to the next generation.
  grid <- advance(grid)
}
# The glider has moved but it is still made of five squares.
cat("Live squares:", sum(grid), "\n")
# The positions of the squares that are on.
which(grid == 1, arr.ind = TRUE)
```
```uscita
Live squares: 5
     row col
[1,]   8   7
[2,]   9   8
[3,]  10   8
[4,]   8   9
[5,]   9   9
```

## The queue at the counter {#the-queue-at-the-counter}
A simulation answers a practical question: is it worth opening a second counter?

```esempio
# Simulates a morning in an office: people arrive at random and wait for the first free counter.
# Compares the wait with one, two and three counters.

# Fixes the random numbers, so that the result repeats itself exactly.
set.seed(12)
# Between one arrival and the next 4 minutes pass on average; cumsum() turns the intervals into times.
arrivals <- cumsum(rexp(60, rate = 1 / 4))
# Every case takes 7 minutes on average.
durations <- rexp(60, rate = 1 / 7)

# Computes how long every person waits with a given number of counters.
waits <- function(counters) {
  # The time when every counter becomes free: at the beginning they are all free.
  free_now <- numeric(counters)
  # A place for the wait of every person.
  wait_for <- numeric(length(arrivals))
  # People are served in order of arrival.
  for (person in seq_along(arrivals)) {
    # Chooses the counter that becomes free first.
    s <- which.min(free_now)
    # Service begins when both the person and the counter are there.
    start <- max(arrivals[person], free_now[s])
    # The wait is the difference between the beginning of the service and the arrival.
    wait_for[person] <- start - arrivals[person]
    # The counter is busy until the end of the case.
    free_now[s] <- start + durations[person]
  }
  # The last line of a function is the value it returns.
  wait_for
}

# Repeats the same morning with one, two and three counters.
results <- lapply(1:3, waits)
# Summarizes: average wait, longest wait, people who wait more than 10 minutes.
table <- t(sapply(results, function(a) c(average = mean(a), maximum = max(a), over_10 = sum(a > 10))))
# Names every row.
rownames(table) <- paste(1:3, "counters")
# Shows the table with one decimal.
round(table, 1)
# The second counter changes everything, the third adds little.
boxplot(results, names = 1:3, col = "steelblue", xlab = "open counters", ylab = "minutes of waiting", main = "Is it worth opening another counter?")
```
```uscita
           average maximum over_10
1 counters    64.8   153.3      59
2 counters     3.8    18.2      10
3 counters     0.2     3.5       0
```

## The shortest road {#the-shortest-road}
A map of cities, the distances between neighboring ones, the best path between two distant ones.

```esempio
# Finds the shortest road between two cities with Dijkstra’s method. The idea: start from the city of
# origin and spread out, choosing each time the nearest one not visited yet.

# Every row is a road: two cities and the kilometers between them.
roads <- data.frame(
  start = c("Milan", "Milan", "Turin", "Genova", "Bologna", "Bologna", "Florence"),
  a = c("Turin", "Bologna", "Genova", "Florence", "Florence", "Ancona", "Rome"),
  km = c(143, 216, 170, 230, 105, 210, 275)
)
# Roads can be traveled in both directions: adds the same rows the other way around.
roads <- rbind(roads, data.frame(start = roads$a, a = roads$start, km = roads$km))

# The function receives the two cities.
path <- function(origin, destination) {
  # The list of the cities, without repetitions.
  city <- unique(roads$start)
  # The distances are infinite until a road is found; that of the origin is zero.
  distance <- setNames(rep(Inf, length(city)), city)
  # From the origin to itself there is no road to cover.
  distance[origin] <- 0
  # For every city remembers which one it is reached from.
  came_from <- character()
  # At the beginning all of them must be visited.
  to_visit <- city
  # Goes on as long as some are left.
  while (length(to_visit) > 0) {
    # The nearest among those still to visit.
    here <- to_visit[which.min(distance[to_visit])]
    # At the destination the distance is final: break leaves the loop.
    if (here == destination) break
    # Removes the city from those to visit.
    to_visit <- setdiff(to_visit, here)
    # Tries all the roads that start from here.
    for (i in which(roads$start == here)) {
      # The distance passing through here.
      new_one <- distance[here] + roads$km[i]
      # If passing through here gets there sooner, updates distance and provenance.
      if (new_one < distance[roads$a[i]]) {
        # Keeps the better distance…
        distance[roads$a[i]] <- new_one
        # … and the city it is reached from.
        came_from[roads$a[i]] <- here
      }
    }
  }
  # Rebuilds the path backwards, from the destination to the origin.
  stages <- destination
  # Adds in front the city it was reached from, until the origin appears.
  while (stages[1] != origin) stages <- c(came_from[[stages[1]]], stages)
  # Returns stages and kilometers in a list; unname() removes the name from the number.
  list(stages = stages, km = unname(distance[destination]))
}

# From Turin to Rome one can pass through Genova or through Milan.
trip <- path("Turin", "Rome")
# paste() joins the stages with an arrow.
cat(paste(trip$stages, collapse = " → "), "\n")
# Writes the length.
cat("Kilometers:", trip$km, "\n")
# The distances from Milan to all the other cities.
sapply(setdiff(unique(roads$start), "Milan"), function(c) path("Milan", c)$km)
```
```uscita
Turin → Genova → Florence → Rome
Kilometers: 675
   Turin   Genova  Bologna Florence   Ancona     Rome
     143      313      216      321      426      596
```

## A gradebook {#a-gradebook}
An object that keeps the data and the operations allowed, with checks on what it receives.

```esempio
# Builds a gradebook that can be questioned and that refuses impossible values. The data are inside
# the function that creates the gradebook: from outside they are reached only with the operations
# provided.

# This function creates a new gradebook at every call.
new_gradebook <- function() {
  # The table of the grades, empty at the beginning.
  grades <- data.frame()

  # Adds a grade after checking it.
  add <- function(name, subject, grade) {
    # A grade outside the scale is refused with a message.
    if (grade < 1 || grade > 10) stop("invalid grade: ", grade)
    # <<- changes the table of the gradebook; <- would create a new one, lost at the end of the function.
    grades <<- rbind(grades, data.frame(name = name, subject = subject, grade = grade))
  }
  # The average of a student in every subject.
  report_card <- function(who) {
    # Chooses the rows of the student.
    its_values <- grades[grades$name == who, ]
    # Computes the average by subject.
    round(tapply(its_values$grade, its_values$subject, mean), 1)
  }
  # The students with an average below six.
  to_help <- function() {
    # aggregate() computes the average for every pair of student and subject.
    averages <- aggregate(grade ~ name + subject, data = grades, FUN = mean)
    # Keeps the insufficient ones.
    averages[averages$grade < 6, ]
  }
  # How many grades it contains.
  how_many <- function() nrow(grades)

  # Returns the four operations in a list: they will be used with the sign $.
  list(add = add, report_card = report_card, to_help = to_help, how_many = how_many)
}

# Creates an empty gradebook and fills it.
gradebook <- new_gradebook()
# Ada’s first grade.
gradebook$add("Ada", "physics", 9)
# A grade in another subject.
gradebook$add("Ada", "history", 7)
# A second grade in physics: it will count in the average.
gradebook$add("Ada", "physics", 8)
# Alan’s grades.
gradebook$add("Alan", "physics", 6)
# An insufficient grade in history.
gradebook$add("Alan", "history", 5)
# A second grade in history, which is not enough to make up for it.
gradebook$add("Alan", "history", 6)
# A typing error is stopped; tryCatch() makes it possible to go on.
tryCatch(gradebook$add("Alan", "physics", 66), error = function(e) cat("Refused:", conditionMessage(e), "\n"))
# Questions the gradebook.
gradebook$report_card("Ada")
# Looks for the insufficient averages.
gradebook$to_help()
# The wrong grade did not get in: there are six rows.
gradebook$how_many()
```
```uscita
Refused: invalid grade: 66
history physics
    7.0     8.5
  name subject grade
2 Alan history   5.5
[1] 6
```

## A word analyzer {#a-word-analyzer}
A text becomes a table of frequencies: it is the first step of every text analysis.

```file nome="text.txt"
Statistics gathers the data and sums them up. Data alone do not speak:
statistics asks the question, the data give an answer, and the answer
carries a margin of error with it. Those who read the data without the question
risk finding the answer they were looking for.
```

```esempio
# Question: what is a text about? The program counts the words and discards those that say nothing.

# readLines() reads the file one line at a time; paste() joins the lines in a single text.
text <- paste(readLines("text.txt"), collapse = " ")
# Divides where it finds one or more characters that are not letters. The expression [^[:alpha:]]+ means exactly this.
words <- strsplit(tolower(text), "[^[:alpha:]]+")[[1]]
# length() counts the words, unique() removes the repetitions.
cat("Words:", length(words), "- different:", length(unique(words)), "\n")

# Articles, prepositions and the like appear in every text: they do not help to understand the subject.
stop_words <- c("the", "a", "and", "it", "to", "not", "an", "with", "do", "by", "they", "those", "were", "them")
# %in% says which words are in the list; the exclamation mark inverts the answer.
useful <- words[!words %in% stop_words]
# table() counts, sort() puts them in order, head() keeps the first four.
frequencies <- sort(table(useful), decreasing = TRUE)
# Shows the first four.
head(frequencies, 4)

# The average length of the useful words.
cat("Letters per word:", round(mean(nchar(useful)), 1), "\n")
# In which sentences does the most frequent word appear? Sentences end with a point.
sentences <- trimws(strsplit(text, ".", fixed = TRUE)[[1]])
# The name of the most frequent word.
before <- names(frequencies)[1]
# grepl() says in which sentences it appears, which() gives their number.
cat("Sentences with the word", before, ":", which(grepl(before, sentences)), "\n")
# A chart with horizontal bars: las = 1 writes the names horizontally, mar widens the margin on the left.
par(mar = c(4, 7, 2, 1))
# rev() reverses the order, because the chart starts from the bottom.
barplot(rev(head(frequencies, 4)), horiz = TRUE, las = 1, col = "goldenrod", main = "The most used words")
```
```uscita
Words: 48 - different: 34
useful
      data     answer   question statistics
         4          3          2          2
Letters per word: 5.4
Sentences with the word data : 1 2 3
```

## How reliable a poll is {#how-reliable-a-poll-is}
Simulating the same survey many times shows what a margin of error means.

```esempio
# Question: if 52% of citizens are in favor, what can a poll of 500 people say? The program repeats
# the same poll two thousand times and looks at how much the results change.

# Fixes the random numbers, so that the result repeats itself exactly.
set.seed(3)
# The true percentage, which nobody knows in reality.
true_value <- 52
# The people interviewed in every poll.
people <- 500
# rbinom() simulates: two thousand polls, with 500 people in each, every one in favor with probability 0.52.
favorable <- rbinom(2000, size = people, prob = true_value / 100)
# Turns the counts into percentages.
results <- favorable / people * 100
# On average the polls guess right.
cat("Mean of the polls:", round(mean(results), 1), "\n")
# 95% of the results fall between these two values.
round(quantile(results, c(0.025, 0.975)), 1)

# How many polls give the majority to the wrong side.
cat("Polls that get the majority wrong:", round(mean(results < 50) * 100), "out of 100\n")
# The textbook formula for the margin of error gives the same order of magnitude.
margin_half <- 1.96 * sqrt(true_value * (100 - true_value) / people)
# Writes the margin, margin_half.
cat("Computed margin: plus or minus", round(margin_half, 1), "points\n")
# To halve the margin four times as many people are needed.
sapply(c(500, 1000, 2000, 8000), function(n) round(1.96 * sqrt(true_value * (100 - true_value) / n), 1))

# The distribution of the results, with a line at 50 and one at the true percentage.
hist(results, breaks = 30, col = "grey85", border = "white", xlab = "in favor (%)", ylab = "polls", main = "The same poll, two thousand times")
# Adds two vertical lines, one dashed and one solid.
abline(v = c(50, true_value), col = c("tomato", "steelblue"), lwd = 2, lty = c(2, 1))
```
```uscita
Mean of the polls: 52
 2.5% 97.5%
 47.6  56.6
Polls that get the majority wrong: 17 out of 100
Computed margin: plus or minus 4.4 points
[1] 4.4 3.1 2.2 1.1
```
