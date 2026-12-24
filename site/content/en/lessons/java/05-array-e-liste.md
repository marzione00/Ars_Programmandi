---
titolo: Arrays and lists
obiettivo: Gathering many values and processing them in sequence.
---
An array contains a fixed number of values of the same type. The first element has index 0, the last `length - 1`.

```esempio
// Creates an array of measurements, changes it and computes their average.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Four numbers in a row: the length of an array no longer changes.
        double[] measurements = {12.1, 11.8, 12.4, 12.0};
        // The second element has position 1, because counting begins from 0.
        measurements[1] = 11.7;
        // The first element and the last one, which has position length − 1.
        System.out.println(measurements[0] + " " + measurements[measurements.length - 1]);
        // The sum starts from zero.
        double total = 0;
        // At every pass m is an element of the array.
        for (double m : measurements) {
            // Adds it to the sum.
            total += m;
        }
        // Divides by the number of elements and writes three decimals.
        System.out.printf("%.3f%n", total / measurements.length);
        // new creates an array of five integers.
        int[] counters = new int[5];
        // The elements of a new array are zero.
        System.out.println(counters[3]);
    }
}
```
```uscita
12.1 12.0
12.050
0
```

The loop `for (double m : measurements)` assigns to `m`, one after the other, all the elements. `new int[5]` creates an array of five elements, all equal to zero.

## An index that does not exist

```esempio errore="ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3"
// Shows a frequent error: one pass too many, beyond the end of the array.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Three elements, in positions 0, 1 and 2.
        int[] v = {3, 1, 2};
        // The sign <= lets i reach 3: to stop in time < would be needed.
        for (int i = 0; i <= v.length; i++) {
            // Position 3 does not exist: Java interrupts the program with an error.
            System.out.println(v[i]);
        }
    }
}
```

The virtual machine checks every access and throws an exception. The correct condition is `i < v.length`.

## Lists

`ArrayList` is a sequence that can grow. The type of the elements is written between angle brackets and must be a class: for integers use `Integer`, for numbers with decimals `Double`.

```esempio
// Uses a list, which can grow and shrink.

// Makes ArrayList available, the most used type of list.
import java.util.ArrayList;
// Makes the tools for sorting available.
import java.util.Collections;
// Makes List available, the list.
import java.util.List;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Creates an empty list of texts.
        List<String> names = new ArrayList<>();
        // add() adds at the end.
        names.add("Grace");
        // A second name.
        names.add("Ada");
        // A third one.
        names.add("Alan");
        // Puts the names in alphabetical order.
        Collections.sort(names);
        // A list can be written whole.
        System.out.println(names);
        // get(0) gives the first element, size() their number.
        System.out.println(names.get(0) + ", " + names.size() + " names");
        // contains() says whether a name is there, indexOf() in which position.
        System.out.println(names.contains("Grace") + " " + names.indexOf("Alan"));
        // remove() removes an element.
        names.remove("Ada");
        // The list has become shorter.
        System.out.println(names);
    }
}
```
```uscita
[Ada, Alan, Grace]
Ada, 3 names
true 1
[Alan, Grace]
```

| Operation | Array | List |
|---|---|---|
| read | `v[i]` | `l.get(i)` |
| change | `v[i] = x` | `l.set(i, x)` |
| add | not possible | `l.add(x)` |
| length | `v.length` | `l.size()` |

## Esercizio: Above the average {#media}
Read numbers until the input ends, then print the average with two decimals and, on the next line, how many values are above it. You can assume that there is at least one number.

```inizio
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        List<Double> values = new ArrayList<>();
        while (keyboard.hasNextDouble()) {
            values.add(keyboard.nextDouble());
        }

    }
}
```
```soluzione
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        List<Double> values = new ArrayList<>();
        while (keyboard.hasNextDouble()) {
            values.add(keyboard.nextDouble());
        }
        double total = 0;
        for (double v : values) total += v;
        double average = total / values.size();
        int above = 0;
        for (double v : values) {
            if (v > average) above++;
        }
        System.out.printf("%.2f%n", average);
        System.out.println(above);
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        double total = 0;
        int howMany = 0, above = 0;
        while (keyboard.hasNextDouble()) {
            double v = keyboard.nextDouble();
            total += v;
            howMany++;
            if (v > total / howMany) above++;
        }
        System.out.printf("%.2f%n", total / howMany);
        System.out.println(above);
    }
}
```
```prova ingresso="12.1 11.8 12.4 12.5\n"
12.20
2
```
```prova nome="Increasing values." ingresso="1 2 3 4\n"
2.50
2
```
```prova nome="All the values are equal." ingresso="5 5 5\n"
5.00
0
```
```suggerimento
Two loops are needed: the first computes the sum, the second counts the elements when the average is already known.
```

## Esercizio: Reversing an array {#inverti}
Read an integer `n` and then `n` integers. Reverse the order of the elements inside the same array, swapping them in pairs, and print them on one line separated by a space.

```inizio
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        int n = keyboard.nextInt();
        int[] v = new int[n];
        for (int i = 0; i < n; i++) v[i] = keyboard.nextInt();

        for (int x : v) System.out.print(x + " ");
        System.out.println();
    }
}
```
```soluzione
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        int n = keyboard.nextInt();
        int[] v = new int[n];
        for (int i = 0; i < n; i++) v[i] = keyboard.nextInt();
        for (int i = 0; i < n / 2; i++) {
            int copy = v[i];
            v[i] = v[n - 1 - i];
            v[n - 1 - i] = copy;
        }
        for (int x : v) System.out.print(x + " ");
        System.out.println();
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        int n = keyboard.nextInt();
        int[] v = new int[n];
        for (int i = 0; i < n; i++) v[i] = keyboard.nextInt();
        for (int i = 0; i < n; i++) {
            int copy = v[i];
            v[i] = v[n - 1 - i];
            v[n - 1 - i] = copy;
        }
        for (int x : v) System.out.print(x + " ");
        System.out.println();
    }
}
```
```prova ingresso="4\n1 2 3 4\n"
4 3 2 1
```
```prova nome="An odd number of elements." ingresso="5\n7 1 9 3 5\n"
5 3 9 1 7
```
```prova nome="A single element." ingresso="1\n8\n"
8
```
```regola richiede="\]\s*=(?!=)[\s\S]*\]\s*=(?!=)"
Swap the elements inside the array: printing them from the last to the first does not change the array.
```
```suggerimento
The element to swap with `v[i]` is `v[n - 1 - i]`.
```
```suggerimento
`n / 2` swaps are enough: going on up to `n` would put the elements back in their place.
```
