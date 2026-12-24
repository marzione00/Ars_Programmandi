---
titolo: Classes
obiettivo: Protected data, constructors, operators, inheritance.
---

## Bank account {#bank-account}
The balance is private: it changes only through the functions of the class.

```esempio
// Describes a bank account with a class: it puts together the balance and the only operations that can change it.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// class creates a new type, Account.
class Account {
    // The balance starts from zero. What comes before public is private: it cannot be touched from outside.
    double balance_ = 0;
public:
    // deposit adds the amount, but only if it is positive.
    void deposit(double amount) { if (amount > 0) balance_ += amount; }
    // withdraw answers true or false.
    bool withdraw(double amount) {
        // If there is not enough money it answers false and leaves the balance as it is.
        if (amount > balance_) return false;
        // Otherwise takes away the amount.
        balance_ -= amount;
        // Answers true.
        return true;
    }
    // balance makes it possible to read the value; const promises not to change the account.
    double balance() const { return balance_; }
};

// The program begins here: main is the first function to run.
int main() {
    // Creates an empty account.
    Account account;
    // Deposits 100: the object is before the point, the operation after it.
    account.deposit(100);
    // One withdrawal succeeds, the other does not; at the end 70 are left.
    std::cout << std::boolalpha << account.withdraw(30) << " " << account.withdraw(500) << " " << account.balance() << "\n";
}
```
```uscita
true false 70
```

## Operators on a type of your own {#operators-on-a-type-of-your-own}
By defining `+` and `<<` a new type is used like the ready-made ones.

```esempio
// Creates a type Vector that can be added and multiplied with the signs + and *.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// struct is a class in which everything is public.
struct Vector {
    // The two components.
    double x, y;
    // Says what to do when a + b is written: a new vector with the components added.
    Vector operator+(const Vector& other) const { return {x + other.x, y + other.y}; }
    // Says what to do when a * number is written.
    Vector operator*(double k) const { return {x * k, y * k}; }
};
// Says how to write a vector with <<.
std::ostream& operator<<(std::ostream& output, const Vector& v) {
    // Writes it between parentheses and returns the stream, so that other << can follow.
    return output << "(" << v.x << ", " << v.y << ")";
}

// The program begins here: main is the first function to run.
int main() {
    // Two vectors.
    Vector a{1, 2}, b{3, -1};
    // Uses the signs as with numbers.
    std::cout << a + b << " " << a * 10 << "\n";
}
```
```uscita
(4, 1) (10, 20)
```

## Inheritance and virtual functions {#inheritance-and-virtual-functions}
The pointer has type `Shape`, but the function called is that of the real class.

```esempio
// Computes the area of different shapes by calling the same function for all of them.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>
// Adds the pointers that free memory by themselves.
#include <memory>
// Adds the mathematical constants, such as pi.
#include <numbers>

// A generic shape.
struct Shape {
    // Makes it possible to destroy every type of shape correctly.
    virtual ~Shape() = default;
    // = 0 declares a function without a calculation: every concrete shape must provide its own.
    virtual double area() const = 0;
};
// Circle is a Shape: the colon says so.
struct Circle : Shape {
    // It has a radius.
    double radius;
    // The constructor receives it and keeps it.
    explicit Circle(double r) : radius(r) {}
    // Its way of computing the area; override checks that it matches the generic one.
    double area() const override { return std::numbers::pi * radius * radius; }
};
// Rectangle is a Shape too.
struct Rectangle : Shape {
    // It has two sides.
    double base, height;
    // The constructor keeps them.
    Rectangle(double b, double h) : base(b), height(h) {}
    // Its way of computing the area.
    double area() const override { return base * height; }
};

// The program begins here: main is the first function to run.
int main() {
    // A list of pointers to shapes of any type.
    std::vector<std::unique_ptr<Shape>> shapes;
    // Adds a circle of radius 1.
    shapes.push_back(std::make_unique<Circle>(1));
    // Adds a rectangle of 3 by 4.
    shapes.push_back(std::make_unique<Rectangle>(3, 4));
    // Asks each one for its area: the program chooses the calculation according to the object.
    for (const auto& f : shapes) std::cout << f->area() << "\n";
}
```
```uscita
3.14159
12
```

## Birth and death of an object {#birth-and-death-of-an-object}
The destructor runs on leaving the block, in the reverse order of the constructors: it is the safe way to give back a resource.

```esempio
// Shows in which order objects are born and disappear: + at birth, − at the end.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// An object that announces its own life.
struct Resource {
    // Its name, a letter.
    char name;
    // The constructor runs at birth.
    explicit Resource(char n) : name(n) { std::cout << "+" << name << " "; }
    // The destructor, with the tilde, runs when the object disappears.
    ~Resource() { std::cout << "-" << name << " "; }
};

// The program begins here: main is the first function to run.
int main() {
    // a is born.
    Resource a('a');
    // Opens a block.
    {
        // Inside, b is born.
        Resource b('b');
        // And then c. When the block closes they disappear, the last born first.
        Resource c('c');
    }
    // a is still here: it will disappear at the end of the program.
    std::cout << "| ";
}
```
```uscita
+a +b +c -c -b | -a 
```

## A generic container {#a-generic-container}
The stack works for any type; the compiler creates the version that is needed.

```esempio
// Builds a stack for values of any type: the last one put in is the first to come out.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds vector, a list that can grow.
#include <vector>
// Adds the ready-made error types.
#include <stdexcept>
// Adds pair and the tools to move values.
#include <utility>

// T stands for the type of the elements, decided by whoever uses the stack.
template <typename T>
// The class Stack.
class Stack {
    // The elements are in a private vector.
    std::vector<T> items_;
public:
    // push puts an element on top; move avoids a copy.
    void push(T x) { items_.push_back(std::move(x)); }
    // pop returns the element on top.
    T pop() {
        // If the stack is empty reports an error.
        if (items_.empty()) throw std::out_of_range("empty stack");
        // Takes the last element.
        T top = std::move(items_.back());
        // Removes it from the vector.
        items_.pop_back();
        // Returns it.
        return top;
    }
    // is_empty says whether nothing is left.
    bool is_empty() const { return items_.empty(); }
};

// The program begins here: main is the first function to run.
int main() {
    // A stack of texts for the edits to a document.
    Stack<std::string> edits;
    // The first edit.
    edits.push("title");
    // The second one.
    edits.push("image");
    // Undoes them one at a time: the most recent first.
    while (!edits.is_empty()) std::cout << "undone: " << edits.pop() << "\n";
}
```
```uscita
undone: image
undone: title
```

## Fractions {#fractions}
The constructor reduces the fraction to lowest terms: every object is already correct when it is created.

```esempio
// Creates a type Fraction that simplifies itself and is added with +.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the calculations on whole sequences, such as the sum.
#include <numeric>

// The class Fraction.
class Fraction {
    // Numerator and denominator.
    int n_, d_;
public:
    // The constructor divides both by their greatest common divisor, gcd.
    Fraction(int n, int d) : n_(n / std::gcd(n, d)), d_(d / std::gcd(n, d)) {}
    // The sum of two fractions, with the common denominator.
    friend Fraction operator+(Fraction a, Fraction b) { return {a.n_ * b.d_ + b.n_ * a.d_, a.d_ * b.d_}; }
    // How to write it: numerator, slash, denominator.
    friend std::ostream& operator<<(std::ostream& u, Fraction f) { return u << f.n_ << "/" << f.d_; }
};

// The program begins here: main is the first function to run.
int main() {
    // 1/3 + 1/6 makes 1/2; 6/8 becomes 3/4.
    std::cout << Fraction(1, 3) + Fraction(1, 6) << " " << Fraction(6, 8) << "\n";
}
```
```uscita
1/2 3/4
```

## Automatic comparisons {#automatic-comparisons}
With `<=>` the compiler writes all the comparisons, one member after the other.

```esempio
// Compares two versions of a program: first the larger number, then the smaller one, then the correction.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the tools for comparisons.
#include <compare>

// A version is made of three numbers.
struct Version {
    // The order in which they are written is that of the comparison.
    int larger, smaller, correction;
    // Asks the compiler to write all the comparisons by itself.
    auto operator<=>(const Version&) const = default;
};

// The program begins here: main is the first function to run.
int main() {
    // Versions 3.8.1 and 4.0.0.
    Version a{3, 8, 1}, b{4, 0, 0};
    // The first one comes before the second, and is equal to another 3.8.1.
    std::cout << std::boolalpha << (a < b) << " " << (a == Version{3, 8, 1}) << "\n";
}
```
```uscita
true true
```

## A shared member {#a-shared-member}
A static variable belongs to the class: all the objects share the same one.

```esempio
// Numbers the tickets: the count belongs to the class, the number to every ticket.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The class Ticket.
class Ticket {
    // static: there is only one of this piece of data, shared by all the tickets.
    static inline int issued_ = 0;
    // This one instead belongs to every single ticket.
    int number_;
public:
    // At birth it increases the shared count and uses it as its number.
    Ticket() : number_(++issued_) {}
    // Reads the number of a ticket.
    int number() const { return number_; }
    // Reads the shared count.
    static int issued() { return issued_; }
};

// The program begins here: main is the first function to run.
int main() {
    // Creates three tickets.
    Ticket a, b, c;
    // Writes the first number, the third one and how many have been issued.
    std::cout << a.number() << " " << c.number() << " " << Ticket::issued() << "\n";
}
```
```uscita
1 3 3
```

## One of several types {#one-of-several-types}
`std::variant` contains a value of one of the types listed; `visit` chooses the suitable action.

```esempio
// Keeps values of different types in the same list: an integer, a number with decimals, a text.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds vector, a list that can grow.
#include <vector>
// Adds variant, a value that can have different types.
#include <variant>

// using gives the name Value to a type that can contain one of the three.
using Value = std::variant<int, double, std::string>;

// The program begins here: main is the first function to run.
int main() {
    // A list with a value for each type.
    std::vector<Value> values{7, 2.5, std::string("text")};
    // Goes through them.
    for (const auto& value : values) {
        // visit() calls the small function with the value contained, whatever its type.
        std::visit([](const auto& v) { std::cout << v << " "; }, value);
        // index() says which of the three types is present, counting from 0.
        std::cout << "(type " << value.index() << ") ";
    }
    // Starts a new line.
    std::cout << "\n";
}
```
```uscita
7 (type 0) 2.5 (type 1) text (type 2)
```
