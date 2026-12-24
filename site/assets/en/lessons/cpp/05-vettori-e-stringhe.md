---
titolo: Vectors and strings
obiettivo: Gathering values in a vector and processing texts.
---
`std::vector` contains a sequence of values of the same type, given between angle brackets. Its length can grow during execution.

```esempio
// Creates a list of measurements, changes it and goes through it.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>

// The program begins here: main is the first function to run.
int main() {
    // A vector of numbers with decimals: the type of the elements goes between < and >.
    std::vector<double> measurements{12.1, 11.8, 12.4};
    // push_back() adds an element at the end.
    measurements.push_back(12.0);
    // The second element has position 1, because counting begins from 0.
    measurements[1] = 11.7;
    // The first element, the last one and the number of elements.
    std::cout << measurements[0] << " " << measurements.back() << " " << measurements.size() << "\n";
    // At every pass m is an element of the list.
    for (double m : measurements) {
        // Writes it.
        std::cout << m << "\n";
    }
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
12.1 12 4
12.1
11.7
12.4
12
```

The first element has index 0, the last `size() - 1`. The loop `for (double m : measurements)` assigns to `m`, one after the other, all the elements.

## An index that does not exist

Reading beyond the end of a vector is an error that the language does not require to be reported: on a computer the program may go on with a meaningless value. In this laboratory the library is compiled with its checks active, so the program stops.

```esempio errore="Hardening assertion"
// Shows a frequent error: one pass too many, beyond the end of the list.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>

// The program begins here: main is the first function to run.
int main() {
    // Three elements, in positions 0, 1 and 2.
    std::vector<int> v{3, 1, 2};
    // The sign <= lets i reach 3: to stop in time < would be needed.
    for (int i = 0; i <= 3; i++) {
        // Position 3 does not exist: the laboratory stops the program.
        std::cout << v[i] << "\n";
    }
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```

The correct condition is `i < 3`, or `i < static_cast<int>(v.size())`. The method `v.at(i)` does the same check with any compiler and throws an exception.

## Texts

`std::string` is a sequence of characters. It is joined with `+`, compared with `==` and gone through like a vector.

```esempio
// Examines a word: letters, vowels, parts.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// The program begins here: main is the first function to run.
int main() {
    // The word to examine.
    std::string word = "laboratory";
    // The count of the vowels.
    int vowels = 0;
    // A word is gone through one letter at a time.
    for (char c : word) {
        // || means “or”: if the letter is a vowel the count increases.
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') vowels++;
    }
    // size() gives the number of letters.
    std::cout << word.size() << " letters, " << vowels << " vowels\n";
    // substr(0, 6) takes six letters from position 0.
    std::cout << word.substr(0, 6) << "\n";
    // find() gives the position where the text being looked for begins.
    std::cout << word.find("rato") << "\n";
    // += adds a text at the end.
    word += " open";
    // Writes the result.
    std::cout << word << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
10 letters, 4 vowels
labora
4
laboratory open
```

`substr(start, how_many)` copies a part of the text, `find` returns the position of the first occurrence.

## Esercizio: Above the average {#media}
Read numbers until the input ends, then print the average with two decimals and, on the next line, how many values are above it. You can assume that there is at least one number.

```inizio
#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    std::vector<double> values;
    double x = 0;
    while (std::cin >> x) {
        values.push_back(x);
    }

    return 0;
}
```
```soluzione
#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    std::vector<double> values;
    double x = 0;
    while (std::cin >> x) {
        values.push_back(x);
    }
    double total = 0;
    for (double v : values) total += v;
    double average = total / values.size();
    int above = 0;
    for (double v : values) {
        if (v > average) above++;
    }
    std::cout << std::fixed << std::setprecision(2) << average << "\n" << above << "\n";
    return 0;
}
```
```sbagliata
#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    std::vector<double> values;
    double x = 0;
    while (std::cin >> x) values.push_back(x);
    double total = 0;
    int above = 0;
    for (double v : values) {
        total += v;
        if (v > total / values.size()) above++;
    }
    std::cout << std::fixed << std::setprecision(2) << total / values.size() << "\n" << above << "\n";
    return 0;
}
```
```prova ingresso="12.1 11.8 12.4 12.5\n"
12.20
2
```
```prova nome="All the values are equal." ingresso="5 5 5\n"
5.00
0
```
```suggerimento
Two loops are needed: the first computes the sum, the second counts the elements when the average is already known.
```

## Esercizio: Palindrome {#palindromo}
Read a word in lowercase and print `yes` if it reads the same in both directions, `no` otherwise. Compare the characters with a loop.

```inizio
#include <iostream>
#include <string>

int main() {
    std::string word;
    std::cin >> word;

    return 0;
}
```
```soluzione
#include <iostream>
#include <string>

int main() {
    std::string word;
    std::cin >> word;
    bool same = true;
    int n = word.size();
    for (int i = 0; i < n / 2; i++) {
        if (word[i] != word[n - 1 - i]) same = false;
    }
    std::cout << (same ? "yes" : "no") << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>
#include <string>

int main() {
    std::string word;
    std::cin >> word;
    if (word.front() == word.back()) std::cout << "yes\n";
    else std::cout << "no\n";
    return 0;
}
```
```sbagliata
#include <iostream>
#include <string>

int main() {
    std::string word;
    std::cin >> word;
    bool same = true;
    int n = word.size();
    for (int i = 0; i < n / 2; i++) {
        if (word[i] != word[n - i]) same = false;
    }
    std::cout << (same ? "yes" : "no") << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>
#include <string>

int main() {
    std::string word;
    std::cin >> word;
    bool same = true;
    int n = word.size();
    for (int i = 0; i < n / 2; i++) {
        if (word[i] == word[n - 1 - i]) same = true;
        else same = false;
    }
    std::cout << (same ? "yes" : "no") << "\n";
    return 0;
}
```
```prova ingresso="anna\n"
yes
```
```prova nome="Odd length." ingresso="radar\n"
yes
```
```prova nome="Only the first and the last letter are equal." ingresso="area\n"
no
```
```prova nome="The central letters are equal, the others are not." ingresso="bcca\n"
no
```
```prova nome="Only the central pair is different." ingresso="abcdba\n"
no
```
```prova nome="A single letter." ingresso="a\n"
yes
```
```suggerimento
The character that corresponds to `word[i]` starting from the end is `word[n - 1 - i]`.
```
```suggerimento
The comparisons of the first half of the word are enough.
```
