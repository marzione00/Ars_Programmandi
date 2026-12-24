---
titolo: Types and input
obiettivo: Declaring variables, reading values with Scanner and converting them.
---
A variable has a type, a name and a value. The type is written in the declaration and no longer changes.

```esempio
// Creates a variable for each of the most used types and writes them.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // int contains an integer.
        int years = 21;
        // double contains a number with decimals; the code uses the point.
        double height = 1.72;
        // char contains a single character, between single quotes.
        char initial = 'A';
        // boolean contains true or false.
        boolean enrolled = true;
        // String contains a text, between double quotes.
        String name = "Ada";
        // The sign + joins everything in a single text.
        System.out.println(name + " " + initial + " " + years + " " + height + " " + enrolled);
        // The value of a variable can change, its type cannot.
        years = years + 1;
        // Writes the new value.
        System.out.println(years);
    }
}
```
```uscita
Ada A 21 1.72 true
22
```

| Type | Content |
|---|---|
| `int` | integers between about -2.1 and 2.1 billion |
| `long` | integers up to about $9 \cdot 10^{18}$; the value is written with a final `L`, `5L` |
| `double` | numbers with decimals, about 15 significant digits |
| `char` | one character, between single quotes |
| `boolean` | `true` or `false` |
| `String` | a text, between quotation marks |

## Reading from the keyboard

The class `Scanner` is in the package `java.util` and has to be imported. `nextInt` and `nextDouble` read a number, `next` a word, `nextLine` a whole line.

```esempio
// Asks for a name and a year, then answers with a calculation.

// Makes Scanner available, which reads from the keyboard.
import java.util.Scanner;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Scanner reads what arrives from the keyboard, that is from System.in.
        Scanner keyboard = new Scanner(System.in);
        // Writes the question.
        System.out.print("Name: ");
        // nextLine() reads a whole line of text.
        String name = keyboard.nextLine();
        // The second question.
        System.out.print("Year of birth: ");
        // nextInt() reads an integer.
        int year = keyboard.nextInt();
        // Greets with the name received.
        System.out.println("Hello " + name);
        // The parentheses make the difference be computed before it is joined to the text.
        System.out.println("In 2050 you will be " + (2050 - year) + " years old");
    }
}
```
```ingresso
Ada
2004
```
```uscita
Name: Year of birth: Hello Ada
In 2050 you will be 46 years old
```

A useful detail: `nextInt` stops right after the number and leaves the end of the line. To read a text with `nextLine` afterwards, an empty call to `nextLine` is needed first.

## Conversions

An `int` can be assigned to a `double` without further indications. The opposite passage loses the decimals, so it has to be written explicitly.

```esempio
// Converts and rounds some numbers, and shows the limit of the type int.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A number with decimals.
        double average = 26.8;
        // (int) removes the decimals without rounding.
        int truncated = (int) average;
        // Math.round() rounds to the nearest integer.
        long rounded = Math.round(average);
        // Writes 26 and 27.
        System.out.println(truncated + " " + rounded);
        // printf() follows a model: %.2f is a number with two decimals, %n starts a new line.
        System.out.printf("%.2f euros%n", 12.5 * 3);
        // Beyond the maximum the count starts again from the minimum, without any warning.
        System.out.println(Integer.MAX_VALUE + 1);
    }
}
```
```uscita
26 27
37.50 euros
-2147483648
```

`printf` composes a text according to a format: `%.2f` is a number with two decimals, `%d` an integer, `%s` a text, `%n` the end of the line. The last result shows what happens when an `int` goes beyond the maximum: the count starts again from the smallest value, without any message. For large numbers `long` is used.

In the program and in the input the decimal separator is the point: `2.5`, while `2,5` causes an error. On a computer whose system is set to a language that writes decimals with a comma, `printf` and `nextDouble` use the comma instead; in the laboratory they always use the point.

## Esercizio: Perimeter and area {#rettangolo}
Read base and height of a rectangle, which can have decimals, written with the point as in 2.5, and print perimeter and area on two lines with two decimal digits, in the format `Perimeter: 11.00` and `Area: 7.50`. The program must write nothing else: remove the questions, if you added them.

```inizio
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        double base = keyboard.nextDouble();

    }
}
```
```soluzione
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        double base = keyboard.nextDouble();
        double height = keyboard.nextDouble();
        System.out.printf("Perimeter: %.2f%n", 2 * (base + height));
        System.out.printf("Area: %.2f%n", base * height);
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        double base = keyboard.nextDouble();
        double height = keyboard.nextDouble();
        System.out.println("Perimeter: " + 2 * (base + height));
        System.out.println("Area: " + base * height);
    }
}
```
```prova ingresso="3 2.5\n"
Perimeter: 11.00
Area: 7.50
```
```prova ingresso="10\n4\n"
Perimeter: 28.00
Area: 40.00
```
```suggerimento
The format is `"Perimeter: %.2f%n"`, followed by a comma and by the value.
```

## Esercizio: Average of three grades {#media}
Read three integer grades and print their average with two decimal digits.

```inizio
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        int a = keyboard.nextInt(), b = keyboard.nextInt(), c = keyboard.nextInt();
        double average = (a + b + c) / 3;
        System.out.printf("%.2f%n", average);
    }
}
```
```soluzione
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        int a = keyboard.nextInt(), b = keyboard.nextInt(), c = keyboard.nextInt();
        double average = (a + b + c) / 3.0;
        System.out.printf("%.2f%n", average);
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        int a = keyboard.nextInt(), b = keyboard.nextInt(), c = keyboard.nextInt();
        double average = (double) ((a + b + c) / 3);
        System.out.printf("%.2f%n", average);
    }
}
```
```prova ingresso="24 27 28\n"
26.33
```
```prova nome="An average that is an integer." ingresso="30 30 30\n"
30.00
```
```suggerimento
Run the initial program with 24, 27 and 28: the result loses the decimals. Which operation is between two integers?
```
```suggerimento
Writing `3.0` in place of `3` transforms the division.
```
