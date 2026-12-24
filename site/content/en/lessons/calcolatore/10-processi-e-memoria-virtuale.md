---
titolo: Processes and virtual memory
obiettivo: Translating a virtual address and understanding what separates one program from another.
---
Dozens of programs are in memory at the same moment, and yet each one behaves as if RAM were all its own. The address a program uses is virtual: before reaching RAM it is translated into a physical address. Two programs can use the same virtual address and find different data there.

## Pages

Memory is divided into pages, usually of 4096 bytes. An address is therefore divided into two parts: the 12 low bits say the position inside the page and do not change, the others are the number of the virtual page. The operating system keeps for every process a table that associates a physical page with every virtual page. The translation is entrusted to a circuit of the processor, the memory management unit.

The program translates the address `0x2ABC` with a table of four pages.
:::r
```esempio vista="perche"
# Translates an address of the program into an address of the real memory, as the processor does at every reading.

# The page table: pages 0, 1, 2, 3 of the program are in the physical pages 7, 3, 9, 5.
table <- c(7, 3, 9, 5)
# The address to translate, written in base sixteen.
address <- strtoi("2ABC", 16)
# The division by 4096 gives the number of the page.
page <- address %/% 4096
# The remainder is the distance inside the page, which does not change.
distance <- address %% 4096
# Looks up the physical page and adds the distance to it; + 1 because in R counting starts from 1.
physical <- table[page + 1] * 4096 + distance
# %X writes a number in base sixteen.
sprintf("page %d, distance %X, physical %X", as.integer(page), as.integer(distance), as.integer(physical))
```
```uscita
[1] "page 2, distance ABC, physical 9ABC"
```
:::
:::python
```esempio vista="bit"
# Translates an address of the program into an address of the real memory, as the processor does at every reading.

# The page table: pages 0, 1, 2, 3 of the program are in the physical pages 7, 3, 9, 5.
table = [7, 3, 9, 5]
# The address to translate, written in base sixteen.
address = 0x2ABC
# Removing the last 12 bits is equivalent to dividing by 4096: the number of the page is left.
page = address >> 12
# The last 12 bits are the distance inside the page, which does not change.
distance = address & 0xFFF
# Joins the physical page and the distance.
physical = table[page] << 12 | distance
# :X writes a number in base sixteen.
print(f"page {page}, distance {distance:X}, physical {physical:X}")
```
```uscita
page 2, distance ABC, physical 9ABC
```
:::
:::cpp
```esempio vista="bit"
// Translates an address of the program into an address of the real memory, as the processor does at every reading.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>

// The program begins here: main is the first function to run.
int main() {
    // The page table: pages 0, 1, 2, 3 of the program are in the physical pages 7, 3, 9, 5.
    unsigned table[] = {7, 3, 9, 5};
    // The address to translate, written in base sixteen.
    unsigned address = 0x2ABC;
    // Removing the last 12 bits is equivalent to dividing by 4096: the number of the page is left.
    unsigned page = address >> 12;
    // The last 12 bits are the distance inside the page, which does not change.
    unsigned distance = address & 0xFFF;
    // Joins the physical page and the distance.
    unsigned physical = table[page] << 12 | distance;
    // std::hex writes the numbers in base sixteen.
    std::cout << "page " << page << std::hex << std::uppercase << ", distance " << distance << ", physical " << physical << "\n";
}
```
```uscita
page 2, distance ABC, physical 9ABC
```
:::
:::java
```esempio vista="bit"
// Translates an address of the program into an address of the real memory, as the processor does at every reading.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The page table: pages 0, 1, 2, 3 of the program are in the physical pages 7, 3, 9, 5.
        int[] table = {7, 3, 9, 5};
        // The address to translate, written in base sixteen.
        int address = 0x2ABC;
        // Removing the last 12 bits is equivalent to dividing by 4096: the number of the page is left.
        int page = address >> 12;
        // The last 12 bits are the distance inside the page, which does not change.
        int distance = address & 0xFFF;
        // Joins the physical page and the distance.
        int physical = table[page] << 12 | distance;
        // %X writes a number in base sixteen.
        System.out.println(String.format("page %d, distance %X, physical %X", page, distance, physical));
    }
}
```
```uscita
page 2, distance ABC, physical 9ABC
```
:::
:::assembly
```esempio vista="bit"
; Translates an address of the program into an address of the real memory, as the processor does at every reading.

; From here on there are the data, already written in memory at the start.
section .data
; The page table: pages 0, 1, 2, 3 of the program are in the physical pages 7, 3, 9, 5.
table dq 7, 3, 9, 5

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The address to translate.
    mov rax, 0x2ABC
    ; Makes a copy of it.
    mov rbx, rax
    ; Removes the last 12 bits: the number of the page is left.
    shr rbx, 12
    ; Another copy.
    mov r12, rax
    ; The last 12 bits are the distance inside the page, which does not change.
    and r12, 0xFFF
    ; Looks up the physical page in the table.
    mov r13, [table + rbx*8]
    ; Puts it back in its place, 12 bits higher.
    shl r13, 12
    ; Joins the distance to it: this is the physical address.
    or r13, r12

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 2
r12 = 2748
r13 = 39612
```
:::
:::arm
```esempio vista="bit"
// Translates an address of the program into an address of the real memory, as the processor does at every reading.

// From here on there are the data, already written in memory at the start.
.data
// The page table: pages 0, 1, 2, 3 of the program are in the physical pages 7, 3, 9, 5.
table: .quad 7, 3, 9, 5

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address to translate.
    mov x0, #0x2ABC
    // Removes the last 12 bits: the number of the page is left.
    lsr x19, x0, #12
    // The last 12 bits are the distance inside the page, which does not change.
    and x20, x0, #0xFFF
    // The address of the table.
    ldr x1, =table
    // Looks up the physical page.
    ldr x21, [x1, x19, lsl #3]
    // Puts it back in its place and joins the distance to it: this is the physical address.
    orr x21, x20, x21, lsl #12

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 2
x20 = 2748
x21 = 39612
```
:::
:::assembly arm
The third register contains 39612, that is `0x9ABC`: the distance is still `ABC`, page 2 has become page 9.
:::
:::r python cpp java
The distance `ABC` has stayed the same, page 2 has become page 9.
:::
Consulting the table at every access would double the readings. The processor therefore keeps the latest translations in a small, very fast memory, the TLB: almost always the translation is already there.

## A table that protects

Beside every page the table notes what is allowed: reading, writing, executing. A program cannot name the memory of another, because those pages do not appear in its table. The pages of the instructions allow reading and executing, those of the data reading and writing: no ordinary page allows both writing and executing. When an access breaks these rules the processor generates an exception and the kernel closes the program: it is the segmentation fault.

The operating system also places stack, heap and libraries at addresses chosen at random at every start. Whoever wanted to exploit a memory error does not know where the thing being looked for is.

## More memory than there is

A page may be missing from RAM. The first access generates an exception, the kernel reads the page from the disk, updates the table and has the instruction repeated; the program does not notice. In this way an executable file is loaded one piece at a time and, when RAM is full, the least used pages go to the disk. A fast disk is still hundreds of times slower than RAM: if the memory requested greatly exceeds the one available the computer spends its time moving pages.

## What a process is

A process is a running program with everything that belongs to it: the page table, the open files, the values of the registers, a number that identifies it. When its turn ends the kernel saves the registers, loads those of another process and activates its table. The switch lasts a few millionths of a second and happens many times per second: this is why everything seems to work together even with a single core.
