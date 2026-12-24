---
titolo: Decisions and loops
obiettivo: Choosing a path, repeating a job, stopping at the right moment.
---

## Even or odd {#even-or-odd}
The remainder of the division by two is zero for even numbers.

```esempio
# Says whether some numbers are even or odd.

# Repeats the indented lines with n taking the four values one at a time.
for n in (4, 7, 0, -3):
    # if looks at the condition: is the remainder of the division by 2 zero?
    if n % 2 == 0:
        # If it is true, writes that the number is even.
        print(n, "is even")
    else:
        # Otherwise, after else, writes that it is odd.
        print(n, "is odd")
```
```uscita
4 is even
7 is odd
0 is even
-3 is odd
```

## From the grade to the verdict {#from-the-grade-to-the-verdict}
The conditions are read from the top: the first one that is true counts.

```esempio
# Turns a grade into a verdict in words.

# The function receives the grade.
def verdict(grade):
    # The first condition: 9 or more.
    if grade >= 9:
        # return gives back the verdict and closes the function.
        return "excellent"
    # elif is looked at only if the previous condition was false: here the grade is at least 7.
    elif grade >= 7:
        # Returns good.
        return "good"
    # Third condition: at least 6.
    elif grade >= 6:
        # Returns sufficient.
        return "sufficient"
    # If no condition was true, the program arrives here.
    return "to be repeated"

# Tries four grades.
for grade in (10, 7.5, 6, 4):
    # Writes the grade and the verdict that the function returns.
    print(grade, verdict(grade))
```
```uscita
10 excellent
7.5 good
6 sufficient
4 to be repeated
```

## Leap year {#leap-year}
A leap year comes every four years, but centuries are leap years only if divisible by 400.

```esempio
# Finds which years are leap years: those divisible by 4, except the centuries that are not divisible by 400.

# The function receives a year.
def leap(year):
    # Answers true if the rule is respected. and wants both conditions, or wants at least one of them.
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)

# Builds the list of the years for which the function answers true.
print([year for year in (1900, 2000, 2024, 2025, 2026) if leap(year)])
```
```uscita
[2000, 2024]
```

## Multiplication table {#multiplication-table}
One loop inside the other: the inner one completes a row for every iteration of the outer one.

```esempio
# Writes the multiplication table of the numbers from 1 to 5.

# The outer loop chooses the row, from 1 to 5.
for row in range(1, 6):
    # For every row, the inner loop goes through the columns, from 1 to 5.
    for column in range(1, 6):
        # Writes the product on four places; end="" avoids starting a new line.
        print(f"{row * column:4}", end="")
    # When the row is finished, print() with nothing starts a new line.
    print()
```
```uscita
   1   2   3   4   5
   2   4   6   8  10
   3   6   9  12  15
   4   8  12  16  20
   5  10  15  20  25
```

## Countdown {#countdown}
The third value of `range` is the step, which can be negative.

```esempio
# Counts from 5 to 1 and then gives the start.

# range(5, 0, -1) starts from 5 and goes down by one at a time; 0 is excluded.
for seconds in range(5, 0, -1):
    # Writes the number followed by a space, without starting a new line.
    print(seconds, end=" ")
# When the loop is over, writes the last word.
print("go!")
```
```uscita
5 4 3 2 1 go!
```

## How many years to double {#how-many-years-to-double}
With `while` the number of iterations depends on the calculation and is known only at the end.

```esempio
# Counts in how many years a sum doubles if it grows by 4 percent a year.

# The initial capital.
capital = 1000
# The count of the years starts from zero.
years = 0
# while repeats the indented lines as long as the condition is true, that is as long as the capital is below 2000.
while capital < 2000:
    # *= multiplies the variable and keeps the result: it increases the capital by 4 percent.
    capital *= 1.04
    # += adds: it counts one more year.
    years += 1
# Writes the result, with two decimals.
print(f"After {years} years the capital is {capital:.2f} euros")
```
```uscita
After 18 years the capital is 2025.82 euros
```

## FizzBuzz {#fizzbuzz}
The multiples of both must be checked first, otherwise the more general condition catches them.

```esempio
# Writes the numbers from 1 to 15, but in place of the multiples of 3 it says Fizz, of the multiples of 5 Buzz, of both FizzBuzz.

# Goes through the numbers from 1 to 15.
for n in range(1, 16):
    # First the most specific case: divisible by 15, that is by 3 and by 5.
    if n % 15 == 0:
        # Writes the double word.
        print("FizzBuzz")
    # Otherwise, if it is divisible by 3.
    elif n % 3 == 0:
        # Writes Fizz.
        print("Fizz")
    # Otherwise, if it is divisible by 5.
    elif n % 5 == 0:
        # Writes Buzz.
        print("Buzz")
    else:
        # In all the other cases writes the number.
        print(n)
```
```uscita
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
```

## Guessing a number {#guessing-a-number}
The program reads the attempts and stops when the number is the right one.

```esempio
# A game: the person using the program writes numbers until they guess the secret one.

# The number to guess.
secret = 42
# The count of the attempts starts from zero.
attempts = 0
# while True repeats without end: break will lead out of it.
while True:
    # input() reads what is typed on the keyboard, int() turns it into an integer.
    n = int(input())
    # Counts one more attempt.
    attempts += 1
    # Checks whether the number is the right one.
    if n == secret:
        # Writes in how many attempts it was found.
        print(f"Found in {attempts} attempts")
        # break leaves the loop.
        break
    # If the number is wrong, says whether it is too large or too small.
    print(n, "is too", "large" if n > secret else "small")
```
```ingresso
50
25
42
```
```uscita
50 is too large
25 is too small
Found in 3 attempts
```

## Skipping and stopping {#skipping-and-stopping}
`continue` goes to the next iteration, `break` leaves the loop.

```esempio
# Reads a row of measurements: skips the negative ones and stops at the first one equal to zero.

# Goes through the measurements one at a time.
for measure in [12, -1, 15, 0, 9, 100]:
    # A negative measure is an error of the instrument.
    if measure < 0:
        # continue jumps to the next iteration without running the lines that follow.
        continue
    # Zero marks the end of the data.
    if measure == 0:
        # Says so.
        print("end of the data")
        # break closes the loop: the measurements after the zero are not looked at.
        break
    # Writes the valid measurements.
    print("measure", measure)
```
```uscita
measure 12
measure 15
end of the data
```

## A loop that does not find {#a-loop-that-does-not-find}
The `else` branch of a loop runs only if no `break` has interrupted it.

```esempio
# Looks for the first divisor of a number; if it finds none, the number is prime.

# The function receives the number.
def first_divisor(n):
    # Tries the divisors from 2 to the square root: going further is useless.
    for d in range(2, int(n ** 0.5) + 1):
        # If the division has no remainder, d is a divisor.
        if n % d == 0:
            # Writes it.
            print(n, "is divisible by", d)
            # Leaves the loop.
            break
    else:
        # This else belongs to the for: it runs only if the loop has finished without a break.
        print(n, "is prime")

# Tries two numbers.
for n in (91, 97):
    # Calls the function with each one.
    first_divisor(n)
```
```uscita
91 is divisible by 7
97 is prime
```

## Triangle of asterisks {#triangle-of-asterisks}
The number of spaces decreases while that of the asterisks increases.

```esempio
# Draws a triangle of asterisks five rows high.

# The number of rows.
height = 5
# Goes through the rows from 1 to 5.
for row in range(1, height + 1):
    # A text multiplied by a number is repeated: first the spaces, fewer and fewer, then the asterisks, more and more.
    print(" " * (height - row) + "*" * (2 * row - 1))
```
```uscita
    *
   ***
  *****
 *******
*********
```

## Collatz conjecture {#collatz-conjecture}
An even number is halved, an odd one is tripled and increased by one. Nobody has yet proved that 1 is always reached.

```esempio
# Follows the rule of Collatz: if a number is even it halves it, if it is odd it triples it and adds 1, until it reaches 1.

# The starting number.
n = 27
# The count of the steps.
steps = 0
# Remembers the highest value met.
largest = n
# != means “different from”: it goes on as long as n is not 1.
while n != 1:
    # Applies the rule according to whether the number is even or odd.
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    # Keeps the larger between the previous maximum and the new value.
    largest = max(largest, n)
    # Counts one more step.
    steps += 1
# Writes how many steps were needed and the highest value.
print(steps, "steps, highest value", largest)
```
```uscita
111 steps, highest value 9232
```

## Choosing with match {#choosing-with-match}
`match` compares a value with several forms and extracts its parts.

```esempio
# Interprets simple commands by comparing them with some patterns.

# The function receives the command as text.
def describe(command):
    # split() divides the command into words; match compares the resulting list with the cases that follow.
    match command.split():
        # Two words, the first of which is forward: the second takes the name steps.
        case ["forward", steps]:
            # Returns the description.
            return f"moves forward by {steps}"
        # Two words: turn, then right or left, which takes the name direction.
        case ["turn", ("right" | "left") as direction]:
            # Returns the description.
            return f"turns {direction}"
        # No words.
        case []:
            # Says so.
            return "no command"
        # The sign _ accepts anything else.
        case _:
            # Returns a generic answer.
            return "I do not understand"

# Tries four commands.
for command in ("forward 10", "turn left", "jump", ""):
    # Writes the description of each.
    print(describe(command))
```
```uscita
moves forward by 10
turns left
I do not understand
no command
```
