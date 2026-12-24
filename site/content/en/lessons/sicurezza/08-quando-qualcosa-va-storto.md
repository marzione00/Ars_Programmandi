---
titolo: When something goes wrong
obiettivo: Failing safely, saying the right thing, trusting only what can be verified.
---
A safe program is judged by how it behaves when something does not work. An error handled badly can open a door that the rest of the code kept closed.

## When in doubt, no

If the check of a permission cannot be completed, the right answer is a refusal. The program compares the fingerprint of a file received with the expected one: the file is accepted only if the check succeeded and the result matches. In every other case, including an unexpected error, the initial refusal stays.
:::r
```esempio vista="perche"
# Checks whether a file is intact. If the check itself fails the answer is a refusal, never a permission.

# A teaching fingerprint: it adds the bytes multiplied by their position.
fingerprint <- function(byte) sum(byte * seq_along(byte)) %% 65521
# Receives the bytes and the expected fingerprint.
verify <- function(byte, expected) {
  # If the calculation fails, tryCatch() answers FALSE.
  tryCatch(isTRUE(fingerprint(byte) == expected), error = function(e) FALSE)
}
# The bytes of the file.
file <- c(77, 90, 144, 3)
# The fingerprint computed when the file was certainly good.
expected <- fingerprint(file)
# Three cases: intact file, file with one byte changed, file that cannot be read.
c(intact = verify(file, expected),
  altered = verify(c(77, 90, 145, 3), expected),
  unreadable = verify("???", expected))
```
```uscita
    intact    altered unreadable
      TRUE      FALSE      FALSE
```
:::
:::python
```esempio vista="perche"
# Checks whether a file is intact. If the check itself fails the answer is a refusal, never a permission.

# Receives the bytes of the file.
def fingerprint(byte):
    # A teaching fingerprint: it adds the bytes multiplied by their position.
    return sum(place * b for place, b in enumerate(byte, 1)) % 65521

# Receives the bytes and the expected fingerprint.
def verify(byte, expected):
    # The refusal is the starting point.
    accepted = False
    try:
        # Accepts only if the fingerprints match.
        accepted = fingerprint(byte) == expected
    # The calculation failed: here the file was missing.
    except TypeError:
        # pass does nothing: the refusal stays.
        pass
    # Returns the outcome.
    return accepted

# The bytes of the file.
file = [77, 90, 144, 3]
# The fingerprint computed when the file was certainly good.
expected = fingerprint(file)
# Three cases: intact file, file with one byte changed, no file.
print(verify(file, expected), verify([77, 90, 145, 3], expected), verify(None, expected))
```
```uscita
True False False
```
:::
:::cpp
```esempio vista="perche"
// Checks whether a file is intact. If the check itself fails the answer is a refusal, never a permission.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds the ready-made error types.
#include <stdexcept>

// Receives the bytes of the file.
int fingerprint(const std::vector<int>& byte) {
    // Without data there is no fingerprint: reports the error.
    if (byte.empty()) throw std::invalid_argument("no data");
    // The sum starts from zero.
    int total = 0;
    // A teaching fingerprint: it adds the bytes multiplied by their position.
    for (std::size_t i = 0; i < byte.size(); ++i) total += static_cast<int>(i + 1) * byte[i];
    // Keeps the remainder of the division by a fixed number.
    return total % 65521;
}
// Receives the bytes and the expected fingerprint.
bool verify(const std::vector<int>& byte, int expected) {
    // The refusal is the starting point.
    bool accepted = false;
    try {
        // Accepts only if the fingerprints match.
        accepted = fingerprint(byte) == expected;
    // The calculation failed: the refusal stays.
    } catch (const std::exception&) {}
    // Returns the outcome.
    return accepted;
}

// The program begins here: main is the first function to run.
int main() {
    // The bytes of the file.
    std::vector<int> file{77, 90, 144, 3};
    // The fingerprint computed when the file was certainly good.
    int expected = fingerprint(file);
    // Three cases: intact file, file with one byte changed, no data.
    std::cout << std::boolalpha << verify(file, expected) << " " << verify({77, 90, 145, 3}, expected) << " " << verify({}, expected) << "\n";
}
```
```uscita
true false false
```
:::
:::java
```esempio vista="perche"
// Checks whether a file is intact. If the check itself fails the answer is a refusal, never a permission.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives the bytes of the file.
    static int fingerprint(int[] data) {
        // The sum starts from zero.
        int total = 0;
        // A teaching fingerprint: it adds the bytes multiplied by their position.
        for (int i = 0; i < data.length; i++) total += (i + 1) * data[i];
        // Keeps the remainder of the division by a fixed number.
        return total % 65521;
    }
    // Receives the bytes and the expected fingerprint.
    static boolean verify(int[] data, int expected) {
        // The refusal is the starting point.
        boolean accepted = false;
        try {
            // Accepts only if the fingerprints match.
            accepted = fingerprint(data) == expected;
        // The calculation failed: here the file was missing.
        } catch (RuntimeException error) {
            // the refusal stays
        }
        // Returns the outcome.
        return accepted;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The bytes of the file.
        int[] file = {77, 90, 144, 3};
        // The fingerprint computed when the file was certainly good.
        int expected = fingerprint(file);
        // Three cases: intact file, file with one byte changed, no file.
        System.out.println(verify(file, expected) + " " + verify(new int[] {77, 90, 145, 3}, expected) + " " + verify(null, expected));
    }
}
```
```uscita
true false false
```
:::
:::assembly
```esempio vista="perche"
; Checks whether a file is intact. If the check itself fails the answer is a refusal, never a permission.

; From here on there are the data, already written in memory at the start.
section .data
; An intact file.
intact db 77, 90, 144, 3
; The same with one byte changed.
altered db 77, 90, 145, 3
; The fingerprint computed by the assembler on the good file: every byte times its position.
expected equ 77 + 2*90 + 3*144 + 4*3

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; verify: 1 if the four bytes at rdi have the expected fingerprint
verify:
    ; The refusal is the starting point.
    mov rax, 0
    ; Checks whether an address has arrived.
    test rdi, rdi
    ; No file: the refusal stays.
    jz .done
    ; The sum.
    mov rdx, 0
    ; The position, starting from 1.
    mov rcx, 1
; The beginning of the loop.
.loop:
    ; Reads a byte.
    movzx rsi, byte [rdi + rcx - 1]
    ; Multiplies it by the position.
    imul rsi, rcx
    ; Adds it to the sum.
    add rdx, rsi
    ; Goes to the next one.
    inc rcx
    ; Compares with 4.
    cmp rcx, 4
    ; If some are left, repeats.
    jle .loop
    ; Compares the fingerprint with the expected one.
    cmp rdx, expected
    ; 1 only if they match.
    sete al
; The exit point.
.done:
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; The intact file.
    mov rdi, intact
    ; Checks it.
    call verify
    ; Accepted: 1.
    mov rbx, rax
    ; The altered file.
    mov rdi, altered
    ; Checks it.
    call verify
    ; Refused: 0.
    mov r12, rax
    ; No file.
    mov rdi, 0
    ; Checks it.
    call verify
    ; Refused: 0.
    mov r13, rax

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
r13 = 0
```
:::
:::arm
```esempio vista="perche"
// Checks whether a file is intact. If the check itself fails the answer is a refusal, never a permission.

// From here on there are the data, already written in memory at the start.
.data
// An intact file.
intact: .byte 77, 90, 144, 3
// The same with one byte changed.
altered: .byte 77, 90, 145, 3
// The fingerprint computed by the assembler on the good file: every byte times its position.
expected = 77 + 2*90 + 3*144 + 4*3

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// verify: 1 if the four bytes at x0 have the expected fingerprint
verify:
    // No file: x0 is already 0, a refusal.
    cbz x0, 2f
    // The sum.
    mov x1, #0
    // The position, starting from 1.
    mov x2, #1
// The beginning of the loop: reads a byte and moves forward.
1:  ldrb w3, [x0], #1
    // Multiplies it by the position and adds it.
    madd x1, x3, x2, x1
    // Goes to the next one.
    add x2, x2, #1
    // Compares with 4.
    cmp x2, #4
    // If some are left, repeats.
    b.le 1b
    // The expected fingerprint.
    mov x3, #expected
    // Compares the two.
    cmp x1, x3
    // 1 only if they match.
    cset x0, eq
// Goes back to the caller.
2:  ret

// The program begins here.
_start:
    // The intact file.
    ldr x0, =intact
    // Checks it.
    bl verify
    // Accepted: 1.
    mov x19, x0
    // The altered file.
    ldr x0, =altered
    // Checks it.
    bl verify
    // Refused: 0.
    mov x20, x0
    // No file.
    mov x0, #0
    // Checks it.
    bl verify
    // Refused: 0.
    mov x21, x0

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
x21 = 0
```
:::
The fingerprint of the example is a simple sum, easy to imitate. In a real case SHA-256 is used.

## What to say

Whoever uses the program is told what they can do: “The file cannot be read, try downloading it again”. The technical details, such as paths, versions and database requests, go in a private log: to a stranger they would describe the inside of the system. For the same reason a refused login answers “wrong name or password” in both cases: specifying which of the two is wrong would reveal which names exist.

The log, in turn, must not contain passwords, keys or personal data: it is a file, and a file can be copied.

## Other people’s code

A program uses dozens of libraries, which use others. A defect or a malicious change in one of them enters all the programs that contain it. Some habits reduce the risk:

- use few libraries, well known and maintained;
- fix the exact version and the fingerprint of every downloaded file, so that a change does not go unnoticed;
- update regularly, reading the security notices;
- remove what is not needed: a forgotten file can contain a defect that nobody checks.

## A live example

This site applies the same rules. Every engine is kept together with the pages with its SHA-256 fingerprint; the pages tell the browser which files they can run and which addresses they can contact; the copies saved on the device are checked again before use; opening a project does not run its code. During a review a test page was found, which had arrived together with one of the engines and ran the code contained in a link: no laboratory used it, and it was removed. It is the simplest example of the last point of the list.

## Learning from mistakes

When a defect is found it is corrected, then an automatic test is written that would fail if it came back. Finally one asks where else the same error could be. Security is a habit: designing the check together with the function, having someone else read the code, doubting what arrives from outside.
