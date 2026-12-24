---
titolo: Standard library
obiettivo: Sorting, searching and counting with algorithms and containers.
---
The standard library contains algorithms already written and checked. They work on an interval, given by an initial point and a final one: for a whole vector they are `v.begin()` and `v.end()`.

```esempio
// Sorts, adds and searches with the ready-made functions of the library.

// Adds ready-made functions such as sort, find and max.
#include <algorithm>
// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the calculations on whole sequences, such as the sum.
#include <numeric>
// Adds vector, a list that can grow.
#include <vector>

// The program begins here: main is the first function to run.
int main() {
    // Five numbers in disorder.
    std::vector<int> v{4, 9, 1, 7, 3};
    // begin() and end() mark the beginning and the end: sort() sorts everything in between.
    std::sort(v.begin(), v.end());
    // Writes the numbers, now in order.
    for (int x : v) std::cout << x << " ";
    // Starts a new line.
    std::cout << "\n";
    // accumulate() adds starting from 0.
    std::cout << std::accumulate(v.begin(), v.end(), 0) << "\n";
    // max_element() gives the position of the maximum; the asterisk takes its value.
    std::cout << *std::max_element(v.begin(), v.end()) << "\n";
    // binary_search() searches in a sorted list: 1 means found.
    std::cout << std::binary_search(v.begin(), v.end(), 7) << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
1 3 4 7 9 
24
9
1
```

`max_element` returns the position of the element, which is why the asterisk is necessary to get its value.

## Functions as arguments

Many algorithms accept a function that sets the criterion. It can be written on the spot: `[]` introduces a function without a name, called a lambda.

```esempio
// Sorts and counts using criteria written on the spot, without giving the function a name.

// Adds ready-made functions such as sort, find and max.
#include <algorithm>
// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds vector, a list that can grow.
#include <vector>

// The program begins here: main is the first function to run.
int main() {
    // Four names.
    std::vector<std::string> names{"Grace", "Ada", "Barbara", "Alan"};
    // The third argument is a function without a name that says which of the two comes first: the shorter one.
    std::sort(names.begin(), names.end(), [](const std::string& a, const std::string& b) {
        return a.size() < b.size();
    });
    // Writes the names in order of length.
    for (const auto& n : names) std::cout << n << " ";
    // Starts a new line.
    std::cout << "\n";
    // A variable to use in the next criterion.
    int limit = 4;
    // Between square brackets there are the outer variables that the function can read.
    std::cout << std::count_if(names.begin(), names.end(), [limit](const std::string& n) {
        return static_cast<int>(n.size()) > limit;
    }) << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
Ada Alan Grace Barbara 
2
```

Between the square brackets there is the list of the outer variables that the function can use.

## Associating values with keys

`std::map` associates a value with every key and keeps the keys in order. The form `counts[word]` creates the element, with value zero, if the key is not present yet.

```esempio
// Counts how many times every word of the input text appears.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds map, which links a value to every key.
#include <map>
// Adds string, the type of texts.
#include <string>

// The program begins here: main is the first function to run.
int main() {
    // map associates a number with every word and keeps the words in alphabetical order.
    std::map<std::string, int> counts;
    // The word read.
    std::string word;
    // Reads one word at a time; [ ] creates the count at zero the first time, ++ increases it.
    while (std::cin >> word) counts[word]++;
    // Every element is a pair: the key and its value.
    for (const auto& [key, how_many] : counts) {
        // Writes the word and its count.
        std::cout << key << ": " << how_many << "\n";
    }
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```ingresso
the cat and the mouse
```
```uscita
and: 1
cat: 1
mouse: 1
the: 2
```

| Container | Typical use |
|---|---|
| `std::vector` | sequence accessed by position |
| `std::map` | values associated with keys, in order |
| `std::unordered_map` | like `map`, faster and without order |
| `std::set` | set of distinct values, in order |

## Esercizio: Median {#mediana}
Write the function `double median(std::vector<double> v)`. The median is the central value of the sorted data; if the number of data is even it is the average of the two central values. You can assume that the vector contains at least one element.

```inizio
#include <algorithm>
#include <iostream>
#include <vector>

double median(std::vector<double> v) {
    return 0;
}

int main() {
    std::cout << median({5, 1, 3}) << "\n";
    std::cout << median({4, 1, 3, 2}) << "\n";
    return 0;
}
```
```soluzione
#include <algorithm>
#include <iostream>
#include <vector>

double median(std::vector<double> v) {
    std::sort(v.begin(), v.end());
    int n = v.size();
    if (n % 2 == 1) return v[n / 2];
    return (v[n / 2 - 1] + v[n / 2]) / 2;
}

int main() {
    std::cout << median({5, 1, 3}) << "\n";
    std::cout << median({4, 1, 3, 2}) << "\n";
    return 0;
}
```
```sbagliata
#include <algorithm>
#include <vector>

double median(std::vector<double> v) {
    std::sort(v.begin(), v.end());
    return v[v.size() / 2];
}

int main() { return 0; }
```
```sbagliata
#include <vector>

double median(std::vector<double> v) {
    int n = v.size();
    if (n % 2 == 1) return v[n / 2];
    return (v[n / 2 - 1] + v[n / 2]) / 2;
}

int main() { return 0; }
```
```verifica nome="Odd number of data: 5, 1, 3" uscita="3"
#include <iostream>
int main() { std::cout << median({5, 1, 3}) << "\n"; }
```
```verifica nome="Even number of data: 4, 1, 3, 2" uscita="2.5"
#include <iostream>
int main() { std::cout << median({4, 1, 3, 2}) << "\n"; }
```
```verifica nome="A single piece of data" uscita="7"
#include <iostream>
int main() { std::cout << median({7}) << "\n"; }
```
```suggerimento
First sort with `std::sort`. With `n` sorted data and `n` odd, the central one has index `n / 2`.
```
```suggerimento
With `n` even the two central values have index `n / 2 - 1` and `n / 2`.
```

## Esercizio: Distinct values {#distinti}
Read integers until the input ends and print how many distinct values there are, then the values in increasing order on the next line, separated by a space.

```inizio
#include <iostream>
#include <set>

int main() {
    int x = 0;
    while (std::cin >> x) {
    }
    return 0;
}
```
```soluzione
#include <iostream>
#include <set>

int main() {
    std::set<int> values;
    int x = 0;
    while (std::cin >> x) values.insert(x);
    std::cout << values.size() << "\n";
    for (int v : values) std::cout << v << " ";
    std::cout << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>
#include <vector>

int main() {
    std::vector<int> values;
    int x = 0;
    while (std::cin >> x) values.push_back(x);
    std::cout << values.size() << "\n";
    for (int v : values) std::cout << v << " ";
    std::cout << "\n";
    return 0;
}
```
```prova ingresso="4 1 4 2 1 9\n"
4
1 2 4 9
```
```prova nome="A repeated value." ingresso="5 5 5\n"
1
5
```
```suggerimento
`std::set` keeps every value only once and in order: `insert` is enough.
```
