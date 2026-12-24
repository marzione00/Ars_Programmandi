---
titolo: Calculations and types
obiettivo: Integers, numbers with decimals, conversions and output format.
---

## Area of a circle {#area-of-a-circle}
`std::numbers::pi` is a constant of the library; `setprecision` chooses how many digits to show.

```esempio
// Computes the area of a circle from its radius.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the commands that decide how numbers appear.
#include <iomanip>
// Adds the mathematical constants, such as pi.
#include <numbers>

// The program begins here: main is the first function to run.
int main() {
    // Creates the variable radius. double is the type of numbers with decimals; the decimal mark is the point.
    double radius = 2.5;
    // The area is pi times the radius squared. std:: marks what belongs to the standard library.
    double area = std::numbers::pi * radius * radius;
    // std::cout writes on the screen what follows the signs <<. fixed and setprecision(3) ask for three decimal digits; "\n" starts a new line.
    std::cout << std::fixed << std::setprecision(3) << area << "\n";
}
```
```uscita
19.635
```

## Division between integers {#division-between-integers}
Between two integers the result loses its decimals. Converting one operand is enough to keep them.

```esempio
// Shows that the division between two integers loses the decimals, and how to keep them.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // int is the type of integers: it creates two variables in a single line.
    int points = 7, tests = 2;
    // Between integers / gives the integer part, 3, and % the remainder, 1.
    std::cout << points / tests << " remainder " << points % tests << "\n";
    // static_cast<double> turns the first number into one with decimals: now the result is 3.5.
    std::cout << static_cast<double>(points) / tests << "\n";
}
```
```uscita
3 remainder 1
3.5
```

## Hours, minutes, seconds {#hours-minutes-seconds}
The remainder of a division goes on to the smaller unit; `setfill` adds the zeros.

```esempio
// Turns 7384 seconds into hours, minutes and seconds, written as on a clock.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the commands that decide how numbers appear.
#include <iomanip>

// The program begins here: main is the first function to run.
int main() {
    // The seconds to convert.
    int seconds = 7384;
    // The integer part of the division by 3600 says how many full hours there are.
    int hours = seconds / 3600;
    // The remainder, divided by 60, gives the minutes.
    int minutes = seconds % 3600 / 60;
    // setw(2) reserves two places and setfill('0') fills them with a zero when needed: 3 becomes 03.
    std::cout << std::setfill('0') << hours << ":" << std::setw(2) << minutes
              // The seconds left are the remainder of the division by 60.
              << ":" << std::setw(2) << seconds % 60 << "\n";
}
```
```uscita
2:03:04
```

## Reading two numbers {#reading-two-numbers}
`std::cin` skips spaces and stops at the first character that does not belong to the number.

```esempio
// Asks for two numbers and computes the area of a rectangle.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // Prepares two variables, without a value for now.
    double base, height;
    // std::cin reads from the keyboard: the first number goes into base, the second into height.
    std::cin >> base >> height;
    // Writes the product.
    std::cout << "Area: " << base * height << "\n";
}
```
```ingresso
12.5 8
```
```uscita
Area: 100
```

## How large a type is {#how-large-a-type-is}
The maximum of an integer depends on the number of bits.

```esempio
// Shows how many bytes three numeric types take and how far they go.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the extreme values of every type.
#include <limits>

// The program begins here: main is the first function to run.
int main() {
    // sizeof gives the bytes taken; numeric_limits gives the largest value that the type can contain.
    std::cout << "int " << sizeof(int) << " bytes, maximum " << std::numeric_limits<int>::max() << "\n";
    // long long is a larger integer: eight bytes instead of four.
    std::cout << "long long " << sizeof(long long) << " bytes, maximum " << std::numeric_limits<long long>::max() << "\n";
    // double contains numbers with decimals; digits10 says how many digits are reliable.
    std::cout << "double " << sizeof(double) << " bytes, digits " << std::numeric_limits<double>::digits10 << "\n";
}
```
```uscita
int 4 bytes, maximum 2147483647
long long 8 bytes, maximum 9223372036854775807
double 8 bytes, digits 15
```

## Characters and codes {#characters-and-codes}
A `char` is a number: adding 1 leads to the next character.

```esempio
// Writes the letters from A to F with the number that represents them in memory.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // Starts from 'A' and goes to the next letter, ++c, as long as it does not go beyond 'F'. A character is written between single quotes.
    for (char c = 'A'; c <= 'F'; ++c) {
        // Writes the letter and then, with int(c), its number.
        std::cout << c << "=" << int(c) << " ";
    }
    // At the end starts a new line.
    std::cout << "\n";
}
```
```uscita
A=65 B=66 C=67 D=68 E=69 F=70 
```

## Comparing numbers with decimals {#comparing-numbers-with-decimals}
The difference must be compared with a tolerance.

```esempio
// Shows that 0.1 + 0.2 is not exactly 0.3 for the computer, and how to compare two decimal numbers.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the commands that decide how numbers appear.
#include <iomanip>
// Adds the mathematical functions, such as the square root.
#include <cmath>

// The program begins here: main is the first function to run.
int main() {
    // Computes the sum.
    double total = 0.1 + 0.2;
    // boolalpha writes true and false. The comparison with == gives false; the right one asks whether the difference is tiny.
    std::cout << std::boolalpha << (total == 0.3) << " " << (std::abs(total - 0.3) < 1e-9) << "\n";
    // Writes the sum with 17 digits: the difference can be seen.
    std::cout << std::setprecision(17) << total << "\n";
}
```
```uscita
false true
0.30000000000000004
```

## Constants known to the compiler {#constants-known-to-the-compiler}
A `constexpr` function can be computed during compilation: the result is already in the program.

```esempio
// Makes the compiler compute a square, even before the program starts.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// constexpr allows the compiler to run the function by itself.
constexpr int square(int n) { return n * n; }

// The program begins here: main is the first function to run.
int main() {
    // A constant: its value cannot change.
    constexpr int side = 12;
    // static_assert checks during compilation: if it were false the program would not be created.
    static_assert(square(side) == 144);
    // Writes the result, already prepared.
    std::cout << square(side) << "\n";
}
```
```uscita
144
```
