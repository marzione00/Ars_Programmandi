---
titolo: Many instructions together
obiettivo: Understanding how a processor overlaps instructions and why a wrong jump costs.
---
The phases of an instruction take different parts of the processor: while the arithmetic unit executes the first, the decoding circuits are free. A real processor uses them for the second, and meanwhile fetches the third. It is the principle of the assembly line, which in processors is called a pipeline.

| Cycle | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| first | Fetch | Decode | Execute | Write back | | |
| second | | Fetch | Decode | Execute | Write back | |
| third | | | Fetch | Decode | Execute | Write back |

Every instruction takes the same time as before, but at full speed one ends at every cycle. Today’s processors have pipelines of ten or twenty stages and keep several side by side: they can complete four, six or even more instructions per cycle. The drawing of the laboratory shows one at a time, because this makes it possible to see what each one does.

## When one instruction waits for another

If the second instruction uses the result of the first it has to wait for it. The processor then looks further ahead for other instructions that depend on nothing and executes them in the meantime; at the end it puts the results back in the order of the program, so that nobody notices. A reading from RAM, which lasts hundreds of cycles, is often hidden in this way.

## Guessing the way

A conditional jump puts the line in difficulty: until the comparison is finished it is not known which instruction to fetch. The processor makes a prediction and begins to execute the more probable path. If it guessed right it has lost nothing; if it was wrong it throws the work away and starts again, with a loss of ten or twenty cycles.

The simplest prediction keeps for every jump a counter from 0 to 3: it goes up when the jump happens, down when it does not, and a jump is predicted if it is at least 2. The program applies it to two sequences of comparisons: a sorted one, like the one obtained from sorted data, and an alternating one.
:::r
```esempio vista="perche"
# Counts how many times a processor is wrong in predicting a jump, with a sorted sequence and with an alternating one.

# Receives the list of the jumps: TRUE if the jump happens.
errors <- function(jumps) {
  # A counter from 0 to 3: from 2 up the processor predicts that the jump will happen.
  counter <- 2
  # The wrong predictions.
  wrong <- 0
  # Examines one jump at a time.
  for (happens in jumps) {
    # If prediction and reality are different counts an error.
    if ((counter >= 2) != happens) wrong <- wrong + 1
    # The counter goes up if the jump happened, down if it did not, and stays between 0 and 3.
    counter <- if (happens) min(3, counter + 1) else max(0, counter - 1)
  }
  # Returns the count.
  wrong
}
# Ten jumps that happen, then ten that do not.
sorted_values <- c(rep(TRUE, 10), rep(FALSE, 10))
# One jump yes and one no, twenty times.
alternating <- rep(c(TRUE, FALSE), 10)
# Compares the two cases.
c(sorted_values = errors(sorted_values), alternating = errors(alternating))
```
```uscita
sorted_values   alternating
            2            10
```
:::
:::python
```esempio vista="perche"
# Counts how many times a processor is wrong in predicting a jump, with a sorted sequence and with an alternating one.

# Receives the list of the jumps: True if the jump happens.
def errors(jumps):
    # A counter from 0 to 3: from 2 up the processor predicts that the jump will happen. And the count of the errors.
    counter, wrong = 2, 0
    # Examines one jump at a time.
    for happens in jumps:
        # Are prediction and reality different?
        if (counter >= 2) != happens:
            # Counts an error.
            wrong += 1
        # The counter goes up if the jump happened, down if it did not, and stays between 0 and 3.
        counter = min(3, counter + 1) if happens else max(0, counter - 1)
    # Returns the count.
    return wrong

# Ten jumps that happen, then ten that do not.
sorted_values = [True] * 10 + [False] * 10
# One jump yes and one no, twenty times.
alternating = [True, False] * 10
# Compares the two cases.
print("sorted_values", errors(sorted_values), "alternating", errors(alternating))
```
```uscita
sorted_values 2 alternating 10
```
:::
:::cpp
```esempio vista="perche"
// Counts how many times a processor is wrong in predicting a jump, with a sorted sequence and with an alternating one.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>

// Receives the list of the jumps: true if the jump happens.
int errors(const std::vector<bool>& jumps) {
    // A counter from 0 to 3: from 2 up the processor predicts that the jump will happen. And the count of the errors.
    int counter = 2, wrong = 0;
    // Examines one jump at a time.
    for (bool happens : jumps) {
        // If prediction and reality are different counts an error.
        if ((counter >= 2) != happens) ++wrong;
        // The counter goes up if the jump happened, down if it did not, and stays between 0 and 3.
        counter = happens ? std::min(3, counter + 1) : std::max(0, counter - 1);
    }
    // Returns the count.
    return wrong;
}

// The program begins here: main is the first function to run.
int main() {
    // Two sequences of twenty jumps.
    std::vector<bool> sorted_values(20), alternating(20);
    // Fills them together.
    for (int i = 0; i < 20; ++i) {
        // The first: ten jumps that happen, then ten that do not.
        sorted_values[i] = i < 10;
        // The second: one jump yes and one no.
        alternating[i] = i % 2 == 0;
    }
    // Compares the two cases.
    std::cout << "sorted " << errors(sorted_values) << " alternating " << errors(alternating) << "\n";
}
```
```uscita
sorted 2 alternating 10
```
:::
:::java
```esempio vista="perche"
// Counts how many times a processor is wrong in predicting a jump, with a sorted sequence and with an alternating one.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives the list of the jumps: true if the jump happens.
    static int errors(boolean[] jumps) {
        // A counter from 0 to 3: from 2 up the processor predicts that the jump will happen. And the count of the errors.
        int counter = 2, wrong = 0;
        // Examines one jump at a time.
        for (boolean happens : jumps) {
            // If prediction and reality are different counts an error.
            if ((counter >= 2) != happens) wrong++;
            // The counter goes up if the jump happened, down if it did not, and stays between 0 and 3.
            counter = happens ? Math.min(3, counter + 1) : Math.max(0, counter - 1);
        }
        // Returns the count.
        return wrong;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Two sequences of twenty jumps.
        boolean[] sortedValues = new boolean[20], alternating = new boolean[20];
        // Fills them together.
        for (int i = 0; i < 20; i++) {
            // The first: ten jumps that happen, then ten that do not.
            sortedValues[i] = i < 10;
            // The second: one jump yes and one no.
            alternating[i] = i % 2 == 0;
        }
        // Compares the two cases.
        System.out.println("sorted " + errors(sortedValues) + " alternating " + errors(alternating));
    }
}
```
```uscita
sorted 2 alternating 10
```
:::
:::assembly
```esempio vista="perche"
; Counts how many times a processor is wrong in predicting a jump, with a sorted sequence and with an alternating one.

; From here on there are the data, already written in memory at the start.
section .data
; Ten jumps that happen, then ten that do not; one byte each.
sorted_values  db 1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0
; One jump yes and one no.
alternating db 1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; errors: wrong predictions for the 20 jumps that begin at rdi
errors:
    ; The wrong predictions.
    mov rax, 0
    ; A counter from 0 to 3: from 2 up the processor predicts that the jump will happen.
    mov rsi, 2
    ; The position in the sequence.
    mov rcx, 0
; The beginning of the loop.
.loop:
    ; Reads what really happened.
    movzx rdx, byte [rdi + rcx]
    ; Compares the counter with 2.
    cmp rsi, 2
    ; The prediction: 1 if the jump is probable.
    setae r8b
    ; Compares the prediction with reality.
    cmp r8b, dl
    ; If they match skips the count of the error.
    je .right
    ; Counts an error.
    inc rax
; From here on the two cases go on together.
.right:
    ; Adds 1 if the jump happened, takes away 1 if it did not.
    lea rsi, [rsi + rdx*2 - 1]
    ; The maximum value.
    mov r9, 3
    ; Compares it with the counter.
    cmp rsi, r9
    ; If it was exceeded goes back to 3.
    cmovg rsi, r9
    ; The minimum value.
    mov r9, 0
    ; Compares it with the counter.
    cmp rsi, r9
    ; If it went below goes back to 0.
    cmovl rsi, r9
    ; Goes to the next jump.
    inc rcx
    ; Compares with 20.
    cmp rcx, 20
    ; If some are left, repeats.
    jl .loop
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; The address of the sorted sequence.
    mov rdi, sorted_values
    ; Counts the errors.
    call errors
    ; Keeps them.
    mov rbx, rax
    ; The address of the alternating one.
    mov rdi, alternating
    ; Counts the errors.
    call errors
    ; Keeps them.
    mov r12, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 2
r12 = 10
```
:::
:::arm
```esempio vista="perche"
// Counts how many times a processor is wrong in predicting a jump, with a sorted sequence and with an alternating one.

// From here on there are the data, already written in memory at the start.
.data
// Ten jumps that happen, then ten that do not; one byte each.
sorted_values:  .byte 1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0
// One jump yes and one no.
alternating: .byte 1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// errors: wrong predictions for the 20 jumps that begin at x0
errors:
    // The wrong predictions.
    mov x1, #0
    // A counter from 0 to 3: from 2 up the processor predicts that the jump will happen.
    mov x2, #2
    // How many jumps are left.
    mov x3, #20
    // The maximum value of the counter.
    mov x7, #3
// The beginning of the loop: reads what really happened.
1:  ldrb w4, [x0], #1
    // Compares the counter with 2.
    cmp x2, #2
    // The prediction: 1 if the jump is probable.
    cset x5, ge
    // Compares the prediction with reality.
    cmp x5, x4
    // If they are different counts an error.
    cinc x1, x1, ne
    // Adds 2 if the jump happened…
    add x2, x2, x4, lsl #1
    // … and takes away 1 in any case: overall plus one or minus one.
    sub x2, x2, #1
    // Compares with the maximum.
    cmp x2, #3
    // If it was exceeded goes back to 3.
    csel x2, x7, x2, gt
    // Compares with the minimum.
    cmp x2, #0
    // If it went below goes back to 0.
    csel x2, xzr, x2, lt
    // One jump less.
    subs x3, x3, #1
    // If some are left, repeats.
    b.ne 1b
    // The result goes in x0.
    mov x0, x1
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // The address of the sorted sequence.
    ldr x0, =sorted_values
    // Counts the errors.
    bl errors
    // Keeps them.
    mov x19, x0
    // The address of the alternating one.
    ldr x0, =alternating
    // Counts the errors.
    bl errors
    // Keeps them.
    mov x20, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 2
x20 = 10
```
:::
With sorted data the prediction is wrong twice, at the point where the behavior changes; with alternating data it is wrong half of the time. Today’s processors also remember the history of the previous jumps and recognize a regular pattern such as the alternating one. A truly random outcome remains unpredictable: in that case it is better to choose the result without jumping.
:::assembly
The instructions `cmov` and `set` serve this purpose: they compute both possibilities and keep one, without changing path.
:::
:::arm
The instructions `csel`, `cset` and `cinc` serve this purpose: they compute both possibilities and keep one, without changing path.
:::
## Many data together

A part of the processor works on wide registers, which contain four, eight or sixteen numbers side by side: a single instruction adds them all. These instructions are called vector instructions, or SIMD, and are used for images, sounds, scientific computing.
:::python
In Python NumPy uses them: `v * 2` on a vector is run by code already translated, which multiplies several elements at a time.
:::
:::r
In R many basic functions and the linear algebra libraries use them: it is one of the reasons why an operation on a whole vector is faster than a loop.
:::
:::cpp
The compiler inserts them by itself, when optimizations are active and the loop is simple: consecutive elements, no dependence between one pass and the next.
:::
:::java
The virtual machine inserts them by itself in simple loops that are run many times.
:::
:::assembly
On x86 they work on the `xmm` registers, 16 bytes wide: `paddd` considers them four 32-bit integers and adds them all together.

```esempio vista="perche"
; Adds four pairs of numbers with a single instruction.

; From here on there are the data, already written in memory at the start.
section .data
; Puts the data at an address that is a multiple of 16, as these instructions require.
align 16
; Four numbers of four bytes.
a dd 1, 2, 3, 4
; Another four.
b dd 10, 20, 30, 40

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Reads four numbers at once: xmm0 contains 16 bytes.
    movdqa xmm0, [a]
    ; Four additions together.
    paddd xmm0, [b]
    ; Writes the four results.
    movdqa [a], xmm0
    ; The first result, 11.
    mov ebx, [a]
    ; The fourth, 44.
    mov r12d, [a+12]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 11
r12 = 44
```
:::
:::arm
On ARM they work on the registers from `v0` to `v31`, 16 bytes wide: `add v0.4s, v0.4s, v1.4s` considers them four 32-bit integers and adds them all together. The simulator includes the same registers used for a single number, with the names `d0` and `s0`, and leaves these instructions out.
:::
## An unexpected effect

The work done on the wrong path is undone, but it leaves a trace: the data it read stay in the cache, and measuring the time of a reading can reveal what they were. In 2018 two studies, known as Spectre and Meltdown, showed that in this way a program could reconstruct data it did not have permission to read. Since then processors, operating systems and browsers have added dedicated protections.
