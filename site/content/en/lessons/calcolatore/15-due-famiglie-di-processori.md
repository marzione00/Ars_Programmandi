---
titolo: Two families of processors
obiettivo: Comparing x86 and ARM on the same calculation.
---
Almost all computers use one of two instruction sets. x86 was born in 1978 with an Intel processor and dominates desktop computers and servers; ARM was born in the mid-1980s in Cambridge and works in phones, in tablets, in many laptops and in a growing number of servers. A program translated for one does not work on the other.

| | x86-64 | AArch64 |
|---|---|---|
| length of an instruction | from 1 to 15 bytes | always 4 bytes |
| general-purpose registers | 16 | 31 |
| operands of an addition | two: `add rax, rbx` | three: `add x0, x1, x2` |
| memory in calculations | allowed: `add rax, [v]` | excluded: first `ldr`, then `add` |
| return address | on the stack | in the register `x30` |
| division by zero | exception | result 0 |

## Two philosophies

In the 1970s memory was scarce and programs were often written by hand: it was useful to have rich instructions, which did a lot in a few bytes. This approach was called CISC. In the 1980s some research groups observed that compilers almost always used the simplest instructions, and proposed processors with few regular instructions, easy to execute quickly: it is the RISC approach, from which the R of ARM comes.

Today the distance has shrunk. An x86 processor divides complex instructions into elementary operations similar to the RISC ones, and ARM has added compound instructions. Performance depends much more on the internal design than on the instruction set. One advantage remains for decoding: with a fixed length the processor knows where every instruction begins without having read it.

## The same calculation

The addition of three values in memory shows the differences of the table.
:::r python cpp java
The program is identical on both processors: what changes is the instructions produced by the compiler or contained in the interpreter. To see them, open the same example in the x86 assembly and ARM assembly laboratories.
:::
:::r
```esempio vista="istruzioni"
# Adds three numbers: the same work, to compare the instructions of two families of processors.

# The three numbers.
v <- c(121, 118, 124)
# The sum starts from zero.
total <- 0
# Adds one number at a time.
for (x in v) total <- total + x
# Shows the result.
total
```
```uscita
[1] 363
```
:::
:::python
```esempio vista="istruzioni"
# Adds three numbers: the same work, to compare the instructions of two families of processors.

# The three numbers.
v = [121, 118, 124]
# The sum starts from zero.
total = 0
# Takes one number at a time.
for x in v:
    # Adds it.
    total += x
# Writes the result.
print(total)
```
```uscita
363
```
:::
:::cpp
```esempio vista="istruzioni"
// Adds three numbers: the same work, to compare the instructions of two families of processors.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The three numbers.
    int v[] = {121, 118, 124};
    // The sum starts from zero.
    int total = 0;
    // Adds one number at a time.
    for (int x : v) total += x;
    // Writes the result.
    std::cout << total << "\n";
}
```
```uscita
363
```
:::
:::java
```esempio vista="istruzioni"
// Adds three numbers: the same work, to compare the instructions of two families of processors.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The three numbers.
        int[] v = {121, 118, 124};
        // The sum starts from zero.
        int total = 0;
        // Adds one number at a time.
        for (int x : v) total += x;
        // Writes the result.
        System.out.println(total);
    }
}
```
```uscita
363
```
:::
:::assembly
```esempio vista="istruzioni"
; Adds three numbers: the same work, to compare the instructions of two families of processors.

; From here on there are the data, already written in memory at the start.
section .data
; The three numbers, eight bytes each.
v dq 121, 118, 124

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Reads the first one into a register.
    mov rbx, [v]
    ; x86 can read from memory and add in a single instruction.
    add rbx, [v + 8]
    ; The same with the third.
    add rbx, [v + 16]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 363
```
:::
:::arm
```esempio vista="istruzioni"
// Adds three numbers: the same work, to compare the instructions of two families of processors.

// From here on there are the data, already written in memory at the start.
.data
// The three numbers, eight bytes each.
v: .quad 121, 118, 124

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // An address does not fit in a four-byte instruction: ARM reads it from a reserve close to the program.
    ldr x0, =v
    // ldp reads two numbers at once.
    ldp x1, x2, [x0]
    // Reads the third one.
    ldr x3, [x0, #16]
    // On ARM calculations happen only between registers.
    add x19, x1, x2
    // Adds the third one.
    add x19, x19, x3

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 363
```
:::
:::assembly
Here three instructions of 8 bytes are enough, 24 bytes in all. ARM needs five of 4 bytes, plus the 8 bytes of the address of `v`: the **Instructions** view shows how they are divided.
:::
:::arm
Here five instructions of 4 bytes are needed, plus the 8 bytes of the address of `v`. On x86 three of 8 bytes are enough: the **Instructions** view shows how they are divided.
:::
## Running the other one

A program for x86 can run on an ARM computer if someone translates its instructions, before the start or one piece at a time during execution. It is what the systems that accompany the passage from one family to the other do. A simulator, like the one of this laboratory, does instead in a program what the processor would do with its circuits: it is slower and shows every step.
