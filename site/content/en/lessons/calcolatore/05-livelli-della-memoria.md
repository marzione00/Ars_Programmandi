---
titolo: The levels of memory
obiettivo: Understanding why two identical accesses to memory can take very different times.
---
The processor is much faster than RAM: while a single value arrives it could do hundreds of additions. To reduce the wait it contains small and fast memories, the caches, where copies of recently used data stay. They are arranged in levels: the near ones are fast and small, the distant ones slower and larger. Usually L1 and L2 belong to a single core of the processor, L3 is shared among all of them.

The following times are indicative; the last column scales them up, as if a clock cycle lasted one second.

| Where the data is | How much space | Real time | In proportion |
|---|---|---|---|
| Register | a few hundred bytes | less than a nanosecond | one second |
| L1 | tens of thousands of bytes | one nanosecond | four seconds |
| L2 | one or two million bytes | five nanoseconds | fourteen seconds |
| L3 | tens of millions of bytes | fifteen nanoseconds | fifty seconds |
| RAM | billions of bytes | seventy nanoseconds | more than three minutes |
| Solid-state disk | trillions of bytes | one hundred microseconds | three and a half days |
| A distant site | not applicable | fifty milliseconds | almost five years |

## Looking for a piece of data

When an instruction reads an address the processor looks in L1, then in L2, then in L3; if the data is missing everywhere it turns to RAM. On the way back it leaves a copy in every level it goes through. The copy concerns a whole block of 64 bytes, so whoever uses data close to each other finds the following ones already there.

The **Cache** view follows every access of the program. The requested block goes down through the levels until it is found, then comes back up; the box at the bottom shows which of its 64 bytes the instruction needs.

:::python
```esempio vista=cache
# Adds three measurements close to each other in memory: the first reading brings the others into the cache too.

# Three measurements in a list.
measurements = [21.5, 23.9, 22.4]
# The total starts from zero.
total = 0
# Takes one measurement at a time.
for m in measurements:
    # Adds it to the total.
    total = total + m
# Writes the result.
print(total)
```
```uscita
67.8
```

A Python list contains references, eight bytes each, next to each other. The number is a separate object: every element therefore needs two readings, one in the list and one where the value is. Every name is looked up in memory too, and this explains how many accesses an addition requires.
:::
:::cpp
```esempio vista=cache
// Adds three measurements close to each other in memory: the first reading brings the others into the cache too.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // Three numbers with decimals, next to each other in memory.
    double measurements[3] = {21.5, 23.9, 22.4};
    // The total starts from zero.
    double total = 0;
    // The index goes from 0 to 2.
    for (int i = 0; i < 3; i++) {
        // Reads the measurement and adds it.
        total = total + measurements[i];
    }
    // Writes the result.
    std::cout << total << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
67.8
```

The three values take 24 bytes next to each other. The first access brings into the cache the block that contains them, the following ones find them in L1. Variables such as `total` and `i` are used at every pass and always stay in the cache: an optimizing compiler would even keep them in registers.
:::
:::java
```esempio vista=cache
// Adds three measurements close to each other in memory: the first reading brings the others into the cache too.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Three numbers with decimals in an array.
        double[] measurements = {21.5, 23.9, 22.4};
        // The total starts from zero.
        double total = 0;
        // The index goes from 0 to the end of the array.
        for (int i = 0; i < measurements.length; i++) {
            // Reads the measurement and adds it.
            total = total + measurements[i];
        }
        // Writes the result.
        System.out.println(total);
    }
}
```
```uscita
67.8
```

An array of `double` keeps the numbers next to each other, after a header with the type and the length. The first access brings into the cache the block that contains them, the following ones find them in L1. A `List<Double>` contains references instead: every element needs two readings, one in the list and one where the value is.
:::
:::r
```esempio vista=cache
# Adds three measurements close to each other in memory: the first reading brings the others into the cache too.

# Three measurements in a vector: in memory they are next to each other.
measurements <- c(21.5, 23.9, 22.4)
# The total starts from zero.
total <- 0
# Takes one measurement at a time.
for (m in measurements) {
  # Adds it to the total.
  total <- total + m
}
# Writes the result.
print(total)
# sum() does the same work in a single operation.
print(sum(measurements))
```
```uscita
[1] 67.8
[1] 67.8
```

An R vector keeps the numbers next to each other, eight bytes each, so going through it makes good use of the cache. The loop also requires, at every pass, looking up the names `total` and `m`; `sum` goes through the vector only once with code already translated.
:::
:::assembly
```esempio vista=cache
; Adds three measurements close to each other in memory: the first reading brings the others into the cache too.

; From here on there are the data, already written in memory at the start.
section .data
    ; Three measurements of eight bytes, in tenths of a degree.
    measurements dq 215, 239, 224

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The total.
    mov rbx, 0
    ; The position of the measurement.
    mov rcx, 0
; The beginning of the loop.
cycle:
    ; Reads from memory and adds.
    add rbx, [measurements + rcx*8]
    ; Goes to the next one.
    inc rcx
    ; Compares the position with 3.
    cmp rcx, 3
    ; If it is less, repeats.
    jl cycle

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 678
```

L1 is divided into two parts, one for data and one for instructions, so the processor can read both at the same moment. The program too, in fact, is in memory: the first instruction arrives from RAM, the following ones are in the same block. At every pass of the loop the instructions are already in L1.
:::
:::arm
```esempio vista=cache
// Adds three measurements close to each other in memory: the first reading brings the others into the cache too.

// From here on there are the data, already written in memory at the start.
.data
// Three measurements of eight bytes, in tenths of a degree.
measurements: .quad 215, 239, 224

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the first one.
    ldr x1, =measurements
    // The total.
    mov x19, #0
    // How many are left.
    mov x2, #3
// The beginning of the loop.
cycle:
    // Reads a measurement and moves forward by 8 bytes.
    ldr x3, [x1], #8
    // Adds it to the total.
    add x19, x19, x3
    // One less.
    subs x2, x2, #1
    // Repeats as long as some are left.
    b.ne cycle

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 678
```

L1 is divided into two parts, one for data and one for instructions, so the processor can read both at the same moment. The program too, in fact, is in memory: the first instruction arrives from RAM, the following ones are in the same block. With instructions of 4 bytes every block of 64 contains sixteen of them.
:::

## When space runs out

A full cache has to free a place before taking in a new block. The one that goes out is usually the least recently used, on the assumption that it will be needed least. If it had been changed it first goes back to the lower level: a write therefore reaches RAM long after the instruction that made it. In the view the changed blocks have a redder color.

A program works well with the cache when it often comes back to the same data, or when it uses data close to each other. This is called locality in time and in space.

:::cpp java
## Rows and columns

The following program adds a table going through it by rows.
:::
:::cpp
```esempio vista=cache
// Goes through a table one row at a time, in the order in which it is in memory.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// A table of 20 rows and 20 columns; declared outside main, it starts with all zeros.
int table[20][20];

// The program begins here: main is the first function to run.
int main() {
    // The sum starts from zero.
    int sum = 0;
    // The outer loop chooses the row.
    for (int row = 0; row < 20; row++)
        // The inner one goes through the columns, which are close in memory.
        for (int column = 0; column < 20; column++)
            // Reads a square: almost always it is already in the cache.
            sum += table[row][column];
    // Writes the result.
    std::cout << sum << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
0
```
:::
:::java
```esempio vista=cache
// Goes through a table one row at a time, in the order in which it is in memory.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A table of 20 rows and 20 columns, full of zeros.
        int[][] table = new int[20][20];
        // The sum starts from zero.
        int sum = 0;
        // The outer loop chooses the row.
        for (int row = 0; row < 20; row++)
            // The inner one goes through the columns, which are close in memory.
            for (int column = 0; column < 20; column++)
                // Reads a square: almost always it is already in the cache.
                sum += table[row][column];
        // Writes the result.
        System.out.println(sum);
    }
}
```
```uscita
0
```
:::
:::cpp java
With **Run** the view shows the final count: by rows the consecutive elements are close in memory and almost all the accesses are satisfied by L1. Swapping `row` and `column` between the square brackets makes every access fall in a different block from the previous one, and part of the data has to be looked for in L2. The operations stay the same and the time increases. With tables of millions of elements the difference can be measured with a stopwatch.
:::
:::assembly
## Rows and columns

The program adds a table of 32 rows and 32 columns going through it by rows.

```esempio vista=cache
; Goes through a table one row at a time, in the order in which it is in memory.

; From here on there is reserved memory, which is zero at the start.
section .bss
    ; A table of 32 rows and 32 columns, eight bytes per square.
    table resq 32 * 32

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The sum.
    mov rbx, 0
    ; The first index, the row.
    mov rsi, 0
; The outer loop.
before:
    ; The second index, the column.
    mov rdi, 0
; The inner loop.
second:
    ; Copies the number of the row…
    mov rax, rsi
    ; … and multiplies it by 32 by shifting the bits.
    shl rax, 5
    ; Adds the column: this is the position of the square.
    add rax, rdi
    ; Reads the square and adds it to the sum.
    add rbx, [table + rax*8]
    ; Goes to the next column, close in memory.
    inc rdi
    ; Compares with 32.
    cmp rdi, 32
    ; If columns are left, repeats.
    jl second
    ; Goes to the next line.
    inc rsi
    ; Compares with 32.
    cmp rsi, 32
    ; If rows are left, repeats.
    jl before

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 0
```

Every block of 64 bytes contains eight consecutive values: out of eight readings of the table one arrives from RAM and seven are in L1. Swapping `rsi` and `rdi` in the two lines that compute the address, `mov rax, rsi` and `add rax, rdi`, makes the program go through the table by columns. Every access falls 256 bytes away from the previous one, L1 is no longer enough and the data have to be looked for in L2. The operations stay the same and the time increases.
:::
:::arm
## Rows and columns

The program adds a table of 32 rows and 32 columns going through it by rows.

```esempio vista=cache
// Goes through a table one row at a time, in the order in which it is in memory.

// From here on there is reserved memory, which is zero at the start.
.bss
// A table of 32 rows and 32 columns, eight bytes per square.
table: .zero 32 * 32 * 8

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the first square.
    ldr x9, =table
    // The sum.
    mov x19, #0
    // The first index, the row.
    mov x1, #0
// The outer loop.
before:
    // The second index, the column.
    mov x2, #0
// The inner loop.
second:
    // The position of the square: row times 32, plus the column.
    add x3, x2, x1, lsl #5
    // Reads the square.
    ldr x4, [x9, x3, lsl #3]
    // Adds it to the sum.
    add x19, x19, x4
    // Goes to the next column, close in memory.
    add x2, x2, #1
    // Compares with 32.
    cmp x2, #32
    // If columns are left, repeats.
    b.lt second
    // Goes to the next line.
    add x1, x1, #1
    // Compares with 32.
    cmp x1, #32
    // If rows are left, repeats.
    b.lt before

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 0
```

Every block of 64 bytes contains eight consecutive values: out of eight readings of the table one arrives from RAM and seven are in L1. Swapping `x1` and `x2` in the line that computes the position, `add x3, x1, x2, lsl #5`, makes the program go through the table by columns. Every access falls 256 bytes away from the previous one, L1 is no longer enough and the data have to be looked for in L2. The operations stay the same and the time increases.
:::
:::r
An R matrix is kept by columns: going through it by columns costs less than by rows, because the elements that are close in the column are close in memory too.
:::
:::python
A NumPy array keeps the numbers next to each other, without an object for each one. It is one of the reasons why, with many data, its calculations are dozens of times faster than a loop over a list.
:::
