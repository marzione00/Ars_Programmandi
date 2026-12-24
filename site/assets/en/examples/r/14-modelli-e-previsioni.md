---
titolo: Models and predictions
obiettivo: Building a model, checking it on data it has not seen, using it with caution.
---

## Predicting and checking {#predicting-and-checking}
A model is judged on data it has never seen.

```esempio
# Which model best predicts the fuel consumption of a car: the one with a single measurement or the
# one that uses them all? Every model is built on twenty-two cars and put to the test on the ten it
# has not seen.

# The typical error: the root of the mean of the squared deviations, in miles per gallon.
error <- function(model, dataset) sqrt(mean((dataset$mpg - predict(model, dataset))^2))
# The three models to compare.
formulas <- list(
  weight = mpg ~ wt,
  weight_and_power = mpg ~ wt + hp,
  everything = mpg ~ .
)

# Divides the cars at random and computes the errors of the three models.
one_trial <- function() {
  # Draws twenty-two rows out of thirty-two.
  choices <- sample(nrow(mtcars), 22)
  # The cars to build the model.
  note <- mtcars[choices, ]
  # The minus sign takes all the others.
  new_ones <- mtcars[-choices, ]
  # Repeats for every formula. In the last one the point means “all the other columns”.
  sapply(formulas, function(f) {
    # Builds the model.
    model <- lm(f, data = note)
    # Measures the two errors.
    c(known_cars = error(model, note), new_cars = error(model, new_ones))
  })
}

# Fixes the random divisions, so that they can be repeated.
set.seed(8)
# A single division can be lucky: it makes two hundred. The result is a stack of two hundred tables.
tests <- replicate(200, one_trial())
# The mean of every cell along the stack.
averages <- apply(tests, c(1, 2), mean)
# The model with all the measurements is wrong less than the others on the known cars and more on the new ones: it has also learned the random details.
round(averages, 2)
# The red bars are the ones that matter.
barplot(averages, beside = TRUE, col = c("grey80", "tomato"), legend.text = TRUE,
        args.legend = list(x = "topleft"), ylab = "error (miles per gallon)",
        main = "Being wrong on what has not been seen")
```
```uscita
           weight weight_and_power everything
known_cars   2.83             2.35       1.81
new_cars     3.30             2.87       4.12
```

## The probability of a fault {#the-probability-of-a-fault}
When the answer is yes or no we use logistic regression, which predicts a probability.

```esempio
# Estimates the probability that at least one seal of a rocket is damaged, given the temperature. The
# data concern 23 launches of the Space Shuttle before the Challenger accident of 1986.

# The temperature at the time of every launch, in degrees Fahrenheit.
degrees <- c(66, 70, 69, 68, 67, 72, 73, 70, 57, 63, 70, 78, 67, 53, 67, 75, 70, 81, 76, 79, 75, 76, 58)
# 1 if at least one seal showed damage.
fault <- c(0, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1)
# Converts to degrees Celsius.
celsius <- (degrees - 32) * 5 / 9

# binomial marks an answer with only two values.
model <- glm(fault ~ celsius, family = binomial)
# The negative sign says that faults decrease in warm weather.
round(coef(summary(model)), 3)
# type = "response" asks directly for the probability.
probability <- function(t) predict(model, data.frame(celsius = t), type = "response")
# At 25 and at 15 degrees, and at −1, the temperature forecast for the day of the accident.
round(unname(probability(c(25, 15, -1))), 2)
# The coldest launch already made: −1 is much lower, so the prediction goes beyond the data and stays uncertain.
min(celsius)

# The launches: those with a fault are at the top.
plot(celsius, fault, pch = 19, col = "grey40", xlim = c(-2, 28), xlab = "temperature (°C)",
     ylab = "fault", main = "Faults and temperature")
# Many close temperatures, to draw a curve.
t <- seq(-2, 28, by = 0.5)
# The estimated probability at every temperature.
lines(t, probability(t), col = "tomato", lwd = 2)
```
```uscita
            Estimate Std. Error z value Pr(>|z|)
(Intercept)    7.614      3.933   1.936    0.053
celsius       -0.418      0.195  -2.145    0.032
[1] 0.06 0.79 1.00
[1] 11.66667
```

## Summarizing many measurements {#summarizing-many-measurements}
Four measurements per flower become only two, almost without losing information.

```esempio
# Applies principal component analysis to the iris flowers. The method looks for new measurements,
# combinations of the old ones, that gather most of the differences.

# The four measurements; scale. = TRUE brings them to the same scale.
analysis <- prcomp(iris[, 1:4], scale. = TRUE)
# The share of the variation gathered by every component.
explained <- analysis$sdev^2 / sum(analysis$sdev^2)
# As percentages: the first two go over 95%.
round(100 * explained, 1)
# How much every measurement weighs in the first two components.
round(analysis$rotation[, 1:2], 2)

# The position of every flower in the new measurements.
points <- analysis$x[, 1:2]
# One color per species.
colors <- c("goldenrod", "steelblue", "tomato")
# The species, used as a number, chooses the color.
plot(points, col = colors[iris$Species], pch = 19, xlab = "first component",
     ylab = "second component", main = "Four measurements on a single plane")
# The legend.
legend("topright", levels(iris$Species), col = colors, pch = 19)
# The first component is almost enough by itself to separate the species.
round(tapply(points[, 1], iris$Species, mean), 1)
```
```uscita
[1] 73.0 22.9  3.7  0.5
               PC1   PC2
Sepal.Length  0.52 -0.38
Sepal.Width  -0.27 -0.92
Petal.Length  0.58 -0.02
Petal.Width   0.56 -0.07
    setosa versicolor  virginica 
      -2.2        0.5        1.7 
```

## How certain a mean is {#how-certain-a-mean-is}
The bootstrap method: resampling your own data to measure the uncertainty.

```esempio
# Estimates the uncertainty of the median of a small sample, for which there is no simple formula. The
# idea: draw many times from your own data, with replacement, and look at how much the result changes.

# The minutes of waiting of fifteen people.
waits <- c(3, 5, 2, 14, 6, 4, 9, 3, 22, 5, 7, 4, 11, 6, 3)
# The median of the sample.
median(waits)

# Fixes the random numbers.
set.seed(10)
# replicate() repeats an expression; replace = TRUE makes it possible to draw the same person several times.
medians <- replicate(5000, median(sample(waits, replace = TRUE)))
# The limits that enclose 95% of the results.
interval_95 <- quantile(medians, c(0.025, 0.975))
# The uncertainty is large, because the people are few.
interval_95

# The same procedure for the mean.
averages <- replicate(5000, mean(sample(waits, replace = TRUE)))
# For the mean a formula exists: the two values almost match, and this gives confidence in the method.
round(c(bootstrap = sd(averages), formula = sd(waits) / sqrt(length(waits))), 2)
# How many times each median came out.
barplot(table(medians) / 5000, col = "steelblue", xlab = "median of the sample drawn",
        ylab = "frequency", main = "Five thousand resamplings")
```
```uscita
[1] 5
 2.5% 97.5% 
    3     9 
bootstrap   formula 
     1.33      1.37 
```

## From the past to the future {#from-the-past-to-the-future}
Predicting the next months of a series, keeping the last ones aside to check.

```esempio
# Predicts the concentration of carbon dioxide measured at Mauna Loa and compares the prediction with
# the real data. co2 is a series already present in R: monthly values in parts per million, from 1959
# to 1997.

# window() cuts out part of a series: here up to December 1995.
known <- window(co2, end = c(1995, 12))
# The two years that follow stay hidden from the model.
future <- window(co2, start = c(1996, 1))

# A method that follows level, growth and season together, giving more weight to recent months.
model <- HoltWinters(known)
# Three numbers between 0 and 1: how fast each of the three parts is updated.
round(c(model$alpha, model$beta, model$gamma), 2)
# Predicts twenty-four months.
predicted <- predict(model, n.ahead = 24)

# The difference between true and predicted.
deviations <- as.vector(future - predicted)
# The error is a few tenths out of more than 360.
round(c(mean_error = mean(abs(deviations)), largest_error = max(abs(deviations))), 2)

# Draws the last years of the real series.
plot(window(co2, start = 1990), xlab = "", ylab = "CO2 (ppm)", main = "Prediction of two years",
     col = "grey50", lwd = 2)
# Puts the prediction on top.
lines(predicted, col = "tomato", lwd = 2)
# The line separates the known data from the predicted ones.
abline(v = 1996, lty = 2)
# The legend.
legend("topleft", c("sizes", "prediction"), col = c("grey50", "tomato"), lwd = 2)
```
```uscita
alpha  beta gamma
 0.52  0.01  0.49
   mean_error largest_error
         0.26          0.67
```

## Are two habits linked? {#are-two-habits-linked}
A table of counts and the question: is it a real link or chance?

```esempio
# Are hair color and eye color linked? HairEyeColor is a table already present in R with 592 students.

# Adds up men and women: hair stays in the rows and eyes in the columns.
counts <- margin.table(HairEyeColor, c(1, 2))
# Writes the names in lowercase.
dimnames(counts) <- list(hair = c("black", "brown", "reds", "blond"), eyes = c("brown", "blue", "hazel", "greens"))
# The observed data.
counts

# The test compares the counts with those we would have without any link.
test <- chisq.test(counts)
# The expected counts if the two colors were independent.
round(test$expected)
# TRUE: such a large difference is almost impossible by chance.
test$p.value < 0.001
# Where the link is: values beyond 2 mean many more people than expected, below −2 many fewer.
round(test$residuals, 1)
# The chart colors exactly the cells that move away from the expected value.
mosaicplot(counts, shade = TRUE, main = "Hair and eyes", las = 1)
```
```uscita
       eyes
hair    brown blue hazel greens
  black    68   20    15      5
  brown   119   84    54     29
  reds     26   17    14     14
  blond     7   94    10     16
       eyes
hair    brown blue hazel greens
  black    40   39    17     12
  brown   106  104    45     31
  reds     26   26    11      8
  blond    47   46    20     14
[1] TRUE
       eyes
hair    brown blue hazel greens
  black   4.4 -3.1  -0.5   -2.0
  brown   1.2 -1.9   1.4   -0.3
  reds   -0.1 -1.7   0.9    2.3
  blond  -5.9  7.0  -2.2    0.6
```

## The terrain between the measured points {#the-terrain-between-the-measured-points}
With a few scattered measurements all the rest can be estimated: the mean weighted by distance.

```esempio
# Estimates the height of a volcano from a few scattered surveys and checks how close it gets. volcano
# is a matrix already present in R: the height in meters of a volcano in Auckland, on a grid of 10
# meters.

# Fixes the points chosen at random.
set.seed(2)
# All the positions of the grid, one per row.
grid <- expand.grid(x = seq_len(nrow(volcano)), y = seq_len(ncol(volcano)))
# The true height of every position.
grid$true_value <- as.vector(volcano)
# Eighty measured points out of more than five thousand.
surveys <- grid[sample(nrow(grid), 80), ]

# Estimates a point: every survey counts more if it is near. The weight is 1 divided by the squared distance.
estimate <- function(x, y) {
  # The squared distances from all the surveys.
  distance2 <- (surveys$x - x)^2 + (surveys$y - y)^2
  # If the point has been measured there is no need to estimate it.
  if (min(distance2) == 0) return(surveys$true_value[which.min(distance2)])
  # The weighted mean.
  sum(surveys$true_value / distance2) / sum(1 / distance2)
}
# mapply() applies the function to every pair of coordinates.
grid$estimated <- mapply(estimate, grid$x, grid$y)

# The deviation at every point.
error <- grid$estimated - grid$true_value
# The second number is the error of someone who always answers with the mean: the estimate halves it.
round(c(standard_error = sqrt(mean(error^2)), without_map = sd(grid$true_value)), 1)

# Two maps side by side.
par(mfrow = c(1, 2), mar = c(3, 3, 2, 1))
# Twenty colors, from the green of the plains to the white of the peaks.
shades <- terrain.colors(20)
# The true terrain.
image(volcano, col = shades, axes = FALSE, main = "True")
# The rebuilt one.
image(matrix(grid$estimated, nrow(volcano)), col = shades, axes = FALSE, main = "Estimated from 80 points")
# The measured points; the coordinates must be brought between 0 and 1.
points((surveys$x - 1) / (nrow(volcano) - 1), (surveys$y - 1) / (ncol(volcano) - 1), pch = 20, cex = 0.6)
```
```uscita
standard_error    without_map
          12.8           25.8
```

## Tomorrow’s weather {#tomorrows-weather}
A Markov chain: tomorrow’s state depends only on today’s.

```esempio
# Describes the weather with three states and the probabilities of going from one to another, then simulates and computes.

# The three possible states.
states <- c("sun", "clouds", "rain")
# Every row says what can happen tomorrow, given today’s weather. The sum of every row is 1.
P <- matrix(c(0.7, 0.2, 0.1,
              0.3, 0.4, 0.3,
              0.2, 0.4, 0.4), nrow = 3, byrow = TRUE, dimnames = list(today = states, tomorrow = states))
# Shows the matrix.
P

# Tomorrow’s probabilities if today is sunny.
P["sun", ]
# The product of the matrix with itself gives those of the day after tomorrow.
(P %*% P)["sun", ]
# For a distant future…
far <- P
# … multiply many times.
for (i in 1:50) far <- far %*% P
# The rows have become equal: after so many days today’s weather no longer matters.
round(far, 3)

# Fixes the random numbers.
set.seed(6)
# Ten years to fill.
days <- character(3650)
# The first day.
days[1] <- "sun"
# Every day is drawn with the probabilities of the right row.
for (g in 2:3650) days[g] <- sample(states, 1, prob = P[days[g - 1], ])
# The simulated frequencies approach the computed ones.
round(table(days)[states] / 3650, 3)
# rle() finds the runs of equal consecutive days.
durations <- rle(days)
# The longest run of sunny days.
max(durations$lengths[durations$values == "sun"])
```
```uscita
        tomorrow
today    sun clouds rain
  sun    0.7    0.2  0.1
  clouds 0.3    0.4  0.3
  rain   0.2    0.4  0.4
   sun clouds   rain
   0.7    0.2    0.1
   sun clouds   rain
  0.57   0.26   0.17
        tomorrow
today      sun clouds  rain
  sun    0.462  0.308 0.231
  clouds 0.462  0.308 0.231
  rain   0.462  0.308 0.231
days
   sun clouds   rain
 0.473  0.309  0.218
[1] 27
```

## A population that grows {#a-population-that-grows}
From the rule of every step to the curve: how a differential equation is solved with the computer.

```esempio
# Simulates the growth of a population with limited resources, one small interval of time after another.

# The yearly growth when there is plenty of room.
rate <- 0.8
# The number of individuals that the environment can sustain.
largest <- 500
# The interval of time, a tenth of a year.
step <- 0.1
# The moments to compute.
times_taken <- seq(0, 15, by = step)
# The place for the results.
n <- numeric(length(times_taken))
# It begins with ten individuals.
n[1] <- 10

# Every value is obtained from the previous one.
for (i in 2:length(times_taken)) {
  # Growth slows down as it approaches the maximum.
  speed <- rate * n[i - 1] * (1 - n[i - 1] / largest)
  # Speed times time: it is Euler’s method.
  n[i] <- n[i - 1] + speed * step
}
# For this equation the exact solution is known too.
exact_value <- largest / (1 + (largest / 10 - 1) * exp(-rate * times_taken))
# The largest error of the method, in individuals: it decreases with a smaller step.
round(max(abs(n - exact_value)), 1)

# The first moment when the half of the maximum is passed.
half <- times_taken[which(n >= largest / 2)[1]]
# In years.
half
# The S-shaped curve.
plot(times_taken, n, type = "l", lwd = 2, col = "steelblue", xlab = "years", ylab = "individuals",
     main = "Growth with limited resources")
# The exact solution, dashed.
lines(times_taken, exact_value, lty = 2, col = "tomato")
# The point where the growth is fastest.
points(half, largest / 2, pch = 19)
```
```uscita
[1] 12.7
[1] 5
```
