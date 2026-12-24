---
titolo: Types and input
obiettivo: Declaring variables, reading values and choosing the right type.
---
A variable is a space in memory with a name and a type. The type is written in the declaration and stays the same for the whole life of the variable.

```esempio
// Creates a variable for each of the most used types and writes them.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// The program begins here: main is the first function to run.
int main() {
    // int contains an integer.
    int years = 21;
    // double contains a number with decimals.
    double height = 1.72;
    // char contains a single character, between single quotes.
    char initial = 'A';
    // bool contains true or false.
    bool enrolled = true;
    // std::string contains a text, between double quotes.
    std::string name = "Ada";
    // Writes the five values; true appears as 1.
    std::cout << name << " " << initial << " " << years << " " << height << " " << enrolled << "\n";
    // The value of a variable can change, its type cannot.
    years = years + 1;
    // Writes the new value.
    std::cout << years << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
Ada A 21 1.72 1
22
```

| Type | Content | Memory |
|---|---|---|
| `int` | integers between about -2.1 and 2.1 billion | 4 bytes |
| `long long` | integers up to about $9 \cdot 10^{18}$ | 8 bytes |
| `double` | numbers with decimals, 15 significant digits | 8 bytes |
| `char` | one character, between single quotes | 1 byte |
| `bool` | `true` or `false` | 1 byte |
| `std::string` | a text, between quotation marks | variable |

A local variable declared without a value contains unpredictable data. It is better always to assign an initial value.

## Reading from the keyboard

`std::cin >>` reads a value and converts it to the type of the variable that receives it. Spaces and empty lines separate the values.

```esempio
// Asks for base and height of a triangle and computes its area.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // Prepares two variables; an initial value avoids surprises.
    double base = 0, height = 0;
    // Writes the question.
    std::cout << "Base and height: ";
    // std::cin is the keyboard and >> puts a value read into every variable.
    std::cin >> base >> height;
    // Computes and writes the area.
    std::cout << "Area: " << base * height / 2 << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```ingresso
6 4.5
```
```uscita
Base and height: Area: 13.5
```

To read a whole line, spaces included, use `std::getline(std::cin, text)`.

## Choosing the number of decimals

`std::fixed` and `std::setprecision`, which is in the header `iomanip`, together set how many digits to write after the decimal point.

```esempio
// Writes a price always with two decimals.

// Adds the commands that decide how numbers appear.
#include <iomanip>
// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The price of a book.
    double price = 12.5;
    // How many books.
    int quantity = 3;
    // fixed with setprecision(2) asks for two digits after the decimal point, from here on.
    std::cout << std::fixed << std::setprecision(2);
    // Writes the sentence with the total.
    std::cout << quantity << " books cost " << price * quantity << " euros\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
3 books cost 37.50 euros
```

## When the number does not fit in the type

The product of two `int` is an `int`, even if the result cannot be contained in it. The standard considers this case an error of the program: on a real computer the printed value is meaningless and no message reports it. In the laboratory too the program goes on and prints a wrong value, but a note gives the line of the calculation.

```esempio errore="signed integer overflow"
// Shows a frequent error: a product too large for the type int.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // Sixty million fits in an int.
    int population = 60000000;
    // So does 2500.
    int expense = 2500;
    // The product is computed between two int, before being put in total: it goes beyond the limit of about two billion.
    long long total = population * expense;
    // The program does not get this far: the laboratory reports the error.
    std::cout << total << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```

To correct it, at least one factor has to be `long long`, so that the calculation uses eight bytes: `long long total = static_cast<long long>(population) * expense;`.

## Esercizio: Perimeter and area {#rettangolo}
Read base and height of a rectangle, which can have decimals, written with the point as in 2.5, and print perimeter and area on two lines with two decimal digits, in the format `Perimeter: 11.00` and `Area: 7.50`. The program must write nothing else: remove the questions, if you added them.

```inizio
#include <iomanip>
#include <iostream>

int main() {
    double base = 0, height = 0;
    std::cin >> base >> height;

    return 0;
}
```
```soluzione
#include <iomanip>
#include <iostream>

int main() {
    double base = 0, height = 0;
    std::cin >> base >> height;
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "Perimeter: " << 2 * (base + height) << "\n";
    std::cout << "Area: " << base * height << "\n";
    return 0;
}
```
```sbagliata
#include <iomanip>
#include <iostream>

int main() {
    int base = 0, height = 0;
    std::cin >> base >> height;
    std::cout << "Perimeter: " << 2 * (base + height) << ".00\n";
    std::cout << "Area: " << base * height << ".00\n";
    return 0;
}
```
```prova ingresso="3 2.5\n"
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
`std::fixed` and `std::setprecision(2)` are written only once, before the values.
```

## Esercizio: Average of three grades {#media}
Read three integer grades and print their average with two decimal digits.

```inizio
#include <iomanip>
#include <iostream>

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;
    double average = (a + b + c) / 3;
    std::cout << std::fixed << std::setprecision(2) << average << "\n";
    return 0;
}
```
```soluzione
#include <iomanip>
#include <iostream>

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;
    double average = (a + b + c) / 3.0;
    std::cout << std::fixed << std::setprecision(2) << average << "\n";
    return 0;
}
```
```sbagliata
#include <iomanip>
#include <iostream>

int main() {
    int a = 0, b = 0, c = 0;
    std::cin >> a >> b >> c;
    double average = a + b + c / 3.0;
    std::cout << std::fixed << std::setprecision(2) << average << "\n";
    return 0;
}
```
```prova ingresso="24 27 28\n"
26.33
```
```prova nome="An average that is an integer." ingresso="30 30 30\n"
30.00
```
```suggerimento
Run the initial program with 24, 27 and 28: the result loses the decimals. Which operation is between two integers?
```
```suggerimento
Writing `3.0` in place of `3` transforms the division.
```
