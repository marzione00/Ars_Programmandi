---
titolo: Algorithms
obiettivo: Searching, sorting, exploring: the classic procedures written in full.
---

## Binary search {#binary-search}
Every comparison eliminates half of the remaining values.

```esempio
// Looks for a number among one hundred thousand sorted numbers, halving at every step the part to look at.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The count of the steps.
    static int steps = 0;
    // Receives the sorted array and the value to look for.
    static int search(int[] v, int target) {
        // The area to examine goes from the first to the last position.
        int low = 0, high = v.length - 1;
        // Goes on as long as the area is not empty.
        while (low <= high) {
            // Counts a step.
            steps++;
            // Finds the position in the middle.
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

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Prepares one hundred thousand places.
        int[] even = new int[100_000];
        // Fills them with the even numbers, already in order.
        for (int i = 0; i < even.length; i++) even[i] = 2 * i;
        // A few steps are enough.
        System.out.println(search(even, 77_778) + " in " + steps + " steps");
    }
}
```
```uscita
38889 in 12 steps
```

## Bubble sort {#bubble-sort}
Neighbors that are out of place are swapped until a whole pass finds nothing to swap.

```esempio
// Puts a list in order by swapping the neighbors that are out of place, until there are none left.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The numbers to sort.
        int[] v = {5, 1, 4, 2, 8};
        // Remembers whether there were any swaps in the last pass.
        boolean swaps = true;
        // Goes on as long as there are some.
        while (swaps) {
            // Assumes that this pass will not need any.
            swaps = false;
            // Compares every element with the next one.
            for (int i = 0; i + 1 < v.length; i++)
                // Are they in the wrong order?
                if (v[i] > v[i + 1]) {
                    // Sets the first one aside.
                    int t = v[i];
                    // Copies the second one in place of the first.
                    v[i] = v[i + 1];
                    // Puts the first one in place of the second.
                    v[i + 1] = t;
                    // Remembers that there has been a swap.
                    swaps = true;
                }
            // Writes the list after every pass.
            System.out.println(Arrays.toString(v));
        }
    }
}
```
```uscita
[1, 4, 2, 5, 8]
[1, 2, 4, 5, 8]
[1, 2, 4, 5, 8]
```

## Merge sort {#merge-sort}
The two halves are sorted, then merged by taking the smaller one each time.

```esempio
// Puts a list in order by dividing it in half, sorting the two parts and merging them.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Returns a new array.
    static int[] sortItems(int[] v) {
        // With fewer than two elements it is already in order.
        if (v.length < 2) return v;
        // Sorts the first half by calling itself.
        int[] a = sortItems(Arrays.copyOfRange(v, 0, v.length / 2));
        // Sorts the second half.
        int[] b = sortItems(Arrays.copyOfRange(v, v.length / 2, v.length));
        // Prepares the space for the result.
        int[] united = new int[v.length];
        // i, j and k are the positions in the first half, in the second and in the result.
        for (int i = 0, j = 0, k = 0; k < united.length; k++)
            // Takes the smaller between the first elements not used yet of the two halves.
            united[k] = j == b.length || i < a.length && a[i] <= b[j] ? a[i++] : b[j++];
        // Returns the sorted array.
        return united;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Sorts seven numbers.
        System.out.println(Arrays.toString(sortItems(new int[] {38, 27, 43, 3, 9, 82, 10})));
    }
}
```
```uscita
[3, 9, 10, 27, 38, 43, 82]
```

## Sieve of Eratosthenes {#sieve-of-eratosthenes}
The multiples of every prime are crossed out; what is left is prime.

```esempio
// Finds the prime numbers up to 60 by crossing out the multiples of every prime found.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The limit.
        int limit = 60;
        // A true or false for every number; at the beginning none is marked as composite.
        boolean[] composite = new boolean[limit + 1];
        // Goes through the numbers from 2 on.
        for (int n = 2; n <= limit; n++) {
            // If it has already been crossed out goes to the next one.
            if (composite[n]) continue;
            // Otherwise it is prime: writes it.
            System.out.print(n + " ");
            // Crosses out its multiples, starting from n times n.
            for (int m = n * n; m <= limit; m += n) composite[m] = true;
        }
        // Starts a new line.
        System.out.println();
    }
}
```
```uscita
2 3 5 7 11 13 17 19 23 29 31 37 41 43 47 53 59 
```

## Balanced parentheses {#balanced-parentheses}
A stack remembers the open parentheses, openBrackets, in the right order.

```esempio
// Checks that every parenthesis opened in a text is closed, and in the right order.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives the text and answers true or false.
    static boolean balanced(String text) {
        // A stack with the closing signs it expects.
        Deque<Character> openBrackets = new ArrayDeque<>();
        // Looks at one character at a time.
        for (char c : text.toCharArray()) {
            // indexOf() gives the position of the character among the opening signs, or −1 if it is not one of them.
            int kind = "([{".indexOf(c);
            // For every opening sign puts the corresponding closing one on the stack.
            if (kind >= 0) openBrackets.push(")]}".charAt(kind));
            // A closing sign must be the expected one, otherwise the text is wrong.
            else if (")]}".indexOf(c) >= 0 && (openBrackets.isEmpty() || openBrackets.pop() != c)) return false;
        }
        // At the end no closing sign must be missing.
        return openBrackets.isEmpty();
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A correct text and a wrong one.
        System.out.println(balanced("f(a[2], {x})") + " " + balanced("f(a[2)]"));
    }
}
```
```uscita
true false
```

## Maze {#maze}
The breadth-first visit finds the shortest path.

```esempio
// Finds the shortest way out of a maze by exploring the nearest squares first and then the distant ones.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The grid: S is the start, E the exit, # a wall.
        String[] grid = {"S.#.", "..#.", "#...", "#.#E"};
        // For every square the distance plus 1; 0 means “never seen”.
        int[][] distance = new int[4][4];
        // The queue of the squares to explore.
        Deque<int[]> queue = new ArrayDeque<>();
        // Begins from the start, row 0 and column 0.
        queue.add(new int[] {0, 0});
        // Marks it as seen.
        distance[0][0] = 1;
        // The four moves: down, up, right, left.
        int[][] moves = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        // As long as there are squares to explore.
        while (!queue.isEmpty()) {
            // Takes the first one in the queue.
            int[] here = queue.remove();
            // If it is the exit writes the distance.
            if (grid[here[0]].charAt(here[1]) == 'E') System.out.println("exit in " + (distance[here[0]][here[1]] - 1) + " steps");
            // Tries the four moves.
            for (int[] m : moves) {
                // Computes the neighboring square.
                int r = here[0] + m[0], c = here[1] + m[1];
                // Skips those outside the grid, the walls and those already seen.
                if (r < 0 || r > 3 || c < 0 || c > 3 || grid[r].charAt(c) == '#' || distance[r][c] > 0) continue;
                // The neighboring one is one step further.
                distance[r][c] = distance[here[0]][here[1]] + 1;
                // Puts it in the queue.
                queue.add(new int[] {r, c});
            }
        }
    }
}
```
```uscita
exit in 6 steps
```

## Fibonacci with memory {#fibonacci-with-memory}
The map keeps the values already computed: each one is computed only once.

```esempio
// Computes the Fibonacci numbers remembering those already found, so that each one is computed only once.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Links the result already computed to every position.
    static Map<Integer, Long> remembered = new HashMap<>();
    // Receives the position.
    static long fib(int n) {
        // The first two values are 0 and 1.
        if (n < 2) return n;
        // Looks for the result among the remembered ones.
        Long known = remembered.get(n);
        // If it is there returns it at once.
        if (known != null) return known;
        // Otherwise adds the two previous ones.
        long value = fib(n - 1) + fib(n - 2);
        // Keeps the result.
        remembered.put(n, value);
        // Returns it.
        return value;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Asks for the number in position 80.
        System.out.println(fib(80));
    }
}
```
```uscita
23416728348467685
```

## Eight queens {#eight-queens}
One row is tried at a time, going back when no column is free.

```esempio
// Counts in how many ways six queens can be placed on a chessboard of six rows without threatening one another.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // columns remembers where the queens already placed are; row is the one to fill.
    static int queens(int[] columns, int row) {
        // All the rows are full: it has found a solution.
        if (row == columns.length) return 1;
        // The count of the solutions.
        int foundWords = 0;
        // Gives a name to the loop that follows.
        test:
        // Tries every column.
        for (int c = 0; c < columns.length; c++) {
            // Checks the queens of the previous rows.
            for (int r = 0; r < row; r++)
                // Same column or same diagonal: goes to the next column of the outer loop.
                if (columns[r] == c || Math.abs(columns[r] - c) == row - r) continue test;
            // Places the queen.
            columns[row] = c;
            // Fills the following rows and adds the solutions found.
            foundWords += queens(columns, row + 1);
        }
        // Returns the total.
        return foundWords;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Begins from the first row with six empty places.
        System.out.println(queens(new int[6], 0) + " solutions on 6 rows");
    }
}
```
```uscita
4 solutions on 6 rows
```

## Search tree {#search-tree}
The smaller values go to the left, the others to the right: the visit returns them in order.

```esempio
// Builds a tree in which the smaller values are on the left and the others on the right: visiting it, they come out in order.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Describes a node of the tree.
    static class Node {
        // The value.
        int value;
        // The two branches, empty until they are needed.
        Node left, right;
        // The constructor keeps the value.
        Node(int value) { this.value = value; }
    }
    // Adds a value under a node and returns the node.
    static Node insert(Node node, int value) {
        // If the place is empty creates the node there.
        if (node == null) return new Node(value);
        // A smaller value goes to the left.
        if (value < node.value) node.left = insert(node.left, value);
        // The others to the right.
        else node.right = insert(node.right, value);
        // The node stays in its place.
        return node;
    }
    // Visits the tree starting from a node.
    static void visit(Node node) {
        // An empty branch: goes back.
        if (node == null) return;
        // First the left branch, with the smaller values.
        visit(node.left);
        // Then the value of this node.
        System.out.print(node.value + " ");
        // Finally the right branch.
        visit(node.right);
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The tree starts empty.
        Node root = null;
        // Inserts six numbers in no particular order.
        for (int n : new int[] {50, 30, 70, 20, 40, 60}) root = insert(root, n);
        // Writes them: they come out in increasing order.
        visit(root);
        // Starts a new line.
        System.out.println();
    }
}
```
```uscita
20 30 40 50 60 70 
```
