---
titolo: Repeating
obiettivo: Using for and while, accumulating a result.
---
The `for` loop gathers between parentheses three parts separated by semicolons: the initial value, the condition to go on and the update to do after every pass.

```esempio
// Writes the squares of the numbers from 1 to 5.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // Three parts: it begins from 1, it goes on as long as i is at most 5, at every pass i increases by 1.
    for (int i = 1; i <= 5; i++) {
        // Repeated at every pass.
        std::cout << i << " squared is " << i * i << "\n";
    }
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
1 squared is 1
2 squared is 4
3 squared is 9
4 squared is 16
5 squared is 25
```

`i++` increases `i` by one. The variable declared in the `for` exists only inside the loop.

## Accumulating

```esempio
// Adds the numbers from 1 to 100.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The sum starts from zero, before the loop.
    int total = 0;
    // Goes through the numbers from 1 to 100.
    for (int i = 1; i <= 100; i++) {
        // += adds the number to the sum.
        total += i;
    }
    // Writes the result only once, after the loop.
    std::cout << total << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
5050
```

`total` is declared before the loop because it must keep the value from one pass to the next and still be available at the end.

## Repeating as long as needed

`while` checks the condition before every pass. `std::cin >> x` can act as a condition: it is true as long as the reading succeeds, so the loop ends with the data.

```esempio
// Reads numbers as long as there are some and computes their average.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The number read and the sum.
    double x = 0, total = 0;
    // The count of the numbers.
    int how_many = 0;
    // The reading is also the condition: it becomes false when the numbers are finished.
    while (std::cin >> x) {
        // Adds the number to the total.
        total += x;
        // Counts one more number.
        how_many++;
    }
    // Writes how many there were and their average.
    std::cout << how_many << " values, average " << total / how_many << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```ingresso
12.5 11.5
13 11
```
```uscita
4 values, average 12
```

When you try this program in the editor, the **End of input** button signals that there are no other values, like the combination Ctrl+D in a terminal.

## Loops one inside the other

For every pass of the outer loop, the inner one is carried out in full.

```esempio
// Draws a triangle of asterisks with two loops, one inside the other.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The outer loop chooses the row.
    for (int row = 1; row <= 4; row++) {
        // The inner one writes as many asterisks as the number of the row.
        for (int i = 0; i < row; i++) std::cout << "*";
        // At the end of every row starts a new line.
        std::cout << "\n";
    }
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
*
**
***
****
```

## Esercizio: Factorial {#fattoriale}
Read an integer `n` between 0 and 20 and print its factorial, that is the product of the numbers from 1 to `n`. The factorial of 0 is 1. Choose the type of the result with care: the factorial of 20 has 19 digits.

```inizio
#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;
    int result = 1;

    std::cout << result << "\n";
    return 0;
}
```
```soluzione
#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;
    long long result = 1;
    for (int i = 2; i <= n; i++) {
        result *= i;
    }
    std::cout << result << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

int main() {
    int n = 0;
    std::cin >> n;
    int result = 1;
    for (int i = 2; i <= n; i++) {
        result *= i;
    }
    std::cout << result << "\n";
    return 0;
}
```
```prova ingresso="5\n"
120
```
```prova nome="The case of zero." ingresso="0\n"
1
```
```prova nome="A result of 19 digits." ingresso="20\n"
2432902008176640000
```
```suggerimento
The result starts from 1 and at every pass is multiplied by `i`.
```
```suggerimento
An `int` reaches about two billion: the result needs `long long`.
```

## Esercizio: Collatz sequence {#collatz}
Given a positive integer, if it is even divide it by 2, if it is odd multiply it by 3 and add 1; the procedure is repeated until it reaches 1. Read the initial number and print how many steps are needed. Starting from 6 there are 8 steps.

```inizio
#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;
    int steps = 0;

    std::cout << steps << "\n";
    return 0;
}
```
```soluzione
#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;
    int steps = 0;
    while (n != 1) {
        if (n % 2 == 0) {
            n = n / 2;
        } else {
            n = 3 * n + 1;
        }
        steps++;
    }
    std::cout << steps << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

int main() {
    long long n = 0;
    std::cin >> n;
    int steps = 1;
    while (n != 1) {
        n = n % 2 == 0 ? n / 2 : 3 * n + 1;
        steps++;
    }
    std::cout << steps << "\n";
    return 0;
}
```
```prova ingresso="6\n"
8
```
```prova ingresso="27\n"
111
```
```prova nome="The initial number is already 1." ingresso="1\n"
0
```
```regola richiede="\b(?:while|for)\b"
A loop is needed that goes on as long as the number is different from 1.
```
```suggerimento
The condition to go on is that `n` is different from 1.
```
