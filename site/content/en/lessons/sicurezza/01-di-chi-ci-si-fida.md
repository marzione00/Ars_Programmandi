---
titolo: Whom to trust
obiettivo: Recognizing the point where a piece of data enters the program and checking it there.
---
A safe program goes on behaving as intended even when someone tries to make it do something else. Almost always an attacker forces nothing: they hand the program a piece of data that the author had not imagined. The first question to ask is therefore where the data come from.

## The boundary

What the program has computed by itself is trustworthy. Everything else comes from outside: the keyboard, a file, the network, the name of a document, even the answer of another service. The point where these data enter is called a trust boundary. The set of the entry points is the attack surface: the fewer they are, the less there is to defend.

## Checking at the entrance

The check is done once, at the boundary, before the data spread through the program. The most solid rule describes what is allowed and refuses everything else. The opposite approach, a list of what is forbidden, fails as soon as someone finds a case missing from the list.

The program accepts an age written with digits only, between 0 and 130.
:::r
```esempio vista="perche"
# Reads an age that arrived as text and accepts only what is certainly an age.

# Receives a text and gives a number, or NA if the text is not allowed.
read_age <- function(text) {
  # The text must be made of one, two or three digits, from the beginning (^) to the end ($).
  if (!grepl("^[0-9]{1,3}$", text)) return(NA)
  # Now the conversion is safe.
  age <- as.integer(text)
  # A number can be written well and make no sense: beyond 130 it is refused.
  if (age <= 130) age else NA
}
# Four texts, only one correct.
for (text in c("42", "-5", "999", "12; exit")) {
  # Tries to read it.
  age <- read_age(text)
  # Writes the outcome.
  cat(text, if (is.na(age)) "refused" else "accepted", "\n")
}
```
```uscita
42 accepted
-5 refused
999 refused
12; exit refused
```
:::
:::python
```esempio vista="perche"
# Reads an age that arrived as text and accepts only what is certainly an age.

# Receives a text and gives a number, or None if the text is not allowed.
def read_age(text):
    # The text must contain only digits, three at most.
    if not (text.isascii() and text.isdigit() and len(text) <= 3):
        # Refused: it does not even try to convert it.
        return None
    # Now the conversion is safe.
    age = int(text)
    # A number can be written well and make no sense: beyond 130 it is refused.
    return age if age <= 130 else None

# Four texts, only one correct.
for text in ("42", "-5", "999", "12; exit"):
    # Writes the outcome.
    print(text, "refused" if read_age(text) is None else "accepted")
```
```uscita
42 accepted
-5 refused
999 refused
12; exit refused
```
:::
:::cpp
```esempio vista="perche"
// Reads an age that arrived as text and accepts only what is certainly an age.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds optional, a value that may be missing.
#include <optional>

// optional can contain a number or nothing.
std::optional<int> read_age(const std::string& text) {
    // A text that is empty or too long is refused.
    if (text.empty() || text.size() > 3) return std::nullopt;
    // The number starts from zero.
    int age = 0;
    // Examines one character at a time.
    for (char c : text) {
        // Everything that is not a digit is refused.
        if (c < '0' || c > '9') return std::nullopt;
        // Shifts the previous digits and adds the new one.
        age = age * 10 + (c - '0');
    }
    // A number can be written well and make no sense.
    if (age > 130) return std::nullopt;
    // Accepted.
    return age;
}

// The program begins here: main is the first function to run.
int main() {
    // Four texts, only one correct.
    for (std::string text : {"42", "-5", "999", "12; exit"})
        // Writes the outcome.
        std::cout << text << (read_age(text) ? " accepted" : " refused") << "\n";
}
```
```uscita
42 accepted
-5 refused
999 refused
12; exit refused
```
:::
:::java
```esempio vista="perche"
// Reads an age that arrived as text and accepts only what is certainly an age.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Integer, with a capital letter, can be null: here it means “refused”.
    static Integer readAge(String text) {
        // A text that is empty or too long is refused.
        if (text.isEmpty() || text.length() > 3) return null;
        // The number starts from zero.
        int age = 0;
        // Examines one character at a time.
        for (char c : text.toCharArray()) {
            // Everything that is not a digit is refused.
            if (c < '0' || c > '9') return null;
            // Shifts the previous digits and adds the new one.
            age = age * 10 + (c - '0');
        }
        // A number can be written well and make no sense: beyond 130 it is refused.
        return age <= 130 ? age : null;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Four texts, only one correct.
        for (String text : new String[] {"42", "-5", "999", "12; exit"})
            // Writes the outcome.
            System.out.println(text + (readAge(text) == null ? " refused" : " accepted"));
    }
}
```
```uscita
42 accepted
-5 refused
999 refused
12; exit refused
```
:::
:::assembly
```esempio vista="perche"
; Reads an age that arrived as text and accepts only what is certainly an age.

; From here on there are the data, already written in memory at the start.
section .data
; A correct age; the zero marks the end of the text.
good db "42", 0
; A number that cannot be an age.
large db "999", 0
; A text that is not a number.
strange db "12; exit", 0

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; read_age: the number written at rdi, or -1 if it is not allowed
read_age:
    ; The number starts from zero.
    mov rax, 0
    ; The position of the character.
    mov rcx, 0
; The beginning of the loop.
.loop:
    ; Reads a character.
    movzx rdx, byte [rdi + rcx]
    ; Checks whether it is the final zero.
    test rdx, rdx
    ; If it is, the text is over.
    jz .done
    ; Turns the digit into a value.
    sub rdx, '0'
    ; Compares with 9.
    cmp rdx, 9
    ; Outside 0-9 it is not a digit: refuses.
    ja .refuse
    ; Shifts the previous digits.
    imul rax, 10
    ; Adds the new one.
    add rax, rdx
    ; Goes to the next character.
    inc rcx
    ; Three digits at most.
    cmp rcx, 3
    ; If it has not gone beyond them, goes on.
    jbe .loop
; The case of the refusal.
.refuse:
    ; −1 is the agreed answer.
    mov rax, -1
    ; Goes back to the caller.
    ret
; The text is over.
.done:
    ; Checks how many digits there were.
    test rcx, rcx
    ; An empty text is refused.
    jz .refuse
    ; Compares with the maximum allowed.
    cmp rax, 130
    ; Beyond 130 it refuses.
    ja .refuse
    ; Accepted: the number is in rax.
    ret

; The program begins here.
_start:
    ; The first text.
    mov rdi, good
    ; Reads it.
    call read_age
    ; Keeps 42.
    mov rbx, rax
    ; The second text.
    mov rdi, large
    ; Reads it.
    call read_age
    ; Keeps −1.
    mov r12, rax
    ; The third text.
    mov rdi, strange
    ; Reads it.
    call read_age
    ; Keeps −1.
    mov r13, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 42
r12 = -1
r13 = -1
```
:::
:::arm
```esempio vista="perche"
// Reads an age that arrived as text and accepts only what is certainly an age.

// From here on there are the data, already written in memory at the start.
.data
// A correct age; .asciz adds the zero that marks the end.
good: .asciz "42"
// A number that cannot be an age.
large: .asciz "999"
// A text that is not a number.
strange: .asciz "12; exit"

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// read_age: the number written at x0, or -1 if it is not allowed
read_age:
    // The number starts from zero.
    mov x1, #0
    // The position of the character.
    mov x2, #0
    // It will be used to shift the digits.
    mov x3, #10
// The beginning of the loop: reads a character.
1:  ldrb w4, [x0, x2]
    // The zero marks the end of the text.
    cbz w4, 2f
    // Turns the digit into a value.
    sub w4, w4, #'0'
    // Compares with 9.
    cmp w4, #9
    // Outside 0-9 it is not a digit: refuses.
    b.hi 3f
    // Shifts the previous digits and adds the new one.
    madd x1, x1, x3, x4
    // Goes to the next character.
    add x2, x2, #1
    // Three digits at most.
    cmp x2, #3
    // If it has not gone beyond them, goes on.
    b.ls 1b
// The case of the refusal: −1 is the agreed answer.
3:  mov x0, #-1
    // Goes back to the caller.
    ret
// The text is over: if it was empty it refuses.
2:  cbz x2, 3b
    // Compares with the maximum allowed.
    cmp x1, #130
    // Beyond 130 it refuses.
    b.hi 3b
    // Accepted: the number goes in x0.
    mov x0, x1
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // The first text.
    ldr x0, =good
    // Reads it.
    bl read_age
    // Keeps 42.
    mov x19, x0
    // The second text.
    ldr x0, =large
    // Reads it.
    bl read_age
    // Keeps −1.
    mov x20, x0
    // The third text.
    ldr x0, =strange
    // Reads it.
    bl read_age
    // Keeps −1.
    mov x21, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 42
x20 = -1
x21 = -1
```
:::
The check concerns three aspects: the form, digits only; the length, three at most; the meaning, a plausible value. Forgetting one leaves a way open.

## The minimum necessary

Even a well-written program can contain an error. The damage depends on what the program has permission to do. An application that reads the weather forecast does not need the contacts or the personal files: if it cannot use them, whoever takes control of it cannot steal them either. The principle of least privilege asks to grant every part only what it needs, for the time in which it needs it.

## Several defenses, one behind the other

No defense is perfect, so several are arranged. This site is an example: the programs you write are run in an environment separate from the page; the browser receives the list of the only addresses the page can contact; every file has a fingerprint that is checked before use. For an attack to succeed all of them have to give way.
