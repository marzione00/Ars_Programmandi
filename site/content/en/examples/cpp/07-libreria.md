---
titolo: Standard library
obiettivo: Containers and algorithms already written and tested.
---

## A phonebook {#a-phonebook}
`std::map` keeps the keys in order; `find` searches without creating new entries.

```esempio
// Keeps some telephone numbers: a number corresponds to every name.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds map, which links a value to every key.
#include <map>

// The program begins here: main is the first function to run.
int main() {
    // map links a key, the name, to a value, the number. The entries stay in order of key.
    std::map<std::string, std::string> phonebook{{"Alan", "555 02"}, {"Ada", "555 01"}};
    // Assigning to a new key adds an entry.
    phonebook["Grace"] = "555 03";
    // Goes through the entries and separates each one into name and number.
    for (const auto& [name, number] : phonebook) std::cout << name << " " << number << "\n";
    // find() looks for a key; if it gives end() the key is not there.
    std::cout << (phonebook.find("Edsger") == phonebook.end() ? "not found" : "found") << "\n";
}
```
```uscita
Ada 555 01
Alan 555 02
Grace 555 03
not found
```

## Counting words {#counting-words}
`count[word]` creates the entry with value zero if it is missing.

```esempio
// Counts the words read and writes those that appear more than once.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds map, which links a value to every key.
#include <map>

// The program begins here: main is the first function to run.
int main() {
    // Links a number, which starts from zero, to every word.
    std::map<std::string, int> count;
    // Reads one word at a time as long as there are some, and increases its count.
    for (std::string word; std::cin >> word;) ++count[word];
    // Goes through the words in alphabetical order.
    for (const auto& [word, times] : count)
        // Writes only the repeated ones.
        if (times > 1) std::cout << word << " " << times << "\n";
}
```
```ingresso
the cat and the dog and the mouse
```
```uscita
and 2
the 3
```

## Sets {#sets}
A set keeps every value only once.

```esempio
// Removes the duplicates from a list of codes and puts them in order.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds set, a sorted set without duplicates.
#include <set>

// The program begins here: main is the first function to run.
int main() {
    // set keeps every value only once and always in order.
    std::set<int> codes{7, 3, 7, 9, 3, 1};
    // Writes the values that are left.
    for (int c : codes) std::cout << c << " ";
    // contains() says whether a value is present.
    std::cout << "\n" << std::boolalpha << codes.contains(9) << " " << codes.contains(5) << "\n";
}
```
```uscita
1 3 7 9 
true false
```

## Sums and products {#sums-and-products}
`accumulate` starts from an initial value and combines the elements one at a time.

```esempio
// Computes the sum and the product of the same numbers with a function of the library.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds the calculations on whole sequences, such as the sum.
#include <numeric>

// The program begins here: main is the first function to run.
int main() {
    // The initial numbers.
    std::vector<int> v{3, 8, 5, 12, 7};
    // accumulate() starts from 0 and adds every element.
    std::cout << std::accumulate(v.begin(), v.end(), 0) << " "
              // With a function of our own it combines the elements in another way: here it starts from 1 and multiplies.
              << std::accumulate(v.begin(), v.end(), 1LL, [](long long a, int b) { return a * b; }) << "\n";
}
```
```uscita
35 10080
```

## Priority queue {#priority-queue}
With `std::greater` the smallest value comes out first.

```esempio
// Treats patients by urgency and not by arrival.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds vector, a list that can grow.
#include <vector>
// Adds the types that contain a function.
#include <functional>
// Adds queues.
#include <queue>
// Adds pair and the tools to move values.
#include <utility>

// The program begins here: main is the first function to run.
int main() {
    // A queue of pairs, urgency and reason; greater puts the smallest number in front.
    std::priority_queue<std::pair<int, std::string>, std::vector<std::pair<int, std::string>>, std::greater<>> wait;
    // A checkup arrives, urgency 3.
    wait.push({3, "checkup"});
    // An emergency arrives, urgency 1.
    wait.push({1, "emergency"});
    // A fever arrives, urgency 2.
    wait.push({2, "fever"});
    // top() looks at the most urgent one, pop() removes it; goes on until the queue is empty.
    for (; !wait.empty(); wait.pop()) std::cout << wait.top().first << " " << wait.top().second << "\n";
}
```
```uscita
1 emergency
2 fever
3 checkup
```

## Queue and stack {#queue-and-stack}
The queue serves whoever arrived first, the stack whoever arrived last.

```esempio
// Puts the same numbers in a queue, waiting, and in a stack, pile: they come out in opposite order.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds queues.
#include <queue>
// Adds the stack.
#include <stack>

// The program begins here: main is the first function to run.
int main() {
    // In the queue the first one in is the first one out.
    std::queue<int> waiting;
    // In the stack the last one in is the first one out.
    std::stack<int> pile;
    // Adds 1, 2 and 3 to both.
    for (int n : {1, 2, 3}) { waiting.push(n); pile.push(n); }
    // Empties the queue: 1, 2, 3.
    for (; !waiting.empty(); waiting.pop()) std::cout << waiting.front() << " ";
    // A sign to separate.
    std::cout << "| ";
    // Empties the stack: 3, 2, 1.
    for (; !pile.empty(); pile.pop()) std::cout << pile.top() << " ";
    // Starts a new line.
    std::cout << "\n";
}
```
```uscita
1 2 3 | 3 2 1 
```

## Transforming and filtering {#transforming-and-filtering}
The views of C++20 describe the steps in order and compute only when the result is gone through.

```esempio
// Keeps the prices above 5 euros and applies a discount of 10 percent, without creating other lists.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds the operations on whole sequences.
#include <ranges>

// The program begins here: main is the first function to run.
int main() {
    // The initial prices.
    std::vector<double> prices{12.0, 7.5, 30.0, 4.2};
    // The sign | passes the sequence to the job that follows: filter keeps the prices greater than 5.
    for (double p : prices | std::views::filter([](double p) { return p > 5; })
                           // transform multiplies by 0.9 those that are left.
                           | std::views::transform([](double p) { return p * 0.9; }))
        // Writes every discounted price.
        std::cout << p << " ";
    // Starts a new line.
    std::cout << "\n";
}
```
```uscita
10.8 6.75 27 
```

## Repeatable random numbers {#repeatable-random-numbers}
The same seed gives the same sequence. For passwords and keys use the generator of the system instead.

```esempio
// Rolls a die ten thousand times and computes the average.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the commands that decide how numbers appear.
#include <iomanip>
// Adds the generators of random numbers.
#include <random>

// The program begins here: main is the first function to run.
int main() {
    // The generator of random numbers starts from 7: with the same start it always gives the same numbers.
    std::mt19937 generator(7);
    // Turns the numbers of the generator into rolls from 1 to 6, all equally likely.
    std::uniform_int_distribution<int> die(1, 6);
    // The sum of the rolls.
    int total = 0;
    // Rolls ten thousand times.
    for (int i = 0; i < 10000; ++i) total += die(generator);
    // Writes the average with one decimal: close to 3.5.
    std::cout << std::fixed << std::setprecision(1) << total / 10000.0 << "\n";
}
```
```uscita
3.5
```

## Searching a sorted vector {#searching-a-sorted-vector}
`lower_bound` finds in a few steps the first element not smaller than the one being looked for.

```esempio
// Searches a sorted list, halving each time the part to look at.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>

// The program begins here: main is the first function to run.
int main() {
    // A list already in order.
    std::vector<int> v{3, 8, 15, 21, 42};
    // lower_bound() finds the first element that is not smaller than 16.
    auto it = std::lower_bound(v.begin(), v.end(), 16);
    // Writes it with its position.
    std::cout << *it << " in position " << it - v.begin() << " "
              // binary_search() answers only whether the value is there.
              << std::boolalpha << std::binary_search(v.begin(), v.end(), 21) << "\n";
}
```
```uscita
21 in position 3 true
```

## All the permutations {#all-the-permutations}
`next_permutation` goes to the next arrangement and answers false after the last one.

```esempio
// Writes all the ways to arrange three letters.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>

// The program begins here: main is the first function to run.
int main() {
    // The letters, in the first alphabetical order.
    std::string s = "abc";
    // next_permutation() goes to the next arrangement and answers false when they are finished.
    do std::cout << s << " "; while (std::next_permutation(s.begin(), s.end()));
    // Starts a new line.
    std::cout << "\n";
}
```
```uscita
abc acb bac bca cab cba 
```

## Grouping {#grouping}
A map of vectors: every initial gathers its own words.

```esempio
// Groups some words by their initial.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds vector, a list that can grow.
#include <vector>
// Adds map, which links a value to every key.
#include <map>

// The program begins here: main is the first function to run.
int main() {
    // Links a list of words to every letter.
    std::map<char, std::vector<std::string>> groups;
    // Takes one word at a time and adds it to the list of its first letter.
    for (std::string word : {"sun", "moon", "star", "mill", "lane"}) groups[word[0]].push_back(word);
    // Goes through the groups in alphabetical order.
    for (const auto& [initial, words] : groups) {
        // Writes the initial.
        std::cout << initial << ":";
        // Writes the words of the group.
        for (const auto& word : words) std::cout << " " << word;
        // Starts a new line.
        std::cout << "\n";
    }
}
```
```uscita
l: lane
m: moon mill
s: sun star
```
