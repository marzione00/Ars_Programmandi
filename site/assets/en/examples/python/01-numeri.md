---
titolo: Numbers and calculations
obiettivo: Operations, rounding, conversions and numbers with no size limit.
---

## Area and perimeter {#area-and-perimeter}
Two measurements, two formulas and a result with its unit beside it.

```esempio
# Computes the area and the perimeter of a rectangle from its two sides.

# Creates the variable base and gives it the value 12.5. The decimal mark is the point.
base = 12.5
# Creates the variable height and gives it the value 8.
height = 8
# print() writes on the screen: a text between quotes, the result of base times height, the unit of measurement.
print("Area:", base * height, "cm²")
# The perimeter is twice the sum of the two sides. The parentheses make the sum come first.
print("Perimeter:", 2 * (base + height), "cm")
```
```uscita
Area: 100.0 cm²
Perimeter: 41.0 cm
```

## Quotient and remainder {#quotient-and-remainder}
`//` gives the integer quotient and `%` the remainder: together they turn minutes into hours and minutes.

```esempio
# Turns a duration in minutes into hours and minutes, using division with remainder.

# The duration to convert, in minutes.
duration = 137
# // divides and keeps the integer part: how many full hours there are.
hours = duration // 60
# % gives the remainder of the division: the minutes left over.
minutes = duration % 60
# In the string that begins with f, the values of the variables appear in place of the braces.
print(f"{duration} minutes are {hours} hours and {minutes} minutes")
```
```uscita
137 minutes are 2 hours and 17 minutes
```

## Temperatures {#temperatures}
The conversion formula applied to a series of values, with one decimal digit.

```esempio
# Writes a table of temperatures from −10 to 40 degrees Celsius with the value in degrees Fahrenheit.

# Repeats the indented lines with celsius going from −10 to 40, in steps of 10. The limit 41 is excluded.
for celsius in range(-10, 41, 10):
    # Applies the conversion formula.
    fahrenheit = celsius * 9 / 5 + 32
    # Writes a line: :4 reserves four places, :5.1f five places with one decimal, so the columns stay aligned.
    print(f"{celsius:4} °C = {fahrenheit:5.1f} °F")
```
```uscita
 -10 °C =  14.0 °F
   0 °C =  32.0 °F
  10 °C =  50.0 °F
  20 °C =  68.0 °F
  30 °C =  86.0 °F
  40 °C = 104.0 °F
```

## Compound interest {#compound-interest}
Every year the interest is computed on the capital that has already grown.

```esempio
# Shows how a sum of money grows in five years, when every year the interest is added to the capital.

# The initial capital.
capital = 1000
# The yearly rate: 0.03 means 3 percent.
rate = 0.03
# Repeats the indented lines for the years from 1 to 5.
for year in range(1, 6):
    # The new capital is the previous one increased by 3 percent.
    capital = capital * (1 + rate)
    # Writes the year and the capital with two decimal digits.
    print(f"Year {year}: {capital:.2f} euros")
```
```uscita
Year 1: 1030.00 euros
Year 2: 1060.90 euros
Year 3: 1092.73 euros
Year 4: 1125.51 euros
Year 5: 1159.27 euros
```

## The problem with decimals {#the-problem-with-decimals}
`0.1` has no finite binary form: the sum differs from `0.3` by a tiny amount. The right comparison allows a tolerance.

```esempio
# Shows that 0.1 + 0.2 is not exactly 0.3 for the computer, and how to compare two decimal numbers.

# Loads math, the module with the mathematical functions.
import math

# Computes the sum.
total = 0.1 + 0.2
# Writes it: the digits that the computer really keeps appear.
print(total)
# The comparison with == answers False.
print(total == 0.3)
# isclose() answers True, because it accepts a very small difference.
print(math.isclose(total, 0.3))
```
```uscita
0.30000000000000004
False
True
```

## Money without errors {#money-without-errors}
The type `Decimal` keeps the decimal digits as they are written: it is suitable for amounts of money.

```esempio
# Computes a bill with tax without the errors of the decimal numbers of the computer.

# Takes from the module decimal the type Decimal, which works in base 10, and the rounding rule.
from decimal import Decimal, ROUND_HALF_UP

# Creates the price from a text, so that it stays exact.
price = Decimal("19.90")
# Three pieces at the same price.
total = price * 3
# Computes 22 percent and rounds it to cents; half a cent goes up.
vat = (total * Decimal("0.22")).quantize(Decimal("0.01"), ROUND_HALF_UP)
# Writes the total before tax.
print("Net amount", total)
# Writes the tax.
print("VAT", vat)
# Writes the sum of the two.
print("Total", total + vat)
```
```uscita
Net amount 59.70
VAT 13.13
Total 72.83
```

## Fractions {#fractions}
`Fraction` computes with numerator and denominator, without ever rounding.

```esempio
# Works with fractions without turning them into decimal numbers.

# Takes from the module fractions the type Fraction.
from fractions import Fraction

# Creates one third: numerator 1, denominator 3.
a = Fraction(1, 3)
# Creates one sixth.
b = Fraction(1, 6)
# Adds the two fractions: the result is already simplified.
print(a + b)
# Multiplies them.
print(a * b)
# Adds 1 + 1/2 + 1/3 and so on up to 1/10; n takes the values from 1 to 10 one at a time.
print(sum(Fraction(1, n) for n in range(1, 11)))
```
```uscita
1/2
1/18
7381/2520
```

## Huge numbers {#huge-numbers}
A Python `int` grows as much as needed: only the memory limits the number of digits.

```esempio
# Shows that in Python integers can have as many digits as they need.

# Loads the module with the mathematical functions.
import math

# Computes the factorial of 30, that is the product of all the numbers from 1 to 30.
n = math.factorial(30)
# Writes it in full.
print(n)
# str() turns the number into text and len() counts its characters, that is the digits.
print("digits:", len(str(n)))
# ** is the power: 2 multiplied by itself 100 times.
print(2 ** 100)
```
```uscita
265252859812191058636308480000000
digits: 33
1267650600228229401496703205376
```

## Quadratic equation {#quadratic-equation}
The sign of the discriminant tells how many real solutions there are.

```esempio
# Solves quadratic equations, ax² + bx + c = 0, and says how many solutions they have.

# Loads the module with the square root.
import math

# def creates a function: it receives the three coefficients.
def solutions(a, b, c):
    # Computes the discriminant, which decides how many solutions there are.
    delta = b * b - 4 * a * c
    # If it is negative there are no real solutions.
    if delta < 0:
        # return gives back the result, an empty list, and closes the function.
        return []
    # If it is zero there is a single solution. To compare, write ==.
    if delta == 0:
        # Returns that single solution.
        return [-b / (2 * a)]
    # In the other cases computes the root of the discriminant.
    root = math.sqrt(delta)
    # Returns the two solutions.
    return [(-b - root) / (2 * a), (-b + root) / (2 * a)]

# Tries an equation that has two solutions, 2 and 3.
print(solutions(1, -5, 6))
# Tries one that has a single solution.
print(solutions(1, 2, 1))
# Tries one that has none.
print(solutions(1, 0, 4))
```
```uscita
[2.0, 3.0]
[-1.0]
[]
```

## Rounding {#rounding}
`round` takes the cases halfway to the even number; `floor` and `ceil` always choose the same direction.

```esempio
# Compares four ways to remove the decimals from a number.

# Loads the module that contains floor and ceil.
import math

# Repeats the indented line for each of the four numbers.
for x in (2.5, 3.5, -2.5, 2.4):
    # round goes to the nearest integer and, halfway, to the even one; floor goes down, ceil goes up, int cuts the decimals.
    print(x, round(x), math.floor(x), math.ceil(x), int(x))
```
```uscita
2.5 2 2 3 2
3.5 4 3 4 3
-2.5 -2 -3 -2 -2
2.4 2 2 3 2
```

## Number bases {#number-bases}
The same number in base 2, 8 and 16, and the way back to base 10.

```esempio
# Writes the same number in base 2, 8 and 16 and also goes the other way.

# The number in base 10.
n = 2026
# bin() writes it in base 2, oct() in base 8, hex() in base 16. The prefixes 0b, 0o and 0x show the base.
print(bin(n), oct(n), hex(n))
# int() with a second argument reads a text in that base.
print(int("7ea", 16), int("11111101010", 2))
# Writes the number in base 2 on sixteen places, with zeros in front.
print(f"{n:016b}")
```
```uscita
0b11111101010 0o3752 0x7ea
2026 2026
0000011111101010
```

## Essential statistics {#essential-statistics}
Mean, median and standard deviation from the module `statistics`.

```esempio
# Computes mean, median and standard deviation of five sizes.

# Loads the statistics module and gives it the short name st.
import statistics as st

# Puts the sizes in a list, between square brackets.
sizes = [12.1, 11.8, 12.4, 12.0, 15.9]
# The mean: the sum divided by how many there are. round keeps two decimals.
print("mean", round(st.mean(sizes), 2))
# The median: the middle value after putting them in order.
print("median", st.median(sizes))
# The standard deviation: how far the sizes usually are from the mean.
print("standard deviation", round(st.stdev(sizes), 2))
```
```uscita
mean 12.84
median 12.1
standard deviation 1.72
```
