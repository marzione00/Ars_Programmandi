---
titolo: The cost of a program
obiettivo: Counting the operations and recognizing the lines that weigh the most.
---
Two correct programs can give the same result in a thousandth of a second and in an hour. The time depends on three factors: how many operations are done, how much each one costs, how often the processor waits for the data.

## Counting the operations

The first factor weighs more than the others when the data grow. To look for a duplicate in a sequence every element can be compared with all the previous ones: with 10 elements it takes 45 comparisons, with 1000 almost half a million. Doubling the data makes the work four times as large.

:::python
```esempio vista=lavoro
# Looks for a repeated code by comparing every element with all the previous ones.

# The codes to check: 3 appears twice.
codes = [7, 3, 9, 4, 3]
# None means that for now there is no duplicate.
duplicate = None
# Chooses a code.
for i in range(len(codes)):
    # Takes the previous ones one by one.
    for j in range(i):
        # Compares them.
        if codes[i] == codes[j]:
            # Equal: remembers it.
            duplicate = codes[i]
# Writes the duplicate.
print(duplicate)
```
```uscita
3
```

The **Work** view counts how many times every line is run: at the top there are the inner loop and its comparison. With a set a single pass is enough, because `in` finds a value by computing its position.

```esempio vista=lavoro
# Looks for the same duplicate by remembering the codes already seen: going through the list once is enough.

# The same codes.
codes = [7, 3, 9, 4, 3]
# An empty set: it says at once whether it contains a value.
seen = set()
# For now no duplicate.
duplicate = None
# Takes one code at a time.
for c in codes:
    # Has it already been seen?
    if c in seen:
        # Then it is a duplicate.
        duplicate = c
    # Adds it to the codes seen.
    seen.add(c)
# Writes the duplicate.
print(duplicate)
```
```uscita
3
```
:::
:::cpp
```esempio vista=lavoro
// Looks for a repeated code by comparing every element with all the previous ones.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The codes to check: 3 appears twice.
    int codes[5] = {7, 3, 9, 4, 3};
    // −1 means that for now there is no duplicate.
    int duplicate = -1;
    // Chooses a code.
    for (int i = 0; i < 5; i++) {
        // Takes the previous ones one by one.
        for (int j = 0; j < i; j++) {
            // Compares them.
            if (codes[i] == codes[j]) {
                // Equal: remembers it.
                duplicate = codes[i];
            }
        }
    }
    // Writes the duplicate.
    std::cout << duplicate << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
3
```

The **Work** view counts how many times every line is run: at the top there are the inner loop and its comparison. With a container such as `std::unordered_set` a single pass is enough, because it finds a value by computing its position.
:::
:::java
```esempio vista=lavoro
// Looks for a repeated code by comparing every element with all the previous ones.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The codes to check: 3 appears twice.
        int[] codes = {7, 3, 9, 4, 3};
        // −1 means that for now there is no duplicate.
        int duplicate = -1;
        // Chooses a code.
        for (int i = 0; i < codes.length; i++) {
            // Takes the previous ones one by one.
            for (int j = 0; j < i; j++) {
                // Compares them.
                if (codes[i] == codes[j]) {
                    // Equal: remembers it.
                    duplicate = codes[i];
                }
            }
        }
        // Writes the duplicate.
        System.out.println(duplicate);
    }
}
```
```uscita
3
```

The **Work** view counts how many times every line is run: at the top there are the inner loop and its comparison. With a `HashSet` a single pass is enough, because it finds a value by computing its position.
:::
:::r
```esempio vista=lavoro
# Looks for a repeated code by comparing every element with all the previous ones.

# The codes to check: 3 appears twice.
codes <- c(7, 3, 9, 4, 3)
# NA means that for now there is no duplicate.
duplicate <- NA
# Chooses a code, starting from the second one.
for (i in 2:length(codes)) {
  # Takes the previous ones one by one.
  for (j in 1:(i - 1)) {
    # Compares them.
    if (codes[i] == codes[j]) {
      # Equal: remembers it.
      duplicate <- codes[i]
    }
  }
}
# Writes the duplicate.
print(duplicate)
```
```uscita
[1] 3
```

The **Work** view counts how many times every line is run: at the top there are the inner loop and its comparison. The function `duplicated` makes a single pass, because it remembers the values already seen and computes their position.
:::
:::assembly
```esempio vista=lavoro
; Looks for a repeated code by comparing every element with all the previous ones.

; From here on there are the data, already written in memory at the start.
section .data
    ; The codes to check: 3 appears twice.
    codes dq 7, 3, 9, 4, 3
    ; How many there are.
    how_many equ ($ - codes) / 8

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; −1 means that for now there is no duplicate.
    mov rbx, -1
    ; The first index starts from the second code.
    mov rcx, 1
; The outer loop chooses a code.
outer:
    ; The second index starts again from zero.
    mov rdx, 0
; The inner loop goes through the previous ones.
inner:
    ; Reads the chosen code.
    mov rax, [codes + rcx*8]
    ; Compares it with one of the previous ones.
    cmp rax, [codes + rdx*8]
    ; cmove remembers it only if they are equal.
    cmove rbx, rax
    ; Goes to the next of the previous ones.
    inc rdx
    ; Has it reached the chosen code?
    cmp rdx, rcx
    ; If it has not, repeats.
    jl inner
    ; Goes to another code.
    inc rcx
    ; Are they finished?
    cmp rcx, how_many
    ; If some are left, repeats.
    jl outer

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 3
```

The **Work** view counts how many times every line is run: those of the inner loop are the most frequent. The inner loop makes ten passes: an instruction removed from there saves ten of them, and with more data many more.
:::
:::arm
```esempio vista=lavoro
// Looks for a repeated code by comparing every element with all the previous ones.

// From here on there are the data, already written in memory at the start.
.data
// The codes to check: 3 appears twice.
codes: .quad 7, 3, 9, 4, 3
        // How many there are.
        how_many = (. - codes) / 8

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the first one.
    ldr x9, =codes
    // Their number.
    mov x10, #how_many
    // −1 means that for now there is no duplicate.
    mov x19, #-1
    // The first index starts from the second code.
    mov x1, #1
// The outer loop chooses a code.
outer:
    // Reads it.
    ldr x3, [x9, x1, lsl #3]
    // The second index starts again from zero.
    mov x2, #0
// The inner loop goes through the previous ones.
inner:
    // Reads one of the previous ones.
    ldr x4, [x9, x2, lsl #3]
    // Compares it with the chosen code.
    cmp x3, x4
    // csel remembers it only if they are equal.
    csel x19, x3, x19, eq
    // Goes to the next of the previous ones.
    add x2, x2, #1
    // Has it reached the chosen code?
    cmp x2, x1
    // If it has not, repeats.
    b.lt inner
    // Goes to another code.
    add x1, x1, #1
    // Are they finished?
    cmp x1, x10
    // If some are left, repeats.
    b.lt outer

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 3
```

The **Work** view counts how many times every line is run: those of the inner loop are the most frequent. The inner loop makes ten passes: an instruction removed from there saves ten of them, and with more data many more. This is why `codes[i]` is read only once, in the outer loop.
:::

## The weight of each operation

Operations do not all cost the same. An addition requires one clock cycle, a division from ten to a few dozen, a reading from RAM about two hundred, a call to the operating system hundreds or thousands. This is why two programs that do the same number of operations can have different times: it also matters how many times the data are already in the cache, as the lesson on the levels of memory shows.

:::python r
## One operation for many elements

A loop written in the language pays, at every pass, for the work of the interpreter. An operation on a whole vector pays for it only once: the loop still exists, but ready-made machine code runs it.
:::
:::python
```esempio vista=istruzioni
# Subtracts the average from three measurements without any loop in the program.

# Makes NumPy available.
import numpy as np

# Three measurements in a vector.
measurements = np.array([12.0, 15.0, 18.0])
# A single instruction for the whole vector: the loop is inside NumPy, already translated into processor instructions.
deviations = measurements - measurements.mean()
# Writes the deviations.
print(deviations)
```
```uscita
[-3.  0.  3.]
```

The **Instructions** view shows that the line of the deviations requires few interpreter instructions, the same for three measurements or for three million.
:::
:::r
```esempio vista=istruzioni
# Subtracts the average from three measurements without any loop in the program.

# Three measurements in a vector.
measurements <- c(12, 15, 18)
# A single instruction for the whole vector: the loop is inside R.
deviations <- measurements - mean(measurements)
# Writes the deviations.
print(deviations)
```
```uscita
[1] -3  0  3
```

The **Instructions** view shows that the line of the deviations requires few interpreter instructions, the same for three measurements or for three million.
:::

## First measure, then change

In a long program almost all the time is concentrated in a few lines. It is better to begin from a clear program, measure which lines cost the most and work only on those. Three questions help: can it be repeated fewer times? can a ready-made operation be used? are the data needed together close in memory?
