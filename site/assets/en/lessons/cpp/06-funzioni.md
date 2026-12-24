---
titolo: Functions and references
obiettivo: Dividing a program and passing data by value or by reference.
---
A function has a return type, a name and a list of parameters, each with its own type. `return` hands over the result and ends the function.

```esempio
// Defines two functions and uses them: one returns a value, the other only writes.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The type before the name is that of the result, the one between parentheses is that of the parameter.
double circle_area(double radius) {
    // return hands the result to whoever called the function.
    return 3.14159 * radius * radius;
}

// void means that the function returns nothing.
void greet(int times) {
    // Repeats the word as many times as requested.
    for (int i = 0; i < times; i++) std::cout << "hello ";
    // Starts a new line.
    std::cout << "\n";
}

// The program begins here: main is the first function to run.
int main() {
    // Calls the function with radius 1.
    std::cout << circle_area(1) << "\n";
    // The same function with another value.
    std::cout << circle_area(2) << "\n";
    // Calls the second function.
    greet(3);
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
3.14159
12.5664
hello hello hello
```

`void` says that the function performs an action and does not return a value. A function must be declared before the point where it is used.

## By value and by reference

Normally the function receives a copy of the argument: changing it has no effect on the initial variable. The symbol `&` after the type creates instead a reference, that is another name for the same variable.

```esempio avviso
// Shows the difference between receiving a copy and receiving the real variable.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// Receives a copy: setting it to zero does not change the original.
void clear_copy(int x) { x = 0; }
// The sign & makes x another name of the original variable.
void reset(int& x) { x = 0; }

// The program begins here: main is the first function to run.
int main() {
    // Two equal variables.
    int a = 7, b = 7;
    // a does not change.
    clear_copy(a);
    // b becomes zero.
    reset(b);
    // Writes 7 and 0.
    std::cout << a << " " << b << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
7 0
```

The first function has no effect, and the compiler reports it with a warning: the parameter receives a value that nobody reads.

## Constant references

Copying a vector of a million elements takes time. `const std::vector<double>&` avoids the copy and guarantees that the function does not change the content: it is the usual form for large parameters.

```esempio
// A function that computes the average of a list without copying it.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>

// const promises not to change the list, & avoids copying it.
double average(const std::vector<double>& v) {
    // The sum starts from zero.
    double total = 0;
    // Adds every element.
    for (double x : v) total += x;
    // Divides by the number of elements.
    return total / v.size();
}

// The program begins here: main is the first function to run.
int main() {
    // The list can be written directly in the call.
    std::cout << average({2.0, 4.0, 9.0}) << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
5
```

## Functions with the same name

Two functions can have the same name if their parameters are different: the compiler chooses according to the arguments.

```esempio
// Two functions with the same name and parameters of different type.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// The version for numbers.
int double_value(int n) { return 2 * n; }
// The version for texts: the sign + joins them.
std::string double_value(const std::string& s) { return s + s; }

// The program begins here: main is the first function to run.
int main() {
    // The compiler chooses the version by looking at the type of the argument.
    std::cout << double_value(21) << " " << double_value("bye") << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
42 byebye
```

## Esercizio: Prime numbers {#primo}
Write the function `bool is_prime(int n)`, true if `n` is a prime number. A prime number is greater than 1 and its only divisors are 1 and itself. The function `main` already present is there for trying it; the check uses your function with other numbers.

```inizio
#include <iostream>

bool is_prime(int n) {
    return false;
}

int main() {
    for (int n = 0; n <= 20; n++) {
        if (is_prime(n)) std::cout << n << " ";
    }
    std::cout << "\n";
    return 0;
}
```
```soluzione
#include <iostream>

bool is_prime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}

int main() {
    for (int n = 0; n <= 20; n++) {
        if (is_prime(n)) std::cout << n << " ";
    }
    std::cout << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

bool is_prime(int n) {
    for (int d = 2; d < n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}

int main() { return 0; }
```
```sbagliata
#include <iostream>

bool is_prime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d < n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}

int main() { return 0; }
```
```verifica nome="The prime numbers up to 30" uscita="2 3 5 7 11 13 17 19 23 29 "
#include <iostream>
int main() {
    for (int n = 2; n <= 30; n++) if (is_prime(n)) std::cout << n << " ";
    return 0;
}
```
```verifica nome="0 and 1 are not prime" uscita="0 0"
#include <iostream>
int main() {
    std::cout << is_prime(0) << " " << is_prime(1) << "\n";
    return 0;
}
```
```verifica nome="The square of a prime: 49, 121, 169" uscita="0 0 0"
#include <iostream>
int main() {
    std::cout << is_prime(49) << " " << is_prime(121) << " " << is_prime(169) << "\n";
    return 0;
}
```
```verifica nome="Larger numbers: 97, 7919, 7917" uscita="1 1 0"
#include <iostream>
int main() {
    std::cout << is_prime(97) << " " << is_prime(7919) << " " << is_prime(7917) << "\n";
    return 0;
}
```
```suggerimento
First deal with the numbers less than 2, then look for a divisor.
```
```suggerimento
If you find a divisor you can end at once with `return false;`. `return true;` goes after the loop.
```

## Esercizio: Swapping two values {#scambia}
Write the function `swap_values`, which receives two integer variables and swaps their values. Do not use `std::swap`.

```inizio
#include <iostream>

void swap_values(int a, int b) {
}

int main() {
    int x = 1, y = 2;
    swap_values(x, y);
    std::cout << x << " " << y << "\n";
    return 0;
}
```
```soluzione
#include <iostream>

void swap_values(int& a, int& b) {
    int copy = a;
    a = b;
    b = copy;
}

int main() {
    int x = 1, y = 2;
    swap_values(x, y);
    std::cout << x << " " << y << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

void swap_values(int a, int b) {
    int copy = a;
    a = b;
    b = copy;
}

int main() { return 0; }
```
```sbagliata
#include <iostream>

void swap_values(int& a, int& b) {
    a = b;
    b = a;
}

int main() { return 0; }
```
```verifica nome="Swap of 10 and 25" uscita="25 10"
#include <iostream>
int main() {
    int p = 10, q = 25;
    swap_values(p, q);
    std::cout << p << " " << q << "\n";
    return 0;
}
```
```regola vieta="\bstd\s*::\s*swap|^(?![\s\S]*\bvoid\s+swap\s*\()[\s\S]*(?<![\w:.])swap\s*\("
Write the swap with a support variable, without std::swap.
```
```suggerimento
The function must work on the original variables: `&` is needed after the type of the parameters.
```
```suggerimento
Before overwriting `a` its value has to be kept.
```
