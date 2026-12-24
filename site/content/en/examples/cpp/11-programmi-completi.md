---
titolo: Complete programs
obiettivo: Longer programs, from the problem to the result, with functions, classes and collections.
---

## The secret number {#the-secret-number}
The computer guesses the number the player is thinking of, and it needs very few questions.

```esempio
// The player thinks of a number from 1 to 100; the program guesses it by halving the interval each
// time. The answers to the questions are: + if the number is larger, - if it is smaller, = if it is
// the one.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The number is between low and high, ends included.
    int low = 1, high = 100, questions = 0;
    // Goes on as long as at least one possibility is left.
    while (low <= high) {
        // Proposes the number in the middle: any answer eliminates half of the cases.
        int test = (low + high) / 2;
        // Counts the question.
        ++questions;
        // Writes the proposal and waits for a sign.
        std::cout << "Is it " << test << "? ";
        // char contains a single character.
        char answer;
        // If there is nothing left to read the program ends.
        if (!(std::cin >> answer)) return 0;
        // Starts a new line after the answer.
        std::cout << '\n';
        // Checks whether the answer is the equals sign.
        if (answer == '=') {
            // Guessed: writes the count and leaves.
            std::cout << "Found with " << questions << " questions\n";
            // Leaves main: the program ends.
            return 0;
        }
        // Larger: discards the low half. Smaller: discards the high half.
        if (answer == '+') low = test + 1;
        // Any other answer counts as “smaller”.
        else high = test - 1;
    }
    // No number satisfies all the answers: one was wrong.
    std::cout << "The answers contradict each other\n";
}
```
```ingresso
+
-
+
+
=
```
```uscita
Is it 50?
Is it 75?
Is it 62?
Is it 68?
Is it 71?
Found with 5 questions
```

## A number of sixty-five digits {#a-number-of-sixty-five-digits}
int and long long have a limit: to go beyond it, one digit is kept in each cell, as by hand.

```esempio
// Computes the factorial of 50, too large for any integer type of the language. The number is kept as
// a list of digits and multiplied the way it is done on paper.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>

// Multiplies a very long number by a small one. The sign & makes the function work on the original.
void multiply(std::vector<int>& digits, int factor) {
    // The carry, as in multiplication on paper.
    int carry = 0;
    // The digits are in reverse order: the first one is that of the units.
    for (int& digit : digits) {
        // The partial product plus what comes from the previous digit.
        int product = digit * factor + carry;
        // The digit of the units stays, the rest moves on.
        digit = product % 10;
        // The other digits of the product.
        carry = product / 10;
    }
    // The final carry can have several digits: each one makes the number longer.
    while (carry > 0) {
        // The last digit of the carry becomes a new digit of the number.
        digits.push_back(carry % 10);
        // Removes the digit just used.
        carry /= 10;
    }
}

// The program begins here: main is the first function to run.
int main() {
    // The initial number is 1, a single digit.
    std::vector<int> digits{1};
    // Multiplies by 2, by 3, and so on up to 50.
    for (int n = 2; n <= 50; ++n) {
        // Multiplies the number by n.
        multiply(digits, n);
        // Shows how much it grows, every ten steps.
        if (n % 10 == 0) std::cout << n << "! has " << digits.size() << " digits\n";
    }
    // Writes the number from the most important digit: rbegin() and rend() go through the list backwards.
    std::cout << "50! = ";
    // The asterisk takes the digit pointed to by c.
    for (auto c = digits.rbegin(); c != digits.rend(); ++c) std::cout << *c;
    // Starts a new line.
    std::cout << '\n';
}
```
```uscita
10! has 7 digits
20! has 19 digits
30! has 33 digits
40! has 48 digits
50! has 65 digits
50! = 30414093201713378043612608166064768844377641568960512000000000000
```

## A stack calculator {#a-stack-calculator}
In 3 4 + 2 * no parentheses are needed: every operation uses the last two results.

```esempio
// Computes expressions in postfix notation, in which the sign follows the numbers: 3 4 + is 7. It is
// the way many virtual machines work.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the streams that read and write inside a text.
#include <sstream>
// Adds the ready-made error types.
#include <stdexcept>
// Adds string, the type of texts.
#include <string>
// Adds vector, a list that can grow.
#include <vector>

// Returns the value of an expression, or throws an error.
double compute(const std::string& text) {
    // The stack of the waiting values.
    std::vector<double> stack;
    // Takes the last value from the stack. [&] makes it possible to use stack inside the function.
    auto withdraw = [&] {
        // An empty stack means that a number is missing.
        if (stack.empty()) throw std::runtime_error("a number is missing");
        // back() is the last value.
        double value = stack.back();
        // Removes it from the stack.
        stack.pop_back();
        // Hands it over.
        return value;
    };
    // Reads the text one word at a time.
    std::istringstream words(text);
    // The loop ends when there are no more words.
    for (std::string word; words >> word;) {
        // A sign is one character long and is one of the four expected.
        if (word.size() == 1 && std::string("+-*/").find(word) != std::string::npos) {
            // The second operand is the one that arrived last.
            double b = withdraw(), a = withdraw();
            // Chooses the operation and puts the result on the stack.
            switch (word[0]) {
                // The sum; break leaves the switch.
                case '+': stack.push_back(a + b); break;
                // The difference: a arrived first.
                case '-': stack.push_back(a - b); break;
                // The product.
                case '*': stack.push_back(a * b); break;
                // Dividing by zero has no result: reports it.
                default: if (b == 0) throw std::runtime_error("division by zero"); stack.push_back(a / b);
            }
        } else {
            // Everything else must be a number: stod() converts it and says how many characters it has read.
            std::size_t read_values = 0;
            // The converted value.
            double value = 0;
            // If the text does not begin with a number, stod() throws an error: it is changed into a clearer one.
            try { value = std::stod(word, &read_values); } catch (const std::exception&) { read_values = 0; }
            // If some characters are left over, the word was not a number.
            if (read_values != word.size()) throw std::runtime_error("I do not understand " + word);
            // Puts the number on the stack.
            stack.push_back(value);
        }
    }
    // At the end a single value must be left: the result.
    double result = withdraw();
    // If other values are left, some sign was missing.
    if (!stack.empty()) throw std::runtime_error("too many numbers");
    // Hands over the result.
    return result;
}

// The program begins here: main is the first function to run.
int main() {
    // Tries five expressions, three of them wrong.
    for (std::string text : {"3 4 + 2 *", "10 2 8 * + 3 -", "5 +", "1 0 /", "2 two +"}) {
        // Writes the expression.
        std::cout << text << "  ->  ";
        // catch receives the error and writes its message; the loop goes on.
        try { std::cout << compute(text) << '\n'; }
        // what() is the message contained in the error.
        catch (const std::runtime_error& error) { std::cout << "error: " << error.what() << '\n'; }
    }
}
```
```uscita
3 4 + 2 *  ->  14
10 2 8 * + 3 -  ->  23
5 +  ->  error: a number is missing
1 0 /  ->  error: division by zero
2 two +  ->  error: I do not understand two
```

## Solving a system of equations {#solving-a-system-of-equations}
Three equations, three unknowns: Gauss’s method reduces them one at a time.

```esempio
// Solves a system of three equations with three unknowns.
// 2x +  y -  z =  8
// -3x -  y + 2z = -11
// -2x +  y + 2z = -3

// Adds the mathematical functions, such as the square root.
#include <cmath>
// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds pair and the tools to move values.
#include <utility>
// Adds vector, a list that can grow.
#include <vector>

// The program begins here: main is the first function to run.
int main() {
    // One row per equation: the coefficients of x, y, z and the known term.
    std::vector<std::vector<double>> m{{2, 1, -1, 8}, {-3, -1, 2, -11}, {-2, 1, 2, -3}};
    // How many equations there are.
    const int n = 3;
    // Eliminates one unknown at a time from the rows below.
    for (int c = 0; c < n; ++c) {
        // Chooses the row with the largest coefficient: dividing by small numbers enlarges the errors.
        int choice = c;
        // Examines the rows below.
        for (int r = c + 1; r < n; ++r)
            // abs() removes the sign: the size is what counts.
            if (std::abs(m[r][c]) > std::abs(m[choice][c])) choice = r;
        // Swaps the two rows.
        std::swap(m[c], m[choice]);
        // If the coefficient is almost zero there is no single solution.
        if (std::abs(m[c][c]) < 1e-12) { std::cout << "No single solution\n"; return 0; }
        // Subtracts the chosen row from the others, by the amount that cancels the unknown.
        for (int r = c + 1; r < n; ++r) {
            // How much the row must be multiplied by before subtracting it.
            double factor = m[r][c] / m[c][c];
            // Subtracts the whole row, known term included.
            for (int k = c; k <= n; ++k) m[r][k] -= factor * m[c][k];
        }
    }
    // Now the last row has a single unknown: go back up from the bottom.
    std::vector<double> solution(n);
    // From the last row to the first.
    for (int r = n - 1; r >= 0; --r) {
        // Starts from the known term and takes away what depends on the unknowns already found.
        double value = m[r][n];
        // Takes away the contribution of every unknown already known.
        for (int k = r + 1; k < n; ++k) value -= m[r][k] * solution[k];
        // Divides by the coefficient that is left.
        solution[r] = value / m[r][r];
    }
    // Calculations with decimals leave small residues: round() shows the value rounded to six decimals.
    for (int i = 0; i < n; ++i)
        // "xyz"[i] takes the letter in position i.
        std::cout << "xyz"[i] << " = " << std::round(solution[i] * 1e6) / 1e6 << '\n';
}
```
```uscita
x = 2
y = 3
z = -1
```

## Life on a grid {#life-on-a-grid}
Every square looks at its eight neighbors: two rules give birth to a figure that walks.

```esempio
// Conway’s game of life: a live square stays alive with two or three live neighbors, an empty square
// turns on with exactly three.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds vector, a list that can grow.
#include <vector>

// A shorter name for the type of the grid: one text per row.
using Grid = std::vector<std::string>;

// Counts the neighbors of a square that are on.
int neighbors(const Grid& g, int r, int c) {
    // The count starts from zero.
    int how_many = 0;
    // The rows and the columns are at most 1 away.
    for (int i = r - 1; i <= r + 1; ++i)
        // For every row, three columns.
        for (int j = c - 1; j <= c + 1; ++j)
            // Excludes the square itself and what is outside the grid.
            if ((i != r || j != c) && i >= 0 && j >= 0 && i < (int)g.size() && j < (int)g[0].size() && g[i][j] == '#')
                // It has found a neighbor that is on.
                ++how_many;
    // Returns the count.
    return how_many;
}

// Computes the next generation in a new grid, because the rules look at the old one.
Grid advance(const Grid& g) {
    // A copy of the grid.
    Grid new_one = g;
    // Goes through the rows…
    for (int r = 0; r < (int)g.size(); ++r)
        // … and the squares of every row.
        for (int c = 0; c < (int)g[r].size(); ++c) {
            // How many neighbors of this square are on.
            int v = neighbors(g, r, c);
            // The two rules in a single expression.
            new_one[r][c] = v == 3 || (v == 2 && g[r][c] == '#') ? '#' : '.';
        }
    // Returns the new grid.
    return new_one;
}

// The program begins here: main is the first function to run.
int main() {
    // The glider: five squares on at the top left.
    Grid g{".#......", "..#.....", "###.....", "........", "........", "........"};
    // Shows five generations.
    for (int t = 0; t <= 4; ++t) {
        // Writes the title.
        std::cout << "Generation " << t << '\n';
        // Writes the grid, one row at a time.
        for (const auto& row : g) std::cout << row << '\n';
        // Goes to the next generation.
        g = advance(g);
    }
    // After four generations the figure is the same, shifted by one square diagonally.
}
```
```uscita
Generation 0
.#......
..#.....
###.....
........
........
........
Generation 1
........
#.#.....
.##.....
.#......
........
........
Generation 2
........
..#.....
#.#.....
.##.....
........
........
Generation 3
........
.#......
..##....
.##.....
........
........
Generation 4
........
..#.....
...#....
.###....
........
........
```

## The shortest road {#the-shortest-road}
A map of roads as a graph and a queue that always gives the nearest city.

```esempio
// Finds the shortest path between two cities with Dijkstra’s method.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds map, which links a value to every key.
#include <map>
// Adds queues.
#include <queue>
// Adds string, the type of texts.
#include <string>
// Adds vector, a list that can grow.
#include <vector>

// A road toward a city, with its kilometers.
struct Road { std::string direction; int km; };

// The program begins here: main is the first function to run.
int main() {
    // For every city the list of the roads that leave from it.
    std::map<std::string, std::vector<Road>> grid;
    // Adds a road in both directions.
    auto connect = [&](const std::string& a, const std::string& b, int km) {
        // From a one can go to b…
        grid[a].push_back({b, km});
        // … and from b one can go back to a.
        grid[b].push_back({a, km});
    };
    // The distances are approximate.
    connect("Milan", "Turin", 143); connect("Milan", "Bologna", 216);
    // The roads of Genova.
    connect("Turin", "Genova", 170); connect("Genova", "Florence", 230);
    // The roads of Florence.
    connect("Bologna", "Florence", 105); connect("Florence", "Rome", 275);

    // Where we start and where we want to arrive.
    const std::string origin = "Turin", destination = "Rome";
    // The best distance found so far and the city it is reached from.
    std::map<std::string, int> distance{{origin, 0}};
    // It will be used to rebuild the path.
    std::map<std::string, std::string> came_from;
    // The queue contains pairs of kilometers and cities; greater puts the smallest in front.
    using Entry = std::pair<int, std::string>;
    // The three types between angle brackets: what it contains, where it keeps it, how it sorts it.
    std::priority_queue<Entry, std::vector<Entry>, std::greater<>> waiting;
    // The first entry: zero kilometers to the origin.
    waiting.push({0, origin});
    // Goes on as long as there is a city to examine.
    while (!waiting.empty()) {
        // Takes the city that can be reached with the fewest kilometers.
        auto [km, city] = waiting.top();
        // Removes it from the queue.
        waiting.pop();
        // An entry surpassed by a better one is skipped.
        if (km > distance[city]) continue;
        // At the destination the distance is final.
        if (city == destination) break;
        // Tries all the roads that start from here.
        for (const auto& road : grid[city]) {
            // The total kilometers passing through here.
            int new_one = km + road.km;
            // Updates if the city is new or if passing through here makes the road shorter.
            if (!distance.contains(road.direction) || new_one < distance[road.direction]) {
                // Keeps the better distance.
                distance[road.direction] = new_one;
                // Remembers where it was reached from.
                came_from[road.direction] = city;
                // The city will have to be examined.
                waiting.push({new_one, road.direction});
            }
        }
    }
    // Rebuilds the path from the destination to the origin, adding every stage in front.
    std::string path = destination;
    // Starts from the destination and stops at the origin.
    for (std::string here = destination; here != origin;) {
        // Goes to the previous city.
        here = came_from[here];
        // Writes it in front of the others.
        path = here + " - " + path;
    }
    // Writes path and distance.
    std::cout << path << '\n' << distance[destination] << " km\n";
}
```
```uscita
Turin - Genova - Florence - Rome
675 km
```

## The vending machine {#the-vending-machine}
A state machine: the same action has different effects depending on the moment.

```esempio
// Simulates a dispenser of drinks that can be in two states: waiting, or with some credit. Describing
// a device through its states avoids unexpected behavior.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds map, which links a value to every key.
#include <map>
// Adds string, the type of texts.
#include <string>

// The two possible states; enum class names each one.
enum class State { wait, credit };

// The class puts together the data of the dispenser and what it can do.
class Dispenser {
    // The state and the credit, in cents: whoever uses the class cannot touch them.
    State state = State::wait;
    // The money inserted and not yet spent.
    int credit = 0;
    // For every drink the price and the pieces left.
    struct Entry { int price; int pieces; };
    // The initial content of the dispenser.
    std::map<std::string, Entry> drinks{{"water", {60, 2}}, {"coffee", {90, 1}}};

public:
    // A coin increases the credit and changes the state.
    void coin(int cents) {
        // Adds the coin.
        credit += cents;
        // Now there is some credit.
        state = State::credit;
        // Shows it.
        std::cout << "Credit " << credit << '\n';
    }
    // A choice has an effect only if there is some credit.
    void choose(const std::string& name) {
        // return ends the function at once.
        if (state == State::wait) { std::cout << "Insert a coin\n"; return; }
        // find() looks for the drink; end() means that it does not exist.
        auto found = drinks.find(name);
        // The drink does not exist: says so and ends.
        if (found == drinks.end()) { std::cout << name << ": not available\n"; return; }
        // A reference to the entry, to be able to change it.
        Entry& entry = found->second;
        // The drink is sold out.
        if (entry.pieces == 0) { std::cout << name << ": sold out\n"; return; }
        // The credit is not enough: says how much is missing.
        if (credit < entry.price) { std::cout << "Missing " << entry.price - credit << '\n'; return; }
        // All is well: delivers, takes off the price and gives the change.
        --entry.pieces;
        // The credit decreases by the price.
        credit -= entry.price;
        // Delivers the drink.
        std::cout << "Here you are: " << name << '\n';
        // Gives back what is left over.
        remainder();
    }
    // Gives back the credit and goes back to waiting.
    void remainder() {
        // Writes the change only if there is some.
        if (credit > 0) std::cout << "Change " << credit << '\n';
        // The credit goes back to zero.
        credit = 0;
        // Goes back to waiting for a coin.
        state = State::wait;
    }
};

// The program begins here: main is the first function to run.
int main() {
    // Creates the dispenser.
    Dispenser d;
    // Without credit the choice has no effect.
    d.choose("coffee");
    // The credit is not enough, then it is.
    d.coin(50);
    // Fifty cents are not enough for a coffee.
    d.choose("coffee");
    // Adds another coin.
    d.coin(50);
    // Now the credit is enough.
    d.choose("coffee");
    // The coffee is sold out: the credit stays and something else can be chosen.
    d.coin(100);
    // There is no more coffee.
    d.choose("coffee");
    // There is water.
    d.choose("water");
}
```
```uscita
Insert a coin
Credit 50
Missing 40
Credit 100
Here you are: coffee
Change 10
Credit 100
coffee: sold out
Here you are: water
Change 40
```

## The words of a text {#the-words-of-a-text}
An index like the one at the back of books: for every word, the lines where it appears.

```file nome="text.txt"
The processor reads the instructions from memory.
The memory contains the data and the instructions.
The processor writes the results into memory.
```

```esempio
// Reads a text from a file and prepares the index of the words at least five letters long.

// Adds the functions that recognize letters and digits.
#include <cctype>
// Adds reading and writing files.
#include <fstream>
// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds map, which links a value to every key.
#include <map>
// Adds set, a sorted set without duplicates.
#include <set>
// Adds the streams that read and write inside a text.
#include <sstream>
// Adds string, the type of texts.
#include <string>

// Keeps only the letters and makes them lowercase.
std::string clean(const std::string& word) {
    // The cleaned word, empty at the beginning.
    std::string cleaned;
    // unsigned char is the type that these functions require to work without surprises.
    for (unsigned char c : word)
        // Adds the letter, made lowercase.
        if (std::isalpha(c)) cleaned += (char)std::tolower(c);
    // Returns the result.
    return cleaned;
}

// The program begins here: main is the first function to run.
int main() {
    // Opens the file to read it.
    std::ifstream file("text.txt");
    // A file that does not open must be reported at once; 1 tells the system that something did not work.
    if (!file) { std::cerr << "text.txt does not open\n"; return 1; }
    // map keeps the words in alphabetical order, set keeps the line numbers without repetitions.
    std::map<std::string, std::set<int>> index;
    // The number of the line.
    int number = 0;
    // Reads one line at a time and counts it.
    for (std::string row; std::getline(file, row);) {
        // One more line.
        ++number;
        // Divides the line into words.
        std::istringstream words(row);
        // Takes one word at a time.
        for (std::string word; words >> word;) {
            // Cleans it.
            word = clean(word);
            // Short words are almost always articles and prepositions.
            if (word.size() >= 5) index[word].insert(number);
        }
    }
    // Every entry of the index is a pair: the word and its lines.
    for (const auto& [word, rows] : index) {
        // Writes the word.
        std::cout << word << ':';
        // Writes the numbers of the lines.
        for (int r : rows) std::cout << ' ' << r;
        // Starts a new line.
        std::cout << '\n';
    }
}
```
```uscita
contains: 2
instructions: 1 2
memory: 1 2 3
processor: 1 3
reads: 1
results: 3
writes: 3
```
