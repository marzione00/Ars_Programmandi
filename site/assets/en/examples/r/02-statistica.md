---
titolo: Descriptive statistics
obiettivo: Summarizing a set of data with a few numbers and a chart.
---

## An immediate summary {#an-immediate-summary}
Minimum, quartiles, mean and maximum in a single call.

```esempio
# Summarizes seven times, in seconds, with a few numbers.

# Creates the vector of the times, times_taken.
times_taken <- c(12.1, 11.8, 12.4, 13.0, 11.9, 12.6, 15.2)
# summary() gives minimum, first quartile, median, mean, third quartile and maximum.
summary(times_taken)
# sd() gives the standard deviation: how far the values usually are from the mean.
sd(times_taken)
```
```uscita
   Min. 1st Qu.  Median    Mean 3rd Qu.    Max. 
  11.80   12.00   12.40   12.71   12.80   15.20 
[1] 1.172502
```

## Mean and median {#mean-and-median}
An extreme value moves the mean and hardly touches the median.

```esempio
# Compares the mean and the median of some salaries, before and after the arrival of a very high one.
# The median is the value in the middle when they are put in order.

# Creates the vector with five salaries.
salaries <- c(1400, 1500, 1550, 1600, 1700)
# Computes mean and median and names each one, to make the result easier to read.
c(average = mean(salaries), middle_value = median(salaries))
# Creates a second vector: the salaries of before plus the one of 15000.
with_manager <- c(salaries, 15000)
# Repeats the calculation: the mean goes up a lot, the median hardly changes.
c(average = mean(with_manager), middle_value = median(with_manager))
```
```uscita
     average middle_value
        1550         1550
     average middle_value
    3791.667     1575.000
```

## Quantiles {#quantiles}
The quantile 0.9 leaves 90 percent of the data below it.

```esempio
# Finds the values that leave a given share of the data below them.

# Among the numbers from 1 to 99 looks for the values that leave 10, 50 and 90 percent below them.
quantile(1:99, c(0.1, 0.5, 0.9))
# IQR() gives the distance between the first and the third quartile: how wide the central half is.
IQR(1:99)
```
```uscita
 10%  50%  90% 
10.8 50.0 89.2 
[1] 49
```

## Frequency table {#frequency-table}
Counts and percentages of a qualitative variable.

```esempio
# Counts how many people use each means of transport and computes the percentages.

# Creates the vector of the answers, one per person.
transport <- c("bike", "car", "bike", "train", "car", "bike")
# table() counts how many times every answer appears.
table(transport)
# prop.table() turns the counts into shares of 1; multiplied by 100 they are percentages, here with one decimal digit.
round(prop.table(table(transport)) * 100, 1)
```
```uscita
transport
 bike   car train
    3     2     1
transport
 bike   car train
 50.0  33.3  16.7
```

## Two-way table {#two-way-table}
Two variables together: the rows add up to the total of each group.

```esempio
# Crosses two pieces of information about the same six people: the office and the outcome.

# Creates the vector of the offices, one per person.
office <- c("North", "North", "South", "South", "South", "North")
# Creates the vector of the outcomes, in the same order.
outcome <- c("yes", "no", "yes", "yes", "no", "yes")
# table() with two vectors counts every combination: the offices in the rows, the outcomes in the columns.
grid <- table(office, outcome)
# addmargins() adds the totals of row and column, called Sum.
addmargins(grid)
# Computes the shares: margin = 1 makes every row add up to 1. The final 2 is the number of decimal digits.
round(prop.table(grid, margin = 1), 2)
```
```uscita
       outcome
office  no yes Sum
  North  1   2   3
  South  1   2   3
  Sum    2   4   6
       outcome
office    no  yes
  North 0.33 0.67
  South 0.33 0.67
```

## Statistics by group {#statistics-by-group}
`tapply` applies a function to the values of each group.

```esempio
# Computes the mean and the standard deviation of petal length for three species of iris. iris is a
# table already present in R, with the measurements of 150 flowers.

# tapply() divides the lengths by species and applies mean to every group. The sign $ chooses a column.
tapply(iris$Petal.Length, iris$Species, mean)
# Does the same with sd, the standard deviation.
tapply(iris$Petal.Length, iris$Species, sd)
```
```uscita
    setosa versicolor  virginica 
     1.462      4.260      5.552 
    setosa versicolor  virginica 
 0.1736640  0.4699110  0.5518947 
```

## Correlation {#correlation}
The coefficient goes from −1 to 1 and measures how close the points are to a line. It does not say what causes what.

```esempio
# Measures how much the weight of a car and its fuel consumption change together. mtcars is a table
# already present in R: wt is the weight, mpg the miles traveled with a gallon, hp the horsepower.

# cor() gives a number between −1 and 1. Here it is close to −1: cars that weigh more cover less road.
cor(mtcars$wt, mtcars$mpg)
# With three columns cor() gives a table: every cell compares the row with the column.
round(cor(mtcars[, c("mpg", "wt", "hp")]), 2)
```
```uscita
[1] -0.8676594
      mpg    wt    hp
mpg  1.00 -0.87 -0.78
wt  -0.87  1.00  0.66
hp  -0.78  0.66  1.00
```

## Standardized values {#standardized-values}
Subtracting the mean and dividing by the standard deviation makes it possible to compare measurements with different units.

```esempio
# Turns some heights into standardized values: how many standard deviations each one is from the mean.

# Creates the vector of the heights, in centimeters.
height <- c(158, 165, 172, 180, 175)
# scale() takes away the mean and divides by the standard deviation. The result has one column: [, 1] takes it as a vector.
z <- scale(height)[, 1]
# Writes the values with two decimals: the negative ones are below the mean.
round(z, 2)
# Checks: the new mean is 0 and the new standard deviation is 1.
round(c(mean(z), sd(z)), 2)
```
```uscita
[1] -1.39 -0.58  0.23  1.16  0.58
[1] 0 1
```

## Histogram {#histogram}
The height of the bars counts the values in every interval; the number of classes changes the impression they give.

```esempio
# Draws how long the wait is between two eruptions of a geyser. faithful is a table already present in
# R, waiting the column with the minutes of waiting.

# hist() divides the values into intervals and draws a bar for each one. breaks asks for about 20 bars, col chooses the color.
hist(faithful$waiting, breaks = 20, col = "goldenrod",
     # main writes the title, xlab and ylab the names of the two axes.
     main = "Wait between two eruptions", xlab = "minutes", ylab = "eruptions")
```

## Box plots {#box-plots}
The box contains the central half of the data, the line is the median, the isolated points are distant values.

```esempio
# Compares six insecticides with a box plot for each one. InsectSprays is a table already present in
# R: count is the number of insects, spray the product.

# The formula count ~ spray reads “the count by product”. The box contains the central half of the values.
boxplot(count ~ spray, data = InsectSprays, col = "lightblue",
        # main writes the title, xlab and ylab the names of the axes.
        main = "Insects by insecticide", xlab = "product", ylab = "insects")
```

## The sample mean {#the-sample-mean}
The averages of samples drawn from an asymmetric distribution arrange themselves in a bell shape.

```esempio
# Draws a sample of 30 values 2000 times, computes the mean each time and looks at how the averages are distributed.

# set.seed() fixes the starting point of the random numbers: repeating the program gives the same ones.
set.seed(1)
# rexp(30) draws 30 random values, mean takes their mean, replicate repeats everything 2000 times.
averages <- replicate(2000, mean(rexp(30)))
# Compares three numbers: the mean of the averages, their standard deviation and the value predicted by the theory, 1/√30.
round(c(average = mean(averages), error = sd(averages), theoretical = 1 / sqrt(30)), 3)
# Draws the averages: the shape is that of a bell, even though the starting values do not follow it.
hist(averages, breaks = 30, main = "Means of 30 values", xlab = "average")
```
```uscita
    average       error theoretical
      1.004       0.186       0.183
```
