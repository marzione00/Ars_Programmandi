---
titolo: From logic gates to the ALU
obiettivo: Building an addition with elementary circuits and understanding what the clock marks.
---
A processor contains billions of transistors, switches controlled by a voltage. A few transistors connected together form a logic gate, a circuit that receives one or two bits and returns one. All the rest, from addition to memory, is built with these gates.

| Inputs | AND | OR | XOR | NAND |
|---|---|---|---|---|
| 0, 0 | 0 | 0 | 0 | 1 |
| 0, 1 | 0 | 1 | 1 | 1 |
| 1, 0 | 0 | 1 | 1 | 1 |
| 1, 1 | 1 | 1 | 0 | 0 |

The NOT gate inverts its only input. With NAND alone all the others can be obtained, and the same holds for NOR, that is an inverted OR: the on-board computer of the Apollo missions was built almost entirely with NOR gates.

## Adding two binary digits

The addition of two bits produces a digit and a carry. The digit is 1 when the bits are different, so it is their XOR; the carry is 1 when they are both 1, so it is their AND. To add numbers with several digits every position also receives the carry of the previous one: the circuit that combines the three inputs is called a full adder.

The program repeats the full adder eight times, once per bit, using only the operations that correspond to the gates.
:::r
```esempio vista="perche"
# Adds two eight-bit numbers as a circuit does: one column at a time, with logic gates and carry.

# The first number, 01001101 in base two.
a <- 77L
# The second one, 00110111.
b <- 55L
# The carry starts from zero.
carry <- 0L
# The result, to be composed one bit at a time.
total <- 0L
# The eight columns, from the right.
for (k in 0:7) {
  # Takes bit k of the first number.
  x <- bitwAnd(bitwShiftR(a, k), 1L)
  # Takes bit k of the second one.
  y <- bitwAnd(bitwShiftR(b, k), 1L)
  # The digit of the sum: XOR is 1 when the bits at 1 are odd in number.
  digit <- bitwXor(bitwXor(x, y), carry)
  # The new carry: 1 when at least two of the three bits are 1.
  carry <- bitwOr(bitwAnd(x, y), bitwAnd(carry, bitwXor(x, y)))
  # Puts the digit in its place in the result.
  total <- total + bitwShiftL(digit, k)
}
# Shows the sum and the last carry.
c(total = total, carry = carry)
```
```uscita
total carry
  132     0
```
:::
:::python
```esempio vista="bit"
# Adds two eight-bit numbers as a circuit does: one column at a time, with logic gates and carry.

# The two numbers, 01001101 and 00110111 in base two.
a, b = 77, 55
# Carry and sum start from zero.
carry = total = 0
# The eight columns, from the right.
for k in range(8):
    # >> shifts bit k to the last place, & 1 isolates it.
    x, y = a >> k & 1, b >> k & 1
    # The digit of the sum: XOR is 1 when the bits at 1 are odd in number.
    digit = x ^ y ^ carry
    # The new carry: 1 when at least two of the three bits are 1.
    carry = x & y | carry & (x ^ y)
    # Puts the digit in its place in the result.
    total |= digit << k
# Writes the sum and the last carry.
print(total, "carry", carry)
```
```uscita
132 carry 0
```
:::
:::cpp
```esempio vista="bit"
// Adds two eight-bit numbers as a circuit does: one column at a time, with logic gates and carry.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The two numbers, 01001101 and 00110111 in base two; carry and sum start from zero.
    int a = 77, b = 55, carry = 0, total = 0;
    // The eight columns, from the right.
    for (int k = 0; k < 8; ++k) {
        // >> shifts bit k to the last place, & 1 isolates it.
        int x = a >> k & 1, y = b >> k & 1;
        // The digit of the sum: XOR is 1 when the bits at 1 are odd in number.
        int digit = x ^ y ^ carry;
        // The new carry: 1 when at least two of the three bits are 1.
        carry = (x & y) | (carry & (x ^ y));
        // Puts the digit in its place in the result.
        total |= digit << k;
    }
    // Writes the sum and the last carry.
    std::cout << total << " carry " << carry << "\n";
}
```
```uscita
132 carry 0
```
:::
:::java
```esempio vista="bit"
// Adds two eight-bit numbers as a circuit does: one column at a time, with logic gates and carry.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The two numbers, 01001101 and 00110111 in base two; carry and sum start from zero.
        int a = 77, b = 55, carry = 0, total = 0;
        // The eight columns, from the right.
        for (int k = 0; k < 8; k++) {
            // >> shifts bit k to the last place, & 1 isolates it.
            int x = a >> k & 1, y = b >> k & 1;
            // The digit of the sum: XOR is 1 when the bits at 1 are odd in number.
            int digit = x ^ y ^ carry;
            // The new carry: 1 when at least two of the three bits are 1.
            carry = x & y | carry & (x ^ y);
            // Puts the digit in its place in the result.
            total |= digit << k;
        }
        // Writes the sum and the last carry.
        System.out.println(total + " carry " + carry);
    }
}
```
```uscita
132 carry 0
```
:::
:::assembly
```esempio vista="bit"
; Adds two eight-bit numbers as a circuit does: one column at a time, with logic gates and carry.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The first number, 01001101 in base two.
    mov rdi, 77
    ; The second one, 00110111.
    mov rsi, 55
    ; The sum, to be composed one bit at a time.
    mov rbx, 0
    ; The carry.
    mov r12, 0
    ; The column, from the right.
    mov rcx, 0
; The beginning of the loop.
cycle:
    ; Copies the first number…
    mov rax, rdi
    ; … takes the bit of the column to the last place…
    shr rax, cl
    ; … and isolates it.
    and rax, 1
    ; The same for the second number.
    mov rdx, rsi
    ; Shifts the bit of the column.
    shr rdx, cl
    ; Isolates it.
    and rdx, 1
    ; Copies the first bit.
    mov r8, rax
    ; XOR gives 1 if the two bits are different.
    xor r8, rdx
    ; Copies this result.
    mov r9, r8
    ; XOR with the carry: this is the digit of the sum.
    xor r9, r12
    ; AND between the carry and “different”: one way of having a carry.
    and r12, r8
    ; AND between the two bits: the other way.
    and rax, rdx
    ; OR joins the two ways: it is the new carry.
    or r12, rax
    ; Takes the digit to its place.
    shl r9, cl
    ; Adds it to the sum.
    or rbx, r9
    ; Goes to the next column.
    inc rcx
    ; Compares with 8.
    cmp rcx, 8
    ; If columns are left, repeats.
    jl cycle

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 132
r12 = 0
```
:::
:::arm
```esempio vista="bit"
// Adds two eight-bit numbers as a circuit does: one column at a time, with logic gates and carry.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The first number, 01001101 in base two.
    mov x0, #77
    // The second one, 00110111.
    mov x1, #55
    // The sum, to be composed one bit at a time.
    mov x19, #0
    // The carry.
    mov x20, #0
    // The column, from the right.
    mov x2, #0
// The beginning of the loop: takes the bit of the column to the last place…
1:  lsr x3, x0, x2
    // … and isolates it.
    and x3, x3, #1
    // The same for the second number.
    lsr x4, x1, x2
    // Isolates it.
    and x4, x4, #1
    // XOR, which ARM calls eor, gives 1 if the two bits are different.
    eor x5, x3, x4
    // XOR with the carry: this is the digit of the sum.
    eor x6, x5, x20
    // AND between the carry and “different”: one way of having a carry.
    and x20, x20, x5
    // AND between the two bits: the other way.
    and x3, x3, x4
    // OR joins the two ways: it is the new carry.
    orr x20, x20, x3
    // Takes the digit to its place.
    lsl x6, x6, x2
    // Adds it to the sum.
    orr x19, x19, x6
    // Goes to the next column.
    add x2, x2, #1
    // Compares with 8.
    cmp x2, #8
    // If columns are left, repeats.
    b.lt 1b

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 132
x20 = 0
```
:::
In the circuit the adders all exist together, next to each other, and the carry passes from each one to the next. Waiting for the carry is the speed limit of this construction. Processors use more elaborate versions of it, which compute the carries of several positions in advance, and complete a 64-bit addition in a single cycle.

## A circuit that chooses

The arithmetic and logic unit, ALU, contains a circuit for every operation. They all compute at the same moment; a selector, called a multiplexer, lets a single result through, according to the bits of the instruction. Subtraction uses the adder too: the bits of the second number are inverted and the initial carry is set to 1, that is the two’s complement is added.

## Remembering a bit

The gates seen so far forget: when the inputs are removed, the output changes. Connecting the output of two gates to the input of the other gives a circuit with two stable states, the latch, which keeps a bit as long as it receives power. Two latches in a row form a flip-flop, which accepts a new value only at a precise signal. A register is a row of 64 flip-flops. The cache uses a similar cell, of six transistors; RAM uses one with a single transistor and a capacitor, smaller and cheaper, which loses its charge and has to be written again several times per second.

## The clock

A signal that oscillates at regular intervals tells all the registers when to accept the new value. Between one beat and the next the signals have to cross the gates and settle. At 4 GHz the time available is a quarter of a billionth of a second: in that interval light covers about seven centimeters. Raising the frequency beyond these values requires more voltage and produces more heat, and for about twenty years designers have looked for speed above all by making several units work together.
