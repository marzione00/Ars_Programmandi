---
titolo: Pointers and memory
obiettivo: Addresses, objects on the heap, ownership and linked lists.
---

## Address and content {#address-and-content}
`&` gives the address, `*` reaches what is at that address.

```esempio
// Changes a variable by going through its address in memory.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // A variable that contains 42.
    int price = 42;
    // int* is a pointer, that is a variable that contains an address. &price is the address of price.
    int* p = &price;
    // *p is the variable at that address: here it receives 50.
    *p = 50;
    // price has changed; the comparison confirms that p points to that very variable.
    std::cout << price << " " << (p == &price ? "same address" : "different addresses") << "\n";
}
```
```uscita
50 same address
```

## Swapping two variables {#swapping-two-variables}
The function receives the addresses and changes the original variables.

```esempio
// Swaps the content of two variables by giving the function their addresses.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The function receives two addresses.
void swap(int* a, int* b) {
    // Sets aside the value at the first address.
    int temp = *a;
    // Copies the second value there.
    *a = *b;
    // Puts the value set aside at the second address.
    *b = temp;
}

// The program begins here: main is the first function to run.
int main() {
    // The two variables to swap.
    int x = 3, y = 8;
    // The sign & passes the addresses.
    swap(&x, &y);
    // Now the values are swapped.
    std::cout << x << " " << y << "\n";
}
```
```uscita
8 3
```

## Going through an array {#going-through-an-array}
Adding 1 to a pointer means moving forward by one element, whatever its size.

```esempio
// Goes through an array with a pointer that moves forward one element at a time.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // An array of four integers, one beside the other in memory.
    int v[] = {10, 20, 30, 40};
    // p starts from the first element; ++p goes to the next one; v + 4 is the point right after the last one. p - v is the position.
    for (const int* p = v; p != v + 4; ++p) std::cout << *p << "@" << (p - v) << " ";
    // Starts a new line.
    std::cout << "\n";
}
```
```uscita
10@0 20@1 30@2 40@3 
```

## An object on the heap {#an-object-on-the-heap}
`unique_ptr` frees the object by itself when it leaves the scene: no `delete` to remember.

```esempio
// Shows that an object created on the heap is destroyed by itself when its owner disappears. The heap
// is the area of memory for objects that do not belong to a single function.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds pair and the tools to move values.
#include <utility>

// Describes a sensor.
struct Sensor {
    // It has a name.
    std::string name;
    // The constructor runs when it is created: it keeps the name and announces it.
    Sensor(std::string n) : name(std::move(n)) { std::cout << "on " << name << "\n"; }
    // The destructor, with the tilde, runs when the object disappears.
    ~Sensor() { std::cout << "off " << name << "\n"; }
};

// The program begins here: main is the first function to run.
int main() {
    // A brace by itself opens a block: what is created in here disappears when it closes.
    {
        // make_unique creates the sensor on the heap and gives a pointer to it, its only owner.
        auto s = std::make_unique<Sensor>("temperature");
        // The arrow reaches a piece of data of the object pointed to.
        std::cout << "reading from " << s->name << "\n";
    }
    // The block is over: the sensor has already been destroyed.
    std::cout << "end\n";
}
```
```uscita
on temperature
reading from temperature
off temperature
end
```

## An object with several owners {#an-object-with-several-owners}
`shared_ptr` counts the owners; the object disappears with the last one.

```esempio
// A document with several owners: it stays in memory as long as at least one exists.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// The program begins here: main is the first function to run.
int main() {
    // make_shared creates the text and a pointer that counts the owners.
    auto document = std::make_shared<std::string>("report");
    // use_count() says how many there are: one.
    std::cout << document.use_count() << " ";
    // Opens a block.
    {
        // Copying the pointer adds an owner, without copying the text.
        auto copy = document;
        // Changes the shared text by going through the copy.
        *copy += " signed";
        // Now there are two owners.
        std::cout << document.use_count() << " ";
    }
    // When the block closes the copy is gone: one is left, and the text is the changed one.
    std::cout << document.use_count() << " " << *document << "\n";
}
```
```uscita
1 2 1 report signed
```

## Moving instead of copying {#moving-instead-of-copying}
`std::move` gives up the content: the new vector takes the block already prepared and the old one is left empty.

```esempio
// Passes a list of a thousand numbers to another variable without copying them.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds pair and the tools to move values.
#include <utility>

// The program begins here: main is the first function to run.
int main() {
    // A vector of a thousand elements, all equal to 7.
    std::vector<int> source(1000, 7);
    // Remembers where its data are.
    const int* block = source.data();
    // move() gives the data to the new variable.
    std::vector<int> target = std::move(source);
    // The data have stayed in the same place; the source is now empty and the target has a thousand of them.
    std::cout << std::boolalpha << (target.data() == block) << " " << source.size() << " " << target.size() << "\n";
}
```
```uscita
true 0 1000
```

## Linked list {#linked-list}
Every node owns the next one: destroying the first frees the whole chain.

```esempio
// Builds a linked list: every node contains a value and owns the node that follows.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>
// Adds the pointers that free memory by themselves.
#include <memory>
// Adds pair and the tools to move values.
#include <utility>

// Describes a node.
struct Node {
    // The value it contains.
    int value;
    // The pointer to the next node, which it owns.
    std::unique_ptr<Node> next_one;
};

// The program begins here: main is the first function to run.
int main() {
    // head points to the first node; for now there is none.
    std::unique_ptr<Node> head;
    // Adds every node in front: the new one receives the old head as its next one.
    for (int n : {3, 2, 1}) head = std::make_unique<Node>(n, std::move(head));
    // Starts from the head and follows the links; nullptr means “no node”.
    for (const Node* p = head.get(); p != nullptr; p = p->next_one.get()) std::cout << p->value << " → ";
    // When it reaches the end, says so.
    std::cout << "end\n";
}
```
```uscita
1 → 2 → 3 → end
```

## Search tree {#search-tree}
The smaller values go to the left, the others to the right: the visit returns them in order.

```esempio
// Builds a tree in which the smaller values are on the left and the others on the right: visiting it, they come out in order.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>
// Adds the pointers that free memory by themselves.
#include <memory>

// Describes a node of the tree.
struct Node {
    // The value.
    int value;
    // The two branches, empty until they are needed.
    std::unique_ptr<Node> left, right;
};
// Receives the pointer itself, not a copy, so it can fill it.
void insert(std::unique_ptr<Node>& node, int value) {
    // If the place is empty creates the node there.
    if (!node) node = std::make_unique<Node>(value);
    // Otherwise chooses the branch according to the value and tries again from that point.
    else insert(value < node->value ? node->left : node->right, value);
}
// Visits the tree starting from a node.
void visit(const Node* node) {
    // An empty branch: goes back.
    if (!node) return;
    // First the left branch, with the smaller values.
    visit(node->left.get());
    // Then the value of this node.
    std::cout << node->value << " ";
    // Finally the right branch.
    visit(node->right.get());
}

// The program begins here: main is the first function to run.
int main() {
    // The tree starts empty.
    std::unique_ptr<Node> root;
    // Inserts six numbers in no particular order.
    for (int n : {50, 30, 70, 20, 40, 60}) insert(root, n);
    // Writes them: they come out in increasing order.
    visit(root.get());
    // Starts a new line.
    std::cout << "\n";
}
```
```uscita
20 30 40 50 60 70 
```

## Stack and heap {#stack-and-heap}
The local variable is in the frame of the function, the object created with `new` on the heap until someone frees it.

```esempio vista="perche"
// Compares a local variable, which disappears by itself, and one created on the heap, which must be freed.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // A local variable: it is on the stack, the memory of the function in progress.
    int locale = 1;
    // new creates an integer on the heap and gives its address.
    int* far = new int(2);
    // Adds the two values; the asterisk reads the far one.
    std::cout << locale + *far << "\n";
    // delete gives the memory back: forgetting it would leave the memory taken.
    delete far;
    // Clears the pointer, which would otherwise point to memory that is no longer its own.
    far = nullptr;
    // Checks that it has been cleared.
    std::cout << (far == nullptr ? "pointer cleared" : "") << "\n";
}
```
```uscita
3
pointer cleared
```
