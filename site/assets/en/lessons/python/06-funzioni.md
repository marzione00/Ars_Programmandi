---
titolo: Functions
obiettivo: Giving a name to a calculation and using it again.
---
A function gathers some instructions under a name. The definition begins with `def` and lists between parentheses the parameters, that is the data the function receives; `return` hands the result to whoever called it.

```esempio
# Defines a function that computes the area of a circle and uses it several times.

# def creates the function; radius is the value it will receive.
def circle_area(radius):
    # A text between triple quotation marks, right after def, explains what the function does.
    """Area of a circle, given the radius."""
    # return hands the result to whoever called the function.
    return 3.14159 * radius ** 2

# Calls the function with radius 1 and writes its result.
print(circle_area(1))
# The result can be used in a calculation: here the area of a circular ring.
print(round(circle_area(2) - circle_area(1), 2))
```
```uscita
3.14159
9.42
```

Writing the definition runs nothing: the instructions run at every call, each time with the given values. The text between triple quotation marks describes the function.

## Returning and printing

`print` shows a value on the screen, `return` makes it available to the rest of the program. A function that prints and does not return gives `None` as a result, which cannot be used in calculations.

```esempio
# Shows the difference between writing a result and returning it.

# This function only writes.
def print_twice(n):
    # The double appears on the screen but does not go back to the caller.
    print(2 * n)

# This function returns.
def double_value(n):
    # The double goes back to the caller, which can use it.
    return 2 * n

# Writes 8, but x receives None, that is no value.
x = print_twice(4)
# Writes nothing: y receives 8.
y = double_value(4)
# y can be used in calculations, x cannot.
print(x, y + 1)
```
```uscita
8
None 9
```

## Local variables

The variables created inside a function exist only during the call. The main program does not see them and every call creates new ones: two functions can use the same name without disturbing each other.

## Default values

A parameter can have a value to use when the call does not give one. Arguments can also be passed by name.

```esempio
# A function with an optional parameter.

# If the exponent is not given it is 2.
def power(base, exponent=2):
    # The product starts from 1.
    result = 1
    # Repeats as many times as the value of the exponent; the underscore is a name for a value that is not needed.
    for _ in range(exponent):
        # Multiplies the result by the base.
        result *= base
    # Returns the result.
    return result

# Without an exponent computes the square.
print(power(5))
# With two values computes 2 to the tenth.
print(power(2, 10))
# With names the order does not matter.
print(power(exponent=3, base=10))
```
```uscita
25
1024
1000
```

## Esercizio: Factorial {#fattoriale}
Write the function `factorial(n)` that returns the product of the integers from 1 to `n`. By convention the factorial of 0 is 1. The check calls the function with different values, so the program must neither read nor print anything.

```inizio
def factorial(n):
    """Product of the numbers from 1 to n."""
    
```
```soluzione
def factorial(n):
    """Product of the numbers from 1 to n."""
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result
```
```sbagliata
def factorial(n):
    result = 1
    for i in range(1, n):
        result *= i
    return result
```
```sbagliata
def factorial(n):
    result = 1
    for i in range(2, n + 1):
        result *= i
    print(result)
```
```verifica nome="factorial(5)" uscita="120"
from @MODULO@ import factorial
print(factorial(5))
```
```verifica nome="factorial(0) and factorial(1)" uscita="1 1"
from @MODULO@ import factorial
print(factorial(0), factorial(1))
```
```verifica nome="factorial(20)" uscita="2432902008176640000"
from @MODULO@ import factorial
print(factorial(20))
```
```regola vieta="\bmath\b"
Write the calculation with a loop, without the math module.
```
```suggerimento
Prepare a variable equal to 1 and multiply it by every number up to `n` included.
```
```suggerimento
At the end `return` is needed, outside the loop.
```

## Esercizio: Prime numbers {#primo}
Write the function `is_prime(n)` that returns `True` if `n` is a prime number and `False` in the other cases. A prime number is greater than 1 and its only divisors are 1 and itself.

```inizio
def is_prime(n):
    """True if n is a prime number."""
    
```
```soluzione
def is_prime(n):
    """True if n is a prime number."""
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True
```
```sbagliata
def is_prime(n):
    for d in range(2, n):
        if n % d == 0:
            return False
        return True
```
```sbagliata
def is_prime(n):
    for d in range(2, n):
        if n % d == 0:
            return False
    return True
```
```sbagliata
def is_prime(n):
    if n < 2:
        return False
    for d in (2, 3, 5, 7):
        if n % d == 0 and n != d:
            return False
    return True
```
```verifica nome="The prime numbers up to 30" uscita="[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]"
from @MODULO@ import is_prime
print([n for n in range(2, 31) if is_prime(n)])
```
```verifica nome="0 and 1 are not prime" uscita="False False"
from @MODULO@ import is_prime
print(is_prime(0), is_prime(1))
```
```verifica nome="The square of a prime: 49, 121, 169" uscita="False False False"
from @MODULO@ import is_prime
print(is_prime(49), is_prime(121), is_prime(169))
```
```verifica nome="Larger numbers: 97, 7919, 7917" uscita="True True False"
from @MODULO@ import is_prime
print(is_prime(97), is_prime(7919), is_prime(7917))
```
```verifica nome="A negative number" uscita="False"
from @MODULO@ import is_prime
print(is_prime(-7))
```
```suggerimento
Look for a divisor between 2 and `n - 1`: if you find one you can return `False` at once.
```
```suggerimento
`return True` goes after the end of the loop, when all the divisors have been tried.
```
