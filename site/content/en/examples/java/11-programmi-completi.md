---
titolo: Complete programs
obiettivo: Longer programs, from the problem to the result, with classes, collections and checks.
---

## The library {#the-library}
Books, readers and loans: every rule is in a single point of the program.

```esempio
// Manages the loans of a library: every reader can have two books, every book a single reader. The
// rules are inside the class Library, so nobody can get around them.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// The class that knows books and loans.
class Library {
    // The maximum number of loans per reader. final: it never changes.
    private static final int LIMIT = 2;
    // The titles owned and, for every book on loan, who has it. TreeSet and TreeMap keep them in alphabetical order.
    private final Set<String> titles = new TreeSet<>();
    // The name of the reader corresponds to every title on loan.
    private final Map<String, String> loans = new TreeMap<>();

    // The constructor receives the titles; the three points accept any number of texts.
    Library(String... initials) {
        // Adds all the titles received.
        titles.addAll(List.of(initials));
    }

    // Lends a book or throws an error that says which rule has been broken.
    void lend(String title, String reader) {
        // First rule: the book must exist. throw reports the error and ends the method.
        if (!titles.contains(title)) throw new IllegalArgumentException(title + " is not in the catalog");
        // containsKey() says whether the book is already among the loans.
        if (loans.containsKey(title)) throw new IllegalStateException(title + " is already on loan to " + loans.get(title));
        // frequency() counts how many times the reader appears among the loans.
        if (Collections.frequency(loans.values(), reader) >= LIMIT)
            // Third rule: the reader must not go over the maximum.
            throw new IllegalStateException(reader + " already has " + LIMIT + " books");
        // All the rules are respected: records the loan.
        loans.put(title, reader);
    }

    // Records a return: remove() gives null if the book was not on loan.
    void giveBack(String title) {
        // null means “no value”.
        if (loans.remove(title) == null) throw new IllegalStateException(title + " was not on loan");
    }

    // The books still on the shelves: a copy of the titles minus those on loan.
    Set<String> available() {
        // A copy of all the titles.
        Set<String> freeSeats = new TreeSet<>(titles);
        // Removes those on loan.
        freeSeats.removeAll(loans.keySet());
        // Returns what remains.
        return freeSeats;
    }
}

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Runs an action and writes how it went. Runnable is an action to run later.
    static void attempt(String description, Runnable action) {
        try {
            // Runs the action received.
            action.run();
            // We arrive here only if there were no errors.
            System.out.println("Done: " + description);
        // The vertical bar gathers two types of error with the same treatment.
        } catch (IllegalStateException | IllegalArgumentException error) {
            // Writes the rule that was broken.
            System.out.println("Refused: " + error.getMessage());
        }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Creates the library with four books.
        Library b = new Library("Decameron", "Flatland", "Ficciones", "Frankenstein");
        // () -> introduces an action without a name, to hand to the method attempt.
        attempt("Ada borrows Flatland", () -> b.lend("Flatland", "Ada"));
        // Refused: the book is already on loan.
        attempt("Alan borrows Flatland", () -> b.lend("Flatland", "Alan"));
        // Ada’s second book.
        attempt("Ada borrows Decameron", () -> b.lend("Decameron", "Ada"));
        // Refused: it would be the third.
        attempt("Ada borrows Ficciones", () -> b.lend("Ficciones", "Ada"));
        // A book comes back.
        attempt("Ada returns Flatland", () -> b.giveBack("Flatland"));
        // Refused: the title is not in the catalog.
        attempt("Alan borrows Odyssey", () -> b.lend("Odyssey", "Alan"));
        // Writes the books left on the shelves.
        System.out.println("Available: " + b.available());
    }
}
```
```uscita
Done: Ada borrows Flatland
Refused: Flatland is already on loan to Ada
Done: Ada borrows Decameron
Refused: Ada already has 2 books
Done: Ada returns Flatland
Refused: Odyssey is not in the catalog
Available: [Ficciones, Flatland, Frankenstein]
```

## The exact receipt {#the-exact-receipt}
Money is counted with BigDecimal: no cents lost along the way.

```esempio
// Prepares a receipt with discounts and change. The amounts use BigDecimal, which computes as we do by hand, in base ten.

// Makes exact decimal numbers and the rounding rules available.
import java.math.BigDecimal;
// The rounding rules.
import java.math.RoundingMode;
// Makes List available, the list.
import java.util.List;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // An entry: name, price, quantity, discount as a percentage. A record is a class made only of data.
    record Entry(String name, BigDecimal price, int quantity, int discount) {
        // The full price of the row.
        BigDecimal full() {
            // multiply() multiplies: for these numbers the sign * is not used.
            return price.multiply(BigDecimal.valueOf(quantity));
        }
        // The discount in euros: movePointLeft(2) divides by one hundred, setScale() rounds to cents.
        BigDecimal saving() {
            // HALF_UP rounds halves up, as is done with money.
            return full().multiply(BigDecimal.valueOf(discount)).movePointLeft(2).setScale(2, RoundingMode.HALF_UP);
        }
    }

    // Writes a row: the text on the left on 22 characters, the amount on the right on 8.
    static void row(String text, BigDecimal amount) {
        // %-22s aligns to the left on 22 characters, %8s to the right on 8, %n starts a new line.
        System.out.printf("%-22s%8s%n", text, amount.setScale(2, RoundingMode.HALF_UP));
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The prices are written between quotes: the number 0.1 would already be approximate.
        List<Entry> entries = List.of(
            new Entry("Notebook", new BigDecimal("1.90"), 4, 0),
            new Entry("Pen", new BigDecimal("0.85"), 3, 10),
            new Entry("Backpack", new BigDecimal("39.90"), 1, 25));
        // The total starts from zero.
        BigDecimal total = BigDecimal.ZERO;
        // Examines one entry at a time.
        for (Entry v : entries) {
            // Writes quantity, name and full price.
            row(v.quantity() + " x " + v.name(), v.full());
            // signum() is 0 when the discount is zero.
            if (v.saving().signum() > 0) row("  discount " + v.discount() + "%", v.saving().negate());
            // A BigDecimal does not change: add() creates a new one, which must be kept.
            total = total.add(v.full()).subtract(v.saving());
        }
        // repeat() repeats a text.
        System.out.println("-".repeat(30));
        // Writes the total.
        row("TOTAL", total);
        // The change from a 50 banknote.
        row("Change from 50", new BigDecimal("50").subtract(total));
    }
}
```
```uscita
4 x Notebook              7.60
3 x Pen                   2.55
  discount 10%           -0.26
1 x Backpack             39.90
  discount 25%           -9.98
------------------------------
TOTAL                    39.81
Change from 50           10.19
```

## A search engine {#a-search-engine}
First an index is prepared, then every search becomes almost immediate.

```esempio
// A minimal search engine: for every word it remembers in which pages it appears and how many times. A
// search adds up the scores of the requested words.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The index: word → (page → number of times).
    static final Map<String, Map<String, Integer>> index = new HashMap<>();

    // Divides a text into lowercase words. \\PL+ means one or more characters that are not letters.
    static List<String> words(String text) {
        // filter() keeps the words with more than two letters, toList() gathers them in a list.
        return Arrays.stream(text.toLowerCase().split("\\PL+")).filter(p -> p.length() > 2).toList();
    }

    // Adds a page to the index.
    static void add(String page, String text) {
        // Examines the words of the page.
        for (String word : words(text))
            // computeIfAbsent() creates the inner map the first time; merge() adds 1 to the count.
            index.computeIfAbsent(word, p -> new HashMap<>()).merge(page, 1, Integer::sum);
    }

    // Looks for some words and returns the pages, from the most suitable one.
    static List<String> search(String question) {
        // The points of every page.
        Map<String, Integer> points = new HashMap<>();
        // Examines the words being looked for.
        for (String word : words(question))
            // getOrDefault() gives an empty map if the word does not exist.
            index.getOrDefault(word, Map.of()).forEach((page, times) -> points.merge(page, times, Integer::sum));
        // Sorts first by score, from the highest, then by name.
        return points.keySet().stream()
            // The minus sign puts the high scores first.
            .sorted(Comparator.comparing((String page) -> -points.get(page)).thenComparing(p -> p))
            // Writes the score beside the name.
            .map(p -> p + " (" + points.get(p) + ")")
            // Gathers the result in a list.
            .toList();
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The first page.
        add("cpu.html", "The processor reads the instructions from memory and executes them.");
        // The second one, in which the word memory appears three times.
        add("memory.html", "The memory keeps data and instructions. The cache memory is fast, the main memory is large.");
        // The third one.
        add("network.html", "The network connects computers and carries data.");
        // How many different words the index knows.
        System.out.println("Words in the index: " + index.size());
        // Three searches; the last one finds nothing and gives an empty list.
        for (String question : List.of("memory cache", "data and instructions", "printer"))
            // Writes the question and the pages found.
            System.out.println(question + " -> " + search(question));
    }
}
```
```uscita
Words in the index: 19
memory cache -> [memory.html (4), cpu.html (1)]
data and instructions -> [memory.html (3), cpu.html (2), network.html (2)]
printer -> []
```

## The result of an exam {#the-result-of-an-exam}
Grouping, counting, sorting: a whole register processed with streams.

```file nome="exam.csv"
Ada;computing;29
Alan;computing;17
Grace;physics;30
Linus;physics;22
Barbara;computing;25
Edsger;physics;absent
Donald;computing;30
```

```esempio
// Reads the grades of an exam from a file, discards the rows without a grade and prepares the summary by course.

// Makes reading files available.
import java.io.*;
// Makes the collections available: lists, maps, sets.
import java.util.*;
// Makes streams available, which process sequences of values.
import java.util.stream.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // A trial of the exam: three pieces of data.
    record Trial(String name, String course, int grade) {
        // A trial is passed with at least 18.
        boolean isPassed() { return grade >= 18; }
    }

    // Turns a row into a Trial, or into nothing if the grade is not a number.
    static Optional<Trial> read(String row) {
        // Divides the row at every semicolon.
        String[] parts = row.split(";");
        // \\d{1,2} means one or two digits.
        if (parts.length != 3 || !parts[2].matches("\\d{1,2}")) return Optional.empty();
        // Builds the trial; parseInt() turns the text into a number.
        return Optional.of(new Trial(parts[0], parts[1], Integer.parseInt(parts[2])));
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) throws IOException {
        // The listing of the tests, which will be filled shortly.
        List<Trial> tests;
        // The file opened between parentheses is closed by itself at the end of the block.
        try (BufferedReader file = new BufferedReader(new FileReader("exam.csv"))) {
            // lines() gives one row at a time; flatMap() with Optional::stream drops those without a grade.
            tests = file.lines().map(Main::read).flatMap(Optional::stream).toList();
        }
        // The row with “absent” has been discarded.
        System.out.println("Valid tests: " + tests.size());

        // Divides the tests by course. TreeMap puts the courses in alphabetical order.
        Map<String, List<Trial>> byCourse = tests.stream()
            // groupingBy() receives three instructions: the course as key, a sorted map, a listing for every course.
            .collect(Collectors.groupingBy(Trial::course, TreeMap::new, Collectors.toList()));
        // Repeats for every course, with its listing.
        byCourse.forEach((course, listing) -> {
            // count() counts the tests passed, average() computes the average of their grades.
            long passed = listing.stream().filter(Trial::isPassed).count();
            double mean = listing.stream().filter(Trial::isPassed).mapToInt(Trial::grade).average().orElse(0);
            System.out.println(course + ": passed " + passed + " out of " + listing.size() + ", average " + mean);
        });

        // The highest grades: sorts, keeps the first three, joins the names in a single text.
        String best = tests.stream()
            // reversed() puts the high grades in front; for equal grades the name decides.
            .sorted(Comparator.comparingInt(Trial::grade).reversed().thenComparing(Trial::name))
            // joining() joins the texts with a comma.
            .limit(3).map(p -> p.name() + " " + p.grade()).collect(Collectors.joining(", "));
        // Writes the result.
        System.out.println("Highest grades: " + best);
    }
}
```
```uscita
Valid tests: 6
computing: passed 3 out of 4, average 28.0
physics: passed 2 out of 2, average 26.0
Highest grades: Donald 30, Grace 30, Ada 29
```

## Four in a row {#four-in-a-row}
Two players, a grid, four directions to check.

```esempio
// A game of four in a row: the players take turns choosing a column and the token falls to the bottom.
// Whoever lines up four tokens wins.

// Makes Scanner available, which reads from the keyboard.
import java.util.Scanner;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The size of the grid.
    static final int ROWS = 5, COLUMNS = 7;
    // A table of characters, one per square.
    static final char[][] grid = new char[ROWS][COLUMNS];

    // Drops a token: looks from the bottom for the first free square. Returns the row, or −1 if the column is full.
    static int decrease(int column, char token) {
        // Starts from the lowest row and goes up.
        for (int r = ROWS - 1; r >= 0; r--)
            // The point marks a free square.
            if (grid[r][column] == '.') {
                // The token stops here.
                grid[r][column] = token;
                // Returns the row reached.
                return r;
            }
        // No free square in the column.
        return -1;
    }

    // Counts the equal tokens starting from a square and going in one direction.
    static int equal(int r, int c, int stepR, int stepC) {
        // The initial token, to compare with the others.
        char token = grid[r][c];
        // The count starts from zero.
        int howMany = 0;
        // Stops at the edge or at the first different token.
        for (r += stepR, c += stepC; r >= 0 && r < ROWS && c >= 0 && c < COLUMNS && grid[r][c] == token; r += stepR, c += stepC)
            // Another equal token.
            howMany++;
        // Returns the count.
        return howMany;
    }

    // Checks the last token in the four directions: horizontal, vertical, two diagonals.
    static boolean wins(int r, int c) {
        // Every direction is a pair: how many rows and how many columns to move by.
        int[][] directions = {{0, 1}, {1, 0}, {1, 1}, {1, -1}};
        // Tries one direction at a time.
        for (int[] d : directions)
            // Adds the tokens on one side and on the other, plus the one just placed.
            if (1 + equal(r, c, d[0], d[1]) + equal(r, c, -d[0], -d[1]) >= 4) return true;
        // No direction reaches four.
        return false;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Fills the grid with points, which mark the empty squares.
        for (char[] row : grid) java.util.Arrays.fill(row, '.');
        // Prepares reading from the keyboard.
        Scanner keyboard = new Scanner(System.in);
        // The player with the O tokens begins.
        char token = 'O';
        // A game lasts at most as many moves as there are squares.
        for (int moves = 0; moves < ROWS * COLUMNS;) {
            // Asks for a column.
            System.out.print("Column for " + token + " (1-7): ");
            // hasNextInt() avoids an error when there is no number to read.
            if (!keyboard.hasNextInt()) { System.out.println("game interrupted"); return; }
            // The player counts from 1, the array from 0.
            int column = keyboard.nextInt() - 1;
            // Starts a new line after the answer.
            System.out.println();
            // A column outside the grid counts as a full column.
            int row = column < 0 || column >= COLUMNS ? -1 : decrease(column, token);
            // Impossible move: it is still the same player’s turn.
            if (row < 0) { System.out.println("Invalid column"); continue; }
            // The move is valid: counts it.
            moves++;
            // Checks whether the last token completes a row.
            if (wins(row, column)) {
                // Shows the final grid and closes.
                for (char[] r : grid) System.out.println(new String(r));
                // Announces the winner.
                System.out.println("The winner is " + token + " in " + moves + " moves");
                // Ends the program.
                return;
            }
            // Passes the turn.
            token = token == 'O' ? 'X' : 'O';
        }
        // The grid is full and nobody has won.
        System.out.println("Draw");
    }
}
```
```ingresso
4
4
5
9
5
6
6
7
```
```uscita
Column for O (1-7):
Column for X (1-7):
Column for O (1-7):
Column for X (1-7):
Invalid column
Column for X (1-7):
Column for O (1-7):
Column for X (1-7):
Column for O (1-7):
.......
.......
.......
...XXX.
...OOOO
The winner is O in 7 moves
```

## The traffic in an office {#the-traffic-in-an-office}
An event simulation: time jumps from one fact to the next.

```esempio
// Simulates an office with two clerks: every event happens at a precise time and can generate others.
// A priority queue always gives the nearest event in time.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The two types of event.
    enum Kind { GOAL, HALT }
    // An event has a time, a type and a person; compareTo decides who comes first.
    record Event(int now, Kind kind, String who) implements Comparable<Event> {
        // Gives a negative number, zero or a positive one, depending on who comes first.
        public int compareTo(Event other) {
            // At the same time departures come before arrivals: a place becomes free before it is requested.
            return now != other.now ? Integer.compare(now, other.now) : other.kind.compareTo(kind);
        }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The queue that keeps the events in order of time.
        PriorityQueue<Event> events = new PriorityQueue<>();
        // The minutes needed for every person.
        Map<String, Integer> duration = Map.of("Ada", 8, "Alan", 5, "Grace", 6, "Linus", 2);
        // The arrivals already known.
        events.add(new Event(0, Kind.GOAL, "Ada"));
        // Alan arrives after one minute.
        events.add(new Event(1, Kind.GOAL, "Alan"));
        // Grace arrives at the third minute.
        events.add(new Event(3, Kind.GOAL, "Grace"));
        // Linus at the fourth.
        events.add(new Event(4, Kind.GOAL, "Linus"));

        // Who is waiting and how many clerks are free.
        Deque<String> hall = new ArrayDeque<>();
        // The free clerks.
        int freeClerks = 2;
        // Goes on as long as something still has to happen.
        while (!events.isEmpty()) {
            // poll() removes the nearest event.
            Event e = events.poll();
            // Is it an arrival or the end of a service?
            if (e.kind() == Kind.GOAL) {
                // Tells the arrival.
                System.out.println(e.now() + " min: arrival of " + e.who());
                // The person goes to the end of the line.
                hall.addLast(e.who());
            } else {
                // Tells the departure.
                System.out.println(e.now() + " min: departure of " + e.who());
                // A clerk is free again.
                freeClerks++;
            }
            // As long as there is a free clerk and someone in the hall, a service begins.
            while (freeClerks > 0 && !hall.isEmpty()) {
                // Calls the first person in line.
                String who = hall.removeFirst();
                // A clerk is busy.
                freeClerks--;
                // The beginning of a service already decides when it will end: it is a new event.
                events.add(new Event(e.now() + duration.get(who), Kind.HALT, who));
                // Tells the beginning of the service.
                System.out.println("       service for " + who);
            }
        }
    }
}
```
```uscita
0 min: arrival of Ada
       service for Ada
1 min: arrival of Alan
       service for Alan
3 min: arrival of Grace
4 min: arrival of Linus
6 min: departure of Alan
       service for Grace
8 min: departure of Ada
       service for Linus
10 min: departure of Linus
12 min: departure of Grace
```

## Differentiating an expression {#differentiating-an-expression}
An expression is a tree: every node can compute itself and find its own derivative.

```esempio
// Represents expressions with x, computes them and finds their derivative by following the rules of
// calculus. It is the way symbolic computation programs work.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // An expression can only be one of the four types listed: sealed guarantees it.
    sealed interface Expression permits Number, X, Sum, Product {}
    // A number, the variable, the sum and the product of two expressions.
    record Number(double value) implements Expression {}
    // The variable needs no data.
    record X() implements Expression {}
    // A sum keeps its two terms.
    record Sum(Expression a, Expression b) implements Expression {}
    // A product keeps its two factors.
    record Product(Expression a, Expression b) implements Expression {}

    // The value of the expression for a given value x of the variable. switch recognizes the type and extracts its parts.
    static double compute(Expression e, double x) {
        // Chooses the case according to the type of the expression.
        return switch (e) {
            // A number is equal to itself.
            case Number(double value) -> value;
            // The variable is equal to x.
            case X() -> x;
            // Computes the two terms and adds them: the method calls itself again.
            case Sum(Expression a, Expression b) -> compute(a, x) + compute(b, x);
            // Computes the two factors and multiplies them.
            case Product(Expression a, Expression b) -> compute(a, x) * compute(b, x);
        };
    }

    // The rules of differentiation, one per type.
    static Expression derive(Expression e) {
        // Here too one case for every type.
        return switch (e) {
            // The derivative of a number is 0, that of x is 1.
            case Number n -> new Number(0);
            // The derivative of the variable.
            case X x -> new Number(1);
            // The derivative of a sum is the sum of the derivatives.
            case Sum(Expression a, Expression b) -> simplify(new Sum(derive(a), derive(b)));
            // For the product: the derivative of the first times the second, plus the first times the derivative of the second.
            case Product(Expression a, Expression b) ->
                // The two parts are simplified before being added.
                simplify(new Sum(simplify(new Product(derive(a), b)), simplify(new Product(a, derive(b)))));
        };
    }

    // Recognizes a precise number.
    static boolean isNumber(Expression e, double n) {
        // instanceof checks the type and names the object.
        return e instanceof Number m && m.value() == n;
    }

    // Removes sums with zero and products with zero or one.
    static Expression simplify(Expression e) {
        // If one term is zero the other one remains.
        if (e instanceof Sum(Expression a, Expression b)) return isNumber(a, 0) ? b : isNumber(b, 0) ? a : e;
        // The case of the product.
        if (e instanceof Product(Expression a, Expression b)) {
            // Multiplying by zero gives zero.
            if (isNumber(a, 0) || isNumber(b, 0)) return new Number(0);
            // Multiplying by one changes nothing.
            return isNumber(a, 1) ? b : isNumber(b, 1) ? a : e;
        }
        // In the other cases the expression stays as it is.
        return e;
    }

    // Writes the expression as in mathematics.
    static String write(Expression e) {
        // One case for every type.
        return switch (e) {
            // Integers are written without decimals.
            case Number(double v) -> v == (long) v ? String.valueOf((long) v) : String.valueOf(v);
            // The variable is written x.
            case X() -> "x";
            // A sum goes between parentheses.
            case Sum(Expression a, Expression b) -> "(" + write(a) + " + " + write(b) + ")";
            // The point at mid-height marks the product.
            case Product(Expression a, Expression b) -> write(a) + "·" + write(b);
        };
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Builds 3·x·x + 5·x + 2, from the inside out.
        Expression x = new X();
        // The sum of 3·x·x with the rest.
        Expression f = new Sum(new Product(new Number(3), new Product(x, x)),
                                  new Sum(new Product(new Number(5), x), new Number(2)));
        // Finds the derivative.
        Expression derivative = derive(f);
        // Writes the function.
        System.out.println("f(x)  = " + write(f));
        // Writes its derivative.
        System.out.println("f'(x) = " + write(derivative));
        // Compares it with a numerical estimate: the change over a very small segment.
        double h = 1e-6;
        // The difference between two close points, divided by their distance.
        double estimate = (compute(f, 2 + h) - compute(f, 2 - h)) / (2 * h);
        // The two values match: the rule is applied well.
        System.out.println("f'(2) = " + compute(derivative, 2) + ", numerical estimate " + Math.round(estimate * 1000) / 1000.0);
    }
}
```
```uscita
f(x)  = (3·x·x + (5·x + 2))
f'(x) = (3·(x + x) + 5)
f'(2) = 17.0, numerical estimate 17.0
```

## A shared account {#a-shared-account}
Two activities use the same data: without an agreement the result is wrong.

```esempio
// Two threads deposit money in the same account. Without protection some deposits are lost. The
// program shows the problem and the solution.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The piece of data used by both threads.
    static int balance = 0;
    // An object used as a key: whoever holds it can enter, the others wait.
    static final Object key = new Object();

    // A deposit in three steps: it reads, computes, writes.
    static void deposit() {
        // First step: reads the balance.
        int read = balance;
        // A pause of one millisecond: meanwhile the other thread can read the same value.
        try { Thread.sleep(1); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        // Second and third step: adds one and writes. A deposit made in the meantime is wiped out.
        balance = read + 1;
    }

    // Starts two threads that run the same action and waits for both to finish.
    static int together(Runnable action) throws InterruptedException {
        // Every trial starts again from zero.
        balance = 0;
        // Prepares two threads with the same action.
        Thread first = new Thread(action), second = new Thread(action);
        // start() sets it in motion.
        first.start();
        // Now the two work during the same period.
        second.start();
        // join() waits for the end of the thread.
        first.join();
        // Waits for the second one too.
        second.join();
        // The balance at the end.
        return balance;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) throws InterruptedException {
        // Twenty deposits for each one, without protection.
        int lost = together(() -> { for (int i = 0; i < 20; i++) deposit(); });
        // Two times twenty deposits should give 40.
        System.out.println("Without protection is the balance right? " + (lost == 40));
        // synchronized lets one thread in at a time: the three steps become a single action.
        int guarded = together(() -> { for (int i = 0; i < 20; i++) synchronized (key) { deposit(); } });
        // Now the count is exact.
        System.out.println("With the protection the balance is " + guarded);
    }
}
```
```uscita
Without protection is the balance right? false
With the protection the balance is 40
```
