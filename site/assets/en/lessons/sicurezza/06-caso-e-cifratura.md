---
titolo: Chance and encryption
obiettivo: Distinguishing random numbers from unpredictable ones and seeing how a message is hidden.
---
A computer executes instructions: given the same initial values it always reaches the same result. The “random” numbers of almost all languages come out of a formula that starts from a number, the seed. For a simulation it is an advantage, because the experiment can be repeated. For a secret code it is a disaster.

## Predicting the next number

The generator of the example multiplies the previous value, adds a constant and keeps 31 bits. Whoever knows the formula, which is public, and observes a single value can compute all the following ones.
:::r
```esempio vista="perche"
# Shows that a common generator of random numbers can be predicted: whoever sees one number computes the next.

# x * 1103515245 + 12345, last 31 bits: in pieces, so as not to lose digits
next_one <- function(x) {
  # The highest bits of the number.
  high <- x %/% 65536
  # The 16 lowest bits.
  low <- x %% 65536
  # The new number depends only on the previous one.
  ((high * 1103515245) %% 32768 * 65536 + low * 1103515245 + 12345) %% 2^31
}
# A number that anyone can see, for example on a page.
observed <- next_one(2026)
# The observer applies the same formula.
expected <- next_one(observed)
# The number really produced after that one.
actual <- next_one(next_one(2026))
# Predicted and actual match: a secret needs a different generator.
c(observed, expected, actual)
```
```uscita
[1] 191421147 783686008 783686008
```
:::
:::python
```esempio vista="perche"
# Shows that a common generator of random numbers can be predicted: whoever sees one number computes the next.

# Receives a number and gives the next one.
def next_one(x):
    # The new number depends only on the previous one.
    return (x * 1103515245 + 12345) % 2**31

# A number that anyone can see, for example on a page.
observed = next_one(2026)
# The observer applies the same formula.
expected = next_one(observed)
# The number really produced after that one.
actual = next_one(next_one(2026))
# Predicted and actual match: for a secret use the module secrets.
print(observed, expected, actual, expected == actual)
```
```uscita
191421147 783686008 783686008 True
```
:::
:::cpp
```esempio vista="perche"
// Shows that a common generator of random numbers can be predicted: whoever sees one number computes the next.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the integer types with a precise number of bits.
#include <cstdint>

// Receives a number and gives the next one: it depends only on the previous one.
std::uint32_t next_one(std::uint32_t x) { return (x * 1103515245u + 12345u) & 0x7FFFFFFF; }

// The program begins here: main is the first function to run.
int main() {
    // A number that anyone can see, for example on a page.
    std::uint32_t observed = next_one(2026);
    // The observer applies the same formula.
    std::uint32_t expected = next_one(observed);
    // The number really produced after that one.
    std::uint32_t actual = next_one(next_one(2026));
    // Predicted and actual match: a secret needs a different generator.
    std::cout << observed << " " << expected << " " << actual << "\n";
}
```
```uscita
191421147 783686008 783686008
```
:::
:::java
```esempio vista="perche"
// Shows that a common generator of random numbers can be predicted: whoever sees one number computes the next.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives a number and gives the next one: it depends only on the previous one.
    static int nextOne(int x) { return (x * 1103515245 + 12345) & 0x7FFFFFFF; }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A number that anyone can see, for example on a page.
        int observed = nextOne(2026);
        // The observer applies the same formula.
        int expected = nextOne(observed);
        // The number really produced after that one.
        int actual = nextOne(nextOne(2026));
        // Predicted and actual match: for a secret use SecureRandom.
        System.out.println(observed + " " + expected + " " + actual);
    }
}
```
```uscita
191421147 783686008 783686008
```
:::
:::assembly
```esempio vista="perche"
; Shows that a common generator of random numbers can be predicted: whoever sees one number computes the next.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The function that gives the next number.
next_one:
    ; Multiplies the previous number by a fixed value.
    imul eax, edi, 1103515245
    ; Adds another fixed value.
    add eax, 12345
    ; Keeps 31 bits.
    and eax, 0x7FFFFFFF
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; The starting number.
    mov edi, 2026
    ; Computes the next one.
    call next_one
    ; A number that anyone can see.
    mov rbx, rax
    ; The observer uses it as the starting point…
    mov edi, eax
    ; … and applies the same formula.
    call next_one
    ; The predicted number.
    mov r12, rax
    ; Now what the program really produces.
    mov edi, 2026
    ; The first number.
    call next_one
    ; Uses it as the starting point.
    mov edi, eax
    ; The second one.
    call next_one
    ; It matches the predicted one: a secret needs a different generator.
    mov r13, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 191421147
r12 = 783686008
r13 = 783686008
```
:::
:::arm
```esempio vista="perche"
// Shows that a common generator of random numbers can be predicted: whoever sees one number computes the next.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The function that gives the next number.
next_one:
    // The fixed value to multiply by.
    ldr w1, =1103515245
    // The one to add.
    ldr w2, =12345
    // Multiplies the previous number and adds.
    madd w0, w0, w1, w2
    // Keeps 31 bits.
    and w0, w0, #0x7FFFFFFF
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // The starting number.
    mov w0, #2026
    // Computes the next one.
    bl next_one
    // A number that anyone can see.
    mov w19, w0
    // The observer applies the same formula.
    bl next_one
    // The predicted number.
    mov w20, w0
    // Now what the program really produces.
    mov w0, #2026
    // The first number.
    bl next_one
    // The second one.
    bl next_one
    // It matches the predicted one: a secret needs a different generator.
    mov w21, w0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 191421147
x20 = 783686008
x21 = 783686008
```
:::
For access codes, keys and temporary passwords a cryptographic generator is needed. The operating system feeds it with phenomena that nobody can predict, such as the exact instants of the interrupts and the noise of some circuits.
:::python
In Python it is the module `secrets`; `random` is for games and simulations.
:::
:::java
In Java it is the class `SecureRandom`; `Random` and `Math.random` are predictable.
:::
:::cpp
In C++ the standard library does not guarantee it: use a function of the system, such as `getrandom` on Linux, or a cryptographic library.
:::
:::r
In R use the package `openssl`, with `rand_bytes`; `sample` and `runif` are for statistics.
:::
:::assembly
On Linux service 318, `getrandom`, fills an area of memory with unpredictable bytes and answers how many it has written. At every run the secret is different.

```esempio vista="sistema"
; Asks the operating system for eight unpredictable bytes, suited to a secret.

; From here on there is reserved memory, which is zero at the start.
section .bss
; The space for eight bytes.
secret resb 8

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Request number 318: random numbers of the system, called getrandom.
    mov rax, 318
    ; Where to put them.
    mov rdi, secret
    ; How many bytes.
    mov rsi, 8
    ; No options.
    mov rdx, 0
    ; Passes the request.
    syscall
    ; In rax the system says how many bytes it has written: it must always be checked.
    mov rbx, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 8
```
:::
:::arm
On Linux service 278, `getrandom`, fills an area of memory with unpredictable bytes and answers how many it has written. At every run the secret is different.

```esempio vista="sistema"
// Asks the operating system for eight unpredictable bytes, suited to a secret.

// From here on there is reserved memory, which is zero at the start.
.bss
// The space for eight bytes.
secret: .skip 8

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Request number 278: random numbers of the system, called getrandom.
    mov x8, #278
    // Where to put them.
    ldr x0, =secret
    // How many bytes.
    mov x1, #8
    // No options.
    mov x2, #0
    // Passes the request.
    svc #0
    // In x0 the system says how many bytes it has written: it must always be checked.
    mov x19, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 8
```
:::
## Hiding a message

XOR has a useful property: applied twice with the same key it gives back the initial value. If the key is random, as long as the message and used only once, the encrypted text contains no information about the message.
:::r
```esempio vista="bit"
# Encrypts a word with a random key as long as the text, then takes it back to what it was.

# The text in bytes.
message <- charToRaw("sunday")
# The key: one byte for every letter, to be used only once.
key <- as.raw(c(23, 201, 88, 14, 170, 61))
# XOR mixes every letter with its byte of the key.
encrypted <- xor(message, key)
# Without the key these bytes say nothing.
encrypted
# The same operation, with the same key, gives the text back.
rawToChar(xor(encrypted, key))
```
```uscita
[1] 64 bc 36 6a cb 44
[1] "sunday"
```
:::
:::python
```esempio vista="bit"
# Encrypts a word with a random key as long as the text, then takes it back to what it was.

# The b in front of the text marks bytes.
message = b"sunday"
# The key: one byte for every letter, to be used only once.
key = bytes([23, 201, 88, 14, 170, 61])
# XOR mixes every letter with its byte of the key.
encrypted = bytes(m ^ c for m, c in zip(message, key))
# Without the key these bytes say nothing.
print(encrypted.hex(" "))
# The same operation, with the same key, gives the text back.
print(bytes(x ^ c for x, c in zip(encrypted, key)).decode())
```
```uscita
64 bc 36 6a cb 44
sunday
```
:::
:::cpp
```esempio vista="bit"
// Encrypts a word with a random key as long as the text, then takes it back to what it was.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// The program begins here: main is the first function to run.
int main() {
    // The text to encrypt.
    std::string text = "sunday";
    // The key: one byte for every letter, to be used only once.
    const unsigned char key[] = {23, 201, 88, 14, 170, 61};
    // XOR mixes every letter with its byte of the key.
    for (int i = 0; i < 6; ++i) text[i] ^= key[i];
    // Without the key these bytes say nothing.
    for (unsigned char c : text) std::cout << std::hex << int(c) << " ";
    // The same operation, with the same key.
    for (int i = 0; i < 6; ++i) text[i] ^= key[i];
    // The text has come back.
    std::cout << "\n" << text << "\n";
}
```
```uscita
64 bc 36 6a cb 44
sunday
```
:::
:::java
```esempio vista="bit"
// Encrypts a word with a random key as long as the text, then takes it back to what it was.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The text in bytes.
        byte[] text = "sunday".getBytes();
        // The key: one byte for every letter, to be used only once.
        int[] key = {23, 201, 88, 14, 170, 61};
        // XOR mixes every letter with its byte of the key.
        for (int i = 0; i < 6; i++) text[i] ^= key[i];
        // Without the key these bytes say nothing; & 255 avoids negative numbers.
        for (byte b : text) System.out.print(Integer.toHexString(b & 255) + " ");
        // The same operation, with the same key.
        for (int i = 0; i < 6; i++) text[i] ^= key[i];
        // The text has come back.
        System.out.println("\n" + new String(text));
    }
}
```
```uscita
64 bc 36 6a cb 44
sunday
```
:::
:::assembly
```esempio vista="bit"
; Encrypts a word with a random key as long as the text, then takes it back to what it was.

; From here on there are the data, already written in memory at the start.
section .data
; The text to encrypt and a new line.
text db "sunday", 10
; The key: one byte for every letter, to be used only once.
key db 23, 201, 88, 14, 170, 61

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The function that encrypts and decrypts.
encrypt:
    ; The position of the letter.
    mov rcx, 0
; The beginning of the loop.
.loop:
    ; Reads a byte of the key.
    mov al, [key + rcx]
    ; XOR with the letter, directly in memory.
    xor [text + rcx], al
    ; Goes to the next letter.
    inc rcx
    ; Compares with 6.
    cmp rcx, 6
    ; If some are left, repeats.
    jl .loop
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; Encrypts the text.
    call encrypt
    ; Now it is unreadable.
    mov rbx, [text]
    ; The same operation takes it back to what it was.
    call encrypt
    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; The text.
    mov rsi, text
    ; Seven bytes, new line included.
    mov rdx, 7
    ; Passes the request.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```uscita
sunday
```
:::
:::arm
```esempio vista="bit"
// Encrypts a word with a random key as long as the text, then takes it back to what it was.

// From here on there are the data, already written in memory at the start.
.data
// The text to encrypt and a new line.
text: .ascii "sunday\n"
// The key: one byte for every letter, to be used only once.
key: .byte 23, 201, 88, 14, 170, 61

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The function that encrypts and decrypts.
encrypt:
    // The address of the text.
    ldr x1, =text
    // The address of the key.
    ldr x2, =key
    // Six letters.
    mov x3, #6
// The beginning of the loop: reads a letter.
1:  ldrb w4, [x1]
    // Reads a byte of the key.
    ldrb w5, [x2], #1
    // XOR between the two.
    eor w4, w4, w5
    // Writes the letter back and moves forward.
    strb w4, [x1], #1
    // One letter less.
    subs x3, x3, #1
    // If some are left, repeats.
    b.ne 1b
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // Encrypts the text.
    bl encrypt
    // The address of the text.
    ldr x1, =text
    // Now it is unreadable.
    ldr w19, [x1]
    // The same operation takes it back to what it was.
    bl encrypt
    // On the screen.
    mov x0, #1
    // The text.
    ldr x1, =text
    // Seven bytes, new line included.
    mov x2, #7
    // Request number 64: writing.
    mov x8, #64
    // Passes the request.
    svc #0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```uscita
sunday
```
:::
If the same key is used for two messages the protection collapses: the XOR of the two encrypted texts eliminates the key and leaves the XOR of the two messages, from which both can often be reconstructed. It has happened several times in history.

## How it is really done

A key as long as the message is inconvenient. Modern ciphers, such as AES and ChaCha20, start from a short key, for example of 256 bits, and from a number that is different for every message, and obtain from them a sequence that nobody can distinguish from chance. They add an authentication code, which reveals any change.

To exchange the key without ever having met, public-key cryptography is used: everyone has a key to spread and one to keep hidden, and what is encrypted with the first can be read only with the second. Its security rests on mathematical problems for which no fast solution is known. A quantum computer of sufficient size would solve some of them: this is why new methods, called post-quantum, are already in use.

There is a single practical rule: algorithms are taken from a well-known library. A cipher invented on one’s own looks safe to its author because the author does not know how to break it.
