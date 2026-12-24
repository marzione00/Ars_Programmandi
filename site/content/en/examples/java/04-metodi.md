---
titolo: Methods
obiettivo: Arguments, overloading, recursion and generic types.
---

## Arguments are copied {#arguments-are-copied}
The method receives a copy: of the number, or of the reference to the array.

```esempio
// Shows what a method can change of what it receives.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives a number and an array. void means that it returns nothing.
    static void modify(int n, int[] v) {
        // Changes its own copy of the number.
        n = 100;
        // Changes an element of the array, which is that of the caller.
        v[0] = n;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A number.
        int n = 1;
        // An array with one element.
        int[] v = {1};
        // Calls the method with both.
        modify(n, v);
        // The number has stayed 1, the element of the array has become 100.
        System.out.println(n + " " + v[0]);
    }
}
```
```uscita
1 100
```

## Same name, different arguments {#same-name-different-arguments}
The compiler chooses the method suitable for the types.

```esempio
// Three methods with the same name: the compiler chooses the one suitable for the type of the data.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The one for integers.
    static String describe(int n) { return "integer " + n; }
    // The one for numbers with decimals.
    static String describe(double x) { return "real " + x; }
    // The one for texts.
    static String describe(String t) { return "text of " + t.length() + " characters"; }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Three calls with three different types.
        System.out.println(describe(7) + ", " + describe(2.5) + ", " + describe("hello"));
    }
}
```
```uscita
integer 7, real 2.5, text of 5 characters
```

## Variable number of arguments {#variable-number-of-arguments}
The values arrive as an array.

```esempio
// Computes the average of as many numbers as you like.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The three points accept any number of values, gathered in an array.
    static double average(double... values) {
        // The sum starts from zero.
        double total = 0;
        // Adds every value.
        for (double x : values) total += x;
        // Without values gives 0, otherwise the sum divided by how many there are.
        return values.length == 0 ? 0 : total / values.length;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // One call with three values and one with none.
        System.out.println(average(12, 13, 14.5) + " " + average());
    }
}
```
```uscita
13.166666666666666 0.0
```

## Factorial {#factorial}
The method calls itself on a smaller number.

```esempio
// Computes the factorial, the product of the numbers from 1 to n, with a method that calls itself.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives n and returns a long, a large integer.
    static long factorial(int n) {
        // When n is 1 or less it gives 1; otherwise it multiplies n by the factorial of the previous number.
        return n <= 1 ? 1 : n * factorial(n - 1);
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Computes it for 0, 5 and 10.
        for (int n = 0; n <= 10; n += 5) System.out.println(n + "! = " + factorial(n));
    }
}
```
```uscita
0! = 1
5! = 120
10! = 3628800
```

## Tower of Hanoi {#tower-of-hanoi}
To move n disks, move n−1 of them, then the largest one, then the n−1 again.

```esempio
// Solves the game of the Tower of Hanoi: moving a stack of disks from one peg to another, one at a time, never putting a disk on a smaller one.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The count of the moves, visible to all the methods.
    static int moves = 0;
    // Receives the number of disks and the three pegs: start, end, support, called temp.
    static void hanoi(int n, char start, char end, char temp) {
        // Without disks there is nothing to do.
        if (n == 0) return;
        // Moves all the disks except the largest one to the support peg, temp, by calling itself.
        hanoi(n - 1, start, temp, end);
        // Moves the largest disk and writes it.
        System.out.print(n + ":" + start + end + " ");
        // Counts a move.
        moves++;
        // Puts the other disks back on top of it.
        hanoi(n - 1, temp, end, start);
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Solves the game with three disks.
        hanoi(3, 'A', 'C', 'B');
        // Writes the total.
        System.out.println("\n" + moves + " moves");
    }
}
```
```uscita
1:AC 2:AB 1:CB 3:AC 1:BA 2:BC 1:AC
7 moves
```

## Generic methods {#generic-methods}
`T` is any type, as long as its values can be compared.

```esempio
// Finds the largest value in a list of any type that can be compared.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // T stands for the type of the elements; extends Comparable asks that they can be compared.
    static <T extends Comparable<T>> T largest(List<T> values) {
        // Assumes that the largest is the first.
        T best = values.get(0);
        // compareTo() gives a positive number when v is larger: in that case it keeps it.
        for (T v : values) if (v.compareTo(best) > 0) best = v;
        // Returns the best one.
        return best;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Uses it with some numbers and with some texts, compared in alphabetical order.
        System.out.println(largest(List.of(3, 8, 5)) + " " + largest(List.of("lane", "river", "mill")));
    }
}
```
```uscita
8 river
```

## Greatest common divisor {#greatest-common-divisor}
Euclid’s algorithm in recursive form.

```esempio
// Finds the greatest common divisor of two numbers with Euclid’s method.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives the two numbers.
    static int gcd(int a, int b) {
        // If the second one is zero the result is the first; otherwise it tries again with the second and the remainder of the division.
        return b == 0 ? a : gcd(b, a % b);
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Computes it for 1071 and 462.
        System.out.println(gcd(1071, 462));
    }
}
```
```uscita
21
```
