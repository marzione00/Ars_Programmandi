---
titolo: Inside a disk
obiettivo: Understanding how a disk keeps data and why it never writes twice in the same place.
---
A disk has to keep bits without power. Flash memory does it by trapping electrons in an isolated area of every cell: there are few or many of them, and the quantity changes the voltage needed to turn on the transistor. Reading means trying some voltages and seeing which one is enough. A cell that distinguishes two levels contains one bit; with eight levels it contains three, with sixteen four, at the price of slower readings and a shorter life.

## Pages and blocks

The cells are read and written by pages, usually of 16 KiB, but they are erased only by blocks of hundreds or thousands of pages. A page already written cannot be changed. If changing one byte required erasing a whole block, every write would cost thousandths of a second.

The disk controller solves the problem with a table. The operating system sees numbered blocks, always in the same places. When it rewrites one, the controller puts the data in a free page, notes the new position in the table and marks the previous page as old.

The program rewrites three times: twice block 1, then block 2.
:::r
```esempio vista="perche"
# Imitates a solid-state disk: a page is not rewritten, the new data go in a free page.

# Where each block is: for now in pages 0, 1 and 2.
table <- c(0, 1, 2)
# The first page never used.
free_one <- 3
# How many pages contain old data.
old_ones <- 0
# The program rewrites block 1 twice and block 2 once.
for (block in c(1, 1, 2)) {
  # The new data go in the free page, and the table remembers it; + 1 because in R counting starts from 1.
  table[block + 1] <- free_one
  # The next free page.
  free_one <- free_one + 1
  # The previous page now contains old data.
  old_ones <- old_ones + 1
}
# Where every block is now.
cat("table", table, "\n")
# The space to recover later.
cat("old pages", old_ones, "\n")
```
```uscita
table 0 4 5
old pages 3
```
:::
:::python
```esempio vista="perche"
# Imitates a solid-state disk: a page is not rewritten, the new data go in a free page.

# Where each block is: for now in pages 0, 1 and 2.
table = [0, 1, 2]
# The first page never used.
free_one = 3
# How many pages contain old data.
old_ones = 0
# The program rewrites block 1 twice and block 2 once.
for block in [1, 1, 2]:
    # The new data go in the free page, and the table remembers it.
    table[block] = free_one
    # The next free page.
    free_one += 1
    # The previous page now contains old data.
    old_ones += 1
# Where every block is now.
print("table", table)
# The space to recover later.
print("old pages", old_ones)
```
```uscita
table [0, 4, 5]
old pages 3
```
:::
:::cpp
```esempio vista="perche"
// Imitates a solid-state disk: a page is not rewritten, the new data go in a free page.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // Where each block is: for now in pages 0, 1 and 2.
    int table[] = {0, 1, 2};
    // The first page never used.
    int free_one = 3;
    // How many pages contain old data.
    int old_ones = 0;
    // The program rewrites block 1 twice and block 2 once.
    for (int block : {1, 1, 2}) {
        // The new data go in the free page, and the table remembers it.
        table[block] = free_one;
        // The next free page.
        ++free_one;
        // The previous page now contains old data.
        ++old_ones;
    }
    // Where every block is now.
    std::cout << "table " << table[0] << " " << table[1] << " " << table[2] << "\n";
    // The space to recover later.
    std::cout << "old pages " << old_ones << "\n";
}
```
```uscita
table 0 4 5
old pages 3
```
:::
:::java
```esempio vista="perche"
// Imitates a solid-state disk: a page is not rewritten, the new data go in a free page.

// Makes the tools for arrays available.
import java.util.Arrays;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Where each block is: for now in pages 0, 1 and 2.
        int[] table = {0, 1, 2};
        // The first page never used.
        int freeOne = 3;
        // How many pages contain old data.
        int oldOnes = 0;
        // The program rewrites block 1 twice and block 2 once.
        for (int block : new int[]{1, 1, 2}) {
            // The new data go in the free page, and the table remembers it.
            table[block] = freeOne;
            // The next free page.
            freeOne++;
            // The previous page now contains old data.
            oldOnes++;
        }
        // Where every block is now.
        System.out.println("table " + Arrays.toString(table));
        // The space to recover later.
        System.out.println("old pages " + oldOnes);
    }
}
```
```uscita
table [0, 4, 5]
old pages 3
```
:::
:::assembly
```esempio vista="perche"
; Imitates a solid-state disk: a page is not rewritten, the new data go in a free page.

; From here on there are the data, already written in memory at the start.
section .data
; Where each block is: for now in pages 0, 1 and 2.
table dq 0, 1, 2
; The blocks that the program rewrites.
writes dq 1, 1, 2

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The first page never used.
    mov r12, 3
    ; How many pages contain old data.
    mov r13, 0
    ; The position in the list of the writes.
    mov rcx, 0
; The beginning of the loop.
write:
    ; Which block to rewrite.
    mov rbx, [writes + rcx*8]
    ; The new data go in the free page, and the table remembers it.
    mov [table + rbx*8], r12
    ; The next free page.
    inc r12
    ; The previous page now contains old data.
    inc r13
    ; Goes to the next write.
    inc rcx
    ; Compares with 3.
    cmp rcx, 3
    ; If some are left, repeats.
    jne write
    ; Where block 1 is now.
    mov r14, [table + 8]
    ; And block 2.
    mov r15, [table + 16]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
r13 = 3
r14 = 4
r15 = 5
```
:::
:::arm
```esempio vista="perche"
// Imitates a solid-state disk: a page is not rewritten, the new data go in a free page.

// From here on there are the data, already written in memory at the start.
.data
// Where each block is: for now in pages 0, 1 and 2.
table: .quad 0, 1, 2
// The blocks that the program rewrites.
writes: .quad 1, 1, 2

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the table.
    ldr x1, =table
    // The address of the writes.
    ldr x2, =writes
    // The first page never used.
    mov x19, #3
    // How many pages contain old data.
    mov x20, #0
    // The position in the list of the writes.
    mov x3, #0
// The beginning of the loop.
write:
    // Which block to rewrite.
    ldr x4, [x2, x3, lsl #3]
    // The new data go in the free page, and the table remembers it.
    str x19, [x1, x4, lsl #3]
    // The next free page.
    add x19, x19, #1
    // The previous page now contains old data.
    add x20, x20, #1
    // Goes to the next write.
    add x3, x3, #1
    // Compares with 3.
    cmp x3, #3
    // If some are left, repeats.
    b.ne write
    // Where block 1 is now.
    ldr x21, [x1, #8]
    // And block 2.
    ldr x22, [x1, #16]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x20 = 3
x21 = 4
x22 = 5
```
:::

After three writes block 1 is in page 4 and three pages contain data that are no longer needed. The controller recovers them in quiet moments: it moves elsewhere what is still valid and erases the whole block. If the disk is almost full this work falls on the new writes, and the disk slows down.

## A life with a number

Every erasure wears out a little the insulation of the cells, which stands from a few hundred to a few thousand of them. The controller distributes the writes over the whole disk, so no block wears out before the others. When a file is deleted the operating system can notify the disk, with a command called TRIM: those pages will no longer have to be kept.

The **Disk** view shows this path every time a program uses a file. In reading, the controller looks up the block in the table, reads the page and leaves it in RAM; in writing it chooses a free page.

## Magnetic disks

In a magnetic disk the data are on platters that spin, from five thousand to fifteen thousand times per minute, and a head moves from one track to another. Reading data close to each other is quite fast. For distant data the head has to be moved and the right point has to pass below it: about ten thousandths of a second, the time in which a flash memory disk completes more than a hundred readings. They are still the better choice where quantity and price matter, as in archives.

## What changes for the programmer

A few large readings cost less than many small ones, on any disk. The libraries take care of it with their buffers, as long as they are not forced to hand over every line. A written file is not on the disk yet: it stays in the RAM of the kernel for some seconds, and a program that has to be sure of it asks for it explicitly.
