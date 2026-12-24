---
titolo: Calculations and types
obiettivo: Variables, divisions, conversions and output format.
---

## Area of a circle {#area-of-a-circle}
`Math.PI` is a constant of the library; `%.3f` asks for three decimals.

```esempio
// Computes the area of a circle from its radius.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Creates the variable radius. double is the type of numbers with decimals; the decimal mark is the point.
        double radius = 2.5;
        // Computes pi times the radius squared. format writes the number with three decimals, Locale.ROOT uses the point; println writes and starts a new line.
        System.out.println(String.format(Locale.ROOT, "%.3f", Math.PI * radius * radius));
    }
}
```
```uscita
19.635
```

## Division between integers {#division-between-integers}
Between two `int` the result loses its decimals: converting one operand is enough to keep them.

```esempio
// Shows that the division between two integers loses the decimals, and how to keep them.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // int is the type of integers: it creates two variables in a single line.
        int points = 7, tests = 2;
        // Between integers / gives the integer part, 3, and % the remainder, 1. The sign + joins numbers and texts.
        System.out.println(points / tests + " remainder " + points % tests);
        // (double) turns the first number into one with decimals: now the result is 3.5.
        System.out.println((double) points / tests);
    }
}
```
```uscita
3 remainder 1
3.5
```

## Reading two numbers {#reading-two-numbers}
`Scanner` divides the input into words and converts them.

```esempio
// Asks for two numbers and computes the area of a rectangle.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Scanner reads from the keyboard, that is from System.in; Locale.ROOT makes it use the point for the decimals.
        Scanner inputLine = new Scanner(System.in).useLocale(Locale.ROOT);
        // nextDouble() waits for a number and puts it in base.
        double base = inputLine.nextDouble();
        // The same for the height.
        double height = inputLine.nextDouble();
        // Writes the product.
        System.out.println("Area: " + base * height);
    }
}
```
```ingresso
12.5 8
```
```uscita
Area: 100.0
```

## Limits of the types {#limits-of-the-types}
An `int` always has 32 bits, a `long` 64, on any computer.

```esempio
// Shows how far integers go and what happens beyond the limit.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The largest and the smallest value of an int, which takes 32 bits.
        System.out.println(Integer.MAX_VALUE + " " + Integer.MIN_VALUE);
        // The largest value of a long, which takes 64 of them.
        System.out.println(Long.MAX_VALUE);
        // Adding 1 to the maximum makes the count start again from the smallest value, without any warning.
        System.out.println(Integer.MAX_VALUE + 1);
    }
}
```
```uscita
2147483647 -2147483648
9223372036854775807
-2147483648
```

## Overflow reported {#overflow-reported}
Beyond the maximum an `int` starts again from the minimum without warning. `Math.addExact` generates an exception instead.

```esempio
// Adds two large numbers and notices when the result does not fit in the type.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        try {
            // addExact() does the addition and reports an error if it goes over the limit. Underscores separate the thousands.
            System.out.println(Math.addExact(2_000_000_000, 2_000_000_000));
        // catch catches that error.
        } catch (ArithmeticException error) {
            // Says so on the screen.
            System.out.println("does not fit in an int");
        }
        // The L marks numbers of type long: here the sum fits.
        System.out.println(2_000_000_000L + 2_000_000_000L);
    }
}
```
```uscita
does not fit in an int
4000000000
```

## Numbers without limits {#numbers-without-limits}
`BigInteger` grows as much as needed; the operations are written as methods.

```esempio
// Computes the factorial of 30, a number too large for the ordinary types.

// Makes the numbers without a limit of digits available.
import java.math.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Starts from 1. BigInteger can have as many digits as needed.
        BigInteger factorial = BigInteger.ONE;
        // Multiplies by 2, then by 3, up to 30. With BigInteger multiply takes the place of the sign *.
        for (int i = 2; i <= 30; i++) factorial = factorial.multiply(BigInteger.valueOf(i));
        // Writes the result in full.
        System.out.println(factorial);
    }
}
```
```uscita
265252859812191058636308480000000
```

## Money {#money}
`BigDecimal` keeps the decimal digits as they are written: it is suitable for amounts of money.

```esempio
// Computes a bill with tax without the errors of the decimal numbers of the computer.

// Makes exact decimal numbers available.
import java.math.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Creates the price from a text, so that it stays exact.
        BigDecimal price = new BigDecimal("19.90");
        // Multiplies it by three pieces.
        BigDecimal total = price.multiply(BigDecimal.valueOf(3));
        // Computes 22 percent and rounds it to cents; half a cent goes up.
        BigDecimal vat = total.multiply(new BigDecimal("0.22")).setScale(2, RoundingMode.HALF_UP);
        // Writes total, tax and sum.
        System.out.println(total + " + " + vat + " = " + total.add(vat));
        // For comparison: with ordinary numbers 0.1 + 0.2 is not exactly 0.3.
        System.out.println(0.1 + 0.2);
    }
}
```
```uscita
59.70 + 13.13 = 72.83
0.30000000000000004
```

## Characters and codes {#characters-and-codes}
A `char` is a 16-bit number: adding 1 leads to the next character.

```esempio
// Writes the letters from A to F with the number that represents them.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Starts from 'A' and goes to the next letter as long as it does not go beyond 'F'; (int) c gives the number of the letter. print writes without starting a new line.
        for (char c = 'A'; c <= 'F'; c++) System.out.print(c + "=" + (int) c + " ");
        // Starts a new line.
        System.out.println();
    }
}
```
```uscita
A=65 B=66 C=67 D=68 E=69 F=70 
```
