---
titolo: From text to execution
obiettivo: Following a line of a program down to the instructions that the machine executes.
---
A program is a text, while the processor recognizes only numbers: machine code. Between the two another program is therefore needed: a compiler, which translates the text once and for all, or an interpreter, which reads it and carries out the operations described. Languages differ in who does this work, in when it happens and in the result.

| Language | Who reads the text | When | Result |
|---|---|---|---|
| Assembly | the assembler | before execution | machine code, one instruction per line |
| C++ | the compiler | before execution | machine code |
| Java | the compiler | before execution | bytecode, which the virtual machine translates into machine code while it works |
| Python | the interpreter | at the start | bytecode, run by the interpreter |
| R | the interpreter | during execution | the structure of the line; bytecode for loops and repeated functions |

Bytecode is a code designed for a machine that does not exist as an object, the virtual machine. A program imitates its behavior on any computer.

## The average of three measurements

:::python cpp java r
The program computes an average. The **Instructions** view shows, for the line being executed, the instructions into which it was translated.
:::
:::assembly arm
The program computes an average between integers. The **Instructions** view shows the bytes into which the line being executed was translated.
:::

:::python
```esempio vista=istruzioni
# Computes the average of three measurements: it serves to see into which instructions every line is translated.

# Three measurements in a list.
measurements = [12, 15, 18]
# The sum starts from zero.
total = 0
# Takes one measurement at a time.
for m in measurements:
    # Adds it to the sum.
    total = total + m
# Divides by the number of measurements and writes.
print(total / len(measurements))
```
```uscita
15.0
```

For `total = total + m` the interpreter executes four instructions: it puts the value of `total` on top of a stack, then that of `m`, adds them, binds the result to the name. A fifth one goes back to the beginning of the loop. Each of these instructions is carried out by a part of the interpreter, which in turn is machine code: an addition in Python therefore costs dozens of processor instructions.
:::
:::cpp
```esempio vista=istruzioni
// Computes the average of three measurements: it serves to see into which instructions every line is translated.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // Three measurements next to each other in memory.
    int measurements[3] = {12, 15, 18};
    // The sum starts from zero.
    int total = 0;
    // The index goes from 0 to 2.
    for (int i = 0; i < 3; i++) {
        // Adds the measurement to the sum.
        total = total + measurements[i];
    }
    // Divides by three and writes.
    std::cout << total / 3 << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
15
```

For `total = total + measurements[i]` the instructions read `total` and `i` from the stack, multiply `i` by 4 because an `int` takes four bytes, add the address of the array, read the element, add and write the result. The multiplication by 4 becomes a shift by two bits, `shl`.

The laboratory produces WebAssembly, the code that the browser runs. On a computer the same compiler would produce x86-64 or ARM instructions. With optimizations active, moreover, it would keep `total` in a register and eliminate many reads and writes; here they are turned off, so that every line stays recognizable.
:::
:::java
```esempio vista=istruzioni
// Computes the average of three measurements: it serves to see into which instructions every line is translated.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Three measurements in an array.
        int[] measurements = {12, 15, 18};
        // The sum starts from zero.
        int total = 0;
        // Takes one measurement at a time.
        for (int m : measurements) {
            // Adds it to the sum.
            total = total + m;
        }
        // Divides by the number of measurements and writes.
        System.out.println(total / measurements.length);
    }
}
```
```uscita
15
```

For `total = total + m` the bytecode contains four instructions: `iload` copies the value of `total` onto the top of a stack, a second `iload` that of `m`, `iadd` adds them, `istore` keeps the result. The letter `i` marks the type `int`. The bytecode is identical on every computer; the virtual machine translates into machine code the parts that are repeated often, while the program is running.
:::
:::r
```esempio vista=istruzioni
# Computes the average of three measurements: it serves to see into which instructions every line is translated.

# Three measurements in a vector.
measurements <- c(12, 15, 18)
# The sum starts from zero.
total <- 0
# Takes one measurement at a time.
for (m in measurements) {
  # Adds it to the sum.
  total <- total + m
}
# Divides by the number of measurements and writes.
print(total / length(measurements))
```
```uscita
[1] 15
```

For `total <- total + m` the bytecode looks up the two names, `GETVAR`, adds the two vectors, `ADD`, and binds the result to the name, `SETVAR`. A single number is a vector too, of length one: so `ADD` checks length and type before adding. An isolated line, outside loops and repeated functions, is run by going through its structure, without producing bytecode.
:::
:::assembly
```esempio vista=istruzioni
; Computes the average of three measurements: it serves to see into which instructions every line is translated.

; From here on there are the data, already written in memory at the start.
section .data
    ; Three measurements of eight bytes each.
    measurements dq 12, 15, 18

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The sum starts from zero.
    mov rax, 0
    ; The index starts from zero.
    mov rcx, 0
; The beginning of the loop.
cycle:
    ; Reads the measurement: the address is the beginning plus index times 8.
    add rax, [measurements + rcx*8]
    ; Goes to the next one.
    inc rcx
    ; Compares the index with 3.
    cmp rcx, 3
    ; If it is less, repeats.
    jl cycle
    ; Prepares rdx with the sign of rax, as the division requires.
    cqo
    ; The divisor.
    mov rbx, 3
    ; Divides: the average stays in rax.
    idiv rbx
    ; Copies it, because rax will be needed to end the program.
    mov rbx, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 15
```

The instruction `inc rcx` becomes three bytes, `48 FF C1`: the first announces 64-bit operands, the second is the code of the operation, the third gives the register. The instruction `add` is longer because it also contains the address of `measurements`. The jump `jl cycle` contains a distance: how many bytes to add to `rip` to go back.
:::
:::arm
```esempio vista=istruzioni
// Computes the average of three measurements: it serves to see into which instructions every line is translated.

// From here on there are the data, already written in memory at the start.
.data
// Three measurements of eight bytes each.
measurements: .quad 12, 15, 18

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the first one.
    ldr x1, =measurements
    // The sum starts from zero.
    mov x0, #0
    // How many measurements are left.
    mov x2, #3
// The beginning of the loop.
cycle:
    // Reads a measurement and moves forward by 8 bytes.
    ldr x3, [x1], #8
    // Adds it to the sum.
    add x0, x0, x3
    // One measurement less.
    subs x2, x2, #1
    // Repeats as long as some are left.
    b.ne cycle
    // The divisor.
    mov x2, #3
    // Divides: this is the average.
    sdiv x19, x0, x2

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 15
```

Every instruction takes 32 bits, divided into fields. In `add x0, x0, x3` five bits give the destination, five the first operand, five the second; the remaining ones say that it is an addition between 64-bit registers. The jump `b.ne cycle` contains the distance counted in instructions, −3. The address of `measurements`, which by itself takes 64 bits, cannot fit in an instruction: the assembler keeps it after the code and `ldr` reads it from there.
:::

## Scripts and programs

A programming language is a set of rules for describing a calculation. A script is a text written in one of these languages and entrusted directly to an interpreter, which runs its instructions one after the other, from the first line. A compiled program is instead the result of a translation: the text serves to produce it, then the result is run.

| Aspect | Script | Compiled program |
|---|---|---|
| What is run | the text, read by an interpreter | the file produced by the compiler |
| Where it begins | from the first line | from an established point, `main` or `_start` |
| When a wrong name is discovered | on arriving at the line that uses it | during compilation, before starting |
| What is needed to run it | the interpreter installed | only the file, with the same type of processor and operating system |
| When it is the better choice | trials, data analysis, operations to automate | long programs, used often, in which speed matters |

The distinction concerns the way of running more than the language itself. Python and R are almost always used as scripts, C++ and assembly are compiled, Java is in the middle: the compiler produces bytecode and a virtual machine runs it.

The band above the drawing shows this difference during execution.

:::python r
The bright lines are those already reached. In the following program the last line contains a wrong name: the interpreter discovers it only on arriving there, when the previous lines have already had their effect.
:::
:::python
```esempio vista=istruzioni errore="NameError"
# Contains an error in the last line: a name that does not exist. It shows when it is discovered.

# The price of a piece.
price = 12
# How many pieces.
quantity = 3
# Computes the total.
grand_total = price * quantity
# Writes it: up to here everything works.
print("Total:", grand_total)
# discount has never received a value: the interpreter notices only now.
print("Discount:", discount)
```

Before beginning, the interpreter checked the form of the text and translated it into bytecode: a missing parenthesis would have prevented the start. The fact that `discount` does not exist depends instead on what happened before, so it is discovered during execution.
:::
:::r
```esempio vista=istruzioni errore="discount"
# Contains an error in the last line: a name that does not exist. It shows when it is discovered.

# The price of a piece.
price <- 12
# How many pieces.
quantity <- 3
# Computes the total.
grand_total <- price * quantity
# Writes it: up to here everything works.
print(grand_total)
# discount has never received a value: the interpreter notices only now.
print(discount)
```

Before beginning, the interpreter checked the form of the text: a missing parenthesis would have prevented the start. The fact that `discount` does not exist depends instead on what happened before, so it is discovered during execution.
:::
:::cpp java assembly arm
The compiler has already read the whole text when the program starts. In the following code the last line contains a wrong name: the program is not produced, so even the correct lines are not run.
:::
:::cpp
```esempio errore="discount"
// Contains an error in the last line: a name that does not exist. It shows when it is discovered.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The price of a piece.
    int price = 12;
    // How many pieces.
    int quantity = 3;
    // This line is correct, but it is not run: the program is never born.
    std::cout << "Total: " << price * quantity << "\n";
    // discount has not been declared: the compiler discovers it before the start.
    std::cout << "Discount: " << discount << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
:::
:::java
```esempio errore="discount"
// Contains an error in the last line: a name that does not exist. It shows when it is discovered.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The price of a piece.
        int price = 12;
        // How many pieces.
        int quantity = 3;
        // This line is correct, but it is not run: the program is never born.
        System.out.println("Total: " + price * quantity);
        // discount has not been declared: the compiler discovers it before the start.
        System.out.println("Discount: " + discount);
    }
}
```
:::
:::assembly
```esempio errore="discount"
; Contains an error in the last line: a name that does not exist. It shows when it is discovered.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The price of one piece.
    mov rax, 12
    ; Multiplies by the number of pieces.
    imul rax, 3
    ; discount has not been defined: the assembler discovers it before the start.
    sub rax, [discount]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
:::
:::arm
```esempio errore="discount"
// Contains an error in the last line: a name that does not exist. It shows when it is discovered.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The price of one piece.
    mov x0, #12
    // How many pieces.
    mov x1, #3
    // Computes the total.
    mul x0, x0, x1
    // discount has not been defined: the assembler discovers it before the start.
    ldr x2, =discount
    // These lines are correct, but the program is never born.
    ldr x2, [x2]
    // It would take the discount away from the total.
    sub x0, x0, x2

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
:::

## From the pieces to the program

A program uses parts written by others: `print`, the square root, the reading of a file. These parts are in the libraries, often already translated.

:::cpp
In C++ a last step, linking, joins the code of the program with that of the libraries and replaces every function name with an address. An error such as “undefined symbol” is born here: the text is correct, but no piece contains the requested function.
:::
:::java
The virtual machine loads a class the first time the program uses it, and only then replaces the names with the addresses. If the file of the class is missing, the error `NoClassDefFoundError` is born at this moment, when the program has already started.
:::
:::python
Python loads a module when it meets `import`: it runs its code once and keeps the result. Many modules for computing, such as NumPy, contain machine code produced by a compiler, and this explains their speed.
:::
:::r
R loads a package when it meets `library`. Many basic functions, such as `sum` and `mean`, contain machine code produced by a C or Fortran compiler, and this explains their speed.
:::
:::assembly arm
When a program is divided into several files, a last step, linking, joins the pieces and writes the final addresses. The result is the executable file, which the operating system copies into RAM.
:::

## What changes for the programmer

A complete translation before execution makes it possible to find many errors in advance and to produce fast code. An interpreter makes it possible to try a line and see its effect at once, and to use the same text on different computers. The meaning of the program stays the same; what changes is the moment when an error is discovered and the time required.
