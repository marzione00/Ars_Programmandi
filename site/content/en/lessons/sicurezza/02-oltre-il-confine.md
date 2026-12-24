---
titolo: Beyond the boundary of an array
obiettivo: Understanding why writing one element too many is dangerous and how to avoid it.
---
An array takes a stretch of memory with other data right before and right after it. What happens if the program writes in the position that follows the last one? It depends on the language, and the answer explains a good part of the computer attacks of the last forty years.

## Who checks the index
:::python java r
The language compares every index with the length before using it. The error stays an error, visible and without effects on the other data.
:::
:::cpp
C++ does not check the index of an array: a check at every access would cost time, and the responsibility is left to whoever writes. The laboratory adds the check during execution; a program compiled in the ordinary way would write elsewhere and go on.
:::
:::assembly arm
The processor does not know what an array is: it receives an address and, if the page belongs to the program, it writes. In the example `grades` has four places and `presences` is right after it. The loop writes one too many.
:::
:::r
```esempio vista="perche"
# Tries to use a position that does not exist: four places, and the program looks for the fifth.

# Four grades.
grades <- c(7, 8, 6, 9)
# The fifth position.
position <- 5
# Double square brackets check the position: R refuses, and tryCatch() shows the message.
tryCatch(grades[[position]], error = function(e) cat("refused:", conditionMessage(e), "\n"))
# In writing R makes the vector longer, without touching other data.
grades[position] <- 10
# Now there are five grades.
grades
```
```uscita
refused: subscript out of bounds
[1]  7  8  6  9 10
```
:::
:::python
```esempio vista="perche"
# Tries to use a position that does not exist: four places, and the program looks for the fifth.

# Four grades, in positions from 0 to 3.
grades = [7, 8, 6, 9]
try:
    # Position 4 does not exist: Python checks and reports an error.
    grades[4] = 10
# Catches the error.
except IndexError as error:
    # Writes its message.
    print("refused:", error)
# The grades have not changed.
print(grades)
```
```uscita
refused: list assignment index out of range
[7, 8, 6, 9]
```
:::
:::cpp
```esempio errore="out of bounds"
// Tries to use a position that does not exist: four places, and the program looks for the fifth.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // Four grades, in positions from 0 to 3.
    int grades[4] = {7, 8, 6, 9};
    // The error: <= in place of < makes one pass too many. C++ does not check; here the laboratory does, and stops the program.
    for (int i = 0; i <= 4; ++i) grades[i] = 10;
    // It does not get this far.
    std::cout << grades[0] << "\n";
}
```
:::
:::java
```esempio vista="perche"
// Tries to use a position that does not exist: four places, and the program looks for the fifth.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Four grades, in positions from 0 to 3.
        int[] grades = {7, 8, 6, 9};
        try {
            // Position 4 does not exist: Java checks and reports an error.
            grades[4] = 10;
        // Catches the error.
        } catch (ArrayIndexOutOfBoundsException error) {
            // Writes its message.
            System.out.println("refused: " + error.getMessage());
        }
    }
}
```
```uscita
refused: Index 4 out of bounds for length 4
```
:::
:::assembly
```esempio vista="perche"
; Tries to use a position that does not exist: four places, and the program looks for the fifth.

; From here on there are the data, already written in memory at the start.
section .data
; The space for four grades.
grades dq 0, 0, 0, 0
; Right after it, another piece of data that should not change.
presences dq 25

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The position starts from zero.
    mov rcx, 0
; The beginning of the loop.
cycle:
    ; Writes 10 in the given position: nobody checks whether it exists.
    mov qword [grades + rcx*8], 10
    ; Goes to the next one.
    inc rcx
    ; Compares with 4.
    cmp rcx, 4
    ; The error: jle in place of jl makes one pass too many.
    jle cycle
    ; The neighboring data were 25 and now are 10.
    mov rbx, [presences]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 10
```
:::
:::arm
```esempio vista="perche"
// Tries to use a position that does not exist: four places, and the program looks for the fifth.

// From here on there are the data, already written in memory at the start.
.data
// The space for four grades.
grades: .quad 0, 0, 0, 0
// Right after it, another piece of data that should not change.
presences: .quad 25

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the grades.
    ldr x1, =grades
    // The position starts from zero.
    mov x2, #0
    // The value to write.
    mov x3, #10
// The beginning of the loop: writes in the given position, and nobody checks whether it exists.
1:  str x3, [x1, x2, lsl #3]
    // Goes to the next one.
    add x2, x2, #1
    // Compares with 4.
    cmp x2, #4
    // The error: b.le in place of b.lt makes one pass too many.
    b.le 1b
    // The address of the neighboring data.
    ldr x4, =presences
    // They were 25 and now are 10.
    ldr x19, [x4]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 10
```
:::
:::assembly arm
The number of the presences has become 10 without any instruction naming it. The program goes on with a false piece of data, and the error will appear much later.
:::
## Why it interests an attacker

If the quantity written depends on outside data, whoever provides them decides what ends up beyond the boundary. On the stack, not far from the variables, there is the address the function has to go back to: changing it changes the next instruction of the program. This error is called a buffer overflow. It was already exploited in 1988 by one of the first programs that spread by themselves across the Internet, and it still appears among the most serious defects reported every year.

Reading beyond the boundary is dangerous too. In 2014 a defect of a widely used library, known as Heartbleed, made it possible to ask for more bytes than those sent: the answer contained pieces of other people’s memory, sometimes passwords and keys.

## The correct form

The number of elements to write is compared with the space available, always before writing.
:::r
```esempio vista="perche"
# Copies some values into a space of four places without ever going beyond it, and says how many were left out.

# Receives the values and the space available.
copy <- function(source, space) {
  # Copies at most as many as the places available.
  n <- min(length(source), space)
  # If something is left out it says so: data lost in silence are another error.
  if (n < length(source)) cat("discarded", length(source) - n, "values\n")
  # seq_len(n) gives the positions from 1 to n.
  source[seq_len(n)]
}
# Six values for four places.
copy(c(5, 6, 7, 8, 9, 10), 4)
```
```uscita
discarded 2 values
[1] 5 6 7 8
```
:::
:::python
```esempio vista="perche"
# Copies some values into a space of four places without ever going beyond it, and says how many were left out.

# Receives the values and the space to put them in.
def copy(source, target):
    # Copies at most as many as the places available.
    n = min(len(source), len(target))
    # The colon takes the first n positions.
    target[:n] = source[:n]
    # Returns how many values were left out.
    return len(source) - n

# Four places.
grades = [0] * 4
# Tries to copy six of them.
discarded = copy([5, 6, 7, 8, 9, 10], grades)
# Shows what was copied and how many values were discarded.
print(grades, "discarded", discarded)
```
```uscita
[5, 6, 7, 8] discarded 2
```
:::
:::cpp
```esempio vista="perche"
// Copies some values into a space of four places without ever going beyond it, and says how many were left out.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds array, a list of fixed length.
#include <array>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>
// Adds span, which looks at a sequence without copying it.
#include <span>

// span carries its own length with it: the function knows how much space there is.
std::size_t copy(const std::vector<int>& source, std::span<int> target) {
    // Copies at most as many as the places available.
    std::size_t n = std::min(source.size(), target.size());
    // Copies one value at a time.
    for (std::size_t i = 0; i < n; ++i) target[i] = source[i];
    // Returns how many values were left out.
    return source.size() - n;
}

// The program begins here: main is the first function to run.
int main() {
    // Four places.
    std::array<int, 4> grades{};
    // Tries to copy six of them.
    std::size_t discarded = copy({5, 6, 7, 8, 9, 10}, grades);
    // Shows what was copied.
    for (int v : grades) std::cout << v << " ";
    // Writes how many values were discarded.
    std::cout << "discarded " << discarded << "\n";
}
```
```uscita
5 6 7 8 discarded 2
```
:::
:::java
```esempio vista="perche"
// Copies some values into a space of four places without ever going beyond it, and says how many were left out.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives the values and the space to put them in.
    static int copy(int[] source, int[] target) {
        // Copies at most as many as the places available.
        int n = Math.min(source.length, target.length);
        // Copies one value at a time.
        for (int i = 0; i < n; i++) target[i] = source[i];
        // Returns how many values were left out.
        return source.length - n;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Four places.
        int[] grades = new int[4];
        // Tries to copy six of them.
        int discarded = copy(new int[] {5, 6, 7, 8, 9, 10}, grades);
        // Shows the first, the last and the number of those discarded.
        System.out.println(grades[0] + " … " + grades[3] + ", discarded " + discarded);
    }
}
```
```uscita
5 … 8, discarded 2
```
:::
:::assembly
```esempio vista="perche"
; Copies some values into a space of four places without ever going beyond it, and says how many were left out.

; From here on there are the data, already written in memory at the start.
section .data
; Six values to copy.
source dq 5, 6, 7, 8, 9, 10
; How many arrived.
arrived equ ($ - source) / 8
; Four places.
grades dq 0, 0, 0, 0
; How many places there are.
seats equ ($ - grades) / 8
; The neighboring data, which must not change.
presences dq 25

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The values that arrived.
    mov rdx, arrived
    ; The places available.
    mov rax, seats
    ; Compares the two numbers.
    cmp rdx, rax
    ; If the values are more, it will copy only as many as the places.
    cmova rdx, rax
    ; The position starts from zero.
    mov rcx, 0
; The beginning of the loop.
cycle:
    ; Compares with the limit.
    cmp rcx, rdx
    ; If it has been reached, it has finished.
    jae finish
    ; Reads a value.
    mov rax, [source + rcx*8]
    ; Writes it in its place.
    mov [grades + rcx*8], rax
    ; Goes to the next one.
    inc rcx
    ; Goes on.
    jmp cycle
; The copy is over.
finish:
    ; The last value copied, 8.
    mov rbx, [grades + 24]
    ; The values that arrived…
    mov r12, arrived
    ; … minus those copied: how many were discarded.
    sub r12, rdx
    ; The neighboring data are still 25.
    mov r13, [presences]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 8
r12 = 2
r13 = 25
```
:::
:::arm
```esempio vista="perche"
// Copies some values into a space of four places without ever going beyond it, and says how many were left out.

// From here on there are the data, already written in memory at the start.
.data
// Six values to copy.
source: .quad 5, 6, 7, 8, 9, 10
// How many arrived.
arrived = (. - source) / 8
// Four places.
grades: .quad 0, 0, 0, 0
// How many places there are.
seats = (. - grades) / 8
// The neighboring data, which must not change.
presences: .quad 25

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The values that arrived.
    mov x2, #arrived
    // The places available.
    mov x3, #seats
    // Compares the two numbers.
    cmp x2, x3
    // Chooses the smaller one: it will copy that many.
    csel x4, x2, x3, lo
    // How many will be discarded.
    sub x20, x2, x4
    // The address of the values.
    ldr x0, =source
    // The address of the places.
    ldr x1, =grades
// The beginning of the loop: if nothing is left to copy it has finished.
1:  cbz x4, 2f
    // Reads a value and moves forward.
    ldr x5, [x0], #8
    // Writes it and moves forward.
    str x5, [x1], #8
    // One less.
    sub x4, x4, #1
    // Goes on.
    b 1b
// The last value copied, 8.
2:  ldr x19, [x1, #-8]
    // The address of the neighboring data.
    ldr x6, =presences
    // It is still 25.
    ldr x21, [x6]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 8
x20 = 2
x21 = 25
```
:::
## Automatic defenses

Compilers and operating systems add obstacles. A random value, the canary, is put before the return address and checked at the end of the function: if it has changed, someone wrote too much and the program stops. The pages of the data cannot be executed. Addresses change at every start. The most recent processors can sign the return addresses. They are safety nets: they make the attack difficult and leave the error where it is.

The most effective solution is a language in which the error cannot be made. This is why parts of operating systems and browsers are being rewritten in languages that check memory during compilation.
