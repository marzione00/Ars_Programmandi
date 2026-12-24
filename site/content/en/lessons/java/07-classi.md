---
titolo: Classes and objects
obiettivo: Gathering data and operations, protecting the state of an object.
---
A class describes a type of object: the fields contain the data, the methods the operations. `new` creates an object and runs the constructor, which has the name of the class and prepares the fields.

```esempio
// A class that protects its own data: the balance changes only with the expected operations.

// The word class opens the definition.
class Account {
    // private prevents using the data from outside; final prevents changing them.
    private final String owner;
    // The balance.
    private double balance;

    // The constructor has the name of the class and prepares a new object.
    Account(String owner, double initial) {
        // this distinguishes the data of the object from the parameter with the same name.
        this.owner = owner;
        // The initial balance.
        this.balance = initial;
    }

    // The deposit operation.
    void deposit(double amount) {
        // throw reports an error when the amount makes no sense.
        if (amount <= 0) throw new IllegalArgumentException("invalid amount");
        // Adds the amount.
        balance += amount;
    }

    // Allows the balance to be read without being changed.
    double getBalance() { return balance; }

    // Declares that the following method replaces the one that every object already has.
    @Override
    // toString() decides how the object appears when it is written.
    public String toString() { return owner + ": " + balance; }
}

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // new creates an object; first refers to it.
        Account first = new Account("Ada", 100);
        // A second object, with its own data.
        Account second = new Account("Alan", 20);
        // Deposits 50 in the first account.
        first.deposit(50);
        // Writes the object using toString().
        System.out.println(first);
        // The second account has not changed.
        System.out.println(second.getBalance());
    }
}
```
```uscita
Ada: 150.0
20.0
```

`this` refers to the object on which the method was called and distinguishes the field `owner` from the parameter with the same name. The `private` fields can be used only inside the class: from outside one goes through the methods, which can refuse values that are not valid. A `final` field receives its value only once.

`println` calls the method `toString` of the object; `@Override` asks the compiler to check that the method redefines one that already exists.

## References

A variable of a class type contains a reference to the object. Assigning it to another variable does not copy the object.

```esempio
// Two variables can refer to the same object.

// A point with two coordinates.
class Point {
    // The two pieces of data, without private: they can be changed from outside.
    int x, y;
    // The constructor.
    Point(int x, int y) { this.x = x; this.y = y; }
}

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Creates a point.
        Point a = new Point(1, 2);
        // b is not a new point: it refers to that of a.
        Point b = a;
        // Changes the point going through b.
        b.x = 99;
        // The change can be seen from a too; == gives true because there is only one object.
        System.out.println(a.x + " " + (a == b));
        // null means “no object”.
        Point c = null;
        // It can be checked before using the variable.
        System.out.println(c == null);
    }
}
```
```uscita
99 true
true
```

`null` marks the absence of an object; calling a method on `null` produces a `NullPointerException`.

## Records

For a class that contains only immutable data a `record` is enough: the compiler generates the constructor, the reading methods, `equals` and `toString`.

```esempio
// A record is a short class, made of data that do not change.

// In one line: data, constructor, comparison and writing.
record Point(double x, double y) {
    // It can have methods too.
    double distance(Point other) {
        // hypot() computes the distance between the two points.
        return Math.hypot(x - other.x, y - other.y);
    }
}

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Creates two points.
        Point a = new Point(0, 0), b = new Point(3, 4);
        // Asks a for its distance from b.
        System.out.println(a.distance(b));
        // A record writes itself, and equals() compares the data.
        System.out.println(b + " " + b.equals(new Point(3, 4)));
    }
}
```
```uscita
5.0
Point[x=3.0, y=4.0] true
```

## Esercizio: Counter with a limit {#contatore}
Complete the class `Counter`. The constructor receives the maximum value; `advance()` increases the value by one, but when the value has reached the maximum it takes it back to zero; `value()` returns the current value, which at the beginning is zero.

```inizio
class Counter {
    private final int largest;

    Counter(int largest) { this.largest = largest; }

    void advance() {
    }

    int value() { return 0; }
}

public class Main {
    public static void main(String[] args) {
        Counter c = new Counter(2);
        for (int i = 0; i < 5; i++) {
            System.out.print(c.value() + " ");
            c.advance();
        }
        System.out.println();
    }
}
```
```soluzione
class Counter {
    private final int largest;
    private int current = 0;

    Counter(int largest) { this.largest = largest; }

    void advance() {
        if (current == largest) current = 0;
        else current++;
    }

    int value() { return current; }
}

public class Main {
    public static void main(String[] args) {
        Counter c = new Counter(2);
        for (int i = 0; i < 5; i++) {
            System.out.print(c.value() + " ");
            c.advance();
        }
        System.out.println();
    }
}
```
```sbagliata
class Counter {
    private final int largest;
    private static int current = 0;
    Counter(int largest) { this.largest = largest; }
    void advance() { current = current == largest ? 0 : current + 1; }
    int value() { return current; }
}

public class Main {
    public static void main(String[] args) {}
}
```
```verifica nome="A counter with maximum 2" uscita="0 1 2 0 1 2 0 "
public class Check {
    public static void main(String[] args) {
        Counter c = new Counter(2);
        for (int i = 0; i < 7; i++) { System.out.print(c.value() + " "); c.advance(); }
    }
}
```
```verifica nome="Two counters are independent" uscita="3 1"
public class Check {
    public static void main(String[] args) {
        Counter a = new Counter(9), b = new Counter(9);
        a.advance(); b.advance(); a.advance(); a.advance();
        System.out.println(a.value() + " " + b.value());
    }
}
```
```suggerimento
The class needs a second private field that keeps the current value. Without `static`: every object must have its own.
```
```suggerimento
With maximum 2 the values are 0, 1, 2 and then 0 again: the maximum is included.
```

## Esercizio: Fractions {#frazione}
Write the record `Fraction(int num, int den)` with the method `Fraction times(Fraction factor)`, which returns the product reduced to lowest terms. Numerators and denominators are positive. For example 2/3 times 3/4 is 1/2.

```inizio
record Fraction(int num, int den) {
    Fraction times(Fraction factor) {
        return this;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Fraction(2, 3).times(new Fraction(3, 4)));
    }
}
```
```soluzione
record Fraction(int num, int den) {
    private static int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }

    Fraction times(Fraction factor) {
        int n = num * factor.num, d = den * factor.den, m = gcd(n, d);
        return new Fraction(n / m, d / m);
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Fraction(2, 3).times(new Fraction(3, 4)));
    }
}
```
```sbagliata
record Fraction(int num, int den) {
    Fraction times(Fraction factor) {
        return new Fraction(num * factor.num, den * factor.den);
    }
}

public class Main {
    public static void main(String[] args) {}
}
```
```verifica nome="2/3 times 3/4" uscita="1/2"
public class Check {
    public static void main(String[] args) {
        Fraction f = new Fraction(2, 3).times(new Fraction(3, 4));
        System.out.println(f.num() + "/" + f.den());
    }
}
```
```verifica nome="5/7 times 14/15" uscita="2/3"
public class Check {
    public static void main(String[] args) {
        Fraction f = new Fraction(5, 7).times(new Fraction(14, 15));
        System.out.println(f.num() + "/" + f.den());
    }
}
```
```verifica nome="5/11 times 11/13" uscita="5/13"
public class Check {
    public static void main(String[] args) {
        Fraction f = new Fraction(5, 11).times(new Fraction(11, 13));
        System.out.println(f.num() + "/" + f.den());
    }
}
```
```suggerimento
Multiply the numerators and the denominators together, then divide both by their greatest common divisor.
```
```suggerimento
The greatest common divisor is in the lesson on methods.
```
