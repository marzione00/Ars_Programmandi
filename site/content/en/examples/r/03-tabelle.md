---
titolo: Data frames
obiettivo: Tables with one row per observation and one column per variable.
---

## Building a table {#building-a-table}
Every column is a vector; `str` describes its structure.

```esempio
# Builds a table of books. In R a table is called a data frame: one row per book, one column per piece of information.

# data.frame() creates the table; every argument is a column.
books <- data.frame(
  # The column title contains three texts.
  title = c("Flatland", "The Name of the Rose", "If This Is a Man"),
  # The column year contains three numbers, in the same order as the titles.
  year = c(1884, 1980, 1947),
  # The column pages contains three more numbers.
  pages = c(128, 503, 219)
)
# str() describes the structure: how many rows, which columns and of what type.
str(books)
# When the name of the table is written, R shows it in full.
books
```
```uscita
'data.frame':	3 obs. of  3 variables:
 $ title: chr  "Flatland" "The Name of the Rose" "If This Is a Man"
 $ year : num  1884 1980 1947
 $ pages: num  128 503 219
                 title year pages
1             Flatland 1884   128
2 The Name of the Rose 1980   503
3     If This Is a Man 1947   219
```

## Rows and columns {#rows-and-columns}
Rows come before the comma, columns after it; `$` chooses a column by name.

```esempio
# Takes some rows and some columns from mtcars, a table of cars already present in R. Between square
# brackets write first the rows, then a comma, then the columns.

# The rows from 1 to 3 and only the columns mpg and cyl, that is fuel consumption and cylinders.
mtcars[1:3, c("mpg", "cyl")]
# The sign $ chooses a column by name; head() shows its first six values.
head(mtcars$mpg)
# Rows have a name too: here the horsepower, hp, of the Fiat 128.
mtcars["Fiat 128", "hp"]
```
```uscita
               mpg cyl
Mazda RX4     21.0   6
Mazda RX4 Wag 21.0   6
Datsun 710    22.8   4
[1] 21.0 21.0 22.8 21.4 18.7 18.1
[1] 66
```

## Filtering {#filtering}
`subset` puts together the condition on the rows and the choice of the columns.

```esempio
# Keeps only the cars that meet a condition.

# subset() keeps the rows with mpg greater than 30; select says which columns to show.
subset(mtcars, mpg > 30, select = c(mpg, hp, wt))
# Leaves the place of the columns empty, so it keeps them all. nrow() counts the rows with 4 cylinders.
nrow(mtcars[mtcars$cyl == 4, ])
```
```uscita
                mpg  hp    wt
Fiat 128       32.4  66 2.200
Honda Civic    30.4  52 1.615
Toyota Corolla 33.9  65 1.835
Lotus Europa   30.4 113 1.513
[1] 11
```

## Adding a column {#adding-a-column}
The calculation on a whole column produces the new column.

```esempio
# From the distance and the time of three trips computes the step column, that is the minutes per kilometer.

# Creates the table with two columns: kilometers and minutes.
trips <- data.frame(km = c(5, 10, 21.1), minutes = c(24, 52, 121))
# Divides the two columns row by row and puts the result in a new column, step.
trips$step <- round(trips$minutes / trips$km, 2)
# Shows the table, which now has three columns.
trips
# which.min() finds the row with the smallest step; the square brackets show it in full.
trips[which.min(trips$step), ]
```
```uscita
    km minutes step
1  5.0      24 4.80
2 10.0      52 5.20
3 21.1     121 5.73
  km minutes step
1  5      24  4.8
```

## Sorting a table {#sorting-a-table}
`order` gives the rows in the order we want; the minus sign inverts it.

```esempio
# Puts the cars in order from the most powerful to the least powerful.

# order() gives the order of the rows; the minus sign in front of the horsepower starts from the highest value. Keeps two columns.
auto <- mtcars[order(-mtcars$hp), c("hp", "mpg")]
# head(…, 4) shows the first four rows.
head(auto, 4)
```
```uscita
                hp  mpg
Maserati Bora  335 15.0
Ford Pantera L 264 15.8
Duster 360     245 14.3
Camaro Z28     245 13.3
```

## Means by group {#means-by-group}
The formula reads “fuel consumption by number of cylinders”.

```esempio
# Computes a summary value for every group of cars.

# The formula mpg ~ cyl reads “fuel consumption by cylinders”; FUN = mean asks for the mean of every group.
aggregate(mpg ~ cyl, data = mtcars, FUN = mean)
# cbind() puts two columns together: it computes the median of consumption and horsepower by type of transmission, am.
aggregate(cbind(mpg, hp) ~ am, data = mtcars, FUN = median)
```
```uscita
  cyl      mpg
1   4 26.66364
2   6 19.74286
3   8 15.10000
  am  mpg  hp
1  0 17.3 175
2  1 22.8 109
```

## Joining two tables {#joining-two-tables}
`merge` pairs the rows with the same key; `all.x` also keeps those without a match.

```esempio
# Joins two tables that share the column id: the students and their exams.

# Creates the table of the students, each with a number.
students <- data.frame(id = 1:3, name = c("Ada", "Alan", "Grace"))
# Creates the table of the exams: student 1 has two, student 2 none.
exams <- data.frame(id = c(1, 1, 3), grade = c(28, 30, 27))
# merge() pairs the rows with the same id. Alan does not appear because he has no exams.
merge(students, exams)
# all.x = TRUE also keeps the rows of the first table without a match: NA takes the place of the grade.
merge(students, exams, all.x = TRUE)
```
```uscita
  id  name grade
1  1   Ada    28
2  1   Ada    30
3  3 Grace    27
  id  name grade
1  1   Ada    28
2  1   Ada    30
3  2  Alan    NA
4  3 Grace    27
```

## Reading a CSV {#reading-a-csv}
The separator of the columns and that of the decimals depend on the country: `read.csv2` suits files written as in much of Europe.

```file nome=sizes.csv
day;value
Monday;12,1
Tuesday;11,8
Wednesday;12,4
```
```esempio
# Reads a table from a text file written the way much of Europe does: semicolons between the columns, commas in the decimals.

# read.csv2() reads the file and makes a table of it.
sizes <- read.csv2("sizes.csv")
# Shows the table that was read.
sizes
# Computes the mean of the column value.
mean(sizes$value)
```
```uscita
        day value
1    Monday  12.1
2   Tuesday  11.8
3 Wednesday  12.4
[1] 12.1
```

## From wide to long {#from-wide-to-long}
One column for every test becomes one row for every test: it is the form required by many models.

```esempio
# Changes the form of a table: from one column for every test to one row for every test.

# Creates the wide table: every person has both grades on the same row.
wide <- data.frame(name = c("Ada", "Alan"), test1 = c(7, 6), test2 = c(9, 8))
# reshape() turns it into long_line; varying says which columns to put one below the other.
long_line <- reshape(wide, direction = "long", varying = c("test1", "test2"),
                 # v.names names the column of the grades, timevar the one that says which test, idvar identifies the person.
                 v.names = "grade", timevar = "test", idvar = "name")
# Removes the names that R has given to the rows, useless here.
rownames(long_line) <- NULL
# Shows the long table: four rows, one for every grade.
long_line
```
```uscita
  name test grade
1  Ada    1     7
2 Alan    1     6
3  Ada    2     9
4 Alan    2     8
```

## Missing data {#missing-data}
Count them by column, then decide whether to exclude the incomplete rows.

```esempio
# Looks for the missing data in airquality, a table already present in R with measurements of the air.

# is.na() marks the empty cells; colSums() counts them column by column.
colSums(is.na(airquality))
# na.omit() removes all the rows that have at least one empty cell.
complete <- na.omit(airquality)
# Compares the number of rows before and after.
c(before = nrow(airquality), after = nrow(complete))
```
```uscita
  Ozone Solar.R    Wind    Temp   Month     Day
     37       7       0       0       0       0
before  after
   153    111
```

## Dividing, applying, gathering {#dividing-applying-gathering}
`split` creates a table per group, `sapply` applies the same function to each one.

```esempio
# Computes a correlation for every species of iris, dividing the table into three.

# split() creates a list with one table per species.
groups <- split(iris, iris$Species)
# sapply() applies the same function to every table. The function, written here on the spot, calls g the table it receives.
sapply(groups, function(g) round(cor(g$Sepal.Length, g$Sepal.Width), 2))
```
```uscita
    setosa versicolor  virginica 
      0.74       0.53       0.46 
```

## Factors {#factors}
A factor keeps categories with an order of our choice, which tables and charts respect.

```esempio
# Counts some answers that have a natural order: low, medium, high.

# Creates the vector of the answers, in no particular order.
answers <- c("medium", "high", "low", "high", "medium", "high")
# factor() turns them into categories; levels sets the order, which would otherwise be alphabetical.
level <- factor(answers, levels = c("low", "medium", "high"))
# table() counts and respects the order that was set.
table(level)
# Behind every category there is a number: 1 for low, 2 for medium, 3 for high.
as.integer(level)
```
```uscita
level
   low medium   high
     1      2      3
[1] 2 3 1 3 2 3
```
