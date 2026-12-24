---
titolo: Structures and classes
obiettivo: Gathering data and operations in a new type.
---
A structure gathers several values under a single name. Every value, called a member, is reached with the point.

```esempio
// Defines a new type, the point, and a function that uses it.

// Adds the mathematical functions, such as the square root.
#include <cmath>
// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// struct gathers several pieces of data under one name.
struct Point {
    // The first coordinate, which is 0 if it is not given.
    double x = 0;
    // The second one.
    double y = 0;
};

// The function receives two points without copying them.
double distance(const Point& a, const Point& b) {
    // hypot() computes the length of the hypotenuse, that is the distance.
    return std::hypot(a.x - b.x, a.y - b.y);
}

// The program begins here: main is the first function to run.
int main() {
    // A point with the default values: the origin.
    Point origin;
    // A point with x = 3 and y = 4.
    Point p{3, 4};
    // Writes the distance, 5.
    std::cout << distance(origin, p) << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
5
```

## Classes

A class also contains the operations, called methods. The `private` members can be used only from inside: whoever uses the class has to go through the `public` methods, which can check the values received.

```esempio
// A class that protects its own data: the balance changes only through the expected operations.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the ready-made error types.
#include <stdexcept>
// Adds string, the type of texts.
#include <string>

// The word class opens the definition.
class Account {
public:
    // The constructor receives owner and initial balance and keeps them.
    Account(const std::string& owner, double initial) : owner(owner), balance(initial) {}
    // The deposit operation.
    void deposit(double amount) {
        // throw reports an error when the amount makes no sense.
        if (amount <= 0) throw std::invalid_argument("invalid amount");
        // Adds the amount.
        balance += amount;
    }
    // const promises that the operation does not change the account.
    double read_balance() const { return balance; }
    // Returns the name without copying it.
    const std::string& read_owner() const { return owner; }

private:
    // What follows private cannot be reached from outside.
    std::string owner;
    // The balance.
    double balance;
};

// The program begins here: main is the first function to run.
int main() {
    // Creates Ada’s account with 100 euros.
    Account c("Ada", 100);
    // Deposits 50 euros.
    c.deposit(50);
    // Reads name and balance with the expected operations.
    std::cout << c.read_owner() << ": " << c.read_balance() << "\n";
    try {
        // A negative amount: the account refuses it.
        c.deposit(-5);
    // catch catches the error.
    } catch (const std::invalid_argument& error) {
        // what() gives its message; the balance has stayed as it was.
        std::cout << "Refused: " << error.what() << "\n";
    }
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
Ada: 150
Refused: invalid amount
```

The constructor has the name of the class and runs when an object is created; after the colon there are the initial values of the members. `const` after the parameters says that the method does not change the object.

## Inheritance and virtual methods

A class can extend another one. A `virtual` method is chosen according to the actual type of the object, even when it is accessed through a reference or a pointer to the base class.

```esempio
// Two different shapes treated in the same way: each one knows how to compute its own area.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the pointers that free memory by themselves.
#include <memory>
// Adds vector, a list that can grow.
#include <vector>

// The class that describes what every shape can do.
class Shape {
public:
    // = 0 means that every shape will have to write its own version.
    virtual double area() const = 0;
    // It serves to free the objects of the derived classes correctly.
    virtual ~Shape() = default;
};

// A square is a shape.
class Square : public Shape {
public:
    // The constructor receives the side.
    Square(double side) : side(side) {}
    // override declares that this is the version of the square.
    double area() const override { return side * side; }
private:
    // The data of the square.
    double side;
};

// A rectangle is a shape too.
class Rectangle : public Shape {
public:
    // The constructor receives base and height.
    Rectangle(double b, double h) : b(b), h(h) {}
    // The version of the rectangle.
    double area() const override { return b * h; }
private:
    // The data of the rectangle.
    double b, h;
};

// The program begins here: main is the first function to run.
int main() {
    // A list of pointers to shapes: it can contain both squares and rectangles.
    std::vector<std::unique_ptr<Shape>> shapes;
    // Adds a square of side 3.
    shapes.push_back(std::make_unique<Square>(3));
    // Adds a rectangle of 2 by 5.
    shapes.push_back(std::make_unique<Rectangle>(2, 5));
    // The same call runs the right version every time.
    for (const auto& shape : shapes) std::cout << shape->area() << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
9
10
```

`= 0` declares a method without a body, which every derived class must provide. `override` asks the compiler to check that the method really redefines one of the base class.

## Esercizio: Counter with a limit {#contatore}
Complete the class `Counter`. The constructor receives the maximum value; `advance()` increases the value by one, but when the value has reached the maximum it takes it back to zero; `value()` returns the current value, which at the beginning is zero.

```inizio
#include <iostream>

class Counter {
public:
    Counter(int largest) : largest(largest) {}
    void advance() {
    }
    int value() const { return 0; }

private:
    int largest;
};

int main() {
    Counter c(2);
    for (int i = 0; i < 5; i++) {
        std::cout << c.value() << " ";
        c.advance();
    }
    std::cout << "\n";
    return 0;
}
```
```soluzione
#include <iostream>

class Counter {
public:
    Counter(int largest) : largest(largest) {}
    void advance() {
        if (current == largest) current = 0;
        else current++;
    }
    int value() const { return current; }

private:
    int largest;
    int current = 0;
};

int main() {
    Counter c(2);
    for (int i = 0; i < 5; i++) {
        std::cout << c.value() << " ";
        c.advance();
    }
    std::cout << "\n";
    return 0;
}
```
```sbagliata
class Counter {
public:
    Counter(int largest) : largest(largest) {}
    void advance() { current = (current + 1) % largest; }
    int value() const { return current; }

private:
    int largest;
    int current = 0;
};

int main() { return 0; }
```
```verifica nome="A counter with maximum 2" uscita="0 1 2 0 1 2 0 "
#include <iostream>
int main() {
    Counter c(2);
    for (int i = 0; i < 7; i++) { std::cout << c.value() << " "; c.advance(); }
    return 0;
}
```
```verifica nome="Two counters are independent" uscita="3 1"
#include <iostream>
int main() {
    Counter a(9), b(9);
    a.advance(); b.advance(); a.advance(); a.advance();
    std::cout << a.value() << " " << b.value() << "\n";
    return 0;
}
```
```suggerimento
The class needs a second private member that keeps the current value.
```
```suggerimento
With maximum 2 the values are 0, 1, 2 and then 0 again: the maximum is included.
```
