---
titolo: Data and models
obiettivo: Reading data, summarizing them, building a simple model and verifying it.
---

## The climate of a week {#the-climate-of-a-week}
A complete analysis with only the functions of the language: reading, checks, statistics, a chart made of characters.

```file nome="weather.csv"
day,minimum,maximum,rain
Mon,8,17,0
Tue,9,19,0
Wed,11,16,12.5
Thu,10,,3.2
Fri,7,15,20.1
Sat,6,18,0
Sun,8,21,0
```

```esempio
# Question: how was the week? The program reads the measurements, skips the missing ones and draws a chart.

# csv reads tables written as text.
import csv
# statistics computes the means.
import statistics

# Reads all the rows as dictionaries.
with open("weather.csv", encoding="utf-8") as file:
    # list() keeps all the rows, because they will be needed more than once.
    days = list(csv.DictReader(file))

# Turns a text into a number, or into None when the cell is empty.
def number(text):
    # An empty text counts as false.
    return float(text) if text else None

# Adds the numbers to every day.
for g in days:
    # Gives three values in a single line.
    g["min"], g["max"], g["mm"] = number(g["minimum"]), number(g["maximum"]), number(g["rain"])

# The maximums present: one measurement is missing, and the mean must be taken over the other six.
maximums = [g["max"] for g in days if g["max"] is not None]
# mean() computes the mean.
print(f"Mean maximum {statistics.mean(maximums):.1f} °C over {len(maximums)} days")
# The hottest day among those measured.
hottest = max((g for g in days if g["max"] is not None), key=lambda g: g["max"])
# Writes the day and its temperature.
print("Hottest day:", hottest["day"], hottest["max"])
# The total rain and the days on which it rained.
print("Rain:", round(sum(g["mm"] for g in days), 1), "mm in", sum(g["mm"] > 0 for g in days), "days")

# A chart made of characters: one row per day, the bar goes from the minimum to the maximum.
for g in days:
    # A measurement is missing for that day.
    if g["max"] is None:
        # Says so, instead of drawing a wrong bar.
        print(g["day"], "missing measurement")
    else:
        # The spaces reach the minimum, the bar is as long as the daily range.
        print(g["day"], " " * int(g["min"]) + "=" * int(g["max"] - g["min"]), f"{g['min']:.0f}-{g['max']:.0f}")
```
```uscita
Mean maximum 17.7 °C over 6 days
Hottest day: Sun 21.0
Rain: 35.8 mm in 3 days
Mon         ========= 8-17
Tue          ========== 9-19
Wed            ===== 11-16
Thu missing measurement
Fri        ======== 7-15
Sat       ============ 6-18
Sun         ============= 8-21
```

## A line from the data, step by step {#a-line-from-the-data-step-by-step}
The method of least squares written out in full, then used to predict.

```esempio
# Question: how much is a flat of 90 square meters worth, given the prices of eight others? The
# program finds the line that passes closest to the points and measures how reliable it is.

# Square meters and price in thousands of euros.
meters = [45, 55, 60, 72, 80, 95, 110, 120]
# The prices, in the same order.
prices = [128, 142, 171, 185, 224, 241, 296, 305]
# How many flats there are.
n = len(meters)
# The two means: the best line always passes through the mean point.
mx, my = sum(meters) / n, sum(prices) / n
# How much meters and prices vary together, divided by how much the meters vary: it is the slope.
together = sum((x - mx) * (y - my) for x, y in zip(meters, prices))
# The sum of the squares of the distances from the mean.
alone = sum((x - mx) ** 2 for x in meters)
# How much the price grows for every extra square meter.
slope = together / alone
# The starting value of the line.
intercept = my - slope * mx
# Writes the equation of the line.
print(f"price = {intercept:.1f} + {slope:.2f} × meters")

# The prediction for every flat and the distance from the true price.
predicted = [intercept + slope * x for x in meters]
# The distance between the true price and the predicted one.
deviations = [y - p for y, p in zip(prices, predicted)]
# R² is the share of the variation explained by the line: 1 means all of it.
r2 = 1 - sum(s * s for s in deviations) / sum((y - my) ** 2 for y in prices)
# Writes R² with three decimals.
print(f"R² = {r2:.3f}")
# The requested prediction and the typical error, estimated from the deviations; n − 2 because the line has already chosen two values.
error = (sum(s * s for s in deviations) / (n - 2)) ** 0.5
# Uses the line for a value that was not among the data.
print(f"90 meters: about {intercept + slope * 90:.0f} thousand euros, with typical errors of {error:.0f}")
```
```uscita
price = 15.5 + 2.46 × meters
R² = 0.983
90 meters: about 237 thousand euros, with typical errors of 9
```

## Recognizing a flower from its neighbors {#recognizing-a-flower-from-its-neighbors}
The method of the nearest neighbors: a new object resembles those around it.

```esempio
# Classifies flowers from the length and width of their petals, in centimeters. The program measures
# the distance from every known flower and lets the three nearest neighbors vote.

# Counter will count the votes.
from collections import Counter

# Flowers already classified: length, width, species.
known = [(1.4, 0.2, "setosa"), (1.5, 0.3, "setosa"), (1.3, 0.2, "setosa"),
        (4.5, 1.5, "versicolor"), (4.1, 1.3, "versicolor"), (4.7, 1.4, "versicolor"), (4.8, 1.8, "versicolor"),
        (5.6, 2.1, "virginica"), (6.0, 2.5, "virginica"), (5.1, 1.9, "virginica")]

# Returns the species with the most votes among the k neighbors.
def classify(length, width, examples, k=3):
    # sorted() puts the nearest flowers first: the squared distance is enough for the order.
    neighbors = sorted(examples, key=lambda f: (f[0] - length) ** 2 + (f[1] - width) ** 2)[:k]
    # Counter counts the votes; most_common(1) gives the most frequent one.
    return Counter(species for _, _, species in neighbors).most_common(1)[0][0]

# Two new flowers.
print(classify(1.6, 0.4, known))
# A flower with larger petals.
print(classify(5.8, 2.2, known))

# How often is the method right? It removes one flower at a time and tries to classify it with the others.
right_ones = 0
# Takes one flower at a time, with its position and its true species.
for i, (length, width, true_value) in enumerate(known):
    # All the flowers except the one being examined: a judgment on data already seen would be too easy.
    others = known[:i] + known[i + 1:]
    # classify uses only the others.
    found = classify(length, width, others)
    # A true comparison counts 1, a false one 0.
    right_ones += found == true_value
    # Shows the errors: they are the most instructive cases.
    if found != true_value:
        # Writes the measurements, the true species and the proposed one.
        print(f"Error: ({length}, {width}) is {true_value}, the method says {found}")
# The result of the test.
print(f"Right answers: {right_ones} out of {len(known)}")
```
```uscita
setosa
virginica
Error: (5.1, 1.9) is virginica, the method says versicolor
Right answers: 9 out of 10
```

## Learning by trial {#learning-by-trial}
Gradient descent: the procedure that trains neural networks, on a problem with two numbers.

```esempio
# Finds the line that describes some points without solution formulas: it starts from a guess and corrects it many times.

# The points are close to the line y = 2x + 1.
points = [(0, 1.1), (1, 2.9), (2, 5.2), (3, 6.8), (4, 9.1)]
# The initial guess: slope and height are zero.
slope, height = 0.0, 0.0
# The size of every correction: too large would make the calculation diverge, too small would slow it down.
step = 0.05

# Repeats the correction five hundred times.
for turn in range(501):
    # For every point: prediction minus true value.
    errors = [(slope * x + height - y, x) for x, y in points]
    # The mean squared error says how good the guess is.
    loss = sum(e * e for e, _ in errors) / len(points)
    # Shows some moments of the learning.
    if turn in (0, 1, 10, 100, 500):
        # Writes the situation at that moment.
        print(f"iteration {turn:3}  slope {slope:.3f}  height {height:.3f}  error {loss:.4f}")
    # The gradient shows in which direction the error grows fastest.
    slope_gradient = 2 * sum(e * x for e, x in errors) / len(points)
    # The same for the height.
    height_gradient = 2 * sum(e for e, _ in errors) / len(points)
    # Takes a step in the opposite direction.
    slope -= step * slope_gradient
    # Corrects the height too.
    height -= step * height_gradient
```
```uscita
iteration   0  slope 0.000  height 0.000  error 33.1420
iteration   1  slope 1.402  height 0.502  error 3.6507
iteration  10  slope 2.069  height 0.815  error 0.0384
iteration 100  slope 1.995  height 1.025  error 0.0215
iteration 500  slope 1.990  height 1.040  error 0.0214
```

## Grouping points {#grouping-points}
The k-means method: choose the centers, assign the points, move the centers, repeat.

```esempio
# Divides some customers into two groups by the number of visits and the expense, without knowing in advance which groups they are.

# Visits in a month and average expense in euros.
customers = [(2, 15), (3, 18), (1, 12), (2, 20), (9, 60), (10, 72), (8, 65), (11, 58)]
# Chooses any two customers as initial centers, here the first two.
centers = [customers[0], customers[1]]

# A limit to the number of iterations, for safety: usually a few are enough.
for turn in range(1, 20):
    # An empty group for every center.
    groups = [[] for _ in centers]
    # Examines one customer at a time.
    for visits, expense in customers:
        # Computes the squared distance from each center.
        distances = [(visits - v) ** 2 + (expense - s) ** 2 for v, s in centers]
        # Assigns the customer to the nearest center.
        groups[distances.index(min(distances))].append((visits, expense))
    # zip(*group) separates the visits from the expenses: the new center is the mean of each.
    new_items = [tuple(sum(values) / len(values) for values in zip(*group)) for group in groups]
    # Writes the centers and how many customers every group has.
    print(f"iteration {turn}: centers", [(round(v, 1), round(s, 1)) for v, s in new_items], "groups", [len(g) for g in groups])
    # If the centers no longer move, the work is over.
    if new_items == centers:
        # Leaves the loop.
        break
    # Otherwise the new centers become the current ones.
    centers = new_items
# The two groups found.
for group in groups:
    # sorted() shows them in order of visits.
    print(sorted(group))
```
```uscita
iteration 1: centers [(1.5, 13.5), (7.2, 48.8)] groups [2, 6]
iteration 2: centers [(2.0, 16.2), (9.5, 63.8)] groups [4, 4]
iteration 3: centers [(2.0, 16.2), (9.5, 63.8)] groups [4, 4]
[(1, 12), (2, 15), (2, 20), (3, 18)]
[(8, 65), (9, 60), (10, 72), (11, 58)]
```

## An archive with the right questions {#an-archive-with-the-right-questions}
Three linked tables and four questions written in SQL, the language of databases.

```esempio
# Creates a small database of a library and questions it. The tables are linked by codes: the loan
# contains the code of the book, not its title.

# sqlite3 is a database already included in Python.
import sqlite3

# ":memory:" creates the archive in the memory of the computer: it disappears at the end of the program.
archive = sqlite3.connect(":memory:")
# executescript() runs several SQL instructions. PRIMARY KEY is the code that identifies a row.
archive.executescript("""
    CREATE TABLE book(code INTEGER PRIMARY KEY, title TEXT, year INTEGER);
    CREATE TABLE loan(book INTEGER REFERENCES book(code), reader TEXT, days INTEGER);
""")
# Python fills in the question marks in a safe way, one row at a time.
archive.executemany("INSERT INTO book VALUES (?, ?, ?)",
                     [(1, "Decameron", 1353), (2, "Flatland", 1884), (3, "Ficciones", 1944)])
# Adds the loans: code of the book, reader, days.
archive.executemany("INSERT INTO loan VALUES (?, ?, ?)",
                     [(1, "Ada", 21), (2, "Ada", 9), (2, "Alan", 14), (3, "Grace", 30), (2, "Grace", 7)])

# Asks a question and writes its rows.
def ask(explanation, question, values=()):
    # Writes which question it is.
    print(explanation)
    # execute() sends the question and gives the rows of the answer.
    for row in archive.execute(question, values):
        # The asterisk separates the values of a row.
        print("  ", *row)

# WHERE chooses the rows.
ask("Books before 1900:", "SELECT title, year FROM book WHERE year < ?", (1900,))
# JOIN joins two tables when their codes match.
ask("Who borrowed Flatland:",
       "SELECT reader FROM loan JOIN book ON book = code WHERE title = ? ORDER BY reader", ("Flatland",))
# GROUP BY forms a group per book; count and avg summarize every group.
ask("Loans and average duration:",
       "SELECT title, count(*), avg(days) FROM loan JOIN book ON book = code GROUP BY code ORDER BY count(*) DESC, title")
# HAVING chooses the groups, after forming them.
ask("Readers with more than one book:",
       "SELECT reader, count(*) FROM loan GROUP BY reader HAVING count(*) > 1 ORDER BY reader")
```
```uscita
Books before 1900:
   Decameron 1353
   Flatland 1884
Who borrowed Flatland:
   Ada
   Alan
   Grace
Loans and average duration:
   Flatland 3 10.0
   Decameron 1 21.0
   Ficciones 1 30.0
Readers with more than one book:
   Ada 2
   Grace 2
```
