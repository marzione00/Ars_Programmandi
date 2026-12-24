---
titolo: Computer and secure code
obiettivo: Bits, bytes, precision, data received from outside.
---

## Bits of a number {#bits-of-a-number}
Negative integers are in two’s complement; `>>>` fills with zeros, `>>` repeats the sign.

```esempio
// Shows how two numbers are written in bits and what happens when they are shifted.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // toBinaryString() writes the 32 bits of an int; the negative ones begin with 1.
        System.out.println(Integer.toBinaryString(5) + " " + Integer.toBinaryString(-5));
        // >> shifts to the right keeping the sign and divides by 4; >>> fills with zeros.
        System.out.println((-16 >> 2) + " " + (-16 >>> 28));
        // bitCount() counts the bits of 2026 that are on.
        System.out.println(Integer.bitCount(2026));
    }
}
```
```uscita
101 11111111111111111111111111111011
-4 15
8
```

## Masks {#masks}
AND isolates, OR turns on, XOR inverts, AND with the complement turns off.

```esempio
// Keeps three permissions in a single number, one bit for each, and turns them on and off.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Every permission is a power of 2, that is a different bit.
        final int READ = 4, WRITE = 2, EXECUTE = 1;
        // | turns on two bits.
        int permissions = READ | EXECUTE;
        // |= turns on writing too.
        permissions |= WRITE;
        // ~ inverts the bits and &= turns them off: it takes away the permission to run.
        permissions &= ~EXECUTE;
        // Writes the number and checks whether the bit for reading is on.
        System.out.println(permissions + " " + ((permissions & READ) != 0));
    }
}
```
```uscita
6 true
```

## Inside a float {#inside-a-float}
Sign, exponent and mantissa are read from the 32 bits of the number.

```esempio
// Opens a floating-point number and shows the three parts that keep it: sign, exponent, mantissa.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // floatToIntBits() gives the 32 bits of the number as if they were an integer.
        int bit = Float.floatToIntBits(-6.25f);
        // The first bit is the sign; the next eight are the exponent, kept with 127 added.
        System.out.println("sign " + (bit >>> 31) + ", exponent " + ((bit >>> 23 & 255) - 127));
        // The last 23 bits are the digits after the point.
        System.out.println("mantissa " + Integer.toBinaryString(bit & 0x7FFFFF | 0x800000).substring(1));
    }
}
```
```uscita
sign 1, exponent 2
mantissa 10010000000000000000000
```

## Bytes of a text {#bytes-of-a-text}
In UTF-8 a character takes from one to four bytes; `& 255` reads the byte without sign.

```esempio
// Shows how many bytes three characters need in the UTF-8 encoding.

// Makes the collections available: lists, maps, sets.
import java.util.*;
// Makes the text encodings available.
import java.nio.charset.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Takes one character at a time.
        for (String s : List.of("A", "è", "€")) {
            // Prepares the text of the result.
            StringBuilder hexadecimal = new StringBuilder();
            // getBytes() gives the bytes; toHexString() writes them in base 16; & 255 makes it read them without sign.
            for (byte b : s.getBytes(StandardCharsets.UTF_8)) hexadecimal.append(Integer.toHexString(b & 255)).append(" ");
            // Writes the character and its bytes: one, two and three.
            System.out.println(s + " " + hexadecimal);
        }
    }
}
```
```uscita
A 41 
è c3 a8 
€ e2 82 ac 
```

## An adder made of logic gates {#an-adder-made-of-logic-gates}
XOR gives the digit, AND and OR the carry.

```esempio
// Adds two numbers as circuits do: one bit at a time, with the carry.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives the two numbers.
    static int total(int a, int b) {
        // At the beginning the carry is 0 and the result is empty.
        int carry = 0, result = 0;
        // Works from the least important bit to the most important one.
        for (int k = 0; k < 16; k++) {
            // Takes bit k of each number.
            int x = a >> k & 1, y = b >> k & 1;
            // The bit of the sum is on if an odd number of the two bits and the carry are on.
            result |= (x ^ y ^ carry) << k;
            // There is a carry if at least two are on.
            carry = x & y | carry & (x ^ y);
        }
        // Returns the sum.
        return result;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Tries two sums.
        System.out.println(total(77, 55) + " " + total(1234, 4321));
    }
}
```
```uscita
132 5555
```

## Checking what arrives {#checking-what-arrives}
Describe the allowed form and refuse everything else.

```esempio
// Accepts a username only if it has the expected form.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // It must begin with a lowercase letter and have from 3 to 16 characters among letters, digits and underscores.
    static boolean valid(String name) { return name.matches("[a-z][a-z0-9_]{2,15}"); }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Tries three names: the second one is too short, the third contains a command for a database.
        for (String name : List.of("ada_1815", "x", "ada'; --")) System.out.println("“" + name + "” " + (valid(name) ? "accepted" : "refused"));
    }
}
```
```uscita
“ada_1815” accepted
“x” refused
“ada'; --” refused
```

## A copy for protection {#a-copy-for-protection}
Returning the inner array allows anyone to change it. A copy protects the object.

```esempio
// Shows what happens when an object hands over its own data instead of a copy.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // A gradebook.
    static class Gradebook {
        // The grades are private.
        private final int[] grades = {28, 30};
        // This method hands over its very own array.
        int[] exposed() { return grades; }
        // This one hands over a copy of it.
        int[] guarded() { return grades.clone(); }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Creates a gradebook.
        Gradebook r = new Gradebook();
        // Changes the copy: the gradebook does not change.
        r.guarded()[0] = 0;
        // The first grade is still 28.
        System.out.print(r.exposed()[0] + " ");
        // Changes the array that was handed over: it is the real one.
        r.exposed()[0] = 0;
        // The first grade has become 0.
        System.out.println(r.exposed()[0]);
    }
}
```
```uscita
28 0
```

## Constant-time comparison {#constant-time-comparison}
All the bytes are always examined: the time does not reveal how many were right.

```esempio
// Compares two secret codes always taking the same time, so that the duration does not reveal where they differ.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives the bytes of the two codes.
    static boolean equal(byte[] a, byte[] b) {
        // Different lengths: they are not equal.
        if (a.length != b.length) return false;
        // It will gather all the differences.
        int differences = 0;
        // Goes through everything, even after a difference: ^ gives zero if the bytes are equal, |= accumulates.
        for (int i = 0; i < a.length; i++) differences |= a[i] ^ b[i];
        // They are equal if none has been gathered.
        return differences == 0;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Two comparisons: equal codes and codes that differ in the last character.
        System.out.println(equal("a1b2c3".getBytes(), "a1b2c3".getBytes()) + " " + equal("a1b2c3".getBytes(), "a1b2c4".getBytes()));
    }
}
```
```uscita
true false
```

## Immutable objects {#immutable-objects}
Without methods that change it, an object can be shared without risks: every change produces a new object.

```esempio
// Creates a price that does not change after birth and that cannot be negative.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // A record contains data that cannot be changed.
    record Price(int cents) {
        // The check made at birth.
        Price {
            // A negative price is refused with an error.
            if (cents < 0) throw new IllegalArgumentException("negative price");
        }
        // The discount gives a new price and leaves the initial one intact.
        Price discounted(int percent) { return new Price(cents * (100 - percent) / 100); }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Twenty euros, in cents.
        Price full = new Price(2000);
        // Writes the discounted price and the full one, which has not changed.
        System.out.println(full.discounted(15) + " " + full);
        try {
            // Tries to create a negative one.
            new Price(-1);
        // Catches the error.
        } catch (IllegalArgumentException error) {
            // Writes the message.
            System.out.println(error.getMessage());
        }
    }
}
```
```uscita
Price[cents=1700] Price[cents=2000]
negative price
```

## A miniature processor {#a-miniature-processor}
The cycle fetch, decode, execute on a program of three instructions.

```esempio
// Simulates a miniature processor that computes the factorial of 5 with three types of instructions.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The program: every instruction has a name and a value.
        String[][] program = {{"multiply", "0"}, {"subtract", "1"}, {"jump_if", "0"}};
        // The registers a and n, and the count of the steps.
        int a = 1, n = 5, steps = 0;
        // pc points to the next instruction.
        for (int pc = 0; pc < program.length; steps++) {
            // Fetches the instruction and moves forward.
            String[] instruction = program[pc++];
            // Turns its value into a number.
            int value = Integer.parseInt(instruction[1]);
            // Chooses what to do according to the name.
            switch (instruction[0]) {
                // Multiplies a by n.
                case "multiply" -> a *= n;
                // Takes the value away from n.
                case "subtract" -> n -= value;
                // If n is not zero changes pc: goes back to the given instruction.
                case "jump_if" -> { if (n != 0) pc = value; }
                // An unknown name is an error.
                default -> throw new IllegalStateException();
            }
        }
        // Writes the result and how many steps were needed.
        System.out.println(a + " in " + steps + " steps");
    }
}
```
```uscita
120 in 15 steps
```
