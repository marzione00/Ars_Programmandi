---
titolo: Complete analyses
obiettivo: From the data to the conclusion: reading, checking, summarizing, drawing, answering.
---

## Which measurement tells three flowers apart {#which-measurement-tells-three-flowers}
A complete descriptive analysis: averages by group, an index to compare the sizes, a chart of the best one.

```esempio
# Question: which measurement best tells apart three species of iris? iris is a table already present
# in R: 150 flowers, four sizes in centimeters and the species. The program computes the averages by
# species, then an index of separation, and finally draws the best measurement.

# The four columns with the sizes: all except the fifth, which is the species.
sizes <- iris[, 1:4]
# For every column computes the mean of each species: the result is a table.
averages <- sapply(sizes, function(column) tapply(column, iris$Species, mean))
# Shows it with two decimals.
round(averages, 2)

# A function that measures the separation between the groups.
separation <- function(column) {
  # How far apart the averages of the species are.
  between <- var(tapply(column, iris$Species, mean))
  # How much the flowers vary inside the same species.
  inside <- mean(tapply(column, iris$Species, var))
  # The ratio is high when the groups are far apart and compact.
  between / inside
}
# Applies the function to the four sizes.
index <- sapply(sizes, separation)
# Puts them in order, from the most useful.
round(sort(index, decreasing = TRUE), 1)

# The name of the measurement with the highest index.
best <- names(which.max(index))
# The conclusion, written in words.
cat("The measurement that best tells the species apart is", best, "\n")
# One box per species confirms the result: the groups hardly overlap.
boxplot(iris[[best]] ~ iris$Species, col = c("goldenrod", "steelblue", "tomato"),
        xlab = "", ylab = paste(best, "(cm)"), main = "The measurement that separates best")
```
```uscita
           Sepal.Length Sepal.Width Petal.Length Petal.Width
setosa             5.01        3.43         1.46        0.25
versicolor         5.94        2.77         4.26        1.33
virginica          6.59        2.97         5.55        2.03
Petal.Length  Petal.Width Sepal.Length  Sepal.Width
        23.6         19.2          2.4          1.0
The measurement that best tells the species apart is Petal.Length
```

## A summer of measurements with missing data {#a-summer-of-measurements-with-missing}
What to do when values are missing: count them, declare them, compute with those that are there.

```esempio
# Question: in which month was the ozone in the air of New York highest? airquality is a table already
# present in R, with daily measurements from May to September 1973. Some days are missing: the program
# checks this before computing the averages.

# Takes two columns and gives them simpler names.
air <- data.frame(ozone = airquality$Ozone, month = airquality$Month)
# Turns the number of the month into a name, keeping the order.
air$month <- factor(air$month, labels = c("May", "June", "July", "August", "September"))

# How many values are missing in every month.
missing_values <- tapply(is.na(air$ozone), air$month, sum)
# Shows the count.
missing_values
# The mean of the values present; na.rm = TRUE excludes the missing ones.
averages <- tapply(air$ozone, air$month, mean, na.rm = TRUE)
# Writes them with one decimal.
round(averages, 1)

# A mean over a few days is not very reliable: flags the months with too many gaps.
uncertain <- names(missing_values)[missing_values > 10]
# which.max() finds the highest mean, names() gives its month.
cat("Highest month:", names(which.max(averages)), "\n")
# Writes the flagged months.
cat("To be read with caution:", uncertain, "\n")

# Draws the averages; gray marks the uncertain months.
barplot(averages, col = ifelse(names(averages) %in% uncertain, "grey70", "darkorange"),
        ylab = "ozone (parts per billion)", main = "Mean ozone by month")
```
```uscita
      May      June      July    August September
        5        21         5         5         1
      May      June      July    August September
     23.6      29.4      59.1      60.0      31.4
Highest month: August
To be read with caution: June
```

## Cleaning a questionnaire {#cleaning-a-questionnaire}
Data gathered by hand contain spaces, different capitals and impossible values.

```file nome="answers.csv"
age,transport,minutes
34,Bike,20
27, train,55
,car,30
41,CAR,25
230,bike,15
19,Train ,48
52,car,forty
23,bike,12
```

```esempio
# Question: how long do people take by bike, by train and by car? The file answers.csv was filled in
# by hand: the same means of transport is written in different ways, one age is impossible, one time
# is written in letters. The program cleans up and then summarizes.

# Reads the file. The columns with some text stay texts.
dataset <- read.csv("answers.csv")
# How many answers arrived.
cat("Answers received:", nrow(dataset), "\n")

# trimws() removes the spaces around, tolower() writes everything in lowercase.
dataset$transport <- tolower(trimws(dataset$transport))
# An age outside reasonable limits is an error: it becomes NA, that is missing.
dataset$age[dataset$age < 14 | dataset$age > 110] <- NA
# Converts the minutes into numbers; what is not a number becomes NA. The warning is expected, so it is turned off.
dataset$minutes <- suppressWarnings(as.numeric(dataset$minutes))
# Checks the result of the cleaning.
dataset

# How many values are now missing in every column.
colSums(is.na(dataset))
# aggregate() computes the mean of the minutes by transport and leaves out the rows without minutes.
times_taken <- aggregate(minutes ~ transport, data = dataset, FUN = mean)
# Puts the lowest means first.
times_taken[order(times_taken$minutes), ]
```
```uscita
Answers received: 8
  age transport minutes
1  34      bike      20
2  27     train      55
3  NA       car      30
4  41       car      25
5  NA      bike      15
6  19     train      48
7  52       car      NA
8  23      bike      12
      age transport   minutes
        2         0         1
  transport  minutes
1      bike 15.66667
2       car 27.50000
3     train 51.50000
```

## Braking distance {#braking-distance}
Two models compared: the line and the curve suggested by physics.

```esempio
# Question: how many meters does it take to stop a car at 30 miles per hour? cars is a table already
# present in R: speed in miles per hour and braking distance in feet, from the 1920s. Physics says
# that the distance grows with the square of the speed: the program checks it.

# Converts feet into meters: a foot measures 0.3048 meters.
braking <- data.frame(velocity = cars$speed, meters = cars$dist * 0.3048)
# The first model is a line, line_fit.
line_fit <- lm(meters ~ velocity, data = braking)
# The second one uses the square; I() says that the sign ^ is to be taken as a power.
curve <- lm(meters ~ I(velocity^2), data = braking)

# What share of the differences each one explains: closer to 1 is better.
explained_part <- c(line_fit = summary(line_fit)$r.squared, curve = summary(curve)$r.squared)
# Shows the two values with three decimals: the curve does a little better.
round(explained_part, 3)
# The speed for which we want the prediction.
new_one <- data.frame(velocity = 30)
# The two predictions differ a lot, because 30 is beyond the observed speeds.
round(c(line_fit = unname(predict(line_fit, new_one)), curve = unname(predict(curve, new_one))), 1)

# Draws the data leaving room up to 30.
plot(braking, pch = 19, col = "grey40", xlim = c(0, 30), ylim = c(0, 60),
     xlab = "speed (miles per hour)", ylab = "braking distance (m)", main = "Line or curve?")
# Adds the line.
abline(line_fit, col = "steelblue", lwd = 2)
# For the curve computes many close points and joins them.
v <- 0:30
# Draws the curve.
lines(v, predict(curve, data.frame(velocity = v)), col = "tomato", lwd = 2)
# The legend says which color is which model.
legend("topleft", c("line_fit", "square of the speed"), col = c("steelblue", "tomato"), lwd = 2)
```
```uscita
line_fit    curve
   0.651    0.666
line_fit    curve
    30.6     38.1
```

## The sales of a year {#the-sales-of-a-year}
A report with totals, changes and shares, starting from a file.

```file nome="sales.csv"
quarter,product,euro
1,books,12400
1,games,8300
1,music,4100
2,books,11800
2,games,9900
2,music,3900
3,books,9700
3,games,12100
3,music,3500
4,books,16900
4,games,18700
4,music,4400
```

```esempio
# Prepares the yearly report of a shop: totals by quarter, changes, shares of the products.

# Reads the file: one row per quarter and product.
sales <- read.csv("sales.csv")
# xtabs() makes a cross table of it: the quarters in the rows, the products in the columns.
table <- xtabs(euro ~ quarter + product, data = sales)
# Shows it.
table

# The sum of every row is the total of the quarter.
totals <- rowSums(table)
# diff() gives the differences between one quarter and the previous one; divided by the previous one they become percentages.
changes <- diff(totals) / head(totals, -1) * 100
# sprintf() with %+.1f writes the sign and one decimal; %% writes the percent symbol.
cat(sprintf("Quarter %d: %+.1f%%\n", 2:4, changes), sep = "")

# The sum of every column, divided by the total, is the share of every product.
quote <- colSums(table) / sum(table) * 100
# Shows the shares in order, from the largest.
round(sort(quote, decreasing = TRUE), 1)
# Bars side by side: a group per quarter, a color per product. t() swaps rows and columns.
barplot(t(table) / 1000, beside = TRUE, col = c("goldenrod", "steelblue", "tomato"),
        legend.text = TRUE, args.legend = list(x = "topleft"),
        xlab = "quarter", ylab = "thousands of euros", main = "Sales of the year")
```
```uscita
       product
quarter books games music
      1 12400  8300  4100
      2 11800  9900  3900
      3  9700 12100  3500
      4 16900 18700  4400
Quarter 2: +3.2%
Quarter 3: -1.2%
Quarter 4: +58.1%
books games music
 43.9  42.4  13.7
```

## Growth and seasons {#growth-and-seasons}
A series over time is divided into two parts: the underlying trend and the rhythm that repeats every year.

```esempio
# Question: in which month do people fly the most, once the effect of growth from year to year is
# removed? AirPassengers is a series already present in R: monthly passengers, in thousands, from 1949
# to 1960.

# Arranges the series in a table: one row per year, one column per month.
flights <- matrix(AirPassengers, ncol = 12, byrow = TRUE)
# Names the rows and the columns.
dimnames(flights) <- list(1949:1960, c("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"))
# The total of every year, in millions: the growth is evident.
yearly <- rowSums(flights) / 1000
# Shows the totals with one decimal.
round(yearly, 1)
# How many times the traffic grew in eleven years.
cat("Growth:", round(yearly["1960"] / yearly["1949"], 1), "times\n")

# Divides every month by the mean of its year: 1 means an average month.
season <- flights / rowMeans(flights)
# The mean of every column is the typical profile of the year.
profile <- colMeans(season)
# Shows the profile with two decimals.
round(profile, 2)
# The busiest month and the quietest one.
cat("Busiest:", names(which.max(profile)), "- quietest:", names(which.min(profile)), "\n")

# Two charts, one above the other.
par(mfrow = c(2, 1), mar = c(4, 4, 2, 1))
# Above, the whole series.
plot(AirPassengers, xlab = "", ylab = "thousands", main = "Passengers")
# Below, the profile; the dashed line marks the mean.
barplot(profile - 1, col = ifelse(profile > 1, "darkorange", "steelblue"), ylab = "distance from the mean", main = "The rhythm of the year")
```
```uscita
1949 1950 1951 1952 1953 1954 1955 1956 1957 1958 1959 1960
 1.5  1.7  2.0  2.4  2.7  2.9  3.4  3.9  4.4  4.6  5.1  5.7
Growth: 3.8 times
 Jan  Feb  Mar  Apr  May  Jun  Jul  Aug  Sep  Oct  Nov  Dec
0.86 0.85 0.98 0.96 0.97 1.10 1.24 1.24 1.08 0.95 0.83 0.94
Busiest: Aug - quietest: Nov
```

## Who survived the Titanic {#who-survived-the-titanic}
The proportions change according to the group we look at.

```esempio
# Question: did the probability of surviving depend on class and sex? Titanic is a table already
# present in R: it counts the people by class, sex, age and survival.

# Turns the table into a data frame, with one row for every combination and the number of people in Freq.
people <- as.data.frame(Titanic)
# Gives the categories we need clearer names.
levels(people$Class) <- c("first", "second", "third", "crew")
# The same for sex.
levels(people$Sex) <- c("men", "women")
# How many people there were in all and how many survived.
total <- sum(people$Freq)
# Among these, the people with Survived equal to Yes.
safe_ones <- sum(people$Freq[people$Survived == "Yes"])
# Writes the two numbers.
cat("People on board:", total, "- saved:", safe_ones, "\n")

# Counts the people by class and sex, first all of them and then only those saved.
all_rows <- xtabs(Freq ~ Class + Sex, data = people)
# subset chooses the rows to count.
saved <- xtabs(Freq ~ Class + Sex, data = people, subset = Survived == "Yes")
# The ratio between the two tables is the percentage of survivors in every group.
percent <- round(100 * saved / all_rows)
# Shows the table of the percentages.
percent

# The gap between women and men in every class.
gap <- percent[, "women"] - percent[, "men"]
# Writes the class where the gap is largest.
cat("Largest gap:", names(which.max(gap)), "class,", max(gap), "points\n")
# Every group of bars is a class; ylim leaves room at the top for the legend.
barplot(t(percent), beside = TRUE, col = c("steelblue", "goldenrod"), ylim = c(0, 120),
        legend.text = TRUE, args.legend = list(x = "top", horiz = TRUE), ylab = "saved (%)", main = "Titanic: who survived")
```
```uscita
People on board: 2201 - saved: 711
        Sex
Class    men women
  first   34    97
  second  14    88
  third   17    46
  crew    22    87
Largest gap: second class, 74 points
```

## Earthquakes in the Pacific {#earthquakes-in-the-pacific}
A map of the data, with the mean position of every depth band.

```esempio
# Question: do deep earthquakes happen in the same places as shallow ones? quakes is a table already
# present in R: 1000 earthquakes near the Fiji islands, with position, depth in kilometers (depth) and
# magnitude (mag).

# Divides the depths into three bands with a name.
band <- cut(quakes$depth, breaks = c(0, 150, 450, 700), labels = c("shallow", "mean", "deep"))
# How many earthquakes in every band.
table(band)
# The mean position of every band: long is the longitude, lat the latitude.
centers <- aggregate(quakes[, c("long", "lat")], by = list(band = band), FUN = mean)
# Rounds only the columns with numbers.
centers[, 2:3] <- round(centers[, 2:3], 1)
# Shows the mean positions.
centers

# Does the magnitude change with depth? The correlation answers with a number between −1 and 1.
round(cor(quakes$depth, quakes$mag), 2)
# One color per band: the band, used as a position, is 1, 2 or 3.
colors <- c("gold", "darkorange", "darkred")
# The map: every point is an earthquake, larger if it is stronger.
plot(quakes$long, quakes$lat, col = colors[band], pch = 19, cex = (quakes$mag - 3.5) / 2,
     xlab = "longitude", ylab = "latitude", main = "Earthquakes by depth")
# The legend links the colors to the bands.
legend("bottomleft", levels(band), col = colors, pch = 19)
```
```uscita
band
shallow    mean    deep
    352     276     372
     band  long   lat
1 shallow 178.5 -20.7
2    mean 179.3 -20.6
3    deep 180.5 -20.7
[1] -0.23
```

## Cars that resemble each other {#cars-that-resemble-each-other}
Grouping without knowing in advance how many groups there are and which.

```esempio
# Question: which of ten cars resemble each other most in fuel consumption, power and weight? The
# program measures the distances between the cars and joins the closest ones, one step at a time.

# Ten cars from mtcars, a table already present in R, with three features.
auto <- mtcars[c(1, 3, 6, 8, 15, 18, 20, 24, 28, 31), c("mpg", "hp", "wt")]
# Shows the table.
auto
# The features have different units: scale() makes them comparable, with mean 0 and deviation 1.
comparable <- scale(auto)
# dist() computes the distance between every pair of cars.
distances <- dist(comparable)
# hclust() joins the two closest ones, then the next ones, down to a single group.
tree <- hclust(distances)

# cutree() cuts the tree into three groups.
group <- cutree(tree, k = 3)
# split() lists the names of every group.
split(rownames(auto), group)
# The mean of every group describes its character.
round(aggregate(auto, by = list(group = group), FUN = mean), 1)
# The drawing of the tree: two cars are similar when they are joined near the bottom.
plot(tree, xlab = "", sub = "", ylab = "distance", main = "Cars that resemble each other")
# A box around each of the three groups.
rect.hclust(tree, k = 3, border = "darkorange")
```
```uscita
                    mpg  hp    wt
Mazda RX4          21.0 110 2.620
Datsun 710         22.8  93 2.320
Valiant            18.1 105 3.460
Merc 240D          24.4  62 3.190
Cadillac Fleetwood 10.4 205 5.250
Fiat 128           32.4  66 2.200
Toyota Corolla     33.9  65 1.835
Camaro Z28         13.3 245 3.840
Lotus Europa       30.4 113 1.513
Maserati Bora      15.0 335 3.570
$`1`
[1] "Mazda RX4"  "Datsun 710" "Valiant"    "Merc 240D"

$`2`
[1] "Cadillac Fleetwood" "Camaro Z28"         "Maserati Bora"

$`3`
[1] "Fiat 128"       "Toyota Corolla" "Lotus Europa"

  group  mpg    hp  wt
1     1 21.6  92.5 2.9
2     2 12.9 261.7 4.2
3     3 32.2  81.3 1.8
```

## Does a treatment work? {#does-a-treatment-work}
An experiment from beginning to end: the data, the checks, the test, the written conclusion.

```esempio
# Question: do two fertilizers make plants grow more than they grow without them? PlantGrowth is a
# table already present in R: the weight of 30 plants divided into three groups.

# Copies the table and gives the groups a clear name.
plants <- PlantGrowth
# levels() changes the names of the groups, in the same order in which they are written.
levels(plants$group) <- c("checkup", "fertilizer A", "fertilizer B")
# For every group: how many plants, mean weight, standard deviation.
overview <- sapply(split(plants$weight, plants$group), function(p) c(plants = length(p), average = mean(p), dev = sd(p)))
# t() swaps rows and columns, so that every group takes one row.
round(t(overview), 2)

# First condition of the analysis: do the groups have similar variability? A high p value says yes.
variability <- bartlett.test(weight ~ group, data = plants)$p.value
# aov() asks whether at least one group is different from the others.
analysis <- aov(weight ~ group, data = plants)
# Second condition: do the deviations have the shape of a bell?
shape <- shapiro.test(residuals(analysis))$p.value
# Writes the two values: they are both high, so the analysis is legitimate.
cat("Checks:", round(variability, 2), "e", round(shape, 2), "\n")
# The p value of the main question is taken from the table of the analysis.
p <- summary(analysis)[[1]][["Pr(>F)"]][1]
# Below 0.05 we conclude that at least one group is different.
cat("p value:", round(p, 3), "\n")

# TukeyHSD() compares the groups two by two: diff is the difference, p adj the corrected p value.
comparisons <- TukeyHSD(analysis)$group
# Shows only the two columns we need.
round(comparisons[, c("diff", "p adj")], 3)
# Keeps only the comparisons that have been proved.
light <- rownames(comparisons)[comparisons[, "p adj"] < 0.05]
# Writes the comparisons that are left.
cat("Proved differences:", light, "\n")
# grepl() looks for the word control among the proved comparisons: if it is missing, the answer to the question is no.
if (!any(grepl("checkup", light))) cat("Neither of the two is proved different from the control\n")
# The boxes show the data that the conclusion comes from.
boxplot(weight ~ group, data = plants, col = c("grey80", "tomato", "goldenrod"), xlab = "", ylab = "weight", main = "Growth of the plants")
```
```uscita
             plants average  dev
checkup          10    5.03 0.58
fertilizer A     10    4.66 0.79
fertilizer B     10    5.53 0.44
Checks: 0.24 e 0.44
p value: 0.016
                            diff p adj
fertilizer A-checkup      -0.371 0.391
fertilizer B-checkup       0.494 0.198
fertilizer B-fertilizer A  0.865 0.012
Proved differences: fertilizer B-fertilizer A
Neither of the two is proved different from the control
```
