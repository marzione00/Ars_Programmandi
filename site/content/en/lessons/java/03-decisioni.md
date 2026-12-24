---
titolo: Making decisions
obiettivo: Choosing among several cases and comparing numbers and texts.
---
`if` runs a block only if the condition is true; `else if` and `else` give the other cases. The conditions are examined from the top and the first true one excludes all the following ones.

```esempio
// Describes a temperature with a word, choosing among four cases.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The temperature to describe.
        double temperature = 12;
        // The condition goes between parentheses: the first case is below zero.
        if (temperature < 0) {
            // It is written only if the first case is true.
            System.out.println("freezing");
        // “Otherwise, if”: it is checked when the first one is false.
        } else if (temperature < 15) {
            // The second case.
            System.out.println("cold");
        // The third check.
        } else if (temperature < 25) {
            // The third case.
            System.out.println("mild");
        } else {
            // None of the conditions was true.
            System.out.println("hot");
        }
    }
}
```
```uscita
cold
```

The comparisons are `==`, `!=`, `<`, `<=`, `>`, `>=`. Conditions are combined with `&&` (both true), `||` (at least one true) and `!` (opposite).

## Comparing texts

A variable of type `String` contains the reference to an object. The operator `==` tells whether two variables refer to the same object, the method `equals` whether two texts have the same content.

```esempio
// Compares a text read from the keyboard in the wrong way and in the right one.

// Makes Scanner available, which reads from the keyboard.
import java.util.Scanner;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Prepares reading from the keyboard.
        Scanner keyboard = new Scanner(System.in);
        // Reads the answer.
        String answer = keyboard.nextLine();
        // == asks whether they are the same object: it gives false even when the letters are equal.
        System.out.println(answer == "yes");
        // equals() compares the letters: it is the right way.
        System.out.println(answer.equals("yes"));
        // This comparison ignores the difference between uppercase and lowercase.
        System.out.println("YES".equalsIgnoreCase(answer));
    }
}
```
```ingresso
yes
```
```uscita
false
true
true
```

So for texts `equals` is always used.

## Choosing among precise values

`switch` associates a result with each value. In the form with the arrow every case is independent of the others.

```esempio
// Finds how many days a month has with a switch that returns a value.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The number of the month: April.
        int month = 4;
        // The chosen value ends up in the variable days.
        int days = switch (month) {
            // February, in a year that is not a leap year.
            case 2 -> 28;
            // A case can list several values.
            case 4, 6, 9, 11 -> 30;
            // default applies to all the other months.
            default -> 31;
        };
        // Writes 30.
        System.out.println(days);
    }
}
```
```uscita
30
```

## Esercizio: Leap year {#bisestile}
Read a year and print `leap` or `common`. A year is a leap year if it is divisible by 4; years divisible by 100 are leap years only if they are also divisible by 400.

```inizio
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        int year = keyboard.nextInt();

    }
}
```
```soluzione
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        int year = keyboard.nextInt();
        if (year % 400 == 0 || (year % 4 == 0 && year % 100 != 0)) {
            System.out.println("leap");
        } else {
            System.out.println("common");
        }
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        int year = keyboard.nextInt();
        System.out.println(year % 4 == 0 ? "leap" : "common");
    }
}
```
```prova ingresso="2024\n"
leap
```
```prova ingresso="2023\n"
common
```
```prova nome="A year divisible by 100 and not by 400." ingresso="1900\n"
common
```
```prova nome="A year divisible by 400." ingresso="2000\n"
leap
```
```suggerimento
`year % 4 == 0` is true when the year is divisible by 4.
```
```suggerimento
Join the conditions with `&&` and `||`, and use parentheses to make the order evident.
```

## Esercizio: Login {#accesso}
Read two lines, a name and a password. Print `welcome` if the name is `ada` and the password is `1815`, `wrong password` if the name is right but the password is not, `unknown user` in the other cases.

```inizio
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        String name = keyboard.nextLine();
        String word = keyboard.nextLine();

    }
}
```
```soluzione
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        String name = keyboard.nextLine();
        String word = keyboard.nextLine();
        if (!name.equals("ada")) {
            System.out.println("unknown user");
        } else if (word.equals("1815")) {
            System.out.println("welcome");
        } else {
            System.out.println("wrong password");
        }
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner keyboard = new Scanner(System.in);
        String name = keyboard.nextLine();
        String word = keyboard.nextLine();
        if (name == "ada" && word == "1815") {
            System.out.println("welcome");
        } else if (name == "ada") {
            System.out.println("wrong password");
        } else {
            System.out.println("unknown user");
        }
    }
}
```
```prova ingresso="ada\n1815\n"
welcome
```
```prova nome="The name is right, the password is not." ingresso="ada\n1234\n"
wrong password
```
```prova nome="Another name with the right password." ingresso="alan\n1815\n"
unknown user
```
```prova nome="Another name with a wrong password." ingresso="alan\n1234\n"
unknown user
```
```suggerimento
Texts are compared with `equals`, for example `name.equals("ada")`.
```
