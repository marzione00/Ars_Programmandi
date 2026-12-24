---
titolo: Repeating
obiettivo: Using for and while, accumulating a result.
---
The `for` loop gathers between parentheses the initial value, the condition to go on and the update to do after every pass.

```esempio
// Writes the squares of the numbers from 1 to 5.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Three parts: it begins from 1, it goes on as long as i is at most 5, at every pass i increases by 1.
        for (int i = 1; i <= 5; i++) {
            // Repeated at every pass.
            System.out.println(i + " squared is " + i * i);
        }
    }
}
```
```uscita
1 squared is 1
2 squared is 4
3 squared is 9
4 squared is 16
5 squared is 25
```

## Accumulating

```esempio
// Adds the numbers from 1 to 100.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The sum starts from zero, before the loop.
        int total = 0;
        // Goes through the numbers from 1 to 100.
        for (int i = 1; i <= 100; i++) {
            // += adds the number to the sum.
            total += i;
        }
        // Writes the result only once, after the loop.
        System.out.println(total);
    }
}
```
```uscita
5050
```

`total` is declared before the loop because it must keep the value from one pass to the next and still be available at the end.

## Repeating as long as needed

`while` checks the condition before every pass. `hasNextDouble` is true as long as there is another number in the input.

```esempio
// Reads numbers as long as there are some and computes their average.

// Makes Scanner available, which reads from the keyboard.
import java.util.Scanner;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Prepares reading from the keyboard.
        Scanner keyboard = new Scanner(System.in);
        // The sum starts from zero.
        double total = 0;
        // The count of the numbers.
        int howMany = 0;
        // hasNextDouble() says whether there is still a number to read.
        while (keyboard.hasNextDouble()) {
            // Reads the number and adds it to the total.
            total += keyboard.nextDouble();
            // Counts one more number.
            howMany++;
        }
        // Writes how many there were and their average.
        System.out.println(howMany + " values, average " + total / howMany);
    }
}
```
```ingresso
12.5 11.5
13 11
```
```uscita
4 values, average 12.0
```

When you try this program in the editor, the **End of input** button signals that there are no other values, like the combination Ctrl+D in a terminal.

`do { … } while (condition);` checks the condition after the pass, so it runs the block at least once.

## Esercizio: Factorial {#fattoriale}
Read an integer `n` between 0 and 20 and print its factorial, that is the product of the numbers from 1 to `n`. The factorial of 0 is 1. Choose the type of the result with care: the factorial of 20 has 19 digits.

```inizio
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int result = 1;

        System.out.println(result);
    }
}
```
```soluzione
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        long result = 1;
        for (int i = 2; i <= n; i++) {
            result *= i;
        }
        System.out.println(result);
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int result = 1;
        for (int i = 2; i <= n; i++) {
            result *= i;
        }
        System.out.println(result);
    }
}
```
```prova ingresso="5\n"
120
```
```prova nome="The case of zero." ingresso="0\n"
1
```
```prova nome="A result of 19 digits." ingresso="20\n"
2432902008176640000
```
```suggerimento
The result starts from 1 and at every pass is multiplied by `i`.
```
```suggerimento
An `int` reaches about two billion: the result needs `long`.
```

## Esercizio: Collatz sequence {#collatz}
Given a positive integer, if it is even divide it by 2, if it is odd multiply it by 3 and add 1; the procedure is repeated until it reaches 1. Read the initial number and print how many steps are needed. Starting from 6 there are 8 steps.

```inizio
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        int steps = 0;

        System.out.println(steps);
    }
}
```
```soluzione
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        int steps = 0;
        while (n != 1) {
            if (n % 2 == 0) {
                n = n / 2;
            } else {
                n = 3 * n + 1;
            }
            steps++;
        }
        System.out.println(steps);
    }
}
```
```sbagliata
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        long n = new Scanner(System.in).nextLong();
        int steps = 0;
        do {
            n = n % 2 == 0 ? n / 2 : 3 * n + 1;
            steps++;
        } while (n != 1);
        System.out.println(steps);
    }
}
```
```prova ingresso="6\n"
8
```
```prova ingresso="27\n"
111
```
```prova nome="The initial number is already 1." ingresso="1\n"
0
```
```suggerimento
The number of passes is not known in advance: use `while` with the condition `n != 1`.
```
