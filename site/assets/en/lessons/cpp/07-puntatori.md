---
titolo: Pointers and memory
obiettivo: Working with addresses and managing dynamic memory.
---
Memory is a sequence of numbered bytes, and the number of each byte is its address. A pointer is a variable that contains an address. The operator `&` gives the address of a variable, the operator `*` accesses the value that is at that address.

```esempio
// A pointer contains the address of another variable.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // A normal variable.
    int x = 5;
    // int* is a pointer to an integer; &x is the address of x.
    int* p = &x;
    // *p is the variable that is at that address: it changes x.
    *p = 7;
    // x and *p are the same thing, so both are 7.
    std::cout << x << " " << *p << "\n";
    // Compares the two addresses: 1 means true.
    std::cout << (p == &x) << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
7 7
1
```

`p` and `x` are two different variables: the first contains the address of the second. Changing `*p` means changing `x`.

## The null pointer

`nullptr` marks the absence of a valid address. Accessing `*p` when `p` is null is an error, which the laboratory reports with the line:

```esempio errore="null pointer"
// Shows what happens when using a pointer that points to nothing.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // nullptr is the address “nobody”.
    int* p = nullptr;
    // There is nothing to read: the laboratory stops the program.
    std::cout << *p << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```

## Arrays and pointers

The name of an array is converted into the address of its first element, and `p + i` is the address of the element that is `i` positions further on. The forms `p[i]` and `*(p + i)` have the same meaning.

```esempio
// An array and a pointer to its first element.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // Four integers next to each other in memory.
    int v[4] = {10, 20, 30, 40};
    // The name of the array becomes the address of the first element.
    int* p = v;
    // p + 2 moves forward by two elements; p[3] is another way of writing *(p + 3).
    std::cout << *p << " " << *(p + 2) << " " << p[3] << "\n";
    // sizeof gives the bytes taken: 4 for every int, 16 in all.
    std::cout << sizeof(int) << " bytes per element, " << sizeof(v) << " in all\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
10 30 40
4 bytes per element, 16 in all
```

## Dynamic memory

`new` reserves memory that stays taken until `delete` frees it. Forgetting `delete` wastes memory, using it after freeing it is an error. This is why modern programs entrust the task to a smart pointer, which frees the memory when it leaves its own block.

```esempio
// Compares two ways of creating an object: freeing it by hand or letting it happen by itself.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the pointers that free memory by themselves.
#include <memory>

// A type that tells when it is born and when it ends.
struct Probe {
    // Its only piece of data.
    int number;
    // The constructor runs at birth.
    Probe(int n) : number(n) { std::cout << "created " << number << "\n"; }
    // The destructor runs at the end.
    ~Probe() { std::cout << "freed " << number << "\n"; }
};

// The program begins here: main is the first function to run.
int main() {
    // new creates an object in the heap and gives its address.
    Probe* a = new Probe(1);
    // delete frees it: forgetting it would leave the memory taken.
    delete a;
    // A curly bracket opens a block.
    {
        // unique_ptr owns the object; auto lets the compiler choose the type.
        auto b = std::make_unique<Probe>(2);
        // -> reaches a piece of data of the object the pointer points to.
        std::cout << "in use " << b->number << "\n";
    }
    // The block is over, and object 2 has already been freed by itself.
    std::cout << "end\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
created 1
freed 1
created 2
in use 2
freed 2
end
```

`b->number` is equivalent to `(*b).number`.

## Esercizio: Minimum and maximum {#estremi}
Write the function `void bounds(const int* v, int n, int* smallest, int* largest)`, which examines the `n` elements of the array `v` and writes the smallest and the largest at the addresses received. You can assume that `n` is greater than zero.

```inizio
#include <iostream>

void bounds(const int* v, int n, int* smallest, int* largest) {
}

int main() {
    int data[5] = {4, 9, -2, 7, 3};
    int small = 0, large = 0;
    bounds(data, 5, &small, &large);
    std::cout << small << " " << large << "\n";
    return 0;
}
```
```soluzione
#include <iostream>

void bounds(const int* v, int n, int* smallest, int* largest) {
    *smallest = v[0];
    *largest = v[0];
    for (int i = 1; i < n; i++) {
        if (v[i] < *smallest) *smallest = v[i];
        if (v[i] > *largest) *largest = v[i];
    }
}

int main() {
    int data[5] = {4, 9, -2, 7, 3};
    int small = 0, large = 0;
    bounds(data, 5, &small, &large);
    std::cout << small << " " << large << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

void bounds(const int* v, int n, int* smallest, int* largest) {
    for (int i = 0; i < n; i++) {
        if (v[i] < *smallest) *smallest = v[i];
        if (v[i] > *largest) *largest = v[i];
    }
}

int main() { return 0; }
```
```sbagliata
#include <iostream>

void bounds(const int* v, int n, int* smallest, int* largest) {
    *smallest = *largest = v[0];
    for (int i = 0; i <= n; i++) {
        if (v[i] < *smallest) *smallest = v[i];
        if (v[i] > *largest) *largest = v[i];
    }
}

int main() { return 0; }
```
```verifica nome="Five numbers" uscita="-2 9"
#include <iostream>
int main() {
    int data[6] = {4, 9, -2, 7, 3, 1000}, a = 100, b = 100;
    bounds(data, 5, &a, &b);
    std::cout << a << " " << b << "\n";
    return 0;
}
```
```verifica nome="All negative, and any initial values" uscita="-9 -3"
#include <iostream>
int main() {
    int data[4] = {-3, -9, -5, 50}, a = 0, b = 0;
    bounds(data, 3, &a, &b);
    std::cout << a << " " << b << "\n";
    return 0;
}
```
```suggerimento
At the beginning the first element is both the minimum and the maximum: `*smallest = v[0];`.
```
```suggerimento
To read and change the value the asterisk is needed: `smallest` is an address, `*smallest` is the number.
```

## Esercizio: Linked list {#lista}
A node contains a value and the pointer to the next node, null for the last one. Write the function `int total(const Node* head)`, which goes through the list and returns the sum of the values. The empty list is represented by `nullptr` and has sum 0.

```inizio
#include <iostream>

struct Node {
    int value;
    Node* next_one;
};

int total(const Node* head) {
    return 0;
}

int main() {
    Node c{30, nullptr}, b{20, &c}, a{10, &b};
    std::cout << total(&a) << "\n";
    return 0;
}
```
```soluzione
#include <iostream>

struct Node {
    int value;
    Node* next_one;
};

int total(const Node* head) {
    int grand_total = 0;
    for (const Node* n = head; n != nullptr; n = n->next_one) {
        grand_total += n->value;
    }
    return grand_total;
}

int main() {
    Node c{30, nullptr}, b{20, &c}, a{10, &b};
    std::cout << total(&a) << "\n";
    return 0;
}
```
```sbagliata
#include <iostream>

struct Node {
    int value;
    Node* next_one;
};

int total(const Node* head) {
    int grand_total = 0;
    while (head->next_one != nullptr) {
        grand_total += head->value;
        head = head->next_one;
    }
    return grand_total;
}

int main() { return 0; }
```
```verifica nome="A list of three nodes" uscita="60"
#include <iostream>
int main() {
    Node c{30, nullptr}, b{20, &c}, a{10, &b};
    std::cout << total(&a) << "\n";
    return 0;
}
```
```verifica nome="The empty list" uscita="0"
#include <iostream>
int main() {
    std::cout << total(nullptr) << "\n";
    return 0;
}
```
```suggerimento
Use a pointer that starts from `head` and at every pass moves to `n->next_one`.
```
```suggerimento
The loop goes on as long as the pointer is different from `nullptr`: in this way the empty list is handled correctly too.
```
