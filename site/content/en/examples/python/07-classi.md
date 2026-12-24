---
titolo: Classes and objects
obiettivo: Putting data and operations together, extending a class, writing types of your own.
---

## Bank account {#bank-account}
The object keeps the balance and checks every operation.

```esempio
# Describes a bank account with a class: it puts together the data, owner and balance, and the operations allowed.

# class creates a new type of object, Account.
class Account:
    # __init__ prepares every new account. self is the object being worked on.
    def __init__(self, owner):
        # Keeps the name of the owner inside the object.
        self.owner = owner
        # The balance starts from zero.
        self.balance = 0

    # A method is a function that belongs to the class: this one, deposit, puts money in.
    def deposit(self, amount):
        # Checks that the amount is positive.
        if amount <= 0:
            # raise reports an error and stops the operation.
            raise ValueError("invalid amount")
        # Adds the amount to the balance of this account.
        self.balance += amount

    # The method withdraw takes money out.
    def withdraw(self, amount):
        # Checks whether there is enough money.
        if amount > self.balance:
            # If there is not enough it answers false and leaves the balance as it is.
            return False
        # Takes away the amount.
        self.balance -= amount
        # Answers true: the withdrawal succeeded.
        return True

# Creates an account in the name of Ada.
account = Account("Ada")
# Deposits 100: the object is before the point, the operation after it.
account.deposit(100)
# Withdraws 30: it succeeds, and the balance is 70.
print(account.withdraw(30), account.balance)
# Tries to withdraw 500: the answer is false and the balance does not change.
print(account.withdraw(500), account.balance)
```
```uscita
True 70
False 70
```

## Data classes {#data-classes}
`@dataclass` writes by itself the constructor, the comparison and the representation.

```esempio
# Creates a type Book that contains only data; Python writes the most common methods by itself.

# Loads the tool dataclass.
from dataclasses import dataclass

# Applied to the class, it prepares constructor, comparison and writing; order=True adds sorting.
@dataclass(order=True)
# The class Book.
class Book:
    # The first field is the year, an integer.
    year: int
    # The second one is the title, a text.
    title: str

# Creates two books and puts them in a list.
books = [Book(1979, "Gödel, Escher, Bach"), Book(1950, "Flatland")]
# Sorting uses the fields in order: the year first. Writes the oldest book.
print(sorted(books)[0])
# Two books with the same data are equal.
print(Book(1950, "Flatland") == books[1])
```
```uscita
Book(year=1950, title='Flatland')
True
```

## Inheritance {#inheritance}
The derived classes rewrite the method `area`; the loop does not need to know which shape it is dealing with.

```esempio
# Computes the area of different shapes by calling the same method for all of them.

# Loads the module that contains pi.
import math

# A general class: it says what every shape must be able to do.
class Shape:
    # The method area exists.
    def area(self):
        # Here, though, the calculation is missing: calling it on a generic shape gives an error.
        raise NotImplementedError

# Circle is a Shape: it inherits what the class between parentheses has.
class Circle(Shape):
    # A circle is created with its radius.
    def __init__(self, radius):
        # Keeps it.
        self.radius = radius
    # Gives its own version of area.
    def area(self):
        # Pi times the radius squared.
        return math.pi * self.radius ** 2

# Rectangle is a Shape too.
class Rectangle(Shape):
    # It is created with two sides.
    def __init__(self, base, height):
        # Keeps both in a single line.
        self.base, self.height = base, height
    # Its version of area.
    def area(self):
        # Base times height.
        return self.base * self.height

# Goes through two different shapes.
for shape in (Circle(1), Rectangle(3, 4)):
    # Writes the name of the class and the area: every object uses its own calculation.
    print(type(shape).__name__, round(shape.area(), 3))
```
```uscita
Circle 3.142
Rectangle 12
```

## Operators on a type of your own {#operators-on-a-type-of-your-own}
The methods with double underscores give a meaning to `+`, `*` and `print`.

```esempio
# Creates a type Vector that can be added and multiplied with the signs + and *.

# The class Vector.
class Vector:
    # Every vector is created with two components.
    def __init__(self, x, y):
        # Keeps them.
        self.x, self.y = x, y
    # __add__ says what to do when a + b is written.
    def __add__(self, other):
        # Returns a new vector with the components added.
        return Vector(self.x + other.x, self.y + other.y)
    # __mul__ says what to do when a * number is written.
    def __mul__(self, k):
        # Multiplies the two components.
        return Vector(self.x * k, self.y * k)
    # __repr__ says how to write the vector on the screen.
    def __repr__(self):
        # Writes it between parentheses.
        return f"({self.x}, {self.y})"

# The first vector.
a = Vector(1, 2)
# The second vector.
b = Vector(3, -1)
# Uses the two signs as with numbers.
print(a + b, a * 10)
```
```uscita
(4, 1) (10, 20)
```

## Computed properties {#computed-properties}
`@property` is used like a variable, but the value is computed and checked.

```esempio
# A thermometer that can be read in degrees Celsius or in kelvins and that refuses impossible temperatures.

# The class Thermometer.
class Thermometer:
    # It is created with a temperature in degrees Celsius.
    def __init__(self, celsius):
        # This assignment goes through the check written below.
        self.celsius = celsius

    # property makes a method readable as if it were a piece of data, without parentheses.
    @property
    # What happens when celsius is read.
    def celsius(self):
        # Returns the value that was kept; the initial underscore warns that it is reserved for the class.
        return self._celsius

    # setter marks the method to run when a value is assigned.
    @celsius.setter
    # Receives the new value.
    def celsius(self, value):
        # Checks that it is not below absolute zero.
        if value < -273.15:
            # Otherwise reports an error.
            raise ValueError("below absolute zero")
        # If it is fine, keeps it.
        self._celsius = value

    # Another computed piece of data.
    @property
    # The temperature in kelvins.
    def kelvin(self):
        # It is obtained every time from the one in Celsius.
        return self._celsius + 273.15

# Creates a thermometer at 20 degrees.
t = Thermometer(20)
# Reads the kelvins.
print(t.kelvin)
try:
    # Tries to assign an impossible temperature.
    t.celsius = -300
# except catches the error and gives it a name.
except ValueError as error:
    # Writes the message.
    print("Refused:", error)
```
```uscita
293.15
Refused: below absolute zero
```

## A stack {#a-stack}
The last element in is the first one out: it is useful, for example, to undo edits.

```esempio
# Builds a stack: the last element put in is the first to come out. It is useful, for example, to undo the latest edits.

# The class Stack.
class Stack:
    # A new stack.
    def __init__(self):
        # It is empty: the elements are in a list.
        self._items = []
    # push puts an element on top.
    def push(self, x):
        # Adds it at the end of the list.
        self._items.append(x)
    # remove takes the element on top.
    def remove(self):
        # pop() removes it from the list and returns it.
        return self._items.pop()
    # __len__ makes it possible to use len() on the stack.
    def __len__(self):
        # Says how many elements there are.
        return len(self._items)

# Creates a stack for the edits to a document.
edits = Stack()
# Takes three edits, one at a time.
for text in ("title", "bold", "image"):
    # Puts them on the stack.
    edits.push(text)
# Undoes the last one: it is the image.
print("undone:", edits.remove())
# Writes how many are left.
print("left:", len(edits))
```
```uscita
undone: image
left: 2
```

## Linked list {#linked-list}
Every node contains a value and the reference to the node that follows.

```esempio
# Builds a linked list: every node contains a value and points to the node that follows.

# The class Node.
class Node:
    # Receives the value and, if there is one, the next node.
    def __init__(self, value, next_one=None):
        # Keeps the value.
        self.value = value
        # Keeps the link; None means that nothing comes after.
        self.next_one = next_one

# Creates three nodes, one inside the other.
head = Node("a", Node("b", Node("c")))
# Adds a node in front: it only has to point to the old head.
head = Node("start", head)

# Begins from the first node.
node = head
# Goes on as long as there is a node.
while node:
    # Writes its value.
    print(node.value, end=" → ")
    # Goes to the next one.
    node = node.next_one
# When it reaches the end, says so.
print("end")
```
```uscita
start → a → b → c → end
```

## Objects to go through {#objects-to-go-through}
With `__iter__` an object can be used in a `for` loop.

```esempio
# An object that can be gone through with a loop: it gives the working days starting from any of them.

# The class Week.
class Week:
    # A piece of data of the class, shared by all its objects.
    days = ("Mon", "Tue", "Wed", "Thu", "Fri")
    # Every object has a starting day.
    def __init__(self, start):
        # Keeps it.
        self.start = start
    # __iter__ is called when someone goes through the object.
    def __iter__(self):
        # Counts five days.
        for k in range(5):
            # yield delivers one day at a time; % 5 makes it start again from Monday.
            yield self.days[(self.start + k) % 5]

# Starts from the day in position 3, Thursday, and gathers everything in a list.
print(list(Week(3)))
```
```uscita
['Thu', 'Fri', 'Mon', 'Tue', 'Wed']
```

## Class and object {#class-and-object}
A variable of the class is shared by all the objects; those created with `self` belong to each one.

```esempio
# Numbers the tickets: the count belongs to the class, the number and the name to every ticket.

# The class Ticket.
class Ticket:
    # There is only one of this piece of data, shared by all the tickets.
    issued = 0
    # What happens when a ticket is created.
    def __init__(self, name):
        # Increases the shared count.
        Ticket.issued += 1
        # Uses that count as the number of this ticket.
        self.number = Ticket.issued
        # Keeps the name.
        self.name = name

# The first ticket.
first = Ticket("Ada")
# The second one.
second = Ticket("Alan")
# Writes the two numbers and how many tickets have been issued.
print(first.number, second.number, Ticket.issued)
```
```uscita
1 2 2
```

## Values with a name {#values-with-a-name}
An enumeration lists the possible values and avoids typing errors in the texts.

```esempio
# Names the three states of a traffic light and links each one to its duration in seconds.

# Enum creates a closed list of values with a name.
from enum import Enum

# The type TrafficLight.
class TrafficLight(Enum):
    # Red lasts 30 seconds.
    RED = 30
    # Green 25.
    GREEN = 25
    # Yellow 5.
    YELLOW = 5

# Goes through the states in the order in which they are written.
for light in TrafficLight:
    # Writes the name and the value of each one.
    print(light.name, light.value, "seconds")
# From the value back to the state.
print(TrafficLight(25))
```
```uscita
RED 30 seconds
GREEN 25 seconds
YELLOW 5 seconds
TrafficLight.GREEN
```
