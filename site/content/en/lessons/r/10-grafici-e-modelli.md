---
titolo: Plots and models
obiettivo: Drawing the data before computing, finding a line and reading its numbers.
---
A plot shows in a moment what a table hides. In R a few words are enough: `plot` for two variables, `hist` for a single one, `boxplot` to compare groups.

```esempio
# Draws the miles per gallon of the cars against their weight.

# First the horizontal values, then the vertical ones. xlab and ylab give the axes their names.
plot(mtcars$wt, mtcars$mpg, pch = 19, col = "steelblue",
     xlab = "weight (thousands of pounds)", ylab = "miles per gallon",
     main = "Heavy cars use more fuel")
# The correlation coefficient summarizes the drawing in a number between −1 and 1.
round(cor(mtcars$wt, mtcars$mpg), 2)
```
```uscita
[1] -0.87
```

The points go down from left to right: more weight, less distance with the same fuel. The correlation confirms it, but does not say which of the two causes the other.

## The line that summarizes

`lm` finds the line that passes closest to the points. The formula `y ~ x` is read “y by x”.

```esempio
# Finds the line of the miles per gallon by weight and adds it to the plot.

# Computes the line.
model <- lm(mpg ~ wt, data = mtcars)
# Two numbers: where the line meets the vertical axis and by how much it changes for every unit of weight.
round(coef(model), 2)
# Draws the points with the same formula.
plot(mpg ~ wt, data = mtcars, pch = 19, xlab = "weight", ylab = "miles per gallon")
# abline() adds the line to the open plot.
abline(model, col = "firebrick", lwd = 2)
```
```uscita
(Intercept)          wt 
      37.29       -5.34 
```

The second number is the slope: every thousand pounds more take away about 5.3 miles.

## How much to trust it

```esempio
# Predicts the miles per gallon of a car of 3000 pounds and shows the uncertainty.

# Builds the line that predicts the miles per gallon from the weight.
model <- lm(mpg ~ wt, data = mtcars)
# The prediction with the interval where a single car should be.
round(predict(model, data.frame(wt = 3), interval = "prediction"), 1)
# R squared: the part of the differences in miles per gallon that the weight explains.
round(summary(model)$r.squared, 2)
```
```uscita
   fit  lwr  upr
1 21.3 14.9 27.6
[1] 0.75
```

The prediction is a number, the interval says how wrong it can be. Outside the observed weights, here from 1.5 to 5.4, the line has no data to rest on.

## Comparing two groups

```esempio
# Compares the miles per gallon of the cars with automatic and manual transmission.

# The column am is 0 for automatic and 1 for manual: factor() gives them names.
exchange <- factor(mtcars$am, labels = c("automatic", "manual"))
# One box per group: the line in the middle is the median.
boxplot(mtcars$mpg ~ exchange, col = c("grey80", "goldenrod"), xlab = "", ylab = "miles per gallon")
# The average of each group.
round(tapply(mtcars$mpg, exchange, mean), 1)
# The p-value of the test: the probability of such a large difference if the groups were equal.
signif(t.test(mtcars$mpg ~ exchange)$p.value, 2)
```
```uscita
automatic    manual
     17.1      24.4
[1] 0.0014
```

The p-value is small, so the difference is hardly a matter of chance. One question remains that the test does not see: the cars with manual transmission in this table are also lighter.

## Esercizio: The slope {#pendenza}
The program reads two lines of numbers: the hours of study and the grades obtained. Compute the line of the grades by the hours and write with `cat` the slope with two decimals.

```inizio
hours <- scan(text = readline(), quiet = TRUE)
grades <- scan(text = readline(), quiet = TRUE)
```
```soluzione
hours <- scan(text = readline(), quiet = TRUE)
grades <- scan(text = readline(), quiet = TRUE)
# The grade depends on the hours: it is on the left of the tilde.
model <- lm(grades ~ hours)
# The second coefficient is the slope.
cat(round(coef(model)[2], 2), "\n")
```
```sbagliata
hours <- scan(text = readline(), quiet = TRUE)
grades <- scan(text = readline(), quiet = TRUE)
model <- lm(hours ~ grades)
cat(round(coef(model)[2], 2), "\n")
```
```sbagliata
hours <- scan(text = readline(), quiet = TRUE)
grades <- scan(text = readline(), quiet = TRUE)
cat(round(coef(lm(grades ~ hours))[1], 2), "\n")
```
```prova ingresso="1 2 3 4 5\n18 21 22 26 28\n"
2.5
```
```prova nome="Points exactly on a line." ingresso="0 2 4\n10 16 22\n"
3
```
```suggerimento
`coef` returns two numbers: first the intercept, then the slope.
```
```suggerimento
On the left of `~` goes the variable to explain, here the grades.
```

## Esercizio: Which group varies most {#varia}
From the table `iris`, already present in R, write with `cat` the name of the species in which `Petal.Length` has the highest standard deviation and, on the same line, that standard deviation with two decimals.

```inizio
# iris has the columns Petal.Length and Species
```
```soluzione
# One standard deviation for every species.
changes <- tapply(iris$Petal.Length, iris$Species, sd)
cat(names(which.max(changes)), round(max(changes), 2), "\n")
```
```sbagliata
averages <- tapply(iris$Petal.Length, iris$Species, mean)
cat(names(which.max(averages)), round(max(averages), 2), "\n")
```
```prova
virginica 0.55
```
```suggerimento
`sd` computes the standard deviation, `tapply` repeats it for every group.
```
```suggerimento
`which.max` keeps the name of the group.
```
