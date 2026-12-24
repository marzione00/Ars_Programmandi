---
titolo: Numbers and texts in bits
obiettivo: Reading how integers, numbers with decimals and characters are kept in memory.
---
A circuit distinguishes well only two states, for example high voltage and low voltage. With them the digits 0 and 1, the bits, are written. Eight bits form a byte, which can take 256 different configurations. Numbers, letters, colors and sounds are conventions that assign a meaning to these configurations.

## Integers

In base ten the digit 2 of 205 is worth two hundred because it is in the third place. In base two the same rule applies, with the powers of 2 in place of those of 10: 1011 means 8 + 0 + 2 + 1, that is 11. Hexadecimal, in base sixteen, sums up four bits in one digit from 0 to F, so a byte in two digits.

Negative numbers use two’s complement: the first bit has a negative weight and the others a positive one. With eight bits, 11111111 is −128 + 127, that is −1. In this way addition works with the same circuits for all signs.

:::python
```esempio vista=bit
# Shows how bits represent integers, negative numbers and numbers that are too large.

# A positive number.
a = 5
# A negative number.
b = -300
# Two to the seventieth: more than 64 bits.
c = 2 ** 70
# Writes the sum and the large number.
print(a + b, c)
```
```uscita
-295 1180591620717411303424
```

The **Bits** view follows the value that has just changed; another one can be chosen from the menu. In Python an `int` takes all the space it needs, so a large result stays exact. The price is a slower calculation, carried out in pieces of 30 bits.
:::
:::cpp
```esempio vista=bit
// Shows how bits represent integers, negative numbers and numbers that are too large.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // A positive number in four bytes.
    int a = 5;
    // A negative number.
    int b = -300;
    // unsigned char uses a single byte and reaches 255.
    unsigned char c = 250;
    // The result goes beyond 255: the part that does not fit is lost.
    c = c + 10;
    // static_cast<int> makes the value be written as a number instead of a character.
    std::cout << a + b << " " << static_cast<int>(c) << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
-295 4
```

The **Bits** view follows the value that has just changed; another one can be chosen from the menu. An `unsigned char` has eight bits and reaches 255: the result 260 would need nine bits, the ninth is lost and 4 is left. With unsigned types this behavior is established by the standard; with an `int` going beyond the limit is an error of the program.
:::
:::java
```esempio vista=bit
// Shows how bits represent integers, negative numbers and numbers that are too large.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A positive number in four bytes.
        int a = 5;
        // A negative number.
        int b = -300;
        // The largest value of an int.
        int largest = 2147483647;
        // Adds 1: the result starts again from the smallest value.
        int beyond = largest + 1;
        // The parentheses make the sum be computed before it is joined to the text.
        System.out.println((a + b) + " " + beyond);
    }
}
```
```uscita
-295 -2147483648
```

The **Bits** view follows the value that has just changed; another one can be chosen from the menu. An `int` has 32 bits. Adding 1 to the largest value makes the carry reach the first bit, the one with a negative weight, and the result becomes the smallest number. Java goes on without warning: when the values can be large use `long`, with 64 bits, or `Math.addExact`, which reports the error.
:::
:::r
```esempio vista=bit
# Shows how bits represent integers, negative numbers and numbers that are too large.

# The L marks a 32-bit integer.
a <- 5L
# A negative integer.
b <- -300L
# The largest integer of R.
largest <- .Machine$integer.max
# Adds 1: the result cannot be represented and becomes NA. The warning is turned off.
beyond <- suppressWarnings(largest + 1L)
# Writes the sum and the missing value.
print(c(a + b, beyond))
```
```uscita
[1] -295   NA
```

The **Bits** view follows the value that has just changed; another one can be chosen from the menu. In R an integer is written with the `L`, has 32 bits and reaches 2147483647. Beyond this limit R returns `NA` with a warning. A number written without `L` is instead `numeric`, that is a 64-bit number with decimals, exact for integers up to about nine quadrillion.
:::
:::assembly
```esempio vista=bit
; Shows how bits represent integers, negative numbers and numbers that are too large.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; A positive number in 64 bits.
    mov rbx, 5
    ; A negative number: the highest bits are all 1.
    mov r12, -300
    ; The addition uses the same circuits for all signs.
    add r12, rbx
    ; A number that fits in one byte.
    mov r13, 250
    ; r13b is an eight-bit register: 260 does not fit and 4 is left.
    add r13b, 10

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
r12 = -295
r13 = 4
```

The **Bits** view follows the register that has just changed; another one can be chosen from the menu. The same bits are read with sign or without: the view shows both readings. In `r13b`, which has eight bits, the result 260 does not fit: the ninth bit ends up in the flag CF and 4 is left.
:::
:::arm
```esempio vista=bit
// Shows how bits represent integers, negative numbers and numbers that are too large.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // A positive number in 64 bits.
    mov x1, #5
    // A negative number: the highest bits are all 1.
    mov x19, #-300
    // The addition uses the same circuits for all signs.
    add x19, x19, x1
    // Four billion, in 32 bits.
    ldr w20, =4000000000
    // Twice that does not fit in 32 bits: the extra part is lost.
    adds w20, w20, w20
    // The carry stays in the flag C: 1 means that the result did not fit.
    cset x21, cs

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = -295
x20 = 3705032704
x21 = 1
```

The **Bits** view follows the register that has just changed; another one can be chosen from the menu. The same bits are read with sign or without: the view shows both readings. In `w20`, which has 32 bits, the result 8,000,000,000 does not fit: the thirty-third bit ends up in the flag C and the register is left with the number decreased by $2^{32}$.
:::

## Numbers with decimals

Numbers with decimals are written as in scientific notation, with base 2: a sign, a mantissa and an exponent. The most used format, established by the IEEE 754 standard, takes 64 bits: one for the sign, eleven for the exponent, 52 for the mantissa. The first digit of the mantissa is almost always 1, so it is not written: there are 53 significant digits.

In base two a number such as 0.1 is periodic, like 1/3 in base ten, so it is rounded to the nearest digit. The error is tiny, less than one part in a million billion, but it can appear in comparisons.

:::python
```esempio vista=bit
# Adds 0.1 and 0.2: in base two these numbers are approximate, and the result is not exactly 0.3.

# The value closest to 0.1 that the bits allow.
x = 0.1
# The sum inherits the approximations.
y = x + 0.2
# Writes the result and the comparison with 0.3.
print(y, y == 0.3)
# Two numbers with decimals are compared allowing for a small difference.
print(abs(y - 0.3) < 1e-9)
```
```uscita
0.30000000000000004 False
True
```
:::
:::cpp
```esempio vista=bit
// Adds 0.1 and 0.2: in base two these numbers are approximate, and the result is not exactly 0.3.

// Adds the mathematical functions, such as the square root.
#include <cmath>
// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The value closest to 0.1 that the bits allow.
    double x = 0.1;
    // The sum inherits the approximations.
    double y = x + 0.2;
    // boolalpha writes true and false in place of 1 and 0; the comparison is false.
    std::cout << std::boolalpha << (y == 0.3) << "\n";
    // Two numbers with decimals are compared allowing for a small difference.
    std::cout << (std::abs(y - 0.3) < 1e-9) << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
false
true
```
:::
:::java
```esempio vista=bit
// Adds 0.1 and 0.2: in base two these numbers are approximate, and the result is not exactly 0.3.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The value closest to 0.1 that the bits allow.
        double x = 0.1;
        // The sum inherits the approximations.
        double y = x + 0.2;
        // Writes the result and the comparison with 0.3.
        System.out.println(y + " " + (y == 0.3));
        // Two numbers with decimals are compared allowing for a small difference.
        System.out.println(Math.abs(y - 0.3) < 1e-9);
    }
}
```
```uscita
0.30000000000000004 false
true
```
:::
:::r
```esempio vista=bit
# Adds 0.1 and 0.2: in base two these numbers are approximate, and the result is not exactly 0.3.

# The value closest to 0.1 that the bits allow.
x <- 0.1
# The sum inherits the approximations.
y <- x + 0.2
# The exact comparison is false.
print(y == 0.3)
# all.equal() allows for a small difference; isTRUE() gives a safe answer.
print(isTRUE(all.equal(y, 0.3)))
```
```uscita
[1] FALSE
[1] TRUE
```

R prints seven significant digits, so `print(y)` shows 0.3 and hides the difference.
:::
:::assembly
Numbers with decimals have registers of their own, from `xmm0` to `xmm15`, and instructions of their own, such as `movsd` and `addsd`. `ucomisd` compares two numbers and `movq` copies the 64 bits as they are into an ordinary register.

```esempio vista=bit
; Adds 0.1 and 0.2: in base two these numbers are approximate, and the result is not exactly 0.3.

; From here on there are the data, already written in memory at the start.
section .data
; Three numbers with decimals, eight bytes each.
x dq 0.1
; The second one.
y dq 0.2
; The third one, for the comparison.
z dq 0.3

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Numbers with decimals have registers of their own, from xmm0 to xmm15.
    movsd xmm0, [x]
    ; The sum gives 0.30000000000000004.
    addsd xmm0, [y]
    ; Prepares the answer: 0 means different.
    mov rbx, 0
    ; Compares with 0.3.
    ucomisd xmm0, [z]
    ; sete writes 1 if the two numbers are equal.
    sete bl
    ; Copies the same 64 bits into an integer register, to see them.
    movq r12, xmm0

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 0
r12 = 4599075939470750516
```

For this reason two numbers with decimals are compared allowing for a small difference. When few decimals are enough one can work with integers, choosing a smaller unit: 12.10 euros become 1210 cents.

```esempio vista=bit
; Adds two amounts by counting the cents: with integers the result is exact.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; 12.10 euros in cents.
    mov rax, 1210
    ; Adds 24.90 euros.
    add rax, 2490
    ; The divisor: one hundred cents make a euro.
    mov rcx, 100
    ; Prepares rdx for the division.
    cqo
    ; Divides.
    idiv rcx
    ; The quotient is the euros.
    mov rbx, rax
    ; The remainder is the cents.
    mov r12, rdx

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 37
r12 = 0
```
:::
:::arm
Numbers with decimals have registers of their own, from `d0` to `d31`, and instructions of their own, such as `fadd`. `fcmp` compares two numbers and `fmov` copies the 64 bits as they are into an ordinary register.

```esempio vista=bit
// Adds 0.1 and 0.2: in base two these numbers are approximate, and the result is not exactly 0.3.

// From here on there are the data, already written in memory at the start.
.data
// Three numbers with decimals, eight bytes each.
x: .double 0.1
// The second one.
y: .double 0.2
// The third one, for the comparison.
z: .double 0.3

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the first one.
    ldr x9, =x
    // Numbers with decimals have registers of their own, from d0 to d31: reads 0.1.
    ldr d0, [x9]
    // Reads 0.2.
    ldr d1, [x9, #8]
    // Reads 0.3.
    ldr d2, [x9, #16]
    // The sum gives 0.30000000000000004.
    fadd d0, d0, d1
    // Compares with 0.3.
    fcmp d0, d2
    // 1 if they were equal.
    cset x19, eq
    // Copies the same 64 bits into an integer register, to see them.
    fmov x20, d0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 0
x20 = 4599075939470750516
```

For this reason two numbers with decimals are compared allowing for a small difference. When few decimals are enough one can work with integers, choosing a smaller unit: 12.10 euros become 1210 cents.

```esempio vista=bit
// Adds two amounts by counting the cents: with integers the result is exact.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // 12.10 euros in cents.
    mov x0, #1210
    // 24.90 euros.
    mov x1, #2490
    // The sum.
    add x0, x0, x1
    // The divisor: one hundred cents make a euro.
    mov x2, #100
    // The quotient is the euros.
    udiv x19, x0, x2
    // The remainder is the cents.
    msub x20, x19, x2, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 37
x20 = 0
```
:::

:::python cpp java r
For this reason two numbers with decimals are compared allowing for a small difference. Amounts of money are usually kept in cents, as integers.
:::

## Texts

A text is a sequence of numbers, one per character. The Unicode table assigns a number to every character of written languages: 65 to A, 233 to é, 8364 to €. The UTF-8 encoding establishes how to write that number in bytes: one for the English letters, two for accented letters and for alphabets such as Greek, Cyrillic and Arabic, three or four for the other signs.

:::python
```esempio vista=bit
# Counts the characters of a word and the bytes it takes: an accented letter needs two.

# Five letters, one with an accent.
name = "Coupé"
# len() counts the characters; encode() turns the text into bytes.
print(len(name), len(name.encode()))
```
```uscita
5 6
```
:::
:::cpp
```esempio vista=bit
// Counts the characters of a word and the bytes it takes: an accented letter needs two.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// The program begins here: main is the first function to run.
int main() {
    // Five letters, one with an accent.
    std::string name = "Coupé";
    // In C++ size() counts the bytes: 6.
    std::cout << name.size() << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
6
```

For C++ a `std::string` is a sequence of bytes: `size` counts six of them, even if there are five characters.
:::
:::java
```esempio vista=bit
// Counts the characters of a word and the bytes it takes: an accented letter needs two.

// Makes the names of the encodings available.
import java.nio.charset.StandardCharsets;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Five letters, one with an accent.
        String name = "Coupé";
        // Turns the text into bytes and counts them.
        int utf8Bytes = name.getBytes(StandardCharsets.UTF_8).length;
        // length() counts the characters.
        System.out.println(name.length() + " " + utf8Bytes);
    }
}
```
```uscita
5 6
```
:::
:::r
```esempio vista=bit
# Counts the characters of a word and the bytes it takes: an accented letter needs two.

# Five letters, one with an accent.
name <- "Coupé"
# nchar() counts the characters or, if requested, the bytes.
print(c(nchar(name), nchar(name, type = "bytes")))
```
```uscita
[1] 5 6
```
:::
:::assembly
```esempio vista=bit
; Counts the characters of a word and the bytes it takes: an accented letter needs two.

; From here on there are the data, already written in memory at the start.
section .data
    ; The assembler puts the bytes of the text in memory.
    name db "Coupé"
    ; The length in bytes: 6.
    length equ $ - name

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Copies it into a register.
    mov rbx, length
    ; The first byte: 67, the code of C.
    movzx r12, byte [name]
    ; The é takes two bytes: this is the first…
    movzx r13, byte [name + 4]
    ; … and this is the second.
    movzx r14, byte [name + 5]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 6
r12 = 67
r13 = 0xC3
r14 = 169
```
:::
:::arm
```esempio vista=bit
// Counts the characters of a word and the bytes it takes: an accented letter needs two.

// From here on there are the data, already written in memory at the start.
.data
// The assembler puts the bytes of the text in memory.
name:   .ascii "Coupé"
        // The length in bytes: 6.
        length = . - name

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Copies it into a register.
    mov x19, #length
    // The address of the text.
    ldr x1, =name
    // The first byte: 67, the code of C.
    ldrb w20, [x1]
    // The é takes two bytes: this is the first…
    ldrb w21, [x1, #4]
    // … and this is the second.
    ldrb w22, [x1, #5]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 6
x20 = 67
x21 = 0xC3
x22 = 169
```
:::

When a text shows “CoupÃ©” in place of “Coupé”, the bytes are correct: whoever reads them used a different convention from that of whoever wrote them.
