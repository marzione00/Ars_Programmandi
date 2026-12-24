---
titolo: Errors and files
obiettivo: Exceptions, checks, reading and writing files.
---

## Handling an error {#handling-an-error}
Catch only the exception that you know how to deal with.

```esempio
// Turns texts into numbers without stopping when it is not possible.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Returns an Integer, which unlike int can also be missing.
    static Integer number(String text) {
        try {
            // Tries to convert; trim() removes the spaces around.
            return Integer.parseInt(text.trim());
        // If the text is not a number we arrive here.
        } catch (NumberFormatException error) {
            // null means “no value”.
            return null;
        }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Tries three texts; \" writes a quotation mark inside a text.
        for (String text : List.of("42", "forty", " 7 ")) System.out.println("\"" + text + "\" → " + number(text));
    }
}
```
```uscita
"42" → 42
"forty" → null
" 7 " → 7
```

## finally {#finally}
The block `finally` runs in any case, also when there is an error.

```esempio
// Shows in which order the parts of an error check run.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives the two numbers.
    static void divide(int a, int b) {
        try {
            // Tries the division.
            System.out.println("result " + a / b);
        // If the divisor is zero we arrive here.
        } catch (ArithmeticException error) {
            // Writes the reason.
            System.out.println("division by zero");
        // finally runs in any case.
        } finally {
            // Writes that the calculation is over.
            System.out.println("end of the calculation");
        }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A division that is possible.
        divide(10, 4);
        // A division by zero.
        divide(1, 0);
    }
}
```
```uscita
result 2
end of the calculation
division by zero
end of the calculation
```

## An exception of your own {#an-exception-of-your-own}
The class names the problem and carries the useful data with it.

```esempio
// Creates an error type of its own, which carries the missing amount with it.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // extends Exception says that it is a type of error.
    static class InsufficientBalance extends Exception {
        // The extra piece of data: how much is missing.
        final int missing;
        // The constructor receives it.
        InsufficientBalance(int missing) {
            // super prepares the message.
            super("missing " + missing + " euros");
            // Keeps the number.
            this.missing = missing;
        }
    }
    // throws warns that this method can report the error.
    static int pay(int balance, int amount) throws InsufficientBalance {
        // If there is not enough money it reports it with the difference.
        if (amount > balance) throw new InsufficientBalance(amount - balance);
        // Otherwise returns what is left.
        return balance - amount;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        try {
            // A payment that is possible.
            System.out.println(pay(50, 35));
            // A payment that is too high.
            System.out.println(pay(20, 35));
        // Catches exactly that type of error.
        } catch (InsufficientBalance error) {
            // Writes the message.
            System.out.println(error.getMessage());
        }
    }
}
```
```uscita
15
missing 15 euros
```

## An error that nobody catches {#an-error-that-nobody-catches}
Without `try` the program stops: the trace lists the methods in progress, from the innermost one.

```esempio errore="ArrayIndexOutOfBounds"
// A program that breaks off: it asks for an element that the array does not have.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The array has three elements, in positions 0, 1 and 2.
        int[] values = {10, 20, 30};
        // With <= the loop reaches position 3, which does not exist: Java stops with an error. The right comparison is <.
        for (int i = 0; i <= values.length; i++) System.out.println(values[i]);
    }
}
```

## Resources closed by themselves {#resources-closed-by-themselves}
What is opened between the parentheses of `try` is closed at the end, in reverse order.

```esempio
// Opens two resources and lets Java close them by itself, even in case of error.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // AutoCloseable promises that a method close exists.
    static class Gate implements AutoCloseable {
        // The name of the resource.
        final String name;
        // The constructor announces the opening.
        Gate(String name) { this.name = name; System.out.println("opens " + name); }
        // close announces the closing.
        @Override public void close() { System.out.println("closes " + name); }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The resources written between the parentheses of try are closed at the end, in reverse order.
        try (Gate a = new Gate("input"); Gate b = new Gate("archive")) {
            // The work to do while they are open.
            System.out.println("at work");
        }
    }
}
```
```uscita
opens input
opens archive
at work
closes archive
closes input
```

## Writing and reading back a file {#writing-and-reading-back-a-file}
`Files` writes and reads a whole text in a single instruction.

```esempio
// Writes two lines in a file and then reads it back, numbering them.

// Makes the operations on files available.
import java.nio.file.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) throws Exception {
        // Path refers to the file, in the folder of the program.
        Path file = Path.of("notes.txt");
        // writeString() creates the file and writes the text in it; \n starts a new line.
        Files.writeString(file, "first line\nsecond line\n");
        // The number of the line.
        int number = 1;
        // readAllLines() gives all the lines; number++ uses the number and then increases it.
        for (String row : Files.readAllLines(file)) System.out.println(number++ + " " + row);
    }
}
```
```uscita
1 first line
2 second line
```

## Reading a table {#reading-a-table}
Every row is divided into its fields; the first one contains the names of the columns.

```file nome=grades.csv
name,grade
Ada,29
Alan,28
Grace,30
```
```esempio
// Reads a table of grades from a text file and computes their average.

// Makes the collections available: lists, maps, sets.
import java.util.*;
// Makes the operations on files available.
import java.nio.file.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) throws Exception {
        // Reads all the lines of the file.
        List<String> rows = Files.readAllLines(Path.of("grades.csv"));
        // The sum starts from zero.
        double total = 0;
        // Skips the first row, which contains the titles; of every other row takes the second field and turns it into a number.
        for (String row : rows.subList(1, rows.size())) total += Double.parseDouble(row.split(",")[1]);
        // Writes how many rows of data there are and the average.
        System.out.println(rows.size() - 1 + " rows, average " + total / (rows.size() - 1));
    }
}
```
```uscita
3 rows, average 29.0
```
