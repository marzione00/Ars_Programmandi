---
titolo: Charts
obiettivo: Points, lines, bars and curves with the basic functions.
---

## Points {#points}
Two numeric variables: every point is a car.

```esempio
# Draws a point for every car: the weight horizontally, the fuel consumption vertically. mtcars is a
# table already present in R.

# plot() receives first the horizontal values, then the vertical ones. pch = 19 chooses the filled dot, col the color.
plot(mtcars$wt, mtcars$mpg, pch = 19, col = "steelblue",
     # main writes the title, xlab and ylab the names of the two axes.
     main = "Weight and fuel consumption", xlab = "weight (thousands of pounds)", ylab = "miles per gallon")
```

## Points with the line {#points-with-the-line}
The least squares line summarizes the trend.

```esempio
# Draws the weight and the fuel consumption of the cars and adds the line that summarizes them best.

# lm() finds the line. The formula mpg ~ wt reads “fuel consumption by weight”.
model <- lm(mpg ~ wt, data = mtcars)
# Draws the points using the same formula: the vertical axis is on the left of ~.
plot(mpg ~ wt, data = mtcars, pch = 19, main = "Regression line")
# abline() adds the line to the chart already open; lwd is the thickness of the line.
abline(model, col = "firebrick", lwd = 2)
```

## A series over time {#a-series-over-time}
The type `l` joins the values with a line.

```esempio
# Draws how airline passengers changed, month after month, between 1949 and 1960. AirPassengers is a
# series of data already present in R.

# type = "l" asks for a line in place of the points.
plot(AirPassengers, type = "l", col = "darkgreen",
     # main writes the title, xlab and ylab the names of the axes.
     main = "Passengers per month", xlab = "year", ylab = "thousands")
```

## Bars {#bars}
The height is the count of every category.

```esempio
# Counts the cars by number of cylinders and draws a bar for every group.

# table() counts how many cars have 4, 6 or 8 cylinders.
counts <- table(mtcars$cyl)
# barplot() draws the bars. The colors are written with the hexadecimal code of red, green and blue.
barplot(counts, col = c("#f2b84b", "#5bc8d8", "#e86a92"),
        # main writes the title, xlab and ylab the names of the axes.
        main = "Cars by number of cylinders", xlab = "cylinders", ylab = "models")
```

## A function {#a-function}
`curve` draws an expression in `x`; `add` puts the second one on top.

```esempio
# Draws sine and cosine on the same chart, from 0 to two times pi.

# curve() computes the expression for many values of x and joins the results with a blue line.
curve(sin(x), from = 0, to = 2 * pi, col = "blue", lwd = 2, ylab = "y", main = "Sine and cosine")
# add = TRUE draws on the chart already open instead of opening another one.
curve(cos(x), add = TRUE, col = "red", lwd = 2)
# legend() writes the legend at the top right: a name and a color for every curve.
legend("topright", legend = c("sine", "cosine"), col = c("blue", "red"), lwd = 2)
```

## Several charts together {#several-charts-together}
`mfrow` divides the window into rows and columns.

```esempio
# Puts two charts side by side: a histogram and a box plot of the same data.

# par() changes the drawing settings: mfrow = c(1, 2) prepares a row with two places.
par(mfrow = c(1, 2))
# The histogram of petal length takes the first place.
hist(iris$Petal.Length, main = "Histogram", xlab = "cm", ylab = "flowers")
# The boxes, one per species, take the second one.
boxplot(Petal.Length ~ Species, data = iris, main = "By species", xlab = "", ylab = "cm")
```

## Colors by group {#colors-by-group}
A factor used as an index assigns a color to every species.

```esempio
# Draws the petal measurements of 150 flowers, with a different color for every species.

# Prepares three colors, one per species.
colors <- c("orange", "purple", "darkgreen")
# The species is a category: used between square brackets it is 1, 2 or 3 and chooses the color of every point.
plot(iris$Petal.Length, iris$Petal.Width, col = colors[iris$Species], pch = 19,
     # xlab and ylab name the axes, main the title.
     xlab = "petal length", ylab = "petal width", main = "Iris")
# Adds the legend at the top left; levels() gives the names of the species.
legend("topleft", legend = levels(iris$Species), col = colors, pch = 19)
```

## Area under a curve {#area-under-a-curve}
`polygon` fills the area that corresponds to a probability.

```esempio
# Draws the normal curve, the bell, and colors the part beyond 1.96. Then computes its area.

# dnorm() is the height of the bell at every point x, here from −4 to 4.
curve(dnorm(x), -4, 4, main = "P(X > 1.96)", ylab = "density")
# Prepares 100 closely spaced values between 1.96 and 4.
x <- seq(1.96, 4, length.out = 100)
# polygon() colors the closed shape that starts from the axis, follows the curve and goes back to the axis.
polygon(c(1.96, x, 4), c(0, dnorm(x), 0), col = "gold")
# pnorm() gives the area to the left of 1.96; the one to the right is 1 minus that value, about 2.5 percent.
round(1 - pnorm(1.96), 4)
```
```uscita
[1] 0.025
```

## All the pairs {#all-the-pairs}
A matrix of charts shows the relationships between the variables all at once.

```esempio
# Compares four measurements of the flowers two by two, in a single figure.

# pairs() draws a chart for every pair of columns. cex makes the points smaller, the color shows the species.
pairs(iris[, 1:4], pch = 19, cex = 0.5, col = iris$Species)
```

## Mandelbrot set {#mandelbrot-set}
A color for every point of the plane: how many iterations it takes for the sequence to go over 2.

```esempio
# Draws the Mandelbrot set. For every point of the plane it repeats the formula z² + c and counts how many iterations pass before the value moves away.

# Prepares 160 horizontal positions.
x <- seq(-2, 0.6, length.out = 160)
# Prepares 140 vertical positions.
y <- seq(-1.2, 1.2, length.out = 140)
# outer() combines every x with every y and makes a complex number of them: it is the value c of every point.
z0 <- outer(x, y, function(a, b) complex(real = a, imaginary = b))
# All the values z start from zero.
z <- 0 * z0
# Prepares a table of zeros in which to count the iterations of every point.
loops <- matrix(0, 160, 140)
# Repeats the formula 40 times.
for (k in 1:40) {
  # Marks the points that are still close to the origin: Mod() gives the distance.
  inside <- Mod(z) < 2
  # Applies the formula only to those points.
  z[inside] <- z[inside]^2 + z0[inside]
  # Adds one iteration to the points that are still close.
  loops[inside] <- loops[inside] + 1
}
# image() colors every point according to the iterations counted; asp = 1 keeps the proportions.
image(x, y, loops, col = hcl.colors(40, "Inferno"), asp = 1, main = "Mandelbrot", xlab = "", ylab = "")
```
