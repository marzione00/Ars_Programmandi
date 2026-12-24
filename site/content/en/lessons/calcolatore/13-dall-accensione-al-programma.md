---
titolo: From power-on to the program
obiettivo: Following the startup of a computer and the way devices ask for attention.
---
At power-on RAM is empty and the processor can do only one thing: execute the instruction at an address established by the manufacturer. A memory that is never erased is connected there, with a first program, the firmware.

## A relay race

1. The firmware checks and prepares the essential components, above all RAM, then looks for a disk from which to go on.
2. It loads into memory a larger program, the loader, and hands control over to it. With secure boot it first verifies its digital signature: if the file has been altered it stops.
3. The loader brings the kernel into RAM.
4. The kernel prepares the page table and the exception table, recognizes the devices, loads the programs that govern them, called drivers, and starts the first process.
5. The first process starts all the others, up to the login screen.

Every step trusts the previous one. Whoever managed to change one of the first would control all the following ones: this is the reason for the signatures.

## Starting a program

When an icon is pressed the relay race is repeated on a small scale. The kernel creates a process, associates its pages with the executable file, prepares the stack with the arguments and jumps to the first instruction. From there the code of the library initializes what is needed and calls the main function.

## Devices interrupt

A disk or a keyboard are very slow for a processor. Asking all the time “have you finished?” would waste millions of instructions. The device works on its own and, when it is ready, sends a signal, the interrupt. The processor finishes the current instruction, saves the point it had reached and looks in a table to see which function of the kernel has to deal with it; once that is over, it resumes from where it was. For large transfers there is a further help: the device copies the data into RAM by itself, without going through the processor, and interrupts only once, at the end. This mechanism is called DMA.

The program imitates the table: a function corresponds to every number, and a sequence of interrupts makes it work.
:::r
```esempio vista="perche"
# Imitates the interrupt table: a number arrives from outside and the table says which function to run.

# The function for number 1: counts a tick; <<- changes the outer name.
clock <- function() ticks <<- ticks + 1
# The function for number 2: counts a key.
keyboard <- function() keys <<- keys + 1
# The table: a list of functions.
table <- list(clock, keyboard)
# The ticks counted.
ticks <- 0
# The keys counted.
keys <- 0
# For every event takes the right function from the table and runs it.
for (number in c(1, 1, 2, 1, 2)) table[[number]]()
# Shows the two counts.
c(ticks = ticks, keys = keys)
```
```uscita
ticks  keys
    3     2
```
:::
:::python
```esempio vista="perche"
# Imitates the interrupt table: a number arrives from outside and the table says which function to run.

# The function for number 0.
def clock(state):
    # Counts a tick.
    state["ticks"] += 1

# The function for number 1.
def keyboard(state):
    # Counts a key.
    state["keys"] += 1

# The table: a list of functions, which are not run here.
table = [clock, keyboard]
# The two counts start from zero.
state = {"ticks": 0, "keys": 0}
# The events, in the order in which they arrive.
for number in (0, 0, 1, 0, 1):
    # Takes the right function from the table and runs it.
    table[number](state)
# Shows the two counts.
print(state)
```
```uscita
{'ticks': 3, 'keys': 2}
```
:::
:::cpp
```esempio vista="perche"
// Imitates the interrupt table: a number arrives from outside and the table says which function to run.

// Adds the tools for writing on the screen and reading from the keyboard.
#include <iostream>

// The two counts start from zero.
int ticks = 0, keys = 0;
// The function for number 0: counts a tick.
void timer() { ++ticks; }
// The function for number 1: counts a key.
void keyboard() { ++keys; }

// The program begins here: main is the first function to run.
int main() {
    // The table contains the addresses of the two functions.
    void (*table[])() = {timer, keyboard};
    // For every event takes the right function from the table and runs it.
    for (int number : {0, 0, 1, 0, 1}) table[number]();
    // Shows the two counts.
    std::cout << "ticks " << ticks << ", keys " << keys << "\n";
}
```
```uscita
ticks 3, keys 2
```
:::
:::java
```esempio vista="perche"
// Imitates the interrupt table: a number arrives from outside and the table says which function to run.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The two counts start from zero.
    static int ticks = 0, keys = 0;
    // The method for number 0: counts a tick.
    static void clock() { ticks++; }
    // The method for number 1: counts a key.
    static void keyboard() { keys++; }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The table: :: refers to a method without running it.
        Runnable[] table = {Main::clock, Main::keyboard};
        // For every event takes the right method from the table and runs it.
        for (int number : new int[] {0, 0, 1, 0, 1}) table[number].run();
        // Shows the two counts.
        System.out.println("ticks " + ticks + ", keys " + keys);
    }
}
```
```uscita
ticks 3, keys 2
```
:::
:::assembly
```esempio vista="perche"
; Imitates the interrupt table: a number arrives from outside and the table says which function to run.

; From here on there are the data, already written in memory at the start.
section .data
; The table contains the addresses of the two functions.
table dq clock, keyboard
; The events, in the order in which they arrive.
events db 0, 0, 1, 0, 1

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The function for number 0.
clock:
    ; Counts a tick.
    inc r12
    ; Goes back to the program.
    ret

; The function for number 1.
keyboard:
    ; Counts a key.
    inc r13
    ; Goes back to the program.
    ret

; The program begins here.
_start:
    ; The ticks counted.
    mov r12, 0
    ; The keys counted.
    mov r13, 0
    ; The position in the list of the events.
    mov rbx, 0
; The beginning of the loop.
cycle:
    ; Reads the number of the event.
    movzx rax, byte [events + rbx]
    ; Takes the address of the function from the table and calls it.
    call [table + rax*8]
    ; Goes to the next event.
    inc rbx
    ; Compares with 5.
    cmp rbx, 5
    ; If some are left, repeats.
    jl cycle

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
r12 = 3
r13 = 2
```
:::
:::arm
```esempio vista="perche"
// Imitates the interrupt table: a number arrives from outside and the table says which function to run.

// From here on there are the data, already written in memory at the start.
.data
// The table contains the addresses of the two functions.
table: .quad clock, keyboard
// The events, in the order in which they arrive.
events: .byte 0, 0, 1, 0, 1

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The function for number 0.
clock:
    // Counts a tick.
    add x19, x19, #1
    // Goes back to the program.
    ret

// The function for number 1.
keyboard:
    // Counts a key.
    add x20, x20, #1
    // Goes back to the program.
    ret

// The program begins here.
_start:
    // The ticks counted.
    mov x19, #0
    // The keys counted.
    mov x20, #0
    // The address of the events.
    ldr x21, =events
    // The address of the table.
    ldr x22, =table
    // How many events are left.
    mov x23, #5
// The beginning of the loop: reads the number of the event.
1:  ldrb w0, [x21], #1
    // Takes the address of the function from the table.
    ldr x1, [x22, x0, lsl #3]
    // blr calls it.
    blr x1
    // One event less.
    subs x23, x23, #1
    // If some are left, repeats.
    b.ne 1b

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 3
x20 = 2
```
:::
## The clock that divides time

An interrupt arrives even when nobody has pressed anything: a clock generates it, from a hundred to a thousand times per second. It is the moment when the kernel takes back control and can give the turn to another process. Without it an endless loop in a program would block the whole computer.
