---
titolo: Structure of a program
obiettivo: Compiling, running and writing on the screen.
---
C++ is a compiled language. The compiler reads the whole program, checks it and translates it into instructions for the processor; execution begins only if the translation succeeded. Writing errors therefore emerge before the program starts.

```esempio
// The first program: it writes a greeting and the result of an addition.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // std::cout is the screen and << sends there what follows; \n starts a new line.
    std::cout << "Welcome to the laboratory\n";
    // A calculation without quotation marks: the result is written.
    std::cout << 7 + 5 << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
Welcome to the laboratory
12
```

Every part has a precise task.

| Part | Task |
|---|---|
| `#include <iostream>` | makes the input and output functions available |
| `int main()` | function from which the program begins |
| `{` and `}` | delimit the group of instructions that belong to `main` |
| `std::cout <<` | sends to the screen what follows |
| `;` | ends every instruction |
| `return 0;` | tells the system that the program has ended without errors |

The prefix `std::` says that `cout` belongs to the standard library. Many books write `using namespace std;` after the inclusions and leave out the prefix: both forms are correct, and the first avoids conflicts between the names of the library and those of the program.

## Starting a new line and composing a line

`\n` is the character that ends the line. The symbol `<<` can be repeated to write several values one after the other, without added spaces.

```esempio
// Writes three calculations and shows that division between integers loses the decimals.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The parts separated by << end up on the same line
    std::cout << "7 + 5 = " << 7 + 5 << "\n";
    // Between two integers the division gives an integer: 3.
    std::cout << "7 / 2 = " << 7 / 2 << "\n";
    // If one of the two has decimals the result is 3.5.
    std::cout << "7.0 / 2 = " << 7.0 / 2 << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
7 + 5 = 12
7 / 2 = 3
7.0 / 2 = 3.5
```

The second result deserves attention: the division between two integers gives an integer and discards the decimal part. It is enough for one of the two numbers to have decimals for the calculation to keep them.

## Reading a compilation error

Remove a semicolon from the first example and run. The message gives the file, the line and the column where the compiler found something unexpected; for a missing semicolon the arrow points to the end of the instruction that lacks it.

## Esercizio: Two lines {#due_righe}
Write a program that prints `Result:` on the first line and the product of 123 and 45, computed by the program, on the second.

```inizio
#include <iostream>

int main() {
    // Write the instructions here
    return 0;
}
```
```soluzione
#include <iostream>

int main() {
    std::cout << "Result:\n";
    std::cout << 123 * 45 << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

int main() {
    std::cout << "Result:";
    std::cout << 123 * 45 << "\n";
    return 0;
}
```
```prova
Result:
5535
```
```regola vieta="5535" ovunque=si
The product must be computed by the program: write the operation, not the finished result.
```
```suggerimento
To start a new line add `\n` at the end of the text, before the closing quotation marks.
```

## Esercizio: Hours and minutes {#minuti}
A film lasts 137 minutes. Print `2 hours and 17 minutes`, computing the hours with integer division and the minutes with the remainder, which is written `%`.

```inizio
#include <iostream>

int main() {
    std::cout << 137 / 60;
    return 0;
}
```
```soluzione
#include <iostream>

int main() {
    std::cout << 137 / 60 << " hours and " << 137 % 60 << " minutes\n";
    return 0;
}
```
```sbagliata
#include <iostream>

int main() {
    std::cout << 137 / 60 << "hours and" << 137 % 60 << "minutes\n";
    return 0;
}
```
```prova
2 hours and 17 minutes
```
```regola vieta="\b17\b" ovunque=si
The minutes must be computed by the program: write the operation, not the finished result.
```
```regola richiede="%"
The remaining minutes are the remainder of the division by 60, computed with the operator %.
```
```suggerimento
Spaces are not added by themselves: write them inside the quotation marks, as in `" hours and "`.
```
