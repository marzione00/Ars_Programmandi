---
titolo: Making decisions
obiettivo: Choosing among several cases with if, else and switch.
---
`if` runs a block only if the condition between parentheses is true; `else` says what to do in the opposite case. The block is delimited by the curly brackets, while the indentation is only for the reader.

```esempio
// Reads a grade and says whether the exam is passed.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The variable that will receive the grade.
    int grade = 0;
    // Reads the grade from the keyboard.
    std::cin >> grade;
    // The condition goes between parentheses.
    if (grade >= 18) {
        // The first block runs if the condition is true.
        std::cout << "Exam passed\n";
    } else {
        // The else block runs if it is false.
        std::cout << "Exam to repeat\n";
    }
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```ingresso
17
```
```uscita
Exam to repeat
```

The comparisons are `==`, `!=`, `<`, `<=`, `>`, `>=`. Conditions are combined with `&&` (both true), `||` (at least one true) and `!` (opposite).

## Several cases in order

```esempio
// Describes a temperature with a word, choosing among four cases.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The temperature to describe.
    double temperature = 12;
    // The first case: below zero.
    if (temperature < 0) {
        // It is written only if the first case is true.
        std::cout << "freezing\n";
    // “Otherwise, if”: it is checked when the first one is false.
    } else if (temperature < 15) {
        // The second case.
        std::cout << "cold\n";
    // The third check.
    } else if (temperature < 25) {
        // The third case.
        std::cout << "mild\n";
    } else {
        // None of the conditions was true.
        std::cout << "hot\n";
    }
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
cold
```

The conditions are examined from the top and the first true one excludes all the following ones.

## A frequent error

The language allows writing `=` in place of `==`, because assignment is an expression with a value. The compiler reports it with a warning:

```esempio avviso
// Shows a typing error: a single equals sign inside the condition.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The initial value.
    int x = 3;
    // A = assigns: x becomes 5, and a number different from zero counts as true. The comparison is written ==.
    if (x = 5) {
        // It always arrives here, and x is no longer 3.
        std::cout << "x is " << x << "\n";
    }
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
x is 5
```

The condition changed `x` and turned out to be true, since every number different from zero counts as `true`. The warnings of the compiler should be read even when the program works.

## Choosing among precise values

`switch` compares an integer or a character with a list of values. Every case ends with `break`: if it is missing, execution goes on into the next case.

```esempio
// A small calculator that chooses the operation with switch.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The sign of the operation.
    char operation = '*';
    // The two numbers.
    double a = 6, b = 4;
    // switch compares the value with every case.
    switch (operation) {
        // The case of the addition; break leaves the switch.
        case '+': std::cout << a + b << "\n"; break;
        // The case of the difference.
        case '-': std::cout << a - b << "\n"; break;
        // The case of the product: it is the chosen one.
        case '*': std::cout << a * b << "\n"; break;
        // default gathers all the other values.
        default: std::cout << "unknown operation\n";
    }
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
24
```

## Esercizio: Leap year {#bisestile}
Read a year and print `leap` or `common`. A year is a leap year if it is divisible by 4; years divisible by 100 are leap years only if they are also divisible by 400.

```inizio
#include <iostream>

int main() {
    int year = 0;
    std::cin >> year;

    return 0;
}
```
```soluzione
#include <iostream>

int main() {
    int year = 0;
    std::cin >> year;
    if (year % 400 == 0 || (year % 4 == 0 && year % 100 != 0)) {
        std::cout << "leap\n";
    } else {
        std::cout << "common\n";
    }
    return 0;
}
```
```sbagliata
#include <iostream>

int main() {
    int year = 0;
    std::cin >> year;
    if (year % 4 == 0) {
        std::cout << "leap\n";
    } else {
        std::cout << "common\n";
    }
    return 0;
}
```
```prova ingresso="2024\n"
leap
```
```prova ingresso="2023\n"
common
```
```prova nome="A year divisible by 100 and not by 400." ingresso="1900\n"
common
```
```prova nome="A year divisible by 400." ingresso="2000\n"
leap
```
```suggerimento
`year % 4 == 0` is true when the year is divisible by 4.
```
```suggerimento
Join the conditions with `&&` and `||`, and use parentheses to make the order evident.
```

## Esercizio: The largest of three {#massimo}
Read three integers and print the largest. Do not use `std::max`.

```inizio
#include <iostream>

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;

    return 0;
}
```
```soluzione
#include <iostream>

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;
    int large = a;
    if (b > large) large = b;
    if (c > large) large = c;
    std::cout << large << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;
    if (a > b && a > c) std::cout << a << "\n";
    else if (b > a && b > c) std::cout << b << "\n";
    else if (c > a && c > b) std::cout << c << "\n";
    return 0;
}
```
```prova ingresso="4 9 2\n"
9
```
```prova nome="The largest is the first." ingresso="12 3 7\n"
12
```
```prova nome="Two equal values." ingresso="5 5 1\n"
5
```
```prova nome="Negative numbers." ingresso="-8 -3 -5\n"
-3
```
```regola vieta="\bstd\s*::\s*(?:ranges\s*::\s*)?max|\bmax_element\b|^(?![\s\S]*\bint\s+max\s*\()[\s\S]*(?<![\w:.])max\s*\("
The exercise asks you to compare the values with if, without the functions of the library.
```
```suggerimento
Keep in a variable the largest one seen so far, starting from the first number.
```
