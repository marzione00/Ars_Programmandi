---
titolo: Models and tests
obiettivo: Regression, tests, confidence intervals and simulations.
---

## Linear regression {#linear-regression}
The coefficients are the intercept and the change in fuel consumption for every extra thousand pounds.

```esempio
# Finds the line that links the fuel consumption to the weight of the cars and says how well it describes them.

# lm() computes the least squares line, the one that is wrong the least overall.
model <- lm(mpg ~ wt, data = mtcars)
# coef() shows the two numbers of the line: the intercept and the slope.
coef(model)
# R squared says what share of the differences in fuel consumption is explained by the weight: 1 would be all of it.
round(summary(model)$r.squared, 3)
```
```uscita
(Intercept)          wt 
  37.285126   -5.344472 
[1] 0.753
```

## Prediction with an interval {#prediction-with-an-interval}
The prediction interval also takes into account the variability between one car and another.

```esempio
# Predicts the fuel consumption of a car that weighs 3000 pounds, with two different intervals.

# Computes the line of fuel consumption by weight.
model <- lm(mpg ~ wt, data = mtcars)
# predict() gives the prediction, fit, and the limits within which a single car should be.
round(predict(model, data.frame(wt = 3), interval = "prediction"), 1)
# With confidence the limits concern the mean of all the cars of that weight: they are narrower.
round(predict(model, data.frame(wt = 3), interval = "confidence"), 1)
```
```uscita
   fit  lwr  upr
1 21.3 14.9 27.6
   fit  lwr  upr
1 21.3 20.1 22.4
```

## Several variables {#several-variables}
Every coefficient describes the effect of one variable with the others held equal.

```esempio
# Explains the fuel consumption with two pieces of information together: weight and horsepower.

# In the formula the sign + adds a second variable, hp.
model <- lm(mpg ~ wt + hp, data = mtcars)
# Shows the coefficients: Estimate is the estimated effect, Std. Error its uncertainty, the last column the p value.
round(summary(model)$coefficients, 4)
```
```uscita
            Estimate Std. Error t value Pr(>|t|)
(Intercept)  37.2273     1.5988 23.2847   0.0000
wt           -3.8778     0.6327 -6.1287   0.0000
hp           -0.0318     0.0090 -3.5187   0.0015
```

## Comparing two means {#comparing-two-means}
Welch’s test does not require the two groups to have the same variability.

```esempio
# Compares two drugs: how many extra hours of sleep they give on average, and whether the difference
# may be chance. sleep is a table already present in R.

# t.test() compares the means of the two groups in the column group.
test <- t.test(extra ~ group, data = sleep)
# Takes the p value: the probability of such a large difference if the drugs were equal.
round(test$p.value, 4)
# Takes the confidence interval of the difference. It contains zero: the difference is not proved.
round(test$conf.int, 2)
```
```uscita
[1] 0.0794
[1] -3.37  0.21
attr(,"conf.level")
[1] 0.95
```

## Paired data {#paired-data}
The same ten people tried both drugs: the differences are analyzed.

```esempio
# Repeats the comparison between the two drugs taking into account that the same people tried them.

# with() makes it possible to write the names of the columns by themselves; paired = TRUE compares every person with themselves.
test <- with(sleep, t.test(extra[group == 1], extra[group == 2], paired = TRUE))
# The p value is now much smaller: the differences between one person and another no longer get in the way.
round(test$p.value, 4)
```
```uscita
[1] 0.0028
```

## Tables and chi-squared {#tables-and-chi-squared}
The test compares the observed counts with those expected if the two variables were independent.

```esempio
# Checks whether two study methods lead to different results, counting those who passed and those who failed.

# Creates the table of the counts: 30 and 10 in the first column, 20 and 40 in the second.
table <- matrix(c(30, 10, 20, 40), nrow = 2,
                  # dimnames names the rows and the columns.
                  dimnames = list(c("method A", "method B"), c("passed", "not passed")))
# Shows the table.
table
# chisq.test() compares the counts with those we would have if the method did not matter.
test <- chisq.test(table)
# Shows those expected counts.
test$expected
# Shows the p value with three digits: it is very small, so the method matters.
signif(test$p.value, 3)
```
```uscita
         passed not passed
method A     30         20
method B     10         40
         passed not passed
method A     20         30
method B     20         30
[1] 0.000105
```

## Analysis of variance {#analysis-of-variance}
Compares several groups in a single test; `TukeyHSD` shows which pairs differ.

```esempio
# Compares the weight of three groups of plants, one for control and two treated. PlantGrowth is a
# table already present in R.

# aov() does the analysis of variance: it asks whether at least one group has a different mean.
analysis <- aov(weight ~ group, data = PlantGrowth)
# The table shows the answer: Pr(>F) is the p value.
summary(analysis)
# TukeyHSD() compares the groups two by two: diff is the difference, lwr and upr the limits, p adj the corrected p value.
round(TukeyHSD(analysis)$group, 3)
```
```uscita
            Df Sum Sq Mean Sq F value Pr(>F)  
group        2  3.766  1.8832   4.846 0.0159 *
Residuals   27 10.492  0.3886                 
---
Signif. codes:  0 ‘***’ 0.001 ‘**’ 0.01 ‘*’ 0.05 ‘.’ 0.1 ‘ ’ 1
            diff    lwr   upr p adj
trt1-ctrl -0.371 -1.062 0.320 0.391
trt2-ctrl  0.494 -0.197 1.185 0.198
trt2-trt1  0.865  0.174 1.556 0.012
```

## Logistic regression {#logistic-regression}
The answer is yes or no: the model estimates a probability.

```esempio
# Estimates the probability that a car has a manual transmission from its weight. The column am is 1
# for a manual transmission and 0 for an automatic one.

# glm() with family = binomial fits a curve that stays between 0 and 1.
model <- glm(am ~ wt, data = mtcars, family = binomial)
# Prepares three weights to try, in thousands of pounds.
weights <- data.frame(wt = c(2, 3, 4))
# predict() with type = "response" gives the probabilities: the more the car weighs, the less likely the manual transmission.
round(predict(model, weights, type = "response"), 3)
```
```uscita
    1     2     3 
0.982 0.492 0.017 
```

## Bootstrap {#bootstrap}
Resampling the data with replacement estimates the uncertainty of the median, for which there is no simple formula.

```esempio
# Measures the uncertainty of a median by computing it again on thousands of samples drawn from the same data.

# Fixes the random numbers, so that the result repeats itself exactly.
set.seed(1)
# Creates the vector of the measured times, times_taken.
times_taken <- c(12.1, 11.8, 12.4, 13.0, 11.9, 12.6, 15.2, 12.2)
# sample() with replace = TRUE draws eight values, putting back the one drawn each time; replicate repeats 5000 times.
medians <- replicate(5000, median(sample(times_taken, replace = TRUE)))
# Shows the median of the real data.
median(times_taken)
# Shows the limits that contain 95 percent of the medians obtained.
quantile(medians, c(0.025, 0.975))
```
```uscita
[1] 12.3
 2.5% 97.5% 
11.95 13.00 
```

## Power of a test {#power-of-a-test}
How many people per group are needed to notice a difference of half a standard deviation four times out of five.

```esempio
# Computes how many people an experiment needs to notice a difference.

# delta is the difference we look for, sd the variability, power the probability of finding it, sig.level the risk of a false alarm.
search <- power.t.test(delta = 0.5, sd = 1, power = 0.8, sig.level = 0.05)
# ceiling() rounds up to the next integer: it is the number of people for each group.
ceiling(search$n)
```
```uscita
[1] 64
```

## Principal components {#principal-components}
Four measurements of the flowers summarized in two new variables; the share of variance says how much is kept.

```esempio
# Summarizes four measurements of the flowers in a few new variables, called components.

# prcomp() computes the components; scale. = TRUE gives all the measurements the same weight.
components <- prcomp(iris[, 1:4], scale. = TRUE)
# Shows what share of the differences every component keeps, alone and added to the previous ones.
round(summary(components)$importance[2:3, ], 3)
```
```uscita
                        PC1   PC2   PC3   PC4
Proportion of Variance 0.73 0.229 0.037 0.005
Cumulative Proportion  0.73 0.958 0.995 1.000
```

## Grouping without labels {#grouping-without-labels}
`kmeans` divides the flowers into three groups without knowing the species; the table shows how much they match.

```esempio
# Divides 150 flowers into three groups by looking only at the petal measurements, without knowing the species.

# Fixes the random numbers, because the groups start from positions chosen at random.
set.seed(1)
# kmeans() looks for three groups; nstart = 20 tries twenty starts and keeps the best one.
groups <- kmeans(iris[, 3:4], centers = 3, nstart = 20)
# Shows how many flowers there are in every group.
sort(groups$size)
# Counts how many flowers of the species setosa ended up in the same group: all 50.
max(table(groups$cluster, iris$Species)[, "setosa"])
```
```uscita
[1] 48 50 52
[1] 50
```
