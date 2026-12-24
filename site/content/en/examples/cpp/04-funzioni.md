---
titolo: Functions
obiettivo: Arguments, references, generic templates and recursion.
---

## Copy and reference {#copy-and-reference}
With `&` the function works on the variable of the caller; without it, on a copy.

```esempio
// Shows the difference between giving a function a copy of the value and giving it the variable itself.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// n is a copy: the changes stay inside the function. void means that it returns nothing.
void copy(int n) { n += 99; std::cout << "inside " << n << "\n"; }
// int& is a reference: n is another name of the variable of the caller.
void original(int& n) { n += 99; }

// The program begins here: main is the first function to run.
int main() {
    // Two variables with the same value.
    int a = 1, b = 1;
    // The function works on the copy: a stays 1.
    copy(a);
    // The function works on the original: b becomes 100.
    original(b);
    // Writes the two values.
    std::cout << "outside " << a << " and " << b << "\n";
}
```
```uscita
inside 100
outside 1 and 100
```

## Constant references {#constant-references}
A `vector` is passed by constant reference: no copy and no change possible.

```esempio
// Computes an average by receiving the list without copying it and promising not to change it.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>

// const forbids changes, & avoids the copy.
double average(const std::vector<double>& v) {
    // The sum starts from zero.
    double total = 0;
    // Adds every value.
    for (double x : v) total += x;
    // If the list is empty gives 0, otherwise the sum divided by how many there are.
    return v.empty() ? 0 : total / v.size();
}

// The program begins here: main is the first function to run.
int main() {
    // Calls the function with three measurements written on the spot.
    std::cout << average({12.1, 11.8, 12.4}) << "\n";
}
```
```uscita
12.1
```

## Default values {#default-values}
The missing arguments take the value written in the declaration.

```esempio
// Computes a final price. Discount and tax have a value ready, which can be changed.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// If the call does not give them, the discount is 0 and the tax 22.
double final_price(double price, double discount = 0, double vat = 22) {
    // Takes away the discount and adds the tax, written as percentages.
    return price * (1 - discount / 100) * (1 + vat / 100);
}

// The program begins here: main is the first function to run.
int main() {
    // Three calls: with only the price, with the discount, with discount and tax.
    std::cout << final_price(100) << " " << final_price(100, 20) << " " << final_price(100, 20, 10) << "\n";
}
```
```uscita
122 97.6 88
```

## Same name, different types {#same-name-different-types}
The compiler chooses the version suitable for the arguments.

```esempio
// Three functions with the same name: the compiler chooses the one suitable for the type of the data.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// The one for integers.
std::string describe(int n) { return "integer " + std::to_string(n); }
// The one for texts.
std::string describe(const std::string& t) { return "text of " + std::to_string(t.size()) + " characters"; }
// The one for true and false values.
std::string describe(bool b) { return b ? "true" : "false"; }

// The program begins here: main is the first function to run.
int main() {
    // Three calls with three different types.
    std::cout << describe(7) << ", " << describe(std::string("hello")) << ", " << describe(true) << "\n";
}
```
```uscita
integer 7, text of 5 characters, true
```

## Generic templates {#generic-templates}
The compiler writes a version of the function for every type used.

```esempio
// A single function that finds the larger of two values of any type.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// template introduces a template: T stands for a type to be decided.
template <typename T>
// Compares the two values and returns the larger one. The type must allow the comparison with <.
T larger(T a, T b) { return b < a ? a : b; }

// The program begins here: main is the first function to run.
int main() {
    // The compiler derives three versions from it: for integers, for numbers with decimals and for texts, compared in alphabetical order.
    std::cout << larger(3, 8) << " " << larger(2.5, 1.5) << " " << larger(std::string("lane"), std::string("river")) << "\n";
}
```
```uscita
8 2.5 river
```

## Returning several values {#returning-several-values}
A pair is divided into two variables with square brackets.

```esempio
// Returns together the smallest and the largest value of a list.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>
// Adds pair and the tools to move values.
#include <utility>

// pair<int, int> is a pair of integers.
std::pair<int, int> bounds(const std::vector<int>& v) {
    // minmax_element() finds both with a single pass.
    auto [smallest, largest] = std::minmax_element(v.begin(), v.end());
    // The asterisk takes the values pointed to; the braces build the pair.
    return {*smallest, *largest};
}

// The program begins here: main is the first function to run.
int main() {
    // Separates the pair into two variables.
    auto [low, high] = bounds({18, 25, 21, 30});
    // Writes them.
    std::cout << "from " << low << " to " << high << "\n";
}
```
```uscita
from 18 to 30
```

## A result that may be missing {#a-result-that-may-be-missing}
`std::optional` forces us to consider the case in which there is no answer.

```esempio
// Looks for a value in a list and, if it is missing, returns an empty answer.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds optional, a value that may be missing.
#include <optional>

// optional<int> contains an integer or nothing.
std::optional<int> search(const std::vector<int>& v, int target) {
    // Goes through all the positions.
    for (std::size_t i = 0; i < v.size(); ++i)
        // If it finds the value returns the position.
        if (v[i] == target) return static_cast<int>(i);
    // nullopt means “no result”.
    return std::nullopt;
}

// The program begins here: main is the first function to run.
int main() {
    // The list to search.
    std::vector<int> v{8, 3, 9};
    // Looks for two values: 9 is there, 5 is not.
    for (int n : {9, 5}) {
        // The condition is true if the answer contains something; *position reads it.
        if (auto position = search(v, n)) std::cout << n << " in position " << *position << "\n";
        // Otherwise says that the value is missing.
        else std::cout << n << " is not there\n";
    }
}
```
```uscita
9 in position 2
5 is not there
```

## Functions without a name {#functions-without-a-name}
A lambda captures the variables given between square brackets, by copy or by reference.

```esempio
// Uses two functions without a name that see the variables around them.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The threshold and a count.
    int threshold = 20, counted = 0;
    // [threshold] makes a copy of it inside the function, which answers whether n goes beyond it.
    auto tall = [threshold](int n) { return n > threshold; };
    // Goes through four numbers.
    for (int n : {18, 25, 21, 30})
        // Counts those above the threshold.
        if (tall(n)) ++counted;
    // [&counted] takes the variable itself: the function can change it.
    auto reset = [&counted] { counted = 0; };
    // Writes the count.
    std::cout << counted << " ";
    // Calls the second function, reset, which sets it to zero.
    reset();
    // Writes it again.
    std::cout << counted << "\n";
}
```
```uscita
3 0
```

## Tower of Hanoi {#tower-of-hanoi}
To move n disks, move n−1 of them, then the largest one, then the n−1 again.

```esempio
// Solves the game of the Tower of Hanoi: moving a stack of disks from one peg to another, one at a time, never putting a disk on a smaller one.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// Receives the number of disks and the three pegs: start, end, support, called temp. Returns how many moves are needed.
int hanoi(int n, char start, char end, char temp) {
    // Without disks there is nothing to do.
    if (n == 0) return 0;
    // Moves all the disks except the largest one to the support peg, temp, by calling itself.
    int before = hanoi(n - 1, start, temp, end);
    // Moves the largest disk and writes it.
    std::cout << n << ":" << start << end << " ";
    // Puts the others back on top of it and adds the moves.
    return before + 1 + hanoi(n - 1, temp, end, start);
}

// The program begins here: main is the first function to run.
int main() {
    // Solves the game with three disks.
    int moves = hanoi(3, 'A', 'C', 'B');
    // Writes the total.
    std::cout << "\n" << moves << " moves\n";
}
```
```uscita
1:AC 2:AB 1:CB 3:AC 1:BA 2:BC 1:AC
7 moves
```
