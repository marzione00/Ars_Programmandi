---
titolo: Numbers that overflow
obiettivo: Recognizing a calculation that goes beyond the maximum and the consequences of a wrong size.
---
A register has a fixed number of bits. If a result does not fit in it, the extra bits are lost and a smaller number is left, often entirely plausible. The program goes on convinced that it has the right answer.
:::python
In Python an `int` grows as much as needed, so the problem does not arise. It comes back as soon as data of fixed size are used: binary files, NumPy, network protocols, code written in other languages.
:::
:::r
In R an integer that goes beyond the maximum becomes `NA` and a warning reports it. Ordinary numbers have decimals: beyond $2^{53}$ they lose the units, without any warning.
:::
:::cpp
In C++ an unsigned type starts again from zero; going beyond the maximum of a signed type is instead undefined behavior, which cannot be relied on in any way.
:::
:::java
In Java an `int` starts again from the most negative value, always and without warning.
:::
:::assembly arm
The processor carries out the operation and notes what happened in the flags. Looking at them is up to the program.
:::
## The classic case

A program receives the number of the items, multiplies it by the size of each one and asks the system for the memory needed. With 32-bit numbers a carefully chosen value is enough to make the product small again: the memory granted is little, the items to write are very many, and we are back to the error of the previous lesson.
:::r
```esempio vista="perche"
# Computes how many bytes are needed for a billion items: the product does not fit in 32 bits, and the result looks tiny.

# A number received from outside: 2^30 + 1.
items <- 1073741825
# Every item takes four bytes.
byte <- items * 4
# R uses numbers with decimals, and the result is right.
byte
# In 32 bits only this would be left: 4 bytes.
byte %% 2^32
```
```uscita
[1] 4294967300
[1] 4
```
:::
:::python
```esempio vista="bit"
# Computes how many bytes are needed for a billion items: the product does not fit in 32 bits, and the result looks tiny.

# A number received from outside: 2**30 + 1.
items = 1_073_741_825
# Every item takes four bytes.
byte = items * 4
# Python integers grow as much as needed, and the result is right.
print("bytes needed:", byte)
# & keeps only 32 bits: this is what would be left in other languages.
print("left in 32 bits:", byte & 0xFFFFFFFF)
```
```uscita
bytes needed: 4294967300
left in 32 bits: 4
```
:::
:::cpp
```esempio vista="bit"
// Computes how many bytes are needed for a billion items: the product does not fit in 32 bits, and the result looks tiny.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the integer types with a precise number of bits.
#include <cstdint>

// The program begins here: main is the first function to run.
int main() {
    // A number received from outside: 2^30 + 1, in 32 bits without sign.
    std::uint32_t items = 1073741825;
    // The product does not fit in 32 bits: the extra part is lost without warnings.
    std::uint32_t byte = items * 4;
    // The program would ask for only 4 bytes.
    std::cout << "bytes requested: " << byte << "\n";
    // With 64 bits one sees how many were really needed.
    std::cout << "bytes needed: " << std::uint64_t{items} * 4 << "\n";
}
```
```uscita
bytes requested: 4
bytes needed: 4294967300
```
:::
:::java
```esempio vista="bit"
// Computes how many bytes are needed for a billion items: the product does not fit in 32 bits, and the result looks tiny.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A number received from outside: 2^30 + 1.
        int items = 1_073_741_825;
        // The product does not fit in an int: the extra part is lost without warnings.
        int bytesNeeded = items * 4;
        // The program would ask for only 4 bytes.
        System.out.println("bytes requested: " + bytesNeeded);
        // With long, of 64 bits, one sees how many were really needed.
        System.out.println("bytes needed: " + (long) items * 4);
    }
}
```
```uscita
bytes requested: 4
bytes needed: 4294967300
```
:::
:::assembly
```esempio vista="bit"
; Computes how many bytes are needed for a billion items: the product does not fit in 32 bits, and the result looks tiny.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; A number received from outside: 2^30 + 1.
    mov eax, 1073741825
    ; A 32-bit product: the part that does not fit is lost.
    imul ecx, eax, 4
    ; What is left: 4.
    mov rbx, rcx
    ; Takes the number again in 64 bits.
    mov r12, rax
    ; Multiplies it by 4 by shifting two bits: what was really needed.
    shl r12, 2

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 4
r12 = 4294967300
```
:::
:::arm
```esempio vista="bit"
// Computes how many bytes are needed for a billion items: the product does not fit in 32 bits, and the result looks tiny.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // A number received from outside: 2^30 + 1.
    ldr w0, =1073741825
    // Four bytes per item.
    mov w1, #4
    // A 32-bit product: the part that does not fit is lost, and 4 is left.
    mul w19, w0, w1
    // umull multiplies two 32-bit numbers and gives a 64-bit result: what was really needed.
    umull x20, w0, w1

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 4
x20 = 4294967300
```
:::
Four bytes in place of four billion.

## Checking first

The check cannot take place after the calculation, when the information is already lost. Divide the maximum by one of the factors and compare it with the other: the division cannot overflow.
:::r
```esempio vista="perche"
# Does the same calculation checking first that the result fits, and otherwise refuses.

# Receives how many items there are and how large each one is.
size <- function(items, each_one, largest = 2^32 - 1) {
  # The division cannot overflow: if there are too many items it refuses.
  if (items > largest %/% each_one) return(NA)
  # Now the product is safe.
  items * each_one
}
# A reasonable request.
size(1000, 4)
# A request that does not fit: NA.
size(1073741825, 4)
```
```uscita
[1] 4000
[1] NA
```
:::
:::python
```esempio vista="perche"
# Does the same calculation checking first that the result fits, and otherwise refuses.

# Receives how many items there are and how large each one is.
def size(items, each_one, largest=2**32 - 1):
    # The division cannot overflow: if there are too many items it refuses.
    if items > largest // each_one:
        # None means “refused”.
        return None
    # Now the product is safe.
    return items * each_one

# A reasonable request.
print(size(1000, 4))
# A request that does not fit.
print(size(1_073_741_825, 4))
```
```uscita
4000
None
```
:::
:::cpp
```esempio vista="perche"
// Does the same calculation checking first that the result fits, and otherwise refuses.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds optional, a value that may be missing.
#include <optional>
// Adds the integer types with a precise number of bits.
#include <cstdint>
// Adds the extreme values of every type.
#include <limits>

// optional can contain a number or nothing.
std::optional<std::uint32_t> size(std::uint32_t items, std::uint32_t each_one) {
    // The division cannot overflow: if there are too many items it refuses.
    if (each_one != 0 && items > std::numeric_limits<std::uint32_t>::max() / each_one) return std::nullopt;
    // Now the product is safe.
    return items * each_one;
}

// The program begins here: main is the first function to run.
int main() {
    // A reasonable request and one that does not fit.
    for (std::uint32_t items : {1000u, 1073741825u}) {
        // Asks for the size.
        auto byte = size(items, 4);
        // Writes the number or the refusal.
        std::cout << items << ": " << (byte ? std::to_string(*byte) : "refused") << "\n";
    }
}
```
```uscita
1000: 4000
1073741825: refused
```
:::
:::java
```esempio vista="perche"
// Does the same calculation checking first that the result fits, and otherwise refuses.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives how many items there are and how large each one is.
    static int size(int items, int eachOne) {
        // multiplyExact() multiplies and reports an error if the result does not fit.
        return Math.multiplyExact(items, eachOne);
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A reasonable request and one that does not fit.
        for (int items : new int[] {1000, 1_073_741_825}) {
            try {
                // Writes the size, if the calculation succeeds.
                System.out.println(items + ": " + size(items, 4));
            // Catches the error.
            } catch (ArithmeticException error) {
                // Writes the refusal.
                System.out.println(items + ": refused");
            }
        }
    }
}
```
```uscita
1000: 4000
1073741825: refused
```
:::
:::assembly
```esempio vista="perche"
; Does the same calculation checking first that the result fits, and otherwise refuses.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; size: edi * 4 in 32 bits, or -1 if the product does not fit
size:
    ; Copies the number received.
    mov eax, edi
    ; Four bytes per item.
    mov ecx, 4
    ; mul puts the high half of the product in edx.
    mul ecx
    ; The flag CF is 1 if the high half is not empty: the result does not fit.
    jc .refuse
    ; It fits: goes back with the product in rax.
    ret
; The case of the refusal.
.refuse:
    ; −1 is the agreed answer.
    mov rax, -1
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; A reasonable request.
    mov edi, 1000
    ; Asks for the size.
    call size
    ; Keeps 4000.
    mov rbx, rax
    ; A request that does not fit.
    mov edi, 1073741825
    ; Asks for the size.
    call size
    ; Keeps −1.
    mov r12, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 4000
r12 = -1
```
:::
:::arm
```esempio vista="perche"
// Does the same calculation checking first that the result fits, and otherwise refuses.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// size: w0 * 4 in 32 bits, or -1 if the product does not fit
size:
    // Four bytes per item.
    mov w1, #4
    // The whole product, in 64 bits.
    umull x0, w0, w1
    // Takes the high half.
    lsr x2, x0, #32
    // If it is empty the result fits in 32 bits.
    cbz x2, 1f
    // Otherwise −1 is the agreed answer.
    mov x0, #-1
// Goes back to the caller.
1:  ret

// The program begins here.
_start:
    // A reasonable request.
    mov w0, #1000
    // Asks for the size.
    bl size
    // Keeps 4000.
    mov x19, x0
    // A request that does not fit.
    ldr w0, =1073741825
    // Asks for the size.
    bl size
    // Keeps −1.
    mov x20, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 4000
x20 = -1
```
:::
## Other frequent cases

- **A negative number where a quantity was expected.** If the length is a signed integer, −1 passes the check “less than 100” and, read later without sign, becomes the largest possible number.
- **A conversion that shortens.** Copying a 64-bit value into a 32-bit variable throws away its high half: 4,294,967,297 becomes 1.
- **A counter that starts again.** A 32-bit counter of milliseconds goes back to zero after about 49 days: programs that compare two instants have to allow for it.
- **Decimals in money.** Amounts are counted in cents, with integers, or with a decimal type.
