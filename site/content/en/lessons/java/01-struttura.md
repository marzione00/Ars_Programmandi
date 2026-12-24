---
titolo: Structure of a program
obiettivo: Compiling, running and writing on the screen.
---
In Java every instruction belongs to a method and every method to a class. The program begins from the method `main`. A public class is in a file with the same name: `Main` is in `Main.java`.

```esempio
// The first program: it writes a greeting and the result of an addition.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // System.out.println() writes on the screen and starts a new line; a text goes between quotation marks.
        System.out.println("Welcome to the laboratory");
        // A calculation without quotation marks: the result is written.
        System.out.println(7 + 5);
    }
}
```
```uscita
Welcome to the laboratory
12
```

The compiler checks the whole program and translates it into an intermediate code, which is then run by a virtual machine. If the check finds an error the program does not start.

| Part | Meaning |
|---|---|
| `public class Main` | class that contains the program |
| `public static void main(String[] args)` | method from which execution begins |
| `System.out.println(…)` | writes a value and starts a new line |
| `;` | ends every instruction |
| `{` and `}` | delimit the content of a class or of a method |

The meaning of `static` and of the other terms will become clear in the lessons on methods and classes; for now this structure can be seen as the frame of every program.

## Composing a line

`print` writes without starting a new line. The sign `+` joins a text to any other value.

```esempio
// Writes some calculations and shows what the sign + does beside a text.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // print() writes without starting a new line.
        System.out.print("7 + 5 = ");
        // The result appears on the same line.
        System.out.println(7 + 5);
        // The + joins text and number; division between integers loses the decimals and gives 3.
        System.out.println("7 / 2 = " + 7 / 2);
        // If one of the two numbers has decimals the result is 3.5.
        System.out.println("7.0 / 2 = " + 7.0 / 2);
        // It goes from left to right: first the 7 and then the 5 are attached to the text.
        System.out.println("Sum: " + 7 + 5);
        // With the parentheses the addition is computed first.
        System.out.println("Sum: " + (7 + 5));
    }
}
```
```uscita
7 + 5 = 12
7 / 2 = 3
7.0 / 2 = 3.5
Sum: 75
Sum: 12
```

Two results deserve attention. Division between integers discards the decimal part. On the fourth line of the output the calculation goes from left to right: `"Sum: " + 7` is already a text, to which the 5 is joined; the parentheses require the addition to be done first.

## Esercizio: Two lines {#due_righe}
Write a program that prints `Result:` on the first line and the product of 123 and 45, computed by the program, on the second.

```inizio
public class Main {
    public static void main(String[] args) {
        // Write the instructions here
    }
}
```
```soluzione
public class Main {
    public static void main(String[] args) {
        System.out.println("Result:");
        System.out.println(123 * 45);
    }
}
```
```sbagliata
public class Main {
    public static void main(String[] args) {
        System.out.print("Result:");
        System.out.println(123 * 45);
    }
}
```
```prova
Result:
5535
```
```regola vieta="5535" ovunque=si
The product must be computed by the program: write the operation, not the finished result.
```
```suggerimento
Two `System.out.println` instructions are needed, one per line.
```

## Esercizio: Hours and minutes {#minuti}
A film lasts 137 minutes. Print `2 hours and 17 minutes`, computing the hours with integer division and the minutes with the remainder, which is written `%`.

```inizio
public class Main {
    public static void main(String[] args) {
        System.out.println(137 / 60);
    }
}
```
```soluzione
public class Main {
    public static void main(String[] args) {
        System.out.println(137 / 60 + " hours and " + 137 % 60 + " minutes");
    }
}
```
```sbagliata
public class Main {
    public static void main(String[] args) {
        System.out.println(137 / 60 + "hours and" + 137 % 60 + "minutes");
    }
}
```
```prova
2 hours and 17 minutes
```
```regola vieta="\b17\b" ovunque=si
The minutes must be computed by the program: write the operation, not the finished result.
```
```regola richiede="%"
The remaining minutes are the remainder of the division by 60, computed with the operator %.
```
```suggerimento
Spaces are not added by themselves: write them inside the quotation marks, as in `" hours and "`.
```
