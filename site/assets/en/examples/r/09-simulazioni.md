---
titolo: Simulations and algorithms
obiettivo: Repeated experiments with the computer and classic procedures.
---

## Rolling two dice {#rolling-two-dice}
The observed frequency approaches the probability 1/6.

```esempio
# Rolls two dice ten thousand times and looks at how often the sum is 7.

# Fixes the random numbers, so that the result repeats itself exactly.
set.seed(1)
# sample() draws ten thousand numbers between 1 and 6 for every die; the two rows are added roll by roll.
sums <- sample(1:6, 10000, replace = TRUE) + sample(1:6, 10000, replace = TRUE)
# The comparison gives true when the sum is 7; the mean of the trues is the frequency.
round(mean(sums == 7), 3)
# Shows the computed probability, 1 out of 6, for comparison.
round(1 / 6, 3)
```
```uscita
[1] 0.161
[1] 0.167
```

## Same birthday {#same-birthday}
In a group of 23 people the probability of a common birthday is more than one half.

```esempio
# Estimates how likely it is that in a group of 23 people two have their birthday on the same day.

# Fixes the random numbers.
set.seed(1)
# Draws 23 days out of 365 and asks whether one is repeated; replicate makes the trial 5000 times.
common <- replicate(5000, any(duplicated(sample(365, 23, replace = TRUE))))
# The share of trials with a repeated day is the estimate: about half.
round(mean(common), 2)
# The same probability with the formula: 1 minus the one that all the days are different.
round(1 - prod((365:343) / 365), 3)
```
```uscita
[1] 0.5
[1] 0.507
```

## The three doors {#the-three-doors}
Changing door pays off: you win every time the first choice was wrong.

```esempio
# Simulates the game of the three doors: is it better to change door after the host has opened an empty one?

# Fixes the random numbers.
set.seed(1)
# Decides ten thousand times which door hides the prize.
prize <- sample(3, 10000, replace = TRUE)
# Decides ten thousand times which door the player chooses.
choice <- sample(3, 10000, replace = TRUE)
# Those who stay win if they had chosen well; those who change win in all the other cases, about two out of three.
c(remains = mean(prize == choice), change = mean(prize != choice))
```
```uscita
remains  change
  0.335   0.665
```

## Random walk {#random-walk}
Every step is +1 or −1; `cumsum` gives the position.

```esempio
# Simulates a walk: at every step it moves forward or back by one, at random.

# Fixes the random numbers.
set.seed(3)
# Draws −1 or 1 a thousand times and adds along the way: obtains the position after every step.
position <- cumsum(sample(c(-1, 1), 1000, replace = TRUE))
# Draws the position with a line.
plot(position, type = "l", col = "purple", main = "Random walk", xlab = "step")
# Adds a horizontal line at zero; lty = 2 draws it dashed.
abline(h = 0, lty = 2)
# range() gives the lowest and the highest position.
range(position)
```
```uscita
[1] -4 29
```

## Pi by chance {#pi-by-chance}
The fraction of points that falls in the quarter circle is about π/4.

```esempio
# Estimates pi by throwing random points in a square and counting those that fall inside a quarter of a circle.

# Fixes the random numbers.
set.seed(1)
# runif() draws one hundred thousand numbers between 0 and 1: they are the horizontal positions.
x <- runif(100000)
# Draws as many vertical positions.
y <- runif(100000)
# A point is in the circle if x² + y² does not go over 1. The share of points inside, times 4, approaches pi.
round(4 * mean(x^2 + y^2 <= 1), 2)
```
```uscita
[1] 3.15
```

## Coverage of an interval {#coverage-of-an-interval}
Over many samples the 95 percent interval contains the true mean about 95 times out of 100.

```esempio
# Checks a promise: a 95 percent confidence interval must contain the true value about 95 times out of 100.

# Fixes the random numbers.
set.seed(1)
# Repeats 4000 times what is between the braces.
contains <- replicate(4000, {
  # Draws 20 values with true mean 5 and computes the confidence interval, interval_95.
  interval_95 <- t.test(rnorm(20, mean = 5))$conf.int
  # Answers true if 5 is between the two limits; && means “and”.
  interval_95[1] < 5 && 5 < interval_95[2]
})
# The share of trues says how many times the promise was kept.
round(mean(contains), 2)
```
```uscita
[1] 0.95
```

## Prime numbers {#prime-numbers}
The sieve crosses out the multiples of every prime found.

```esempio
# Finds the primes up to 50 with the sieve of Eratosthenes: starts from all the numbers and crosses out the multiples.

# Creates the function, which receives the limit n.
primes <- function(n) {
  # At the beginning it considers all the numbers primes.
  candidate <- rep(TRUE, n)
  # Crosses out 1, which by definition is not prime.
  candidate[1] <- FALSE
  # Tries the numbers from 2 to the square root of n: going further is useless.
  for (k in 2:floor(sqrt(n))) {
    # If k has not been crossed out, crosses out its multiples starting from k times k.
    if (candidate[k]) candidate[seq(k * k, n, by = k)] <- FALSE
  }
  # which() gives the positions that are still true, that is the primes.
  which(candidate)
}
# Calls the function with 50.
primes(50)
```
```uscita
 [1]  2  3  5  7 11 13 17 19 23 29 31 37 41 43 47
```

## Zero of a function {#zero-of-a-function}
Newton’s method follows the tangent; `uniroot` obtains the same value by narrowing an interval.

```esempio
# Looks for the number whose square is 2, that is the root of 2, with Newton’s method.

# Creates the function whose zero we want: it is zero when x² is equal to 2.
f <- function(x) x^2 - 2
# Begins from any estimate, 1.
x <- 1
# Repeats the correction five times: divides the value of the function by its slope, 2x, and subtracts it.
for (i in 1:5) x <- x - f(x) / (2 * x)
# Shows the result with twelve digits.
print(x, digits = 12)
# uniroot() looks for the zero between 0 and 2 on its own: the result matches.
round(uniroot(f, c(0, 2), tol = 1e-9)$root, 6)
```
```uscita
[1] 1.41421356237
[1] 1.414214
```

## Minimum of a function {#minimum-of-a-function}
`optimize` looks for the lowest point in an interval, `optim` in several dimensions.

```esempio
# Looks for the point where a function is lowest, first with one variable and then with two.

# optimize() looks for the minimum between 0 and 10 of a parabola whose lowest point is at 3.
optimize(function(x) (x - 3)^2 + 1, c(0, 10))$minimum
# optim() starts from the point (−1, 2) and goes down toward the minimum of a function of two variables.
outcome <- optim(c(-1, 2), function(p) (p[1] - 1)^2 + (p[2] + 2)^2)
# Shows the point found, rounded: close to (1, −2).
round(outcome$par, 2)
```
```uscita
[1] 3
[1]  1 -2
```

## Epidemic {#epidemic}
The SIR model divides the population into susceptible, infected and recovered and moves forward one day at a time.

```esempio
# Simulates one hundred days of an epidemic. The population is divided into three parts: susceptible, infected and recovered.

# At the beginning 99 percent can fall ill, 1 percent is infected, nobody has recovered. The semicolon separates the instructions.
s <- 0.99; i <- 0.01; r <- 0
# Prepares a vector of one hundred zeros to remember the infected of every day.
infected <- numeric(100)
# Repeats the lines between braces for one hundred days.
for (day in 1:100) {
  # The new infected grow with the encounters between susceptible and infected.
  new_items <- 0.4 * s * i
  # Every day one infected person out of ten recovers.
  recovered <- 0.1 * i
  # Moves people from one part to the other.
  s <- s - new_items; i <- i + new_items - recovered; r <- r + recovered
  # Remembers how many infected there are today.
  infected[day] <- i
}
# Draws the trend of the infected.
plot(infected, type = "l", lwd = 2, col = "firebrick", xlab = "day", ylab = "share of infected")
# which.max() says on which day there are the most infected.
which.max(infected)
# Shows what share of the population has recovered at the end.
round(r, 2)
```
```uscita
[1] 21
[1] 0.98
```
