---
titolo: Vectors and texts
obiettivo: Sequences of values and of characters with vector, array and string.
---

## Adding and going through {#adding-and-going-through}
A `vector` grows when needed; the loop by reference avoids copying the elements.

```esempio
// Creates a shopping list, adds an entry and writes it.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds vector, a list that can grow.
#include <vector>

// The program begins here: main is the first function to run.
int main() {
    // A vector of texts, with two elements. The type of the elements is between the signs < >.
    std::vector<std::string> expense{"bread", "milk"};
    // push_back() adds at the end.
    expense.push_back("apples");
    // Goes through all the elements; const auto& looks at them without copying them.
    for (const auto& entry : expense) std::cout << entry << "\n";
    // size() says how many there are.
    std::cout << expense.size() << " entries\n";
}
```
```uscita
bread
milk
apples
3 entries
```

## Maximum and position {#maximum-and-position}
`max_element` returns an iterator: the distance from the beginning is the index.

```esempio
// Finds the largest size and its position.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>

// The program begins here: main is the first function to run.
int main() {
    // A vector of integers.
    std::vector<int> sizes{18, 25, 21, 30, 27};
    // max_element() searches between the beginning and the end and points to where the largest is.
    auto largest = std::max_element(sizes.begin(), sizes.end());
    // The asterisk gives the value pointed to; the distance from the beginning is the position, counted from 0.
    std::cout << *largest << " in position " << largest - sizes.begin() << "\n";
}
```
```uscita
30 in position 3
```

## Table {#table}
A vector of rows, each of them a vector.

```esempio
// Writes a table swapping rows and columns.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>

// The program begins here: main is the first function to run.
int main() {
    // A table is a vector of rows, and every row is a vector.
    std::vector<std::vector<int>> table{{1, 2, 3}, {4, 5, 6}};
    // Chooses one column at a time; size_t is the type used for positions.
    for (std::size_t c = 0; c < 3; ++c) {
        // Of every row writes the element in that column.
        for (const auto& row : table) std::cout << row[c] << " ";
        // When the column is finished it starts a new line.
        std::cout << "\n";
    }
}
```
```uscita
1 4 
2 5 
3 6 
```

## Sorting by a criterion {#sorting-by-a-criterion}
The function passed to `sort` says which of the two comes first.

```esempio
// Sorts some cities from the most populous to the least populous.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds vector, a list that can grow.
#include <vector>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>

// struct puts two pieces of data together in a new type: the name and the inhabitants, in thousands.
struct City { std::string name; int inhabitants; };

// The program begins here: main is the first function to run.
int main() {
    // Creates three cities.
    std::vector<City> city{{"Milan", 1371}, {"Rome", 2755}, {"Turin", 846}};
    // sort() sorts. The last argument is a small function that says when a must be put before b.
    std::sort(city.begin(), city.end(), [](const City& a, const City& b) { return a.inhabitants > b.inhabitants; });
    // Separates every city into its two pieces of data and writes them.
    for (const auto& [name, inhabitants] : city) std::cout << name << " " << inhabitants << "\n";
}
```
```uscita
Rome 2755
Milan 1371
Turin 846
```

## An array of fixed size {#an-array-of-fixed-size}
The size is part of the type; `at` checks the index and reports the error.

```esempio
// Reads an array with a right position and with a wrong one.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds array, a list of fixed length.
#include <array>
// Adds the ready-made error types.
#include <stdexcept>

// The program begins here: main is the first function to run.
int main() {
    // A list of four integers: the length is part of the type and does not change.
    std::array<int, 4> v{4, 9, 1, 7};
    try {
        // at() checks the position: 2 exists and contains 1.
        std::cout << v.at(2) << "\n";
        // Position 9 does not exist: at() reports an error.
        std::cout << v.at(9) << "\n";
    // catch catches that error.
    } catch (const std::out_of_range&) {
        // Says so on the screen.
        std::cout << "index outside the array\n";
    }
}
```
```uscita
1
index outside the array
```

## Counting the vowels {#counting-the-vowels}
`find` returns `npos` when the character does not appear.

```esempio
// Counts how many vowels a sentence contains.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// The program begins here: main is the first function to run.
int main() {
    // The sentence to examine.
    std::string text = "The library opens at nine";
    // The count starts from zero.
    int vowels = 0;
    // Takes one character at a time.
    for (char c : text)
        // find() looks for the character among the vowels; npos means “not found”.
        if (std::string("aeiouAEIOU").find(c) != std::string::npos) ++vowels;
    // Writes the count and the length of the sentence.
    std::cout << vowels << " vowels out of " << text.size() << " characters\n";
}
```
```uscita
8 vowels out of 25 characters
```

## Palindrome {#palindrome}
Two indices start from the ends and meet in the middle.

```esempio
// Checks whether a word reads the same backwards.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// The function receives the word without copying it and answers true or false.
bool palindrome(const std::string& word) {
    // i starts from the beginning and moves forward, j starts from the end and moves back, until they meet.
    for (std::size_t i = 0, j = word.size(); i < j; ++i)
        // If two symmetrical letters are different the answer is false.
        if (word[i] != word[--j]) return false;
    // All equal: it is a palindrome.
    return true;
}

// The program begins here: main is the first function to run.
int main() {
    // Tries two words.
    std::cout << std::boolalpha << palindrome("rotator") << " " << palindrome("lesson") << "\n";
}
```
```uscita
true false
```

## Splitting a line {#splitting-a-line}
A `stringstream` is read like the input, with the separator we prefer.

```esempio
// Splits a line into its fields, separated by semicolons.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds the streams that read and write inside a text.
#include <sstream>

// The program begins here: main is the first function to run.
int main() {
    // stringstream makes it possible to read a text as if it came from the keyboard.
    std::stringstream row("Ada;28;30");
    // It will contain one field at a time.
    std::string field;
    // getline() reads up to the next semicolon; when the text ends the loop stops.
    while (std::getline(row, field, ';')) std::cout << "[" << field << "] ";
    // Starts a new line.
    std::cout << "\n";
}
```
```uscita
[Ada] [28] [30] 
```

## Text and numbers {#text-and-numbers}
`stoi` reads the number at the beginning of the text and reports an error if there is none.

```esempio
// Turns texts into numbers and recognizes those that do not allow it.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds the ready-made error types.
#include <stdexcept>

// The program begins here: main is the first function to run.
int main() {
    // Tries three texts.
    for (std::string text : {"42", "7 meters", "seven"}) {
        try {
            // stoi() reads the number at the beginning of the text and ignores the rest.
            std::cout << std::stoi(text) + 1 << "\n";
        // If it finds no digit it reports an error, caught here.
        } catch (const std::invalid_argument&) {
            // Says which text is not a number.
            std::cout << "“" << text << "” is not a number\n";
        }
    }
    // to_string() goes the other way: it turns the number into text, which can be joined with +.
    std::cout << "total " + std::to_string(50) << "\n";
}
```
```uscita
43
8
“seven” is not a number
total 50
```

## How much space is already prepared {#how-much-space-is-already-prepared}
The capacity grows in jumps: this way the additions that force everything to be copied are few.

```esempio
// Shows when a vector reserves more space while it grows.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>

// The program begins here: main is the first function to run.
int main() {
    // An empty vector.
    std::vector<int> v;
    // Remembers the previous capacity.
    std::size_t previous = 0;
    // Adds one hundred elements.
    for (int i = 0; i < 100; ++i) {
        // Adds the number at the end.
        v.push_back(i);
        // capacity() says how many elements fit in the space already reserved: checks whether it has changed.
        if (v.capacity() != previous) {
            // Remembers the new capacity.
            previous = v.capacity();
            // Writes it: it grows by doubling, so the elements are moved only a few times.
            std::cout << previous << " ";
        }
    }
    // Starts a new line.
    std::cout << "\n";
}
```
```uscita
1 2 4 8 16 32 64 128 
```

## Removing elements {#removing-elements}
`std::erase_if` deletes all the elements that satisfy a condition.

```esempio
// Removes all the negative numbers from a list.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>

// The program begins here: main is the first function to run.
int main() {
    // A vector with three negative numbers.
    std::vector<int> v{3, -1, 4, -1, 5, -9};
    // erase_if() removes the elements for which the small function answers true.
    std::erase_if(v, [](int n) { return n < 0; });
    // Writes those that are left.
    for (int n : v) std::cout << n << " ";
    // Starts a new line.
    std::cout << "\n";
}
```
```uscita
3 4 5 
```
