---
titolo: Decisions and loops
obiettivo: Choosing, repeating, stopping.
---

## From the grade to the verdict {#from-the-grade-to-the-verdict}
The first true condition counts.

```esempio
// Turns a grade into a verdict in words.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // A method that receives a number and returns a text, String. static makes it possible to use it without creating objects.
    static String verdict(double grade) {
        // If the grade is at least 9 it returns excellent and the method ends here.
        if (grade >= 9) return "excellent";
        // Otherwise, if it is at least 7.
        if (grade >= 7) return "good";
        // Otherwise, if it is at least 6.
        if (grade >= 6) return "sufficient";
        // In all the other cases.
        return "to be repeated";
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Takes the four grades one at a time and writes the verdict of each.
        for (double grade : new double[] {10, 7.5, 6, 4}) System.out.println(grade + " " + verdict(grade));
    }
}
```
```uscita
10.0 excellent
7.5 good
6.0 sufficient
4.0 to be repeated
```

## Choosing with switch {#choosing-with-switch}
The form with the arrow returns a value and does not go on into the next case.

```esempio
// Says how many days a month has from its number.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Tries three months.
        for (int month : new int[] {2, 4, 7}) {
            // switch compares the number with the cases and gives a value, which ends up in days.
            int days = switch (month) {
                // Four months have 30.
                case 4, 6, 9, 11 -> 30;
                // February has 28.
                case 2 -> 28;
                // default holds for all the others.
                default -> 31;
            };
            // Writes the result.
            System.out.println("month " + month + ": " + days + " days");
        }
    }
}
```
```uscita
month 2: 28 days
month 4: 30 days
month 7: 31 days
```

## Multiplication table {#multiplication-table}
The inner loop completes a row for every iteration of the outer one.

```esempio
// Writes the multiplication table of the numbers from 1 to 5.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The outer loop chooses the row: it starts from 1, repeats as long as it does not go beyond 5, increases by 1 each time.
        for (int row = 1; row <= 5; row++) {
            // The inner loop goes through the columns; %4d writes every product on four places.
            for (int column = 1; column <= 5; column++) System.out.print(String.format("%4d", row * column));
            // When the row is finished it starts a new line.
            System.out.println();
        }
    }
}
```
```uscita
   1   2   3   4   5
   2   4   6   8  10
   3   6   9  12  15
   4   8  12  16  20
   5  10  15  20  25
```

## Average of the input values {#average-of-the-input-values}
`hasNextDouble` answers false when the data are finished.

```esempio
// Reads numbers as long as there are some and computes their average.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Scanner reads from the keyboard.
        Scanner inputLine = new Scanner(System.in).useLocale(Locale.ROOT);
        // The sum starts from zero.
        double total = 0;
        // The count of the numbers read.
        int howMany = 0;
        // Goes on as long as there is another number to read.
        while (inputLine.hasNextDouble()) {
            // Reads the number and adds it to the total.
            total += inputLine.nextDouble();
            // Counts one more number.
            howMany++;
        }
        // Writes how many there are and the average.
        System.out.println(howMany + " values, average " + total / howMany);
    }
}
```
```ingresso
12
13
14.5
```
```uscita
3 values, average 13.166666666666666
```

## Collatz conjecture {#collatz-conjecture}
A `long` prevents the intermediate values from going over the maximum.

```esempio
// Follows the rule of Collatz: if a number is even it halves it, if it is odd it triples it and adds 1, until it reaches 1.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The starting number and the highest value met; long is a large integer.
        long n = 27, largest = n;
        // The count of the steps.
        int steps = 0;
        // != means “different from”: it goes on as long as n is not 1.
        while (n != 1) {
            // The question before the ? decides: if n is even the value is n / 2, otherwise 3 * n + 1.
            n = n % 2 == 0 ? n / 2 : 3 * n + 1;
            // Keeps the larger of the two.
            largest = Math.max(largest, n);
            // Counts one more step.
            steps++;
        }
        // Writes the result.
        System.out.println(steps + " steps, highest value " + largest);
    }
}
```
```uscita
111 steps, highest value 9232
```

## Prime numbers {#prime-numbers}
It is enough to look for divisors up to the square root.

```esempio
// Finds the prime numbers between 90 and 110.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // boolean is the type that contains true or false: the method answers whether n is prime.
    static boolean first(int n) {
        // Numbers below 2 are not prime.
        if (n < 2) return false;
        // Tries the divisors as long as d times d does not go beyond n: going further is useless.
        for (int d = 2; d * d <= n; d++)
            // If the division has no remainder, n has a divisor and the answer is false.
            if (n % d == 0) return false;
        // No divisor found: it is prime.
        return true;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Goes through all the numbers from 90 to 110.
        for (int n = 90; n <= 110; n++)
            // Writes only those for which the method answers true.
            if (first(n)) System.out.print(n + " ");
        // At the end starts a new line.
        System.out.println();
    }
}
```
```uscita
97 101 103 107 109 
```

## Leaving two loops {#leaving-two-loops}
A label allows `break` to stop the outer loop too.

```esempio
// Looks for a number in a table and, as soon as it finds it, leaves two loops at once.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A table is an array of rows: here three rows of three numbers.
        int[][] table = {{4, 9, 2}, {3, 5, 7}, {8, 1, 6}};
        // Gives the name search to the loop that follows.
        search:
        // Goes through the rows, counted from 0.
        for (int r = 0; r < 3; r++)
            // Inside every row goes through the columns.
            for (int c = 0; c < 3; c++)
                // Checks whether the element is 7.
                if (table[r][c] == 7) {
                    // Writes where it is.
                    System.out.println("found in row " + r + ", column " + c);
                    // break with the name closes the outer loop too.
                    break search;
                }
    }
}
```
```uscita
found in row 1, column 2
```

## Digits of a number {#digits-of-a-number}
The remainder of the division by ten is the last digit.

```esempio
// Adds the digits of a number.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The sum starts from zero.
        int total = 0;
        // The remainder of the division by 10 is the last digit; dividing by 10 removes it. Goes on until nothing is left.
        for (int remainder = 90210; remainder > 0; remainder /= 10) total += remainder % 10;
        // Writes the sum.
        System.out.println("sum of the digits " + total);
    }
}
```
```uscita
sum of the digits 12
```
