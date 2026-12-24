---
titolo: Passwords and fingerprints
obiettivo: Keeping a password without knowing it and comparing it without revealing it.
---
A service has to recognize the password of a user and should never possess it: if the archive is stolen, passwords in clear also open the other sites where the same person has used them. The solution is based on a function that is computed in one direction only.

## A one-way function

A hash function turns a text of any length into a number of fixed length, the fingerprint. The same text always gives the same fingerprint, a slightly different text gives an entirely different one. The service keeps the fingerprint and, at every access, computes that of the password received and compares.

The program shows the behavior with FNV, a short hash function, suited to tables and entirely unsuited to security: it is easy to build texts with the wanted fingerprint.
:::r
```esempio vista="perche"
# Computes the fingerprint of two almost equal words. It is a teaching fingerprint, a fast one: passwords need slow functions.

# Receives a text and gives its 32-bit fingerprint.
fnv <- function(text) {
  # The initial value required by the FNV method.
  h <- 2166136261
  # Examines one byte at a time.
  for (byte in as.integer(charToRaw(text))) {
    # XOR between the last 16 bits and the byte.
    low <- bitwXor(as.integer(h %% 65536), byte)
    # Puts the result back in its place.
    h <- h - h %% 65536 + low
    # Multiplies by a fixed number and keeps 32 bits; the calculation is divided in two so as not to lose digits.
    h <- ((h %% 65536) * 16777619 + (h %/% 65536 * 16777619) %% 65536 * 65536) %% 2^32
  }
  # Writes the result in base sixteen.
  sprintf("%04X%04X", as.integer(h %/% 65536), as.integer(h %% 65536))
}
# The first word.
fnv("horse")
# Changes one letter and the fingerprint becomes entirely different.
fnv("house")
```
```uscita
[1] "9B8951A6"
[1] "0CFB455B"
```
:::
:::python
```esempio vista="bit"
# Computes the fingerprint of two almost equal words. It is a teaching fingerprint, a fast one: passwords need slow functions.

# Receives a text and gives its 32-bit fingerprint.
def fnv(text):
    # The initial value required by the FNV method.
    h = 2166136261
    # Examines one byte at a time.
    for byte in text.encode():
        # XOR with the byte, then multiplies by a fixed number and keeps 32 bits.
        h = (h ^ byte) * 16777619 % 2**32
    # Writes the result in base sixteen, with eight digits.
    return f"{h:08X}"

# The first word.
print("horse", fnv("horse"))
# Changes one letter and the fingerprint becomes entirely different.
print("house", fnv("house"))
```
```uscita
horse 9B8951A6
house 0CFB455B
```
:::
:::cpp
```esempio vista="bit"
// Computes the fingerprint of two almost equal words. It is a teaching fingerprint, a fast one: passwords need slow functions.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the commands that decide how numbers appear.
#include <iomanip>
// Adds string, the type of texts.
#include <string>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>
// Adds the integer types with a precise number of bits.
#include <cstdint>

// Receives a text and gives its 32-bit fingerprint.
std::uint32_t fnv(const std::string& text) {
    // The initial value required by the FNV method; u marks an unsigned number.
    std::uint32_t h = 2166136261u;
    // XOR with every byte, then multiplies by a fixed number: what goes beyond 32 bits is lost, as intended.
    for (unsigned char byte : text) h = (h ^ byte) * 16777619u;
    // Returns the fingerprint.
    return h;
}

// The program begins here: main is the first function to run.
int main() {
    // Two words that differ in one letter.
    for (std::string text : {"horse", "house"})
        // The two fingerprints, in base sixteen with eight digits, are entirely different.
        std::cout << text << " " << std::hex << std::uppercase << std::setfill('0') << std::setw(8) << fnv(text) << "\n";
}
```
```uscita
horse 9B8951A6
house 0CFB455B
```
:::
:::java
```esempio vista="bit"
// Computes the fingerprint of two almost equal words. It is a teaching fingerprint, a fast one: passwords need slow functions.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives a text and gives its 32-bit fingerprint.
    static int fnv(String text) {
        // The initial value required by the FNV method; (int) keeps 32 bits of it.
        int h = (int) 2166136261L;
        // XOR with every character, then multiplies by a fixed number: what goes beyond 32 bits is lost, as intended.
        for (int i = 0; i < text.length(); i++) h = (h ^ text.charAt(i)) * 16777619;
        // Returns the fingerprint.
        return h;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Two words that differ in one letter.
        for (String text : new String[] {"horse", "house"})
            // The two fingerprints, in base sixteen with eight digits, are entirely different.
            System.out.println(text + " " + String.format("%08X", fnv(text)));
    }
}
```
```uscita
horse 9B8951A6
house 0CFB455B
```
:::
:::assembly
```esempio vista="bit"
; Computes the fingerprint of two almost equal words. It is a teaching fingerprint, a fast one: passwords need slow functions.

; From here on there are the data, already written in memory at the start.
section .data
; The first word; the zero marks the end.
one db "horse", 0
; The second one, which differs in one letter.
two db "house", 0

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; fnv: 32-bit fingerprint of the text that begins at rdi
fnv:
    ; The initial value required by the FNV method.
    mov eax, 2166136261
; The beginning of the loop.
.loop:
    ; Reads a byte.
    movzx ecx, byte [rdi]
    ; Goes to the next one.
    inc rdi
    ; Checks whether it is the final zero.
    test ecx, ecx
    ; If it is, it has finished.
    jz .done
    ; XOR with the byte.
    xor eax, ecx
    ; Multiplies by a fixed number and keeps 32 bits.
    imul eax, eax, 16777619
    ; Goes on.
    jmp .loop
; The end of the text.
.done:
    ; The fingerprint is in eax.
    ret

; The program begins here.
_start:
    ; The first word.
    mov rdi, one
    ; Computes its fingerprint.
    call fnv
    ; Keeps it.
    mov rbx, rax
    ; The second word.
    mov rdi, two
    ; Computes its fingerprint.
    call fnv
    ; It is entirely different from the first.
    mov r12, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 2609467814
r12 = 217793883
```
:::
:::arm
```esempio vista="bit"
// Computes the fingerprint of two almost equal words. It is a teaching fingerprint, a fast one: passwords need slow functions.

// From here on there are the data, already written in memory at the start.
.data
// The first word; .asciz adds the zero that marks the end.
one: .asciz "horse"
// The second one, which differs in one letter.
two: .asciz "house"

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// fnv: 32-bit fingerprint of the text that begins at x0
fnv:
    // The initial value required by the FNV method.
    ldr w1, =2166136261
    // The number to multiply by.
    ldr w2, =16777619
// The beginning of the loop: reads a byte and moves forward.
1:  ldrb w3, [x0], #1
    // The zero marks the end of the text.
    cbz w3, 2f
    // XOR with the byte.
    eor w1, w1, w3
    // Multiplies and keeps 32 bits.
    mul w1, w1, w2
    // Goes on.
    b 1b
// The fingerprint goes in w0.
2:  mov w0, w1
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // The first word.
    ldr x0, =one
    // Computes its fingerprint.
    bl fnv
    // Keeps it.
    mov w19, w0
    // The second word.
    ldr x0, =two
    // Computes its fingerprint.
    bl fnv
    // It is entirely different from the first.
    mov w20, w0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 2609467814
x20 = 217793883
```
:::
## Salt and slowness

Whoever steals an archive of fingerprints can compute those of the most common passwords and look for matches. Two measures make the work much longer.

**Salt** is a random value, different for every user, joined to the password before the calculation and kept beside the fingerprint. Two people with the same password have different fingerprints, and a list prepared in advance is no longer useful: the work has to start over for every user.

**Slowness** is wanted. The functions for passwords, such as Argon2, scrypt, bcrypt and PBKDF2, repeat the calculation thousands of times and some also take a lot of memory. For someone logging in a tenth of a second more goes unnoticed, for someone who has to try a billion passwords it becomes years.

One never writes a password function of one’s own: use one of these, from the library of the language or from a well-known library.

## Comparing without haste

An ordinary comparison stops at the first difference. Measuring the time of many answers makes it possible to understand how many initial characters were right, and to guess a code one character at a time. The constant-time comparison always examines everything and accumulates the differences.
:::r
```esempio vista="lavoro"
# Compares two secret codes always taking the same time, wherever the first difference is.

# Receives two texts.
equal <- function(a, b) {
  # Turns the first one into bytes.
  a <- as.integer(charToRaw(a))
  # Turns the second one.
  b <- as.integer(charToRaw(b))
  # Different lengths: they cannot be equal.
  if (length(a) != length(b)) return(FALSE)
  # The differences are gathered here.
  differences <- 0L
  # XOR gives zero if the bytes are equal, OR accumulates: the loop does not stop at the first difference.
  for (i in seq_along(a)) differences <- bitwOr(differences, bitwXor(a[i], b[i]))
  # Zero means no difference.
  differences == 0L
}
# Equal, different at the beginning, different at the end: the time is the same.
c(equal("a1b2c3", "a1b2c3"), equal("a1b2c3", "x1b2c3"), equal("a1b2c3", "a1b2cX"))
```
```uscita
[1]  TRUE FALSE FALSE
```
:::
:::python
```esempio vista="lavoro"
# Compares two secret codes always taking the same time, wherever the first difference is.

# Receives two texts.
def equal(a, b):
    # Different lengths: they cannot be equal.
    if len(a) != len(b):
        # Answers at once.
        return False
    # The differences are gathered here.
    differences = 0
    # zip() gives one pair of bytes at a time.
    for x, y in zip(a.encode(), b.encode()):
        # XOR gives zero if the bytes are equal, OR accumulates: the loop does not stop at the first difference.
        differences |= x ^ y
    # Zero means no difference.
    return differences == 0

# Equal, different at the beginning, different at the end: the time is the same.
print(equal("a1b2c3", "a1b2c3"), equal("a1b2c3", "x1b2c3"), equal("a1b2c3", "a1b2cX"))
```
```uscita
True False False
```
:::
:::cpp
```esempio vista="lavoro"
// Compares two secret codes always taking the same time, wherever the first difference is.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// Receives two texts.
bool equal(const std::string& a, const std::string& b) {
    // Different lengths: they cannot be equal.
    if (a.size() != b.size()) return false;
    // The differences are gathered here.
    int differences = 0;
    // XOR gives zero if the characters are equal, OR accumulates: the loop does not stop at the first difference.
    for (std::size_t i = 0; i < a.size(); ++i) differences |= a[i] ^ b[i];
    // Zero means no difference.
    return differences == 0;
}

// The program begins here: main is the first function to run.
int main() {
    // Equal, different at the beginning, different at the end: the time is the same.
    std::cout << std::boolalpha << equal("a1b2c3", "a1b2c3") << " " << equal("a1b2c3", "x1b2c3") << " " << equal("a1b2c3", "a1b2cX") << "\n";
}
```
```uscita
true false false
```
:::
:::java
```esempio vista="lavoro"
// Compares two secret codes always taking the same time, wherever the first difference is.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives two texts.
    static boolean equal(String a, String b) {
        // Different lengths: they cannot be equal.
        if (a.length() != b.length()) return false;
        // The differences are gathered here.
        int differences = 0;
        // XOR gives zero if the characters are equal, OR accumulates: the loop does not stop at the first difference.
        for (int i = 0; i < a.length(); i++) differences |= a.charAt(i) ^ b.charAt(i);
        // Zero means no difference.
        return differences == 0;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Equal, different at the beginning, different at the end: the time is the same.
        System.out.println(equal("a1b2c3", "a1b2c3") + " " + equal("a1b2c3", "x1b2c3") + " " + equal("a1b2c3", "a1b2cX"));
    }
}
```
```uscita
true false false
```
:::
:::assembly
```esempio vista="lavoro"
; Compares two secret codes always taking the same time, wherever the first difference is.

; From here on there are the data, already written in memory at the start.
section .data
; The right code.
right db "a1b2c3"
; A wrong attempt.
attempt db "x1b2c3"

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; equal: 1 if the six bytes at rdi and rsi match; it always makes six passes
equal:
    ; The differences are gathered here.
    mov rax, 0
    ; The position of the character.
    mov rcx, 0
; The beginning of the loop.
.loop:
    ; Reads a character of the first one.
    mov dl, [rdi + rcx]
    ; XOR with that of the second one: zero if they are equal.
    xor dl, [rsi + rcx]
    ; OR accumulates: a difference stays forever.
    or al, dl
    ; Goes to the next character.
    inc rcx
    ; Compares with 6.
    cmp rcx, 6
    ; Always repeats six times, whatever it has found.
    jl .loop
    ; Checks whether there were any differences.
    test al, al
    ; setz writes 1 if there are none.
    setz al
    ; Fills the rest of the register with zeros.
    movzx rax, al
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; The right code…
    mov rdi, right
    ; … compared with itself.
    mov rsi, right
    ; Calls the function.
    call equal
    ; Keeps 1: equal.
    mov rbx, rax
    ; The right code…
    mov rdi, right
    ; … and an attempt that is already wrong in the first character.
    mov rsi, attempt
    ; The time taken is the same.
    call equal
    ; Keeps 0: different.
    mov r12, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 1
r12 = 0
```
:::
:::arm
```esempio vista="lavoro"
// Compares two secret codes always taking the same time, wherever the first difference is.

// From here on there are the data, already written in memory at the start.
.data
// The right code.
right: .ascii "a1b2c3"
// A wrong attempt.
test: .ascii "x1b2c3"

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// equal: 1 if the six bytes at x0 and x1 match; it always makes six passes
equal:
    // Six characters to compare.
    mov x2, #6
    // The differences are gathered here.
    mov w3, #0
// The beginning of the loop: reads a character of the first one.
1:  ldrb w4, [x0], #1
    // Reads that of the second one.
    ldrb w5, [x1], #1
    // XOR: zero if they are equal.
    eor w4, w4, w5
    // OR accumulates: a difference stays forever.
    orr w3, w3, w4
    // One character less.
    subs x2, x2, #1
    // Always repeats six times, whatever it has found.
    b.ne 1b
    // Checks whether there were any differences.
    cmp w3, #0
    // 1 if there are none.
    cset x0, eq
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // The right code…
    ldr x0, =right
    // … compared with itself.
    ldr x1, =right
    // Calls the function.
    bl equal
    // Keeps 1: equal.
    mov x19, x0
    // The right code…
    ldr x0, =right
    // … and an attempt that is already wrong in the first character.
    ldr x1, =test
    // The time taken is the same.
    bl equal
    // Keeps 0: different.
    mov x20, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 1
x20 = 0
```
:::
The **Work** view confirms that the number of steps is the same wherever the difference is.

## Outside the code

A robust password is long rather than complicated, and different for every service: a password manager remembers them in our place. A second factor, such as a code generated by the phone or a physical key, protects even when the password has been discovered. In the code, finally, secrets are never written: they would end up in the history of the project, where they stay even after being deleted.
