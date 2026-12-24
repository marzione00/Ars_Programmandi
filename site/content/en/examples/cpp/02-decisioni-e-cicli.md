---
titolo: Decisions and loops
obiettivo: Choosing, repeating, stopping.
---

## From the grade to the verdict {#from-the-grade-to-the-verdict}
The first true condition counts.

```esempio
// Turns a grade into a verdict in words.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// A function that receives a number and returns a text.
std::string verdict(double grade) {
    // If the grade is at least 9 it returns excellent and the function ends here.
    if (grade >= 9) return "excellent";
    // Otherwise, if it is at least 7.
    if (grade >= 7) return "good";
    // Otherwise, if it is at least 6.
    if (grade >= 6) return "sufficient";
    // In all the other cases.
    return "to be repeated";
}

// The program begins here: main is the first function to run.
int main() {
    // Takes the four grades one at a time and writes the verdict of each.
    for (double grade : {10.0, 7.5, 6.0, 4.0}) std::cout << grade << " " << verdict(grade) << "\n";
}
```
```uscita
10 excellent
7.5 good
6 sufficient
4 to be repeated
```

## Choosing with switch {#choosing-with-switch}
Every case ends with `break`, otherwise the run goes on into the next case.

```esempio
// Recognizes the type of day from the number of the day.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // Tries three numbers, one at a time.
    for (int day : {1, 6, 9}) {
        // switch compares the number with the cases listed.
        switch (day) {
            // Case 6 has no instructions of its own: it goes on into the next one.
            case 6:
            // So it holds for 6 and for 7; break leaves the switch.
            case 7: std::cout << "weekend\n"; break;
            // Five cases with the same answer.
            case 1: case 2: case 3: case 4: case 5: std::cout << "working day\n"; break;
            // default holds for every other number.
            default: std::cout << "no such day\n";
        }
    }
}
```
```uscita
working day
weekend
no such day
```

## Multiplication table {#multiplication-table}
The inner loop completes a row for every iteration of the outer one.

```esempio
// Writes the multiplication table of the numbers from 1 to 5.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the commands that decide how numbers appear.
#include <iomanip>

// The program begins here: main is the first function to run.
int main() {
    // The outer loop chooses the row: it starts from 1, repeats as long as it does not go beyond 5, increases by 1 each time.
    for (int row = 1; row <= 5; ++row) {
        // The inner loop goes through the columns and writes every product on four places.
        for (int column = 1; column <= 5; ++column) std::cout << std::setw(4) << row * column;
        // When the row is finished it starts a new line.
        std::cout << "\n";
    }
}
```
```uscita
   1   2   3   4   5
   2   4   6   8  10
   3   6   9  12  15
   4   8  12  16  20
   5  10  15  20  25
```

## Sum of the input values {#sum-of-the-input-values}
The reading counts as false when the input ends: the loop stops by itself.

```esempio
// Reads numbers as long as there are some and computes their average.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // value will contain the number just read, total starts from zero.
    double value, total = 0;
    // The count of the numbers read.
    int how_many = 0;
    // The reading is also the condition: it becomes false when the numbers are finished.
    while (std::cin >> value) {
        // Adds the number to the total.
        total += value;
        // Counts one more number.
        ++how_many;
    }
    // Writes how many there are and the average.
    std::cout << how_many << " values, average " << total / how_many << "\n";
}
```
```ingresso
12.1
11.8
12.4
```
```uscita
3 values, average 12.1
```

## Collatz conjecture {#collatz-conjecture}
`long long` prevents the intermediate values from going over the maximum of an `int`.

```esempio
// Follows the rule of Collatz: if a number is even it halves it, if it is odd it triples it and adds 1, until it reaches 1.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>

// The program begins here: main is the first function to run.
int main() {
    // The starting number and the highest value met; long long is a very large integer.
    long long n = 27, largest = n;
    // The count of the steps.
    int steps = 0;
    // != means “different from”: it goes on as long as n is not 1.
    while (n != 1) {
        // The question before the ? decides: if n is even the value is n / 2, otherwise 3 * n + 1.
        n = n % 2 == 0 ? n / 2 : 3 * n + 1;
        // Keeps the larger of the two.
        largest = std::max(largest, n);
        // Counts one more step.
        ++steps;
    }
    // Writes the result.
    std::cout << steps << " steps, highest value " << largest << "\n";
}
```
```uscita
111 steps, highest value 9232
```

## Prime number {#prime-number}
It is enough to look for divisors up to the square root.

```esempio
// Finds the prime numbers between 90 and 110.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// bool is the type that contains true or false: the function answers whether n is prime.
bool first(int n) {
    // Numbers below 2 are not prime.
    if (n < 2) return false;
    // Tries the divisors as long as d times d does not go beyond n: going further is useless.
    for (int d = 2; d * d <= n; ++d)
        // If the division has no remainder, n has a divisor and the answer is false.
        if (n % d == 0) return false;
    // No divisor found: it is prime.
    return true;
}

// The program begins here: main is the first function to run.
int main() {
    // Goes through all the numbers from 90 to 110.
    for (int n = 90; n <= 110; ++n)
        // Writes only those for which the function answers true.
        if (first(n)) std::cout << n << " ";
    // At the end starts a new line.
    std::cout << "\n";
}
```
```uscita
97 101 103 107 109 
```

## Reading at least once {#reading-at-least-once}
With `do … while` the condition is checked after the first iteration.

```esempio
// Asks for a grade and asks again until it is between 0 and 10.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The variable that will contain the grade.
    int grade;
    do {
        // do runs the lines at least once: here it reads a number.
        std::cin >> grade;
        // || means “or”: if the grade is outside the limits it says so.
        if (grade < 0 || grade > 10) std::cout << grade << " is not allowed\n";
    // Repeats until the grade is valid.
    } while (grade < 0 || grade > 10);
    // Out of the loop, the grade is good.
    std::cout << "grade " << grade << "\n";
}
```
```ingresso
15
-2
8
```
```uscita
15 is not allowed
-2 is not allowed
grade 8
```

## Triangle {#triangle}
The constructor `std::string(n, c)` repeats a character.

```esempio
// Draws a triangle of asterisks five rows high.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// The program begins here: main is the first function to run.
int main() {
    // The number of rows.
    int height = 5;
    // Goes through the rows from 1 to 5.
    for (int row = 1; row <= height; ++row)
        // std::string(how many, character) creates a text by repeating the character: first the spaces, then the asterisks.
        std::cout << std::string(height - row, ' ') << std::string(2 * row - 1, '*') << "\n";
}
```
```uscita
    *
   ***
  *****
 *******
*********
```

## Digits of a number {#digits-of-a-number}
The remainder of the division by ten is the last digit.

```esempio
// Separates the digits of a number, from the last to the first, and adds them.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The number to examine and the sum of the digits.
    int n = 90210, total = 0;
    // At every iteration it divides by 10, removing the last digit, until nothing is left.
    for (int remainder = n; remainder > 0; remainder /= 10) {
        // The remainder of the division by 10 is the last digit.
        std::cout << remainder % 10 << " ";
        // Adds it to the sum.
        total += remainder % 10;
    }
    // Starts a new line and writes the sum.
    std::cout << "\nsum " << total << "\n";
}
```
```uscita
0 1 2 0 9
sum 12
```
