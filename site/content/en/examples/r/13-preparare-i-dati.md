---
titolo: Preparing the data
obiettivo: Joining tables, changing form, handling dates and texts: the work that comes before every analysis.
---

## Joining two tables {#joining-two-tables}
The data of a survey are almost always in different files, linked by a code.

```file nome="stations.csv"
code,place,altitude
A1,Bormio,1225
B2,Sondrio,307
C3,Livigno,1816
```

```file nome="sizes.csv"
station,month,rain
A1,1,45
A1,7,98
B2,1,52
B2,7,121
D4,1,60
```

```esempio
# Joins two tables: the list of the weather stations and their sizes, the measurements. Also checks
# the rows that find no match, because they often reveal an error.

# One row per station, with place and altitude.
stations <- read.csv("stations.csv")
# One row per measurement, with the code of the station.
sizes <- read.csv("sizes.csv")
# by.x and by.y say which columns contain the code in the two tables.
joined <- merge(sizes, stations, by.x = "station", by.y = "code")
# Shows the result: place and altitude are added to every measurement.
joined

# The codes of the measurements that do not exist among the stations: D4 must be checked.
setdiff(sizes$station, stations$code)
# The stations without measurements.
setdiff(stations$code, sizes$station)
# all.y = TRUE keeps all the stations: NA appears where the measurement is missing.
complete <- merge(sizes, stations, by.x = "station", by.y = "code", all.y = TRUE)
# Shows those left without a value.
complete[is.na(complete$rain), c("place", "rain")]
# The joined table answers new questions, such as the total rain by place.
aggregate(rain ~ place, data = joined, FUN = sum)
```
```uscita
  station month rain   place altitude
1      A1     1   45  Bormio     1225
2      A1     7   98  Bormio     1225
3      B2     1   52 Sondrio      307
4      B2     7  121 Sondrio      307
[1] "D4"
[1] "C3"
    place rain
5 Livigno   NA
    place rain
1  Bormio  143
2 Sondrio  173
```

## From wide to long {#from-wide-to-long}
The same table can have one column per year or one row per year: charts and models want the second form.

```esempio
# Turns a table with one column per year into one with one row for every measurement, and back.

# The number of people enrolled in three courses: every year takes a column.
wide <- data.frame(
  course = c("physics", "history", "music"),
  a2023 = c(48, 60, 22),
  a2024 = c(55, 58, 25),
  a2025 = c(63, 51, 31)
)
# It is the form that is easy to read.
wide
# The names of the columns to put in a row.
years <- c("a2023", "a2024", "a2025")
# Builds the long form: only three columns.
long_line <- data.frame(
  course = rep(wide$course, times = length(years)),
  year = rep(2023:2025, each = nrow(wide)),
  enrolled = unlist(wide[years], use.names = FALSE)
)
# The first four rows: now every row is a measurement.
head(long_line, 4)

# With the long form the totals per year take one line.
tapply(long_line$enrolled, long_line$year, sum)
# xtabs() goes back to the wide form.
xtabs(enrolled ~ course + year, data = long_line)
# A chart with one line per course: tapply prepares a matrix with the years in the rows.
values <- tapply(long_line$enrolled, list(long_line$year, long_line$course), sum)
# One color per course.
colors <- c("goldenrod", "steelblue", "tomato")
# matplot() draws a line per column; xaxt = "n" removes the time axis, ylim leaves room for the legend.
matplot(2023:2025, values, type = "b", pch = 19, lty = 1, col = colors, xaxt = "n", ylim = c(15, 85),
        xlab = "", ylab = "enrolled", main = "Enrolled in the courses")
# Draws it again with whole years only.
axis(1, at = 2023:2025)
# The legend.
legend("topleft", colnames(values), col = colors, pch = 19)
```
```uscita
   course a2023 a2024 a2025
1 physics    48    55    63
2 history    60    58    51
3   music    22    25    31
   course year enrolled
1 physics 2023       48
2 history 2023       60
3   music 2023       22
4 physics 2024       55
2023 2024 2025
 130  138  145
         year
course    2023 2024 2025
  history   60   58   51
  music     22   25   31
  physics   48   55   63
```

## Working with dates {#working-with-dates}
Deadlines, days of the week, durations: R counts the days for us.

```esempio
# Prepares the calendar of the checks, the tests of a course, and counts the available lesson days.

# as.Date() turns a text into a real date.
start <- as.Date("2027-02-15")
# The last day of lessons.
finish <- as.Date("2027-05-28")
# The difference between two dates is a duration in days.
finish - start
# The integer division by 7 gives the full weeks.
as.integer(finish - start) %/% 7

# One date every four weeks; [-1] removes the first one, which is the beginning of the course.
checks <- seq(start, finish, by = "4 weeks")[-1]
# The names of the days, starting from Sunday.
days <- c("Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday")
# wday is 0 for Sunday and 6 for Saturday.
number <- as.POSIXlt(checks)$wday
# format() writes the date with the day first; + 1 because vectors start from 1.
data.frame(data = format(checks, "%d/%m/%Y"), day = days[number + 1])

# A holiday in the middle of the course.
easter <- as.Date("2027-03-28")
# The checks less than two weeks from the holiday.
neighbors <- checks[abs(checks - easter) < 14]
# Shows them.
format(neighbors, "%d/%m")
# All the days of the period.
lessons <- seq(start, finish, by = "day")
# Removes Saturdays and Sundays.
weekdays_only <- lessons[!as.POSIXlt(lessons)$wday %in% c(0, 6)]
# How many possible lesson days.
length(weekdays_only)
# How many in every month.
table(format(weekdays_only, "%m"))
```
```uscita
Time difference of 102 days
[1] 14
        data    day
1 15/03/2027 Monday
2 12/04/2027 Monday
3 10/05/2027 Monday
[1] "15/03"
[1] 75

02 03 04 05
10 23 22 20
```

## Grades to put in order {#grades-to-put-in-order}
From a list of tests to a report card: different scores, absences, a weighted mean.

```file nome="tests.csv"
student,test,points
Ada,written,28
Ada,oral,30
Ada,project,27
Alan,written,19
Alan,project,25
Grace,written,30
Grace,oral,29
Grace,project,30
Linus,written,16
Linus,oral,18
Linus,project,24
```

```esempio
# Computes the final grade of a course: written 50%, oral 30%, project 20%. Those who have not taken a
# test receive no grade, instead of receiving a wrong one.

# One row per test taken.
tests <- read.csv("tests.csv")
# tapply() with two criteria puts the students in the rows and the tests in the columns.
report_card <- tapply(tests$points, list(tests$student, tests$test), sum)
# Alan’s oral test is missing: the cell contains NA.
report_card

# The weights have the same names as the columns.
weights <- c(oral = 0.3, project = 0.2, written = 0.5)
# Checks two things: same order of the columns, sum equal to 1. If this is not true the program stops.
stopifnot(all(names(weights) == colnames(report_card)), abs(sum(weights) - 1) < 1e-9)
# The product of matrix and vector multiplies every score by its weight and adds them.
final <- as.vector(report_card %*% weights)
# Two ifelse one inside the other distinguish three cases.
outcome <- ifelse(is.na(final), "incomplete", ifelse(final >= 18, "passed", "not passed"))
# Gathers everything in a table.
result <- data.frame(student = rownames(report_card), grade = round(final), outcome = outcome)
# Shows it from the highest grade; the minus sign inverts the order, and those without a grade go to the end.
result[order(-result$grade), ]
# How many students for every outcome.
table(result$outcome)
```
```uscita
      oral project written
Ada     30      27      28
Alan    NA      25      19
Grace   29      30      30
Linus   18      24      16
  student grade    outcome
3   Grace    30     passed
1     Ada    28     passed
4   Linus    18     passed
2    Alan    NA incomplete

incomplete     passed
         1          3
```

## Odd values {#odd-values}
A value far from the others can be an error or the most interesting discovery: first find it, then decide.

```esempio
# Looks for outliers in a series of weighings, with the rule used by box plots.

# Fixes the random numbers.
set.seed(5)
# Thirty weighings of 250 gram packages.
weights <- round(rnorm(30, mean = 250, sd = 3), 1)
# Adds two odd values: a misplaced decimal mark and a package that is too full.
weights[c(7, 19)] <- c(25.1, 268.4)

# The two values that enclose the central half of the data.
quartiles <- quantile(weights, c(0.25, 0.75))
# The distance between the two.
width <- diff(quartiles)
# Beyond one and a half times this distance a value is suspicious.
limits <- quartiles + c(-1.5, 1.5) * width
# Shows the two limits.
round(unname(limits), 1)
# The positions of the values outside the limits; | means “or”.
odd_ones <- which(weights < limits[1] | weights > limits[2])
# Lists them, so that someone can check them.
data.frame(position = odd_ones, value = weights[odd_ones])

# The mean is dragged along by a single value, the median hardly at all.
round(c(average = mean(weights), middle_value = median(weights)), 1)
# Without the odd values the mean goes back close to the median.
round(mean(weights[-odd_ones]), 1)
# Draws the data without the only value that is certainly wrong: the other one stays visible.
boxplot(weights[-7], horizontal = TRUE, col = "grey85", xlab = "grams", main = "Weighings,
        without the typing error")
```
```uscita
[1] 240.1 260.4
  position value
1        7  25.1
2       19 268.4
     average middle_value
       243.2        249.3
[1] 250.1
```

## Age classes {#age-classes}
Turning a number into a category to compare groups.

```esempio
# Divides people into age classes and compares their reading habits.

# Fixes the random numbers.
set.seed(21)
# Two hundred ages between 15 and 80 years.
age <- sample(15:80, 200, replace = TRUE)
# The books read in a year: here they are simulated, with a mean that grows with age.
books <- rpois(200, lambda = ifelse(age < 30, 4, ifelse(age < 60, 6, 9)))

# cut() assigns every age to an interval; right = FALSE includes the left end.
age_class <- cut(age, breaks = c(15, 30, 45, 60, 81), right = FALSE, labels = c("15-29", "30-44", "45-59", "60-80"))
# How many people in every class.
table(age_class)
# The mean number of books per class.
round(tapply(books, age_class, mean), 1)

# The books become categories too; Inf is infinity.
readers <- cut(books, breaks = c(-1, 0, 5, Inf), labels = c("nobody", "up to 5", "more than 5"))
# Counts the people for every pair of categories.
cross_table <- table(age_class, readers)
# prop.table() turns the counts into shares; margin = 1 computes them row by row.
round(100 * prop.table(cross_table, margin = 1))
# The area of every rectangle is proportional to the number of people.
mosaicplot(cross_table, color = c("grey90", "goldenrod", "steelblue"),
           main = "Reading by age class", xlab = "age", ylab = "books in a year")
```
```uscita
age_class
15-29 30-44 45-59 60-80
   45    37    44    74
15-29 30-44 45-59 60-80
  4.2   6.1   5.8   9.3
         readers
age_class nobody up to 5 more than 5
    15-29      0      78          22
    30-44      0      41          59
    45-59      0      52          48
    60-80      0      11          89
```

## A report ready to hand in {#a-report-ready-to-hand-in}
The program writes by itself a text with the numbers inside and saves it in a file.

```esempio
# Writes a short report on the fuel consumption of the cars in mtcars and saves it in a text file. If
# the data change, run the program again: the numbers in the text are updated.

# Converts miles per gallon into kilometers per liter.
km_per_liter <- mtcars$mpg * 1.609 / 3.785
# The number of cylinders, 4, 6 or 8.
cylinders <- mtcars$cyl
# The mean by number of cylinders.
averages <- tapply(km_per_liter, cylinders, mean)
# The name of the car that consumes least.
best <- rownames(mtcars)[which.max(km_per_liter)]
# Compares the two extreme groups.
test <- t.test(km_per_liter[cylinders == 4], km_per_liter[cylinders == 8])

# Every element of the vector is a line of the report.
rows <- c(
  "FUEL CONSUMPTION OF 32 CARS",
  "",
  sprintf("On average a liter is enough for %.1f km.", mean(km_per_liter)),
  sprintf("With %s cylinders: %.1f km per liter.", names(averages), averages),
  sprintf("The car that consumes least is the %s, with %.1f km per liter.", best, max(km_per_liter)),
  sprintf("The difference between 4 and 8 cylinders is %.1f km per liter (%s).", averages["4"] - averages["8"],
          if (test$p.value < 0.001) "p < 0.001" else sprintf("p = %.3f", test$p.value))
)
# Saves the lines in a file, which appears in the Files panel.
writeLines(rows, "report.txt")
# Reads the file again and shows it.
cat(readLines("report.txt"), sep = "\n")
```
```uscita
FUEL CONSUMPTION OF 32 CARS

On average a liter is enough for 8.5 km.
With 4 cylinders: 11.3 km per liter.
With 6 cylinders: 8.4 km per liter.
With 8 cylinders: 6.4 km per liter.
The car that consumes least is the Toyota Corolla, with 14.4 km per liter.
The difference between 4 and 8 cylinders is 4.9 km per liter (p < 0.001).
```
