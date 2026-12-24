---
titolo: Interfaces and polymorphism
obiettivo: Treating objects of different classes in the same way.
---
An interface lists the methods that a class commits to provide with `implements`. Whoever uses the interface knows the operations available and can ignore how each class carries them out.

```esempio
// Two different shapes treated in the same way thanks to an interface.

// Makes List available, the list.
import java.util.List;

// An interface lists what a class promises to be able to do.
interface Shape {
    // Every shape will have to write its own version.
    double area();
    // default offers a ready-made version, which the classes can change.
    default String describe() { return String.format("area %.2f", area()); }
}

// implements: the square keeps the promise.
class Square implements Shape {
    // The side.
    private final double side;
    // The constructor.
    Square(double side) { this.side = side; }
    // The area of the square.
    public double area() { return side * side; }
}

// The circle is a shape too.
class Circle implements Shape {
    // The radius.
    private final double radius;
    // The constructor.
    Circle(double radius) { this.radius = radius; }
    // The area of the circle.
    public double area() { return Math.PI * radius * radius; }
    // Declares that an existing method is being replaced.
    @Override
    // Adds a word and then uses the ready-made version.
    public String describe() { return "circle, " + Shape.super.describe(); }
}

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A list that can contain any shape.
        List<Shape> shapes = List.of(new Square(3), new Circle(1));
        // Goes through the shapes without knowing their type.
        for (Shape f : shapes) {
            // Every object answers with its own version.
            System.out.println(f.describe());
        }
    }
}
```
```uscita
area 9.00
circle, area 3.14
```

The method that runs depends on the actual type of the object, whatever the type of the variable: this is what is called polymorphism. A `default` method provides a ready-made behavior, which the class can redefine.

## Extending a class

`extends` creates a class that inherits fields and methods from another one. An `abstract` class cannot be instantiated and can leave some methods without a body.

```esempio
// An abstract class gathers what clerks and consultants have in common.

// abstract: generic employees cannot be created.
abstract class Employee {
    // The name, common to all.
    private final String name;
    // The constructor, used by the derived classes.
    Employee(String name) { this.name = name; }
    // Allows the name to be read.
    String name() { return name; }
    // The pay is computed in different ways: every class will have to write it.
    abstract double pay();
}

// extends: a clerk is an employee.
class Clerk extends Employee {
    // The salary of the month.
    private final double monthly;
    // super() passes the name to the constructor of Employee.
    Clerk(String name, double monthly) { super(name); this.monthly = monthly; }
    // The pay of a clerk is fixed.
    double pay() { return monthly; }
}

// A consultant is an employee too.
class Consultant extends Employee {
    // The cost of one hour.
    private final double rate;
    // The hours worked.
    private final int hours;
    // The constructor receives three values.
    Consultant(String name, double rate, int hours) { super(name); this.rate = rate; this.hours = hours; }
    // The pay depends on the hours.
    double pay() { return rate * hours; }
}

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // An array of employees of different types.
        Employee[] all = {new Clerk("Ada", 2100), new Consultant("Alan", 45, 30)};
        // The total starts from zero.
        double total = 0;
        // Goes through all the employees.
        for (Employee d : all) {
            // pay() runs the right version every time.
            System.out.println(d.name() + " " + d.pay());
            // Adds to the total.
            total += d.pay();
        }
        // Writes the total.
        System.out.println(total);
    }
}
```
```uscita
Ada 2100.0
Alan 1350.0
3450.0
```

`super(name)` runs the constructor of the base class.

## An interface for sorting

`Comparator` describes a criterion of comparison. When an interface has a single method, it can be carried out on the spot with a function written as `parameters -> result`.

```esempio
// Sorts a list of cities first by name and then by number of inhabitants.

// Makes ArrayList available, a list that can be changed.
import java.util.ArrayList;
// Makes the tools for comparing available.
import java.util.Comparator;
// Makes List available, the list.
import java.util.List;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // A city is made of name and inhabitants.
    record City(String name, int inhabitants) {}

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A list that can be changed, with three cities.
        List<City> city = new ArrayList<>(List.of(
            new City("Lodi", 45000), new City("Pavia", 71000), new City("Como", 84000)));
        // The criterion is the name: c -> c.name() says which piece of data to look at.
        city.sort(Comparator.comparing(c -> c.name()));
        // The first in alphabetical order.
        System.out.println(city.get(0).name());
        // A criterion written in full: b before a gives the order from the largest.
        city.sort((a, b) -> b.inhabitants() - a.inhabitants());
        // Writes the names in a row.
        for (City c : city) System.out.print(c.name() + " ");
        // Starts a new line.
        System.out.println();
    }
}
```
```uscita
Como
Como Pavia Lodi 
```

## Esercizio: Sensors {#sensori}
The interface `Sensor` has the method `double read()`. Write the class `Constant`, which always returns the value received by the constructor, and the class `Corrected`, whose constructor receives another sensor and an offset: `read()` returns the reading of the other sensor plus the offset. Finally complete `average`, which computes the average of the readings of a list of sensors.

```inizio
import java.util.List;

interface Sensor {
    double read();
}

public class Main {
    static double average(List<Sensor> sensors) {
        return 0;
    }

    public static void main(String[] args) {
    }
}
```
```soluzione
import java.util.List;

interface Sensor {
    double read();
}

class Constant implements Sensor {
    private final double value;
    Constant(double value) { this.value = value; }
    public double read() { return value; }
}

class Corrected implements Sensor {
    private final Sensor inner;
    private final double offset;
    Corrected(Sensor inner, double offset) { this.inner = inner; this.offset = offset; }
    public double read() { return inner.read() + offset; }
}

public class Main {
    static double average(List<Sensor> sensors) {
        double sum = 0;
        for (Sensor s : sensors) sum += s.read();
        return sum / sensors.size();
    }

    public static void main(String[] args) {
        Sensor s = new Corrected(new Constant(20), 0.5);
        System.out.println(average(List.of(s, new Constant(21.5))));
    }
}
```
```sbagliata
import java.util.List;

interface Sensor {
    double read();
}

class Constant implements Sensor {
    private final double value;
    Constant(double value) { this.value = value; }
    public double read() { return value; }
}

class Corrected implements Sensor {
    private final double offset;
    Corrected(Sensor inner, double offset) { this.offset = offset; }
    public double read() { return offset; }
}

public class Main {
    static double average(List<Sensor> sensors) {
        double sum = 0;
        for (Sensor s : sensors) sum += s.read();
        return sum / sensors.size();
    }

    public static void main(String[] args) {}
}
```
```verifica nome="A corrected sensor" uscita="20.5"
public class Check {
    public static void main(String[] args) {
        Sensor s = new Corrected(new Constant(20), 0.5);
        System.out.println(s.read());
    }
}
```
```verifica nome="One correction on top of another" uscita="11.0"
public class Check {
    public static void main(String[] args) {
        System.out.println(new Corrected(new Corrected(new Constant(10), 2), -1).read());
    }
}
```
```verifica nome="The average of three sensors" uscita="4.0"
import java.util.List;

public class Check {
    public static void main(String[] args) {
        System.out.println(Main.average(List.of(new Constant(1), new Corrected(new Constant(3), 1), new Constant(7))));
    }
}
```
```verifica nome="A sensor whose reading changes" uscita="1.5 2.5"
public class Check {
    public static void main(String[] args) {
        double[] count = {0};
        Sensor correct = new Corrected(() -> ++count[0], 0.5);
        System.out.println(correct.read() + " " + correct.read());
    }
}
```
```suggerimento
`Corrected` keeps the other sensor, of whatever class it is, in a field of type `Sensor`.
```
```suggerimento
The methods of an interface are public: the class needs `public double read()`.
```
