---
titolo: Files and missing data
obiettivo: Reading a table from a file, checking it, deciding what to do with the values that are missing.
---
A **CSV** file is a table written as text: one row per observation, with the values separated by commas. The first row contains the names of the columns.

```file nome="measurements.csv"
station,day,rain
North,1,12.5
North,2,
North,3,0
South,1,3.2
South,2,8.1
South,3,
```

```esempio
# Reads the rain measurements of two stations and checks whether the reading succeeded.

# read.csv() reads the file, which is in the same folder as the program.
dataset <- read.csv("measurements.csv")
# str() shows structure and types: it is the first check to do.
str(dataset)
# The empty places have become NA. head() shows the first rows.
head(dataset, 3)
# Counts how many values are missing in every column.
colSums(is.na(dataset))
```
```uscita
'data.frame':	6 obs. of  3 variables:
 $ station: chr  "North" "North" "North" "South" ...
 $ day    : int  1 2 3 1 2 3
 $ rain   : num  12.5 NA 0 3.2 8.1 NA
  station day rain
1   North   1 12.5
2   North   2   NA
3   North   3  0.0
station     day    rain
      0       0       2
```

In the files of many European countries the values are separated by semicolons and the decimals have a comma: for those there is `read.csv2`.

## Computing with missing data

`NA` marks a value that is missing. Every calculation that includes it gives `NA`, because the result cannot be known. Excluding the missing values is a choice, and it has to be declared.

```esempio
# Computes the average rain taking into account the values that are missing.

# Reads the file.
dataset <- read.csv("measurements.csv")
# The result is NA: two values are missing.
mean(dataset$rain)
# na.rm = TRUE excludes them.
mean(dataset$rain, na.rm = TRUE)
# How many values were really used in the calculation.
sum(!is.na(dataset$rain))
# na.omit() removes the incomplete rows.
complete_rows <- na.omit(dataset)
# How many rows are left.
nrow(complete_rows)
```
```uscita
[1] NA
[1] 5.95
[1] 4
[1] 4
```

A missing measurement is different from a measurement equal to zero: on day 3 the station North measured no rain, on day 2 it measured nothing at all.

## Writing a result in a file

```esempio
# Summarizes the measurements by station, writes the overview in a file and reads it back.

# Reads the file.
dataset <- read.csv("measurements.csv")
# The formula leaves out the rows with NA.
overview <- aggregate(rain ~ station, data = dataset, FUN = mean)
# write.csv() writes the table; row.names = FALSE avoids a column of row numbers.
write.csv(overview, "overview.csv", row.names = FALSE)
# readLines() reads the file back as text, to see what it looks like.
cat(readLines("overview.csv"), sep = "\n")
```
```uscita
"station","rain"
"North",6.25
"South",5.65
```

The written file appears in the Files panel, from which it can be downloaded.

## Esercizio: Grades to check {#voti}
The file `grades.csv` contains the columns `name` and `grade`. Some grades are missing. Write with `cat` how many students there are, on the next line how many grades are missing, on the third the average of the grades present with one decimal.

```file nome="grades.csv"
name,grade
Ada,30
Alan,27
Grace,
Edsger,24
Barbara,
Donald,28
```
```inizio
grades <- read.csv("grades.csv")
```
```soluzione
# Reads the table from the file.
grades <- read.csv("grades.csv")
# One row per student.
cat(nrow(grades), "\n")
# How many values are missing.
cat(sum(is.na(grades$grade)), "\n")
# The average of those present.
cat(round(mean(grades$grade, na.rm = TRUE), 1), "\n")
```
```sbagliata
grades <- read.csv("grades.csv")
cat(nrow(grades), "\n")
cat(sum(is.na(grades$grade)), "\n")
cat(round(sum(grades$grade, na.rm = TRUE) / nrow(grades), 1), "\n")
```
```prova
6
2
27.2
```
```suggerimento
`is.na` marks the missing values, `sum` counts them.
```
```suggerimento
Dividing by the number of all the students would treat the missing ones as zeros.
```

## Esercizio: The best department {#reparto}
The file `sales.csv` has the columns `department` and `amount`. Write with `cat` the department with the highest sum of the amounts and, on the same line, that sum.

```file nome="sales.csv"
department,amount
books,120
music,80
books,45
games,150
music,95
games,20
```
```inizio
sales <- read.csv("sales.csv")
```
```soluzione
sales <- read.csv("sales.csv")
# One sum for every department.
sums <- tapply(sales$amount, sales$department, sum)
# The name and the value of the highest.
cat(names(which.max(sums)), max(sums), "\n")
```
```sbagliata
sales <- read.csv("sales.csv")
best <- sales[which.max(sales$amount), ]
cat(best$department, best$amount, "\n")
```
```prova
music 175
```
```suggerimento
`tapply(values, groups, sum)` gives one sum for every group, with the name of the group.
```
```suggerimento
`names(which.max(sums))` is the name of the largest element.
```
