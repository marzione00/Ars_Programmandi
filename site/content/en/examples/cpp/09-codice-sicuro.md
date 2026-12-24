---
titolo: Secure code
obiettivo: Indices, overflows, freed memory: the typical errors and the correct form.
---

## An index out of place {#an-index-out-of-place}
Beyond the last element there is memory that belongs to something else. The laboratory notices and stops the program; elsewhere the error can go unnoticed.

```esempio errore="out of bounds"
// Shows a dangerous error: it uses as a position a number written by others without checking it.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // An array of four elements, in positions 0 to 3.
    int v[4] = {1, 2, 3, 4};
    // The position to read.
    int position = 0;
    // Receives it from the keyboard.
    std::cin >> position;
    // With a position outside the array it reads memory that does not belong to it. Here a check of the laboratory stops the program.
    std::cout << v[position] << "\n";
}
```
```ingresso
9
```

## The index checked {#the-index-checked}
What arrives from outside is verified before use.

```esempio
// The correct version: it checks the position before using it.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>

// The program begins here: main is the first function to run.
int main() {
    // A vector of four elements.
    std::vector<int> v{1, 2, 3, 4};
    // Reads one position at a time as long as there are some.
    for (std::size_t position; std::cin >> position;) {
        // Uses it only if it is less than the length.
        if (position < v.size()) std::cout << v[position] << "\n";
        // Otherwise refuses it.
        else std::cout << "position " << position << " refused\n";
    }
}
```
```ingresso
2
9
```
```uscita
3
position 9 refused
```

## Adding without overflow {#adding-without-overflow}
For a signed integer going over the maximum is undefined behavior: check before adding.

```esempio
// Adds two integers and notices in advance when the result does not fit in the type.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds optional, a value that may be missing.
#include <optional>
// Adds pair and the tools to move values.
#include <utility>
// Adds the extreme values of every type.
#include <limits>

// Returns the sum, or nothing.
std::optional<int> total(int a, int b) {
    // The largest and the smallest possible integer.
    constexpr int largest = std::numeric_limits<int>::max(), smallest = std::numeric_limits<int>::min();
    // Checks before adding, with a subtraction that cannot go outside the limits.
    if ((b > 0 && a > largest - b) || (b < 0 && a < smallest - b)) return std::nullopt;
    // The result fits: returns it.
    return a + b;
}

// The program begins here: main is the first function to run.
int main() {
    // Tries three pairs of numbers.
    for (auto [a, b] : {std::pair{2, 3}, {2147483647, 1}, {-2147483647, -5}}) {
        // Computes the sum.
        auto s = total(a, b);
        // Writes the result, or that it cannot be represented.
        std::cout << a << " + " << b << (s ? " = " + std::to_string(*s) : " cannot be represented") << "\n";
    }
}
```
```uscita
2 + 3 = 5
2147483647 + 1 cannot be represented
-2147483647 + -5 cannot be represented
```

## The unsigned number that becomes huge {#the-unsigned-number-that-becomes-huge}
The size of a vector is unsigned: taking 1 away from zero gives the largest possible value.

```esempio
// Shows what happens when 1 is subtracted from an unsigned number that is zero.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds the extreme values of every type.
#include <limits>

// The program begins here: main is the first function to run.
int main() {
    // An empty list.
    std::vector<int> empty_one;
    // size() is 0 and is unsigned: 0 − 1 becomes the largest possible number.
    std::size_t last = empty_one.size() - 1;
    // Confirms it.
    std::cout << std::boolalpha << (last == std::numeric_limits<std::size_t>::max()) << "\n";
    // Counts how many comparisons would be made.
    int examined = 0;
    // With i + 1 < size() the loop does not start: it is the right form.
    for (std::size_t i = 0; i + 1 < empty_one.size(); ++i) ++examined;
    // Writes the count.
    std::cout << examined << " comparisons\n";
}
```
```uscita
true
0 comparisons
```

## Copying a text into a fixed space {#copying-a-text-into-a-fixed-space}
`std::string` takes the space it needs. If the size is imposed, copy at most what fits and say that the text has been cut.

```esempio
// Copies a text into a fixed space without ever leaving it.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>
// Adds string_view, which looks at a text without copying it.
#include <string_view>
// Adds span, which looks at a sequence without copying it.
#include <span>

// span knows the length of the space, string_view that of the text. Answers whether everything fits.
bool copy(std::span<char> target, std::string_view source) {
    // Copies at most what fits, leaving one place for the end.
    std::size_t n = std::min(source.size(), target.size() - 1);
    // Copies n characters.
    std::copy_n(source.begin(), n, target.begin());
    // The character '\0' marks the end of the text.
    target[n] = '\0';
    // True if the text went in whole.
    return n == source.size();
}

// The program begins here: main is the first function to run.
int main() {
    // A space of eight characters.
    char name[8];
    // Tries a short name and a long one.
    for (std::string_view text : {"Ada", "Maximilian"}) {
        // Copies it.
        bool whole = copy(name, text);
        // Writes the result and says whether it has been cut.
        std::cout << name << (whole ? "" : " (cut)") << "\n";
    }
}
```
```uscita
Ada
Maximil (cut)
```

## Memory freed twice {#memory-freed-twice}
With `unique_ptr` there is a single owner: it cannot be copied, it can be handed over, and the memory is freed once.

```esempio
// Shows how a single owner avoids freeing the same memory twice.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds pair and the tools to move values.
#include <utility>

// The program begins here: main is the first function to run.
int main() {
    // Creates an integer on the heap; first is its owner.
    auto first = std::make_unique<int>(42);
    // The ownership goes to second; a copy would not be allowed.
    auto second = std::move(first);
    // The value is still there, but first no longer points to anything. The memory will be freed only once.
    std::cout << *second << " " << (first ? "still valid" : "handed over") << "\n";
}
```
```uscita
42 handed over
```

## References that stay valid {#references-that-stay-valid}
When elements are added a `vector` can move, and pointers to the old elements are no longer valid. An index stays valid.

```esempio
// Shows why it is not wise to keep the address of an element of a vector that grows.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>

// The program begins here: main is the first function to run.
int main() {
    // Three elements.
    std::vector<int> v{1, 2, 3};
    // Remembers the position of the chosen element, which stays valid.
    std::size_t chosen = 1;
    // Remembers the address of the data, for the comparison.
    const int* before = v.data();
    // Adds one hundred elements: the vector can move elsewhere.
    for (int i = 0; i < 100; ++i) v.push_back(i);
    // Compares the address of before with that of now.
    std::cout << (v.data() == before ? "same block" : "the block has moved") << "\n";
    // The position still finds the right element.
    std::cout << "chosen element: " << v[chosen] << "\n";
}
```
```uscita
the block has moved
chosen element: 2
```

## Reading a number to the end {#reading-a-number-to-the-end}
The number must take the whole line and be within the expected interval.

```esempio
// Accepts a port number only if the whole text is a number between 1 and 65535.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds optional, a value that may be missing.
#include <optional>

// Returns the number, or nothing.
std::optional<int> read_port(const std::string& text) {
    // It will count how many characters have been read.
    std::size_t read_values = 0;
    try {
        // Converts the text; read_values says where it stopped.
        int n = std::stoi(text, &read_values);
        // Accepts it if it has read everything and the number is within the limits.
        if (read_values == text.size() && n >= 1 && n <= 65535) return n;
    // If the conversion fails it does nothing and goes on.
    } catch (const std::exception&) {}
    // Answers that the text is not valid.
    return std::nullopt;
}

// The program begins here: main is the first function to run.
int main() {
    // Reads one line at a time.
    for (std::string row; std::getline(std::cin, row);)
        // Writes whether it has been accepted.
        std::cout << row << ": " << (read_port(row) ? "accepted" : "refused") << "\n";
}
```
```ingresso
8080
80; ls
99999
-1
```
```uscita
8080: accepted
80; ls: refused
99999: refused
-1: refused
```

## Constant-time comparison {#constant-time-comparison}
A comparison that stops at the first difference reveals, through time, how many characters were right. Here all of them are always examined.

```esempio
// Compares two secret codes always taking the same time, so that the duration does not reveal where they differ.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string_view, which looks at a text without copying it.
#include <string_view>

// Receives the two texts.
bool equal(std::string_view a, std::string_view b) {
    // Different lengths: they are not equal.
    if (a.size() != b.size()) return false;
    // It will gather all the differences.
    unsigned char differences = 0;
    // Goes through the texts to the end, even after a difference.
    for (std::size_t i = 0; i < a.size(); ++i)
        // ^ gives zero if the two characters are equal; |= accumulates the differences.
        differences |= static_cast<unsigned char>(a[i] ^ b[i]);
    // They are equal if none has been gathered.
    return differences == 0;
}

// The program begins here: main is the first function to run.
int main() {
    // Two comparisons: equal codes and codes that differ in the last character.
    std::cout << std::boolalpha << equal("a1b2c3", "a1b2c3") << " " << equal("a1b2c3", "a1b2c4") << "\n";
}
```
```uscita
true false
```
