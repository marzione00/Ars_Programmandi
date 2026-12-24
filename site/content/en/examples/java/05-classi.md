---
titolo: Classes and interfaces
obiettivo: Objects, inheritance, interfaces, records and enumerations.
---

## Bank account {#bank-account}
The private field is changed only with the methods of the class.

```esempio
// Describes a bank account with a class: it puts together the balance and the only operations that can change it.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // class creates a new type, Account.
    static class Account {
        // private: the balance cannot be touched from outside. It starts from zero.
        private double balance;
        // deposit adds money.
        void deposit(double amount) {
            // throw reports an error when the amount is not positive, and stops the operation.
            if (amount <= 0) throw new IllegalArgumentException("invalid amount");
            // Adds the amount to the balance.
            balance += amount;
        }
        // withdraw answers true or false.
        boolean withdraw(double amount) {
            // If there is not enough money it answers false and leaves the balance as it is.
            if (amount > balance) return false;
            // Otherwise takes away the amount.
            balance -= amount;
            // Answers true.
            return true;
        }
        // balance only makes it possible to read the value.
        double balance() { return balance; }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // new creates an account.
        Account account = new Account();
        // Deposits 100: the object is before the point, the operation after it.
        account.deposit(100);
        // One withdrawal succeeds, the other does not; at the end 70 are left.
        System.out.println(account.withdraw(30) + " " + account.withdraw(500) + " " + account.balance());
    }
}
```
```uscita
true false 70.0
```

## Interfaces {#interfaces}
The loop knows only the interface: every class computes the area in its own way.

```esempio
// Computes the area of different shapes by calling the same method for all of them.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // An interface says what an object can do, without saying how.
    interface Shape { double area(); }
    // Circle promises to be a Shape.
    static class Circle implements Shape {
        // It has a radius; final says that after birth it does not change.
        final double radius;
        // The constructor receives the radius; this refers to the object being created.
        Circle(double radius) { this.radius = radius; }
        // Its way of computing the area.
        public double area() { return Math.PI * radius * radius; }
    }
    // Rectangle is a Shape too.
    static class Rectangle implements Shape {
        // It has two sides.
        final double base, height;
        // The constructor keeps them.
        Rectangle(double base, double height) { this.base = base; this.height = height; }
        // Its way of computing the area.
        public double area() { return base * height; }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Goes through two shapes of different types.
        for (Shape f : new Shape[] {new Circle(1), new Rectangle(3, 4)})
            // Writes the name of the class and the area rounded to two decimals.
            System.out.println(f.getClass().getSimpleName() + " " + Math.round(f.area() * 100) / 100.0);
    }
}
```
```uscita
Circle 3.14
Rectangle 12.0
```

## Records {#records}
A record is a class made only of data: constructor, comparison and text are already written.

```esempio
// Creates a type Point that contains only data; Java writes constructor, comparison and writing by itself.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // record lists the data: two integer coordinates.
    record Point(int x, int y) {
        // A method can be added: the distance from the origin with the Pythagorean theorem.
        double distance() { return Math.sqrt(x * x + y * y); }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Creates a point.
        Point p = new Point(3, 4);
        // Writes it, computes its distance and compares it with another equal point.
        System.out.println(p + " " + p.distance() + " " + p.equals(new Point(3, 4)));
    }
}
```
```uscita
Point[x=3, y=4] 5.0 true
```

## Abstract class {#abstract-class}
The shared part is in the abstract class, the part that changes in the derived ones.

```esempio
// Describes animals with a general class and leaves every animal its own sound.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // abstract: no objects of this class can be created, it serves as a base.
    static abstract class Animal {
        // Every animal has a name.
        private final String name;
        // The constructor keeps it.
        Animal(String name) { this.name = name; }
        // The sound is declared without being written: that is up to the classes that follow.
        abstract String sound();
        // introduce uses the sound even if it is not known here.
        String introduce() { return name + ": " + sound(); }
    }
    // Cat inherits what Animal has.
    static class Cat extends Animal {
        // super passes the name to the constructor of the base class.
        Cat(String name) { super(name); }
        // The sound of the cat.
        String sound() { return "meow"; }
    }
    // Dog inherits from Animal too.
    static class Dog extends Animal {
        // Passes the name.
        Dog(String name) { super(name); }
        // The sound of the dog.
        String sound() { return "woof"; }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Goes through a cat and a dog: each one introduces itself with its own sound.
        for (Animal a : List.of(new Cat("Whiskers"), new Dog("Argo"))) System.out.println(a.introduce());
    }
}
```
```uscita
Whiskers: meow
Argo: woof
```

## Enumerations {#enumerations}
Every value can have data of its own.

```esempio
// Describes a traffic light with three lights, each with its duration, and makes them follow one another.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // enum lists the only possible values.
    enum Light {
        // Every light has its seconds between parentheses.
        RED(30), GREEN(25), YELLOW(5);
        // The piece of data linked to every light.
        final int seconds;
        // The constructor keeps it.
        Light(int seconds) { this.seconds = seconds; }
        // ordinal() is the position in the list; the remainder of the division leads back to the first after the last.
        Light nextOne() { return values()[(ordinal() + 1) % values().length]; }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Begins from red.
        Light light = Light.RED;
        // Repeats four times.
        for (int i = 0; i < 4; i++) {
            // Writes the light and its duration.
            System.out.print(light + " " + light.seconds + "s → ");
            // Goes to the next one.
            light = light.nextOne();
        }
        // Shows that the cycle continues.
        System.out.println("…");
    }
}
```
```uscita
RED 30s → GREEN 25s → YELLOW 5s → RED 30s → …
```

## A generic stack {#a-generic-stack}
The same class works for any type of element.

```esempio
// Builds a stack for values of any type: the last one put in is the first to come out.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // T stands for the type of the items, decided by whoever uses the stack.
    static class Stack<T> {
        // The items are in a private list.
        private final ArrayList<T> items = new ArrayList<>();
        // push adds on top.
        void push(T x) { items.add(x); }
        // pop removes the last one and returns it.
        T pop() { return items.remove(items.size() - 1); }
        // is_empty says whether nothing is left.
        boolean empty() { return items.isEmpty(); }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A stack of texts for the edits to a document.
        Stack<String> edits = new Stack<>();
        // The first edit.
        edits.push("title");
        // The second one.
        edits.push("image");
        // Undoes them one at a time: the most recent first. The sign ! means “not”.
        while (!edits.empty()) System.out.println("undone: " + edits.pop());
    }
}
```
```uscita
undone: image
undone: title
```

## Linked list {#linked-list}
Every node contains a value and the reference to the next one.

```esempio vista="perche"
// Builds a linked list: every node contains a value and points to the node that follows.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Describes a node.
    static class Node {
        // The value.
        int value;
        // The link to the next node.
        Node nextOne;
        // The constructor keeps both.
        Node(int value, Node nextOne) { this.value = value; this.nextOne = nextOne; }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // null means “no node”: the list starts empty.
        Node head = null;
        // Adds every node in front: the new one receives the old head as its next one.
        for (int n = 3; n > 0; n--) head = new Node(n, head);
        // Starts from the head and follows the links until null.
        for (Node p = head; p != null; p = p.nextOne) System.out.print(p.value + " → ");
        // When it reaches the end, says so.
        System.out.println("end");
    }
}
```
```uscita
1 → 2 → 3 → end
```

## Equality of objects {#equality-of-objects}
Whoever rewrites `equals` also rewrites `hashCode`: sets use both.

```esempio
// Teaches Java when two books are the same book.

// Makes the collections available: lists, maps, sets.
import java.util.*;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The class Book.
    static class Book {
        // It has a title.
        final String title;
        // The constructor keeps it.
        Book(String title) { this.title = title; }
        // equals answers true if the other object is a Book with the same title. @Override makes the compiler check the name of the method.
        @Override public boolean equals(Object other) { return other instanceof Book l && l.title.equals(title); }
        // hashCode must be equal for equal objects: sets use it to search.
        @Override public int hashCode() { return title.hashCode(); }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A set, which accepts no duplicates.
        Set<Book> library = new HashSet<>();
        // Adds a book.
        library.add(new Book("Flatland"));
        // Adds another equal one: it is recognized and ignored.
        library.add(new Book("Flatland"));
        // There is only one book in the set.
        System.out.println(library.size() + " book");
    }
}
```
```uscita
1 book
```

## Shared fields {#shared-fields}
A `static` field belongs to the class and is shared by all the objects.

```esempio
// Numbers the tickets: the count belongs to the class, the number to every ticket.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The class Ticket.
    static class Ticket {
        // static: there is only one of this piece of data, shared by all the tickets.
        private static int issued = 0;
        // At birth every ticket increases the count and uses it as its number.
        final int number = ++issued;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Creates three tickets.
        Ticket a = new Ticket(), b = new Ticket(), c = new Ticket();
        // Writes the first number, the third one and how many have been issued.
        System.out.println(a.number + " " + c.number + " " + Ticket.issued);
    }
}
```
```uscita
1 3 3
```
