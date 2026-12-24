---
titolo: Methods
obiettivo: Dividing a program into parts with a name.
---
A method gathers some instructions under a name. The declaration gives the type of the result, the name and the parameters; `return` hands the result to whoever called it.

```esempio
// Defines two methods and uses them: one returns a value, the other only writes.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // double before the name is the type of the result, the one between parentheses is that of the parameter.
    static double circleArea(double radius) {
        // return hands the result to whoever called the method.
        return Math.PI * radius * radius;
    }

    // void means that the method returns nothing.
    static void greet(int times) {
        // Repeats the word as many times as requested.
        for (int i = 0; i < times; i++) System.out.print("hello ");
        // Starts a new line.
        System.out.println();
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Calls the method with radius 1.
        System.out.printf("%.4f%n", circleArea(1));
        // The same method with another value.
        System.out.printf("%.4f%n", circleArea(2));
        // Calls the second method.
        greet(3);
    }
}
```
```uscita
3.1416
12.5664
hello hello hello
```

`void` says that the method performs an action and does not return a value. `static` means that the method belongs to the class and can be called without creating an object. The order of the methods in the class does not matter.

## What a method receives

The method receives a copy of the value of each argument. For numbers this prevents it from changing the initial variable. For arrays and objects the copy concerns the reference: the method reaches the same array and can change its elements.

```esempio
// Shows what a method receives: the copy of a number, or the reference to an array.

// Makes the tools for arrays available.
import java.util.Arrays;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // x is a copy: setting it to zero does not change the original.
    static void reset(int x) { x = 0; }
    // v refers to the same array as the caller’s: the change can be seen from outside.
    static void clearFirst(int[] v) { v[0] = 0; }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A number.
        int a = 7;
        // An array.
        int[] v = {7, 8, 9};
        // a does not change.
        reset(a);
        // The first element becomes zero.
        clearFirst(v);
        // Arrays.toString() writes the content of an array.
        System.out.println(a + " " + Arrays.toString(v));
    }
}
```
```uscita
7 [0, 8, 9]
```

## Methods with the same name

Several methods can have the same name if their parameters are different: the compiler chooses according to the arguments.

```esempio
// Two methods with the same name and parameters of different type.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The version for numbers.
    static int doubleValue(int n) { return 2 * n; }
    // The version for texts: the sign + joins them.
    static String doubleValue(String s) { return s + s; }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Java chooses the version by looking at the type of the argument.
        System.out.println(doubleValue(21) + " " + doubleValue("bye"));
    }
}
```
```uscita
42 byebye
```

## A method that calls itself

A problem can be reduced to a smaller one of the same type. There must always be a case that is solved without further calls.

```esempio
// Computes the greatest common divisor with a method that calls itself.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives two numbers.
    static int greatestCommonDivisor(int a, int b) {
        // The simplest case: here the calls stop.
        if (b == 0) return a;
        // Otherwise repeats the problem with two smaller numbers; % gives the remainder.
        return greatestCommonDivisor(b, a % b);
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Writes 12.
        System.out.println(greatestCommonDivisor(84, 36));
    }
}
```
```uscita
12
```

## Esercizio: Prime numbers {#primo}
Write the method `static boolean isPrime(int n)`, true if `n` is a prime number. A prime number is greater than 1 and its only divisors are 1 and itself. The `main` already present is there for trying it; the check calls your method with other numbers.

```inizio
public class Main {
    static boolean isPrime(int n) {
        return false;
    }

    public static void main(String[] args) {
        for (int n = 0; n <= 20; n++) {
            if (isPrime(n)) System.out.print(n + " ");
        }
        System.out.println();
    }
}
```
```soluzione
public class Main {
    static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int d = 2; d * d <= n; d++) {
            if (n % d == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        for (int n = 0; n <= 20; n++) {
            if (isPrime(n)) System.out.print(n + " ");
        }
        System.out.println();
    }
}
```
```sbagliata
public class Main {
    static boolean isPrime(int n) {
        for (int d = 2; d < n; d++) {
            if (n % d == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {}
}
```
```sbagliata
public class Main {
    static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int d = 2; d * d < n; d++) {
            if (n % d == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {}
}
```
```verifica nome="The prime numbers up to 30" uscita="2 3 5 7 11 13 17 19 23 29 "
public class Check {
    public static void main(String[] args) {
        for (int n = 2; n <= 30; n++) if (Main.isPrime(n)) System.out.print(n + " ");
    }
}
```
```verifica nome="0 and 1 are not prime" uscita="false false"
public class Check {
    public static void main(String[] args) {
        System.out.println(Main.isPrime(0) + " " + Main.isPrime(1));
    }
}
```
```verifica nome="The square of a prime: 49, 121, 169" uscita="false false false"
public class Check {
    public static void main(String[] args) {
        System.out.println(Main.isPrime(49) + " " + Main.isPrime(121) + " " + Main.isPrime(169));
    }
}
```
```verifica nome="Larger numbers: 97, 7919, 7917" uscita="true true false"
public class Check {
    public static void main(String[] args) {
        System.out.println(Main.isPrime(97) + " " + Main.isPrime(7919) + " " + Main.isPrime(7917));
    }
}
```
```suggerimento
First deal with the numbers less than 2, then look for a divisor.
```
```suggerimento
If you find a divisor you can end at once with `return false;`. `return true;` goes after the loop.
```

## Esercizio: Counting the vowels {#vocali}
Write the method `static int vowels(String text)`, which returns the number of vowels of a text without distinguishing between uppercase and lowercase. The vowels are `a`, `e`, `i`, `o`, `u`. `text.length()` is the number of characters, `text.charAt(i)` the character in position `i`.

```inizio
public class Main {
    static int vowels(String text) {
        return 0;
    }

    public static void main(String[] args) {
        System.out.println(vowels("Laboratory"));
    }
}
```
```soluzione
public class Main {
    static int vowels(String text) {
        int howMany = 0;
        String lowercase = text.toLowerCase();
        for (int i = 0; i < lowercase.length(); i++) {
            if ("aeiou".indexOf(lowercase.charAt(i)) >= 0) howMany++;
        }
        return howMany;
    }

    public static void main(String[] args) {
        System.out.println(vowels("Laboratory"));
    }
}
```
```sbagliata
public class Main {
    static int vowels(String text) {
        int howMany = 0;
        for (int i = 0; i < text.length(); i++) {
            if ("aeiou".indexOf(text.charAt(i)) > 0) howMany++;
        }
        return howMany;
    }

    public static void main(String[] args) {}
}
```
```verifica nome="Laboratory" uscita="4"
public class Check {
    public static void main(String[] args) { System.out.println(Main.vowels("Laboratory")); }
}
```
```verifica nome="Uppercase letters and spaces: AQUEOUS and green" uscita="8"
public class Check {
    public static void main(String[] args) { System.out.println(Main.vowels("AQUEOUS and green")); }
}
```
```verifica nome="An empty text" uscita="0"
public class Check {
    public static void main(String[] args) { System.out.println(Main.vowels("")); }
}
```
```suggerimento
`text.toLowerCase()` returns the text in lowercase.
```
```suggerimento
`"aeiou".indexOf(c)` is -1 if `c` is not a vowel, otherwise it is its position, which for the letter a is 0.
```
