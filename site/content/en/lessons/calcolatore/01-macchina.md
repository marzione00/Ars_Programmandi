---
titolo: The parts and the cycle
obiettivo: Recognizing the parts of a computer and the steps with which it executes an instruction.
---
A computer executes elementary instructions, one after the other, at great speed. A text on the screen, an image, a weather forecast always come down to four operations: copying a value, computing, comparing, going to another instruction. The work is divided among four parts.

| Part | Task | Without power |
|---|---|---|
| Processor, or CPU | executes the instructions and keeps a few values in the registers | loses everything |
| Memory, or RAM | contains the running program and its data | loses everything |
| Disk | keeps programs and files | keeps everything |
| Devices | screen, keyboard, network: they bring data in and out | |

A common link, the bus, carries addresses and data between these parts.

## Memory is a row of cells

RAM is a long row of numbered cells. Every cell contains one byte, that is eight binary digits, and its number is called an address. To read, the processor sends an address and receives the content; to write, it sends the address and the new value, which takes the place of the previous one. A variable is a name for whoever writes the program and a group of cells for the machine.

The same RAM also contains the instructions of the program, written as numbers. The idea dates back to 1945 and bears the name of John von Neumann: a program is a piece of data like any other, so it can be loaded, copied and replaced without changing the circuits.

## The cycle of an instruction

The processor always repeats the same steps.

1. **Fetch**: it takes from RAM the instruction at the address contained in a particular register, the program counter.
2. **Decode**: it recognizes the operation and the registers that are needed.
3. **Execute**: the arithmetic and logic unit, the ALU, computes.
4. **Memory**: if the instruction requires it, it reads or writes in RAM.
5. **Write back**: it keeps the result in a register.
6. **PC**: it updates the program counter, which now points to the next instruction.

A periodic signal, the clock, sets the pace. A 3 GHz clock beats three billion times per second.

## A program to follow

The program computes a discounted price.

:::python
```esempio vista=perche
# Computes a discounted price: three values, one subtraction, one result to show.

# Sets the price aside.
price = 42
# Sets the discount aside.
discount = 7
# Reads the two values, subtracts them and keeps the result.
final = price - discount
# Writes the result on the screen.
print(final)
```
```uscita
35
```
:::
:::cpp
```esempio vista=perche
// Computes a discounted price: three values, one subtraction, one result to show.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // int reserves four bytes for an integer and writes the price there.
    int price = 42;
    // The same for the discount.
    int discount = 7;
    // Reads the two values, subtracts them and keeps the result.
    int final = price - discount;
    // Writes the result on the screen.
    std::cout << final << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
35
```
:::
:::java
```esempio vista=perche
// Computes a discounted price: three values, one subtraction, one result to show.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // int reserves four bytes for an integer and writes the price there.
        int price = 42;
        // The same for the discount.
        int discount = 7;
        // Reads the two values, subtracts them and keeps the result.
        int ending = price - discount;
        // Writes the result on the screen.
        System.out.println(ending);
    }
}
```
```uscita
35
```
:::
:::r
```esempio vista=perche
# Computes a discounted price: three values, one subtraction, one result to show.

# Sets the price aside.
price <- 42
# Sets the discount aside.
discount <- 7
# Reads the two values, subtracts them and keeps the result.
final <- price - discount
# Writes the result on the screen.
print(final)
```
```uscita
[1] 35
```
:::
:::assembly
```esempio vista=perche
; Computes a discounted price: three values, one subtraction, one result to show.

; From here on there are the data, already written in memory at the start.
section .data
    ; Eight bytes of memory that contain the price.
    price dq 42
    ; Another eight with the discount.
    discount dq 7
    ; The place for the result, which for now is zero.
    final dq 0

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Brings the price from RAM to a register: the CPU computes only on registers.
    mov rax, [price]
    ; Reads the discount and the ALU subtracts it.
    sub rax, [discount]
    ; Takes the result back from the register to RAM.
    mov [final], rax
    ; Reads it again, as a check.
    mov rbx, [final]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 35
```
:::
:::arm
```esempio vista=perche
// Computes a discounted price: three values, one subtraction, one result to show.

// From here on there are the data, already written in memory at the start.
.data
// Eight bytes of memory that contain the price.
price: .quad 42
// Another eight with the discount.
discount: .quad 7
// The place for the result, which for now is zero.
final: .quad 0

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the price.
    ldr x0, =price
    // Brings the price from RAM to a register: the CPU computes only on registers.
    ldr x1, [x0]
    // Reads the next value, the discount.
    ldr x2, [x0, #8]
    // The ALU subtracts.
    sub x1, x1, x2
    // Takes the result back from the register to RAM.
    str x1, [x0, #16]
    // Reads it again, as a check.
    ldr x19, [x0, #16]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 35
```
:::

With **Slow motion** the program moves forward one phase at a time and the **Why** view explains what is happening in the machine at that moment.

:::python cpp java r
In the drawing the colors of the phases correspond to the parts of the computer.

| Phase | What happens |
|---|---|
| Read | a value goes from RAM to the processor |
| Evaluate | the ALU computes or compares |
| Assign | the result goes back to RAM |
| Print | the characters go out to a device |

A single line of the program therefore requires several steps, and every step in turn requires one or more instructions of the processor.
:::
:::assembly arm
In assembly every line is a single instruction, so the six phases can be seen directly. Some instructions use the Memory phase to read, others to write. A dashed phase is not needed by the current instruction.
:::

## The same parts in every program

:::python cpp java r
The following program contains a decision. The processor compares the two numbers, then chooses which instruction to execute: choosing means writing a different address in the program counter.
:::
:::assembly
The following program contains a decision. `cmp` compares the two numbers and leaves the outcome in the flags; the conditional jump reads them and, if the condition is true, writes another address in `rip`, the program counter of x86-64.
:::
:::arm
The following program contains a decision. `cmp` compares the two numbers and leaves the outcome in the flags; the conditional jump reads them and, if the condition is true, writes another address in `pc`, the program counter.
:::

:::python
```esempio vista=perche
# Decides whether to turn on a fan: the program takes one path or the other according to a comparison.

# The measured temperature.
temperature = 31
# Compares: the indented line runs only if the condition is true.
if temperature > 28:
    # Here the condition is true.
    print("Turn on the fan")
# This line runs in any case.
print("End")
```
```uscita
Turn on the fan
End
```
:::
:::cpp
```esempio vista=perche
// Decides whether to turn on a fan: the program takes one path or the other according to a comparison.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The measured temperature.
    int temperature = 31;
    // Compares: the block between curly brackets runs only if the condition is true.
    if (temperature > 28) {
        // Here the condition is true.
        std::cout << "Turn on the fan\n";
    }
    // This line runs in any case.
    std::cout << "End\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
Turn on the fan
End
```
:::
:::java
```esempio vista=perche
// Decides whether to turn on a fan: the program takes one path or the other according to a comparison.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The measured temperature.
        int temperature = 31;
        // Compares: the block between curly brackets runs only if the condition is true.
        if (temperature > 28) {
            // Here the condition is true.
            System.out.println("Turn on the fan");
        }
        // This line runs in any case.
        System.out.println("End");
    }
}
```
```uscita
Turn on the fan
End
```
:::
:::r
```esempio vista=perche
# Decides whether to turn on a fan: the program takes one path or the other according to a comparison.

# The measured temperature.
temperature <- 31
# Compares: the block between curly brackets runs only if the condition is true.
if (temperature > 28) {
  # Here the condition is true.
  cat("Turn on the fan\n")
}
# This line runs in any case.
cat("End\n")
```
```uscita
Turn on the fan
End
```
:::
:::assembly
```esempio vista=perche
; Decides whether to turn on a fan: the program takes one path or the other according to a comparison.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; 0 means fan off.
    mov rbx, 0
    ; The measured temperature.
    mov rax, 31
    ; Compares it with 28: the result turns on or off some bits called flags.
    cmp rax, 28
    ; jle looks at the flags and jumps to finish if the temperature does not go beyond 28.
    jle finish
    ; It arrives here only if there was no jump: 1 means on.
    mov rbx, 1
; The point where the two paths join.
finish:
    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 1
```
:::
:::arm
```esempio vista=perche
// Decides whether to turn on a fan: the program takes one path or the other according to a comparison.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // 0 means fan off.
    mov x19, #0
    // The measured temperature.
    mov x0, #31
    // Compares it with 28: the result turns on or off some bits called flags.
    cmp x0, #28
    // b.le looks at the flags and jumps to finish if the temperature does not go beyond 28.
    b.le finish
    // It arrives here only if there was no jump: 1 means on.
    mov x19, #1
// The point where the two paths join.
finish:
    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 1
```
:::

Changing the first number to 20 makes the execution take the other path. Loops and function calls use the same mechanism: a loop takes the counter back to a previous address, a call takes it to the beginning of the function.
