---
titolo: Inside the computer
obiettivo: Bits, bytes, alignment, a miniature processor.
---

## Bits of a number {#bits-of-a-number}
`std::bitset` shows the binary digits and counts the ones among them.

```esempio
// Shows how two numbers, one positive and one negative, are written in bits.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds bitset, which shows a number as a row of bits.
#include <bitset>

// The program begins here: main is the first function to run.
int main() {
    // bitset<8> writes the number with eight bits; the negative ones begin with 1.
    for (int n : {5, -5}) std::cout << n << " = " << std::bitset<8>(n) << "\n";
    // count() counts the bits of 2026 that are on.
    std::cout << std::bitset<16>(2026).count() << " bits set to one in 2026\n";
}
```
```uscita
5 = 00000101
-5 = 11111011
8 bits set to one in 2026
```

## Masks {#masks}
AND isolates, OR turns on, XOR inverts, AND with the complement turns off.

```esempio
// Keeps three permissions in a single number, one bit for each, and turns them on and off.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds bitset, which shows a number as a row of bits.
#include <bitset>

// The program begins here: main is the first function to run.
int main() {
    // Every permission is a power of 2, that is a different bit.
    constexpr unsigned READ = 4, WRITE = 2, EXECUTE = 1;
    // | turns on two bits.
    unsigned permissions = READ | EXECUTE;
    // |= turns on writing too.
    permissions |= WRITE;
    // ~ inverts the bits and &= turns them off: it takes away the permission to run.
    permissions &= ~EXECUTE;
    // Writes the number and its three bits.
    std::cout << permissions << " " << std::bitset<3>(permissions) << "\n";
}
```
```uscita
6 110
```

## The order of the bytes {#the-order-of-the-bytes}
An integer seen as a sequence of bytes: the least significant one comes first.

```esempio
// Shows in which order the four bytes of a number are in memory.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the integer types with a precise number of bits.
#include <cstdint>

// The program begins here: main is the first function to run.
int main() {
    // A number in base 16, with four bytes easy to recognize.
    std::uint32_t n = 0x11223344;
    // Looks at the same number as a row of bytes.
    const auto* byte = reinterpret_cast<const unsigned char*>(&n);
    // Writes them in the order in which they are found: the least important is the first.
    for (int i = 0; i < 4; ++i) std::cout << std::hex << int(byte[i]) << " ";
    // Starts a new line.
    std::cout << "\n";
}
```
```uscita
44 33 22 11 
```

## Gaps between the fields {#gaps-between-the-fields}
A `double` must begin at a multiple of 8: the compiler inserts empty bytes. The order of the fields changes the size.

```esempio
// Shows that the order of the fields changes the space taken by a structure.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// A character, a number of eight bytes, another character: gaps remain in between.
struct Scattered { char a; double b; char c; };
// The same fields with the largest one in front: the gaps shrink.
struct Compact { double b; char a, c; };

// The program begins here: main is the first function to run.
int main() {
    // Writes the two sizes in bytes.
    std::cout << sizeof(Scattered) << " " << sizeof(Compact) << "\n";
}
```
```uscita
24 16
```

## How a float is made {#how-a-float-is-made}
Sign, exponent and mantissa are read by copying the bits into an integer.

```esempio
// Opens a floating-point number and shows the three parts that keep it: sign, exponent, mantissa.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds bitset, which shows a number as a row of bits.
#include <bitset>
// Adds the integer types with a precise number of bits.
#include <cstdint>
// Adds the functions for C-style texts.
#include <cstring>

// The program begins here: main is the first function to run.
int main() {
    // A number of four bytes; the f marks the type float.
    float x = -6.25f;
    // An integer of the same size.
    std::uint32_t bit;
    // memcpy() copies the bytes just as they are.
    std::memcpy(&bit, &x, sizeof bit);
    // The first bit is the sign; the next eight are the exponent, kept with 127 added.
    std::cout << "sign " << (bit >> 31) << ", exponent " << int(bit >> 23 & 255) - 127
              // The last 23 bits are the digits after the point.
              << ", mantissa " << std::bitset<23>(bit) << "\n";
}
```
```uscita
sign 1, exponent 2, mantissa 10010000000000000000000
```

## Integers that start again {#integers-that-start-again}
An unsigned 8-bit type has 256 values: after 255 comes 0.

```esempio
// Shows what happens when an eight-bit integer goes over its maximum.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the integer types with a precise number of bits.
#include <cstdint>

// The program begins here: main is the first function to run.
int main() {
    // uint8_t goes from 0 to 255.
    std::uint8_t n = 250;
    // Writes the number and increases it, eight times: after 255 it starts again from 0.
    for (int i = 0; i < 8; ++i) std::cout << int(n++) << " ";
    // Starts a new line.
    std::cout << "\n";
}
```
```uscita
250 251 252 253 254 255 0 1 
```

## An adder made of logic gates {#an-adder-made-of-logic-gates}
XOR gives the digit, AND and OR the carry: one bit at a time the sum is rebuilt.

```esempio
// Adds two numbers as circuits do: one bit at a time, with the carry.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// Receives the two numbers.
int total(int a, int b) {
    // At the beginning the carry is 0 and the result is empty.
    int carry = 0, result = 0;
    // Works from the least important bit to the most important one.
    for (int k = 0; k < 16; ++k) {
        // Takes bit k of each number.
        int x = a >> k & 1, y = b >> k & 1;
        // The bit of the sum is on if an odd number of the two bits and the carry are on.
        result |= (x ^ y ^ carry) << k;
        // There is a carry if at least two are on.
        carry = (x & y) | (carry & (x ^ y));
    }
    // Returns the sum.
    return result;
}

// The program begins here: main is the first function to run.
int main() {
    // Tries two sums.
    std::cout << total(77, 55) << " " << total(1234, 4321) << "\n";
}
```
```uscita
132 5555
```

## A miniature processor {#a-miniature-processor}
The cycle fetch, decode, execute on a program of four instructions, with two registers.

```esempio
// Simulates a miniature processor that computes the factorial of 5 with three types of instructions.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>

// enum class lists the possible operations.
enum class Op { Multiply, Subtract, JumpIfNotZero, Finish };
// An instruction is made of an operation and a value.
struct Instruction { Op op; int value; };

// The program begins here: main is the first function to run.
int main() {
    // The program: it multiplies, subtracts 1, goes back to the beginning if n is not zero, then ends.
    std::vector<Instruction> program{{Op::Multiply, 0}, {Op::Subtract, 1}, {Op::JumpIfNotZero, 0}, {Op::Finish, 0}};
    // The registers a and n, and the count of the steps.
    int a = 1, n = 5, steps = 0;
    // pc points to the next instruction; it goes on until Finish.
    for (std::size_t pc = 0; program[pc].op != Op::Finish; ++steps) {
        // Fetches the instruction and moves forward.
        auto [op, value] = program[pc++];
        // Multiplies a by n.
        if (op == Op::Multiply) a *= n;
        // Takes the value away from n.
        else if (op == Op::Subtract) n -= value;
        // The jump changes pc: the next instruction will be the given one.
        else if (n != 0) pc = value;
    }
    // Writes the result and how many steps were needed.
    std::cout << a << " in " << steps << " steps\n";
}
```
```uscita
120 in 15 steps
```

## Rows or columns {#rows-or-columns}
The same sum goes through the table in two ways. By rows, neighboring elements arrive together in the cache.

```esempio vista="cache"
// Fills a table and adds it up row by row, the order in which the data are in memory.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// A table of 16 by 16 integers, one row after the other in memory.
static int table[16][16];

// The program begins here: main is the first function to run.
int main() {
    // The sum starts from zero.
    int total = 0;
    // Goes through the rows.
    for (int r = 0; r < 16; ++r)
        // Inside every row goes through the columns and writes a value.
        for (int c = 0; c < 16; ++c) table[r][c] = r + c;
    // Goes through the rows again.
    for (int r = 0; r < 16; ++r)
        // Reading neighboring elements, the cache already has the following ones ready.
        for (int c = 0; c < 16; ++c) total += table[r][c];
    // Writes the sum.
    std::cout << total << "\n";
}
```
```uscita
3840
```
