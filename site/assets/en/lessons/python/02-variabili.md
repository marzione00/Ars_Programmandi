---
titolo: Variables and values
obiettivo: Keeping data, reading them from the keyboard and converting them.
---
A variable is a name associated with a value. The association is created with the sign `=`, which is read “takes the value of”: on the right there is the expression to compute, on the left the name that receives the result.

```esempio
# Computes the area of a triangle and shows what happens when a variable changes.

# Gives the name base to the number 6.
base = 6
# Gives the name height to the number 4.
height = 4
# Computes the formula with the current values and keeps the result.
area = base * height / 2
# Writes the area.
print("Area:", area)

# Now the name base refers to another number.
base = 10
# The new value.
print("New base:", base)
# The area is still the same as before: nobody has computed it again.
print("Area:", area)
```
```uscita
Area: 12.0
New base: 10
Area: 12.0
```

The last line deserves attention. After the change of `base` the value of `area` has stayed the same: the assignment computes the expression only once, at the moment when it is executed.

## Types

Every value belongs to a type, which determines the operations that are possible.

| Type | Content | Examples |
|---|---|---|
| `int` | integers | `5`, `-12` |
| `float` | numbers with decimals, written with the point | `2.5`, `1e-3` |
| `str` | texts | `"Ada"`, `'x'` |
| `bool` | truth values | `True`, `False` |

After execution the **Step by step** tab shows the type and the content of every variable.

## Reading from the keyboard

`input` writes a question, waits for a line and returns it as a text. To use it in calculations it has to be converted with `int` or `float`.

```esempio
# Asks for a name and a year, then answers with a calculation.

# input() shows the question and waits: what is typed becomes a text.
name = input("Name: ")
# int() turns the text into an integer, needed to do the calculations.
year = int(input("Year of birth: "))
# Greets with the name received.
print("Hello", name)
# Computes the age and writes it in the middle of the sentence.
print("In 2050 you will be", 2050 - year, "years")
```
```ingresso
Ada
2004
```
```uscita
Name: Year of birth: Hello Ada
In 2050 you will be 46 years
```

Without `int` the expression `2050 - year` would produce an error, because subtraction between a number and a text is not defined.

## Composing a text

A string preceded by the letter `f` can contain expressions between curly brackets. After the colon comes the format: `.2f` means two decimal digits.

```esempio
# Writes a sentence that contains the result of a calculation.

# The price of a book.
price = 12.5
# How many books.
quantity = 3
# The f in front of the text allows calculations between curly brackets; :.2f asks for two decimals.
print(f"{quantity} books cost {price * quantity:.2f} euros")
```
```uscita
3 books cost 37.50 euros
```

## Esercizio: Perimeter and area {#rettangolo}
Read the base and the height of a rectangle, two numbers that can have decimals, written with the point, and print on two lines the perimeter and the area with two decimal digits.

With base 3 and height 2.5 the output, leaving out the questions, is this:

```uscita
Perimeter: 11.00
Area: 7.50
```
To make the comparison simpler use `input()` without a text between the parentheses.

```inizio
base = float(input())
height =
```
```soluzione
base = float(input())
height = float(input())
print(f"Perimeter: {2 * (base + height):.2f}")
print(f"Area: {base * height:.2f}")
```
```sbagliata
base = float(input())
height = float(input())
print(f"Perimeter: {base + height:.2f}")
print(f"Area: {base * height:.2f}")
```
```sbagliata
base = int(input())
height = int(input())
print(f"Perimeter: {2 * (base + height):.2f}")
print(f"Area: {base * height:.2f}")
```
```prova ingresso="3\n2.5\n"
Perimeter: 11.00
Area: 7.50
```
```prova ingresso="10\n4\n"
Perimeter: 28.00
Area: 40.00
```
```suggerimento
The perimeter is twice the sum of the two sides: the parentheses are needed.
```
```suggerimento
The format `:.2f` goes inside the curly brackets, after the expression.
```

## Esercizio: From Celsius to Fahrenheit {#fahrenheit}
Read a temperature in degrees Celsius and print the corresponding value in degrees Fahrenheit with one decimal digit. The formula is $F = \frac{9}{5} C + 32$.

```inizio
celsius = float(input())
```
```soluzione
celsius = float(input())
print(f"{9 / 5 * celsius + 32:.1f}")
```
```sbagliata
celsius = float(input())
print(f"{9 // 5 * celsius + 32:.1f}")
```
```prova ingresso="100\n"
212.0
```
```prova ingresso="-40\n"
-40.0
```
```prova ingresso="36.6\n"
97.9
```
```suggerimento
Print only the number, without any other text.
```
