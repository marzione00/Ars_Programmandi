---
titolo: Algorithms
obiettivo: Searching, sorting, exploring: the classic procedures written in full.
---

## Binary search {#binary-search}
Every comparison eliminates half of the remaining values. `low + (high - low) / 2` prevents the sum from going over the maximum of an integer.

```esempio
// Looks for a number among a million sorted numbers, halving at every step the part to look at.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>

// Receives the list, the value to look for and a counter that it can change.
int search(const std::vector<int>& v, int target, int& steps) {
    // The area to examine goes from the first to the last position.
    int low = 0, high = static_cast<int>(v.size()) - 1;
    // Goes on as long as the area is not empty.
    while (low <= high) {
        // Counts a step.
        ++steps;
        // Finds the position in the middle; written this way the sum cannot go over the maximum of integers.
        int center = low + (high - low) / 2;
        // Found: returns the position.
        if (v[center] == target) return center;
        // If the element is smaller, searches in the right half.
        if (v[center] < target) low = center + 1;
        // Otherwise in the left half.
        else high = center - 1;
    }
    // The value is not there.
    return -1;
}

// The program begins here: main is the first function to run.
int main() {
    // Prepares a million places.
    std::vector<int> even(1000000);
    // Fills them with the even numbers, already in order.
    for (std::size_t i = 0; i < even.size(); ++i) even[i] = 2 * static_cast<int>(i);
    // The counter starts from zero.
    int steps = 0;
    // About twenty steps are enough.
    std::cout << search(even, 777778, steps) << " in " << steps << " steps\n";
}
```
```uscita
388889 in 20 steps
```

## Selection sort {#selection-sort}
At every iteration the smallest of the remaining ones goes to its own place.

```esempio
// Puts a list in order: each time it looks for the smallest among those left and brings it to the front.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds pair and the tools to move values.
#include <utility>

// The program begins here: main is the first function to run.
int main() {
    // The numbers to sort.
    std::vector<int> v{29, 10, 14, 37, 13};
    // i is the place to fill, starting from the first one.
    for (std::size_t i = 0; i + 1 < v.size(); ++i) {
        // Assumes that the smallest is the one found there.
        std::size_t smallest = i;
        // Looks at all those that follow.
        for (std::size_t j = i + 1; j < v.size(); ++j)
            // If it finds a smaller one remembers its position.
            if (v[j] < v[smallest]) smallest = j;
        // swap() swaps the two values.
        std::swap(v[i], v[smallest]);
        // Writes the list after every step.
        for (int n : v) std::cout << n << " ";
        // Starts a new line.
        std::cout << "\n";
    }
}
```
```uscita
10 29 14 37 13 
10 13 14 37 29 
10 13 14 37 29 
10 13 14 29 37 
```

## Quicksort {#quicksort}
The partition brings the smaller values to the left of the pivot, then the two parts are sorted in the same way.

```esempio
// Puts a list in order by choosing a value, the pivot, and separating the smaller ones from the larger ones.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds pair and the tools to move values.
#include <utility>

// Receives the list and the part to sort, from position start to position a.
void quicksort(std::vector<int>& v, int start, int a) {
    // A part with fewer than two elements is already in order.
    if (start >= a) return;
    // The pivot is the last value; edge marks where the smaller ones end.
    int pivot = v[a], edge = start;
    // Goes through the other values.
    for (int i = start; i < a; ++i)
        // Moves those smaller than the pivot before the edge.
        if (v[i] < pivot) std::swap(v[i], v[edge++]);
    // Puts the pivot in its final place.
    std::swap(v[edge], v[a]);
    // Sorts the left part in the same way.
    quicksort(v, start, edge - 1);
    // Sorts the right part.
    quicksort(v, edge + 1, a);
}

// The program begins here: main is the first function to run.
int main() {
    // The numbers to sort.
    std::vector<int> v{33, 4, 15, 8, 42, 8, 1};
    // Asks for the whole list to be sorted.
    quicksort(v, 0, static_cast<int>(v.size()) - 1);
    // Writes it.
    for (int n : v) std::cout << n << " ";
    // Starts a new line.
    std::cout << "\n";
}
```
```uscita
1 4 8 8 15 33 42 
```

## Greatest common divisor {#greatest-common-divisor}
Euclid’s algorithm, checked with the function of the library.

```esempio
// Finds the greatest common divisor of two numbers with Euclid’s method.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the calculations on whole sequences, such as the sum.
#include <numeric>

// Receives the two numbers.
int gcd_of(int a, int b) {
    // Goes on as long as the second one is different from zero.
    while (b != 0) {
        // Computes the remainder of the division.
        int remainder = a % b;
        // The first number becomes the second.
        a = b;
        // The second becomes the remainder.
        b = remainder;
    }
    // When the remainder is zero, the first one is the result.
    return a;
}

// The program begins here: main is the first function to run.
int main() {
    // Compares the result with gcd(), the ready-made function.
    std::cout << gcd_of(1071, 462) << " " << std::gcd(1071, 462) << "\n";
}
```
```uscita
21 21
```

## Sieve of Eratosthenes {#sieve-of-eratosthenes}
A vector of trues and falses for every number; the multiples of the primes are crossed out.

```esempio
// Counts the prime numbers up to one hundred thousand by crossing out the multiples of every prime found.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>

// The program begins here: main is the first function to run.
int main() {
    // The limit; const says that it will not change.
    const int limit = 100000;
    // A true or false for every number: at the beginning they are all candidates.
    std::vector<bool> first(limit + 1, true);
    // 0 and 1 are not prime.
    first[0] = first[1] = false;
    // Tries the numbers up to the square root of the limit.
    for (int n = 2; n * n <= limit; ++n)
        // If n has not been crossed out, it is prime.
        if (first[n])
            // Crosses out its multiples, starting from n times n.
            for (int m = n * n; m <= limit; m += n) first[m] = false;
    // count() counts how many are still true.
    std::cout << std::count(first.begin(), first.end(), true) << " prime numbers up to " << limit << "\n";
}
```
```uscita
9592 prime numbers up to 100000
```

## Balanced parentheses {#balanced-parentheses}
A stack remembers the open parentheses, open_brackets, in the right order.

```esempio
// Checks that every parenthesis opened in a text is closed, and in the right order.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds the stack.
#include <stack>

// Receives the text and answers true or false.
bool balanced(const std::string& text) {
    // A stack with the parentheses still open.
    std::stack<char> open_brackets;
    // Looks at one character at a time.
    for (char c : text) {
        // A parenthesis that opens goes on top of the stack.
        if (c == '(' || c == '[' || c == '{') open_brackets.push(c);
        // One that closes must be checked.
        else if (c == ')' || c == ']' || c == '}') {
            // Finds the opening that corresponds to it.
            char wait = c == ')' ? '(' : c == ']' ? '[' : '{';
            // If the last one opened is another one, or there is none, the text is wrong.
            if (open_brackets.empty() || open_brackets.top() != wait) return false;
            // It matches: removes it from the stack.
            open_brackets.pop();
        }
    }
    // At the end nothing must be left open.
    return open_brackets.empty();
}

// The program begins here: main is the first function to run.
int main() {
    // A correct text and a wrong one.
    std::cout << std::boolalpha << balanced("f(a[2], {x})") << " " << balanced("f(a[2)]") << "\n";
}
```
```uscita
true false
```

## Maze {#maze}
The breadth-first visit finds the shortest path; the queue, waiting, contains the squares to examine.

```esempio
// Finds the shortest way out of a maze by exploring the nearest squares first and then the distant ones.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds vector, a list that can grow.
#include <vector>
// Adds queues.
#include <queue>
// Adds pair and the tools to move values.
#include <utility>

// The program begins here: main is the first function to run.
int main() {
    // The grid: S is the start, E the exit, # a wall.
    std::vector<std::string> grid{"S.#.", "..#.", "#...", "#.#E"};
    // For every square the distance from the start; −1 means “never seen”.
    std::vector<std::vector<int>> distance(4, std::vector<int>(4, -1));
    // The queue of the squares to explore, each with row and column.
    std::queue<std::pair<int, int>> waiting;
    // Begins from the start.
    waiting.push({0, 0});
    // Which is at distance zero.
    distance[0][0] = 0;
    // As long as there are squares to explore.
    while (!waiting.empty()) {
        // Looks at the first one in the queue.
        auto [r, c] = waiting.front();
        // Removes it.
        waiting.pop();
        // If it is the exit writes the distance.
        if (grid[r][c] == 'E') std::cout << "exit in " << distance[r][c] << " steps\n";
        // Tries the four directions: down, up, right, left.
        for (auto [dr, dc] : {std::pair{1, 0}, {-1, 0}, {0, 1}, {0, -1}}) {
            // Computes the neighboring square.
            int nr = r + dr, nc = c + dc;
            // continue skips the squares outside the grid, the walls and those already seen.
            if (nr < 0 || nr > 3 || nc < 0 || nc > 3 || grid[nr][nc] == '#' || distance[nr][nc] >= 0) continue;
            // The neighboring one is one step further.
            distance[nr][nc] = distance[r][c] + 1;
            // Puts it in the queue.
            waiting.push({nr, nc});
        }
    }
}
```
```uscita
exit in 6 steps
```

## Knapsack {#knapsack}
Dynamic programming: for every capacity the best value found so far is kept.

```esempio
// Chooses which objects to put in a 7 kilo knapsack to carry the highest value.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>

// Every object has a weight and a value.
struct Item { int weight, value; };

// The program begins here: main is the first function to run.
int main() {
    // The objects available.
    std::vector<Item> objects{{1, 1}, {3, 4}, {4, 5}, {5, 7}};
    // best[c] is the highest value that can be carried with c kilos; it starts from zero.
    std::vector<int> best(8, 0);
    // Considers one object at a time.
    for (auto [weight, value] : objects)
        // Goes through the capacities from the largest, so that every object is used only once.
        for (int capacity = 7; capacity >= weight; --capacity)
            // Chooses whether it is better to leave it or take it, adding its value to that of the space left.
            best[capacity] = std::max(best[capacity], best[capacity - weight] + value);
    // Writes the result for 7 kilos.
    std::cout << "maximum value with 7 kg: " << best[7] << "\n";
}
```
```uscita
maximum value with 7 kg: 9
```

## Eight queens {#eight-queens}
One row is tried at a time, going back when no column is free.

```esempio
// Counts in how many ways eight queens can be placed on a chessboard without threatening one another.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds the mathematical functions, such as the square root.
#include <cmath>

// row is the one to fill; columns remembers where the queens already placed are.
int queens(int n, int row, std::vector<int>& columns) {
    // All the rows are full: it has found a solution.
    if (row == n) return 1;
    // The count of the solutions.
    int found = 0;
    // Tries every column.
    for (int c = 0; c < n; ++c) {
        // Assumes that the square is free.
        bool free_one = true;
        // Checks the queens of the previous rows.
        for (int r = 0; r < row; ++r)
            // The square is threatened if the column is the same or the diagonal is the same.
            if (columns[r] == c || std::abs(columns[r] - c) == row - r) free_one = false;
        // If it is threatened goes to the next column.
        if (!free_one) continue;
        // Places the queen.
        columns[row] = c;
        // Fills the following rows and adds the solutions found.
        found += queens(n, row + 1, columns);
    }
    // Returns the total.
    return found;
}

// The program begins here: main is the first function to run.
int main() {
    // Eight places, one per row.
    std::vector<int> columns(8);
    // Begins from the first row.
    std::cout << queens(8, 0, columns) << " solutions\n";
}
```
```uscita
92 solutions
```

## Square root by bisection {#square-root-by-bisection}
The interval that contains the solution is halved until it is small enough.

```esempio
// Computes the square root of 2 by halving several times the interval that contains it.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the commands that decide how numbers appear.
#include <iomanip>

// The program begins here: main is the first function to run.
int main() {
    // The root is between 1 and 2.
    double low = 1, high = 2;
    // The count of the steps.
    int steps = 0;
    // Goes on as long as the interval is wider than one ten-billionth.
    while (high - low > 1e-10) {
        // Takes the middle point.
        double center = (low + high) / 2;
        // If its square is less than 2 it becomes the new low end, otherwise the high one.
        (center * center < 2 ? low : high) = center;
        // Counts a step.
        ++steps;
    }
    // Writes the result with ten digits.
    std::cout << std::setprecision(10) << low << " in " << steps << " steps\n";
}
```
```uscita
1.414213562 in 34 steps
```
