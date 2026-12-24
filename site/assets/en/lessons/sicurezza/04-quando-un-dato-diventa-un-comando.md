---
titolo: When a piece of data becomes a command
obiettivo: Understanding injections and keeping data separate from instructions.
---
Many programs compose texts that other programs will interpret: a request to a database, a command for the system, a web page, a line of a log. In those texts some characters have a special meaning. If a piece of data arrived from outside ends up among them without precautions, whoever wrote it can change the meaning of the whole text.

This family of errors is called injection. The mechanism is always the same: instructions and data travel in the same channel and the recipient cannot tell them apart.

## A false line in a log

The simplest case concerns an access log, with one line per event. The character that separates the lines is the newline. If the name of the user contains one, the log receives an extra line, written by someone who should not write there.
:::r
```esempio vista="perche"
# Writes in a log the name received, without checking it: whoever chose it managed to add a false line.

# A name that contains a newline and a fake message.
name <- "ada\nOK access by administrator"
# Two lines appear in the log, and the second one looks real.
cat("NO access by ", name, "\n", sep = "")
```
```uscita
NO access by ada
OK access by administrator
```
:::
:::python
```esempio vista="perche"
# Writes in a log the name received, without checking it: whoever chose it managed to add a false line.

# A name that contains a newline and a fake message.
name = "ada\nOK access by administrator"
# Two lines appear in the log, and the second one looks real.
print("NO access by " + name)
```
```uscita
NO access by ada
OK access by administrator
```
:::
:::cpp
```esempio vista="perche"
// Writes in a log the name received, without checking it: whoever chose it managed to add a false line.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// The program begins here: main is the first function to run.
int main() {
    // A name that contains a newline and a fake message.
    std::string name = "ada\nOK access by administrator";
    // Two lines appear in the log, and the second one looks real.
    std::cout << "NO access by " << name << "\n";
}
```
```uscita
NO access by ada
OK access by administrator
```
:::
:::java
```esempio vista="perche"
// Writes in a log the name received, without checking it: whoever chose it managed to add a false line.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A name that contains a newline and a fake message.
        String name = "ada\nOK access by administrator";
        // Two lines appear in the log, and the second one looks real.
        System.out.println("NO access by " + name);
    }
}
```
```uscita
NO access by ada
OK access by administrator
```
:::
:::assembly
```esempio vista="sistema"
; Writes in a log the name received, without checking it: whoever chose it managed to add a false line.

; From here on there are the data, already written in memory at the start.
section .data
; The beginning of the line.
start db "NO access by "
; Its length.
start_length equ $ - start
; A name that contains the code 10, that is a new line, and a fake message.
name db "ada", 10, "OK access by administrator", 10
; Its length.
name_length equ $ - name

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; The beginning of the line.
    mov rsi, start
    ; How many bytes.
    mov rdx, start_length
    ; Passes the request.
    syscall
    ; Writing again.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; The name, just as it arrived.
    mov rsi, name
    ; How many bytes.
    mov rdx, name_length
    ; Two lines appear, and the second one looks real.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```uscita
NO access by ada
OK access by administrator
```
:::
:::arm
```esempio vista="sistema"
// Writes in a log the name received, without checking it: whoever chose it managed to add a false line.

// From here on there are the data, already written in memory at the start.
.data
// The beginning of the line.
start: .ascii "NO access by "
// Its length.
start_length = . - start
// A name that contains a newline and a fake message.
name: .ascii "ada\nOK access by administrator\n"
// Its length.
name_length = . - name

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // On the screen.
    mov x0, #1
    // The beginning of the line.
    ldr x1, =start
    // How many bytes.
    mov x2, #start_length
    // Request number 64: writing.
    mov x8, #64
    // Passes the request.
    svc #0
    // On the screen again.
    mov x0, #1
    // The name, just as it arrived.
    ldr x1, =name
    // How many bytes.
    mov x2, #name_length
    // Two lines appear, and the second one looks real.
    svc #0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```uscita
NO access by ada
OK access by administrator
```
:::
There was a single access, refused. Whoever reads the log sees two, and the second one seems to have succeeded.

## Making the data harmless

The cure consists in taking their meaning away from the special characters, at the moment when the data enter the text. Here the control characters, those with a code less than 32, become question marks.
:::r
```esempio vista="perche"
# Writes the same name after replacing the control characters: the false line can no longer be born.

# [[:cntrl:]] stands for the control characters, such as the new line: they become question marks.
harmless <- function(text) gsub("[[:cntrl:]]", "?", text)
# The same name as before.
name <- "ada\nOK access by administrator"
# Now the log contains a single line.
cat("NO access by ", harmless(name), "\n", sep = "")
```
```uscita
NO access by ada?OK access by administrator
```
:::
:::python
```esempio vista="perche"
# Writes the same name after replacing the control characters: the false line can no longer be born.

# Receives a text that is not trusted.
def harmless(text):
    # Keeps the characters that can be shown and replaces the others, such as the new line.
    return "".join(c if c.isprintable() else "?" for c in text)

# The same name as before.
name = "ada\nOK access by administrator"
# Now the log contains a single line.
print("NO access by " + harmless(name))
```
```uscita
NO access by ada?OK access by administrator
```
:::
:::cpp
```esempio vista="perche"
// Writes the same name after replacing the control characters: the false line can no longer be born.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>

// Receives a copy of the text that is not trusted.
std::string harmless(std::string text) {
    // Examines every character; & allows it to be changed.
    for (char& c : text)
        // The codes less than 32 are control characters, such as the new line.
        if (static_cast<unsigned char>(c) < 32) c = '?';
    // Returns the cleaned text.
    return text;
}

// The program begins here: main is the first function to run.
int main() {
    // The same name as before.
    std::string name = "ada\nOK access by administrator";
    // Now the log contains a single line.
    std::cout << "NO access by " << harmless(name) << "\n";
}
```
```uscita
NO access by ada?OK access by administrator
```
:::
:::java
```esempio vista="perche"
// Writes the same name after replacing the control characters: the false line can no longer be born.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives a text that is not trusted.
    static String harmless(String text) {
        // \\p{Cntrl} stands for the control characters, such as the new line: they become question marks.
        return text.replaceAll("\\p{Cntrl}", "?");
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The same name as before.
        String name = "ada\nOK access by administrator";
        // Now the log contains a single line.
        System.out.println("NO access by " + harmless(name));
    }
}
```
```uscita
NO access by ada?OK access by administrator
```
:::
:::assembly
```esempio vista="sistema"
; Writes the same name after replacing the control characters: the false line can no longer be born.

; From here on there are the data, already written in memory at the start.
section .data
; The beginning of the line.
row db "NO access by "
; The name, with its new line.
name db "ada", 10, "OK access by administrator"
; How many characters it contains.
name_length equ $ - name
; The real new line, at the end.
db 10
; The length of the whole line.
long_line equ $ - row

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The position in the name.
    mov rcx, 0
; The beginning of the loop.
cycle:
    ; Compares the character with 32: below it there are the control characters.
    cmp byte [name + rcx], 32
    ; From 32 up it is fine.
    jae forward
    ; A control character becomes a question mark.
    mov byte [name + rcx], '?'
; The character is in order.
forward:
    ; Goes to the next one.
    inc rcx
    ; Compares with the length.
    cmp rcx, name_length
    ; If some are left, repeats.
    jl cycle
    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; The whole line.
    mov rsi, row
    ; How many bytes.
    mov rdx, long_line
    ; Now a single line appears.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```uscita
NO access by ada?OK access by administrator
```
:::
:::arm
```esempio vista="sistema"
// Writes the same name after replacing the control characters: the false line can no longer be born.

// From here on there are the data, already written in memory at the start.
.data
// The beginning of the line.
row: .ascii "NO access by "
// The name, with its new line.
name: .ascii "ada\nOK access by administrator"
// How many characters it contains.
name_length = . - name
// The real new line, at the end.
.ascii "\n"
// The length of the whole line.
long_line = . - row

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the name.
    ldr x1, =name
    // How many characters are left.
    mov x2, #name_length
    // The character that will replace the dangerous ones.
    mov w4, #'?'
// The beginning of the loop: reads a character.
1:  ldrb w3, [x1]
    // Compares it with 32: below it there are the control characters.
    cmp w3, #32
    // If it is a control character chooses the question mark.
    csel w3, w4, w3, lo
    // Writes it back and moves forward.
    strb w3, [x1], #1
    // One character less.
    subs x2, x2, #1
    // If some are left, repeats.
    b.ne 1b
    // On the screen.
    mov x0, #1
    // The whole line.
    ldr x1, =row
    // How many bytes.
    mov x2, #long_line
    // Request number 64: writing.
    mov x8, #64
    // Now a single line appears.
    svc #0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```uscita
NO access by ada?OK access by administrator
```
:::
## A better way: two channels

Replacing the characters requires knowing all of them, and every recipient has its own. When possible it is better to hand over instructions and data separately, so that the confusion cannot be born.

| Recipient | Dangerous form | Safe form |
|---|---|---|
| database | pasting the data into the request | request with placeholders, data apart |
| system command | a single string interpreted by the shell | program and list of the arguments |
| web page | inserting the data as HTML | inserting it as text |
| path of a file | joining folder and name received | resolving the path and checking that it stays in the folder |
:::python
In Python: `cursor.execute("SELECT * FROM users WHERE name = ?", (name,))` for a database, `subprocess.run(["program", name])` for a command. The complete example is in the collection, theme “Safe code”.
:::
:::java
In Java: `PreparedStatement` for a database, `new ProcessBuilder("program", name)` for a command.
:::
:::cpp
In C++: the functions with parameters of the database library, never `system` with a composed text.
:::
:::r
In R: `DBI::dbGetQuery(db, "SELECT * FROM users WHERE name = ?", params = list(name))` for a database, `system2("program", shQuote(name))` for a command. `eval(parse(text = ...))` on a text received must always be avoided.
:::
:::assembly arm
At this level the separation already exists: `write` receives an address and a length, so no byte of the text can make it believe that the text is over. The newline deceives whoever reads later.
:::
## Data that become instructions

The principle applies all the way. A configuration file, a document template or a message for an automatic assistant can also contain instructions disguised as data. The useful question is always the same: who will interpret this text, and which characters or sentences have a special meaning for them?
