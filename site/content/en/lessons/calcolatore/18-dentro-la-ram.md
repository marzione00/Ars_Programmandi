---
titolo: Inside RAM
obiettivo: Following an address down to the bank, the row and the column.
---
A bit of RAM is a capacitor, that is a very small tank of charge, with a switch: charged is 1, discharged is 0. It is such a simple construction that billions of them fit in a chip. It has two consequences, however: the charge leaks away by itself, and reading it uses it up.

## An address divided into fields

The cells are arranged in tables, the banks, made of rows and columns. The memory controller divides the address into groups of bits, and each group answers a question: which channel, which bank, which row, which column. In the arrangement used by the laboratory the last six bits choose the byte inside the block, the two before them the channel, then six the column, five the bank, sixteen the row.

The program divides the address `0x404A40` in this way.
:::r
```esempio vista="ram"
# Divides an address of RAM into its parts: row, bank, column and channel.

# The address, in base sixteen.
address <- strtoi("404A40", 16)
# Every division removes some bits at the end, every remainder isolates some: here the two bits of the channel.
channel  <- address %/% 2^6  %% 4
# The six bits of the column.
column <- address %/% 2^8  %% 64
# The five bits of the bank.
bank   <- address %/% 2^14 %% 32
# The bits left are the row.
row    <- address %/% 2^19
# Shows the four parts.
c(row = row, bank = bank, column = column, channel = channel)
```
```uscita
    row    bank  column channel
      8       1      10       1
```
:::
:::python
```esempio vista="ram"
# Divides an address of RAM into its parts: row, bank, column and channel.

# The address, in base sixteen.
address = 0x404A40
# >> removes the bits at the end, & isolates those needed: the two bits of the channel.
channel = address >> 6 & 0b11
# The six bits of the column.
column = address >> 8 & 0b111111
# The five bits of the bank.
bank = address >> 14 & 0b11111
# The bits left are the row.
row = address >> 19
# Shows the four parts.
print("row", row, "bank", bank, "column", column, "channel", channel)
```
```uscita
row 8 bank 1 column 10 channel 1
```
:::
:::cpp
```esempio vista="ram"
// Divides an address of RAM into its parts: row, bank, column and channel.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The address, in base sixteen.
    unsigned address = 0x404A40;
    // >> removes the bits at the end, & isolates those needed: the two bits of the channel.
    unsigned channel = address >> 6 & 3;
    // The six bits of the column.
    unsigned column = address >> 8 & 63;
    // The five bits of the bank.
    unsigned bank = address >> 14 & 31;
    // The bits left are the row.
    unsigned row = address >> 19;
    // Shows the four parts.
    std::cout << "line " << row << " bank " << bank << " column " << column << " channel " << channel << "\n";
}
```
```uscita
line 8 bank 1 column 10 channel 1
```
:::
:::java
```esempio vista="ram"
// Divides an address of RAM into its parts: row, bank, column and channel.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The address, in base sixteen.
        int address = 0x404A40;
        // >> removes the bits at the end, & isolates those needed: the two bits of the channel.
        int channel = address >> 6 & 3;
        // The six bits of the column.
        int column = address >> 8 & 63;
        // The five bits of the bank.
        int bank = address >> 14 & 31;
        // The bits left are the row.
        int row = address >> 19;
        // Shows the four parts.
        System.out.println("line " + row + " bank " + bank + " column " + column + " channel " + channel);
    }
}
```
```uscita
line 8 bank 1 column 10 channel 1
```
:::
:::assembly
```esempio vista="ram"
; Divides an address of RAM into its parts: row, bank, column and channel.

; From here on there are the data, already written in memory at the start.
section .data
; The address to divide, in base sixteen.
address dq 0x404A40

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Puts it in a register.
    mov rax, [address]
    ; A copy for the row.
    mov r12, rax
    ; Removes the 19 bits at the end: the row is left.
    shr r12, 19
    ; A copy for the bank.
    mov r13, rax
    ; Removes the 14 bits at the end…
    shr r13, 14
    ; … and keeps the five that give the bank.
    and r13, 31
    ; A copy for the column.
    mov r14, rax
    ; Removes the 8 bits at the end…
    shr r14, 8
    ; … and keeps the six of the column.
    and r14, 63
    ; A copy for the channel.
    mov r15, rax
    ; Removes the 6 bits at the end…
    shr r15, 6
    ; … and keeps the two of the channel.
    and r15, 3

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
r12 = 8
r13 = 1
r14 = 10
r15 = 1
```
:::
:::arm
```esempio vista="ram"
// Divides an address of RAM into its parts: row, bank, column and channel.

// From here on there are the data, already written in memory at the start.
.data
// The address to divide, in base sixteen.
address: .quad 0x404A40

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Where it is in memory.
    ldr x1, =address
    // Puts it in a register.
    ldr x0, [x1]
    // Removes the 19 bits at the end: the row is left.
    lsr x19, x0, #19
    // ubfx extracts a group of bits: the bank, 5 bits starting from 14.
    ubfx x20, x0, #14, #5
    // The column, 6 bits starting from 8.
    ubfx x21, x0, #8, #6
    // The channel, 2 bits starting from 6.
    ubfx x22, x0, #6, #2

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 8
x20 = 1
x21 = 10
x22 = 1
```
:::

The **RAM** view makes the same division for every block that the program receives from memory. In a real computer the order of the bits changes from one controller to another, and the groups are often mixed to distribute the work better among the banks.

## Opening a row

The cells cannot be read one at a time. The bank connects a whole row to a line of amplifiers, which measure its very weak charges and bring them back to clear levels. Only then is the column chosen, and the block of 64 bytes leaves for the processor.

| State of the bank | What is needed | Typical wait |
|---|---|---|
| row already open | choosing the column | 14 ns |
| bank at rest | opening the row, choosing the column | 28 ns |
| another row open | closing it, opening the right one, choosing the column | 42 ns |

Whoever reads data close to each other often finds the row open. Whoever jumps from one point of memory to another almost always pays the full price: it is one more reason, besides the caches, to go through a table in the order in which it is kept.

## A memory that forgets

Reading empties the cells, and the amplifiers write the row back before closing it. Even without readings the charge leaks away: by order of the controller every row is therefore read and written back every few tens of milliseconds. It is the reason for the word *dynamic* in the acronym DRAM. When the power is missing nobody renews the charges any longer and the content vanishes, in a time that goes from fractions of a second to some minutes if the chips are very cold.

Caches use another construction, *static* memory: six transistors for every bit, which support each other and do not need to be renewed. It is much faster and takes much more space, and this is why there is little of it.

## Errors and defenses

A cell can change value because of a defect or a charged particle. Computers that hold important data use modules with extra bits, called ECC, which make it possible to notice the error and to correct one wrong bit. Reading the same row many times in a row can also disturb those next to it: recent modules watch the rows that are opened too often and renew the neighboring ones in advance.
