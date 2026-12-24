---
titolo: The operating system
obiettivo: Following a request down to the kernel and distinguishing the two kinds of exceptions.
---
On a computer dozens of programs work together, with a single screen, a single disk and few processors. The operating system distributes these resources and prevents the programs from damaging each other.

## The process

A running program is called a process. At the start the operating system copies the instructions into RAM, prepares the stack and the heap, then writes the address of the first instruction in the program counter.

The process that is born depends on the language.

:::python r
When a script is run the process is the interpreter: the script is a text file, which the interpreter opens and reads. For the operating system it is a document like any other.
:::
:::java
When a Java program is run the process is the virtual machine: the bytecode is a file, which the virtual machine opens and reads.
:::
:::cpp assembly arm
The executable file already contains the machine code, so the process is the program itself.
:::

Every process sees a memory all its own: the addresses it uses are translated by the processor, according to tables prepared by the operating system, into the real addresses of RAM. A process therefore cannot read the memory of another. When there are more processes than processors, each one works for a few thousandths of a second and then gives up its place: the alternation is so fast that it seems simultaneous.

## Asking for a service

The processor has two ways of working. In user mode, that of the programs, the instructions that command the devices are forbidden. In privileged mode, reserved for the core of the operating system, the kernel, they are all allowed. To print, read a file or use the network a program has to ask the kernel, with a dedicated instruction: it is the system call.

:::assembly
In x86-64 the instruction is `syscall`. The number of the service goes in `rax`, the arguments in `rdi`, `rsi`, `rdx`.

```esempio vista=sistema
; Asks the operating system to write a text: the program alone cannot reach the screen.

; From here on there are the data, already written in memory at the start.
section .data
    ; The characters of the text; 10 starts a new line.
    text db "Hello", 10
    ; Its length.
    length equ $ - text

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The number of the service: 1 is writing.
    mov rax, 1
    ; Where: 1 is the screen.
    mov rdi, 1
    ; The address of the text.
    mov rsi, text
    ; How many bytes.
    mov rdx, length
    ; The processor goes to the operating system, which writes and then comes back here.
    syscall

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```uscita
Hello
```

During `syscall` the processor keeps `rip` in `rcx` and the flags in `r11`, goes to privileged mode and jumps to the kernel. The kernel checks that the addresses belong to the program, does the work and hands control back. It leaves a result in `rax`: how many bytes it wrote, or a negative number that gives the error.
:::
:::arm
On ARM processors the instruction is `svc #0`. The number of the service goes in `x8`, the arguments in `x0`, `x1`, `x2`.

```esempio vista=sistema
// Asks the operating system to write a text: the program alone cannot reach the screen.

// From here on there are the data, already written in memory at the start.
.data
// The characters of the text; \n starts a new line.
text:  .ascii "Hello\n"
        // Its length.
        length = . - text

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Where: 1 is the screen.
    mov x0, #1
    // The address of the text.
    ldr x1, =text
    // How many bytes.
    mov x2, #length
    // The number of the service: 64 is writing.
    mov x8, #64
    // The processor goes to the operating system, which writes and then comes back here.
    svc #0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```uscita
Hello
```

ARM calls the ways of working levels: programs are at level EL0, the kernel at level EL1. During `svc` the processor keeps the `pc` and the flags in two registers reserved for the kernel, goes up to EL1 and jumps to the address established by the system. The kernel checks that the addresses belong to the program, does the work and hands control back. It leaves a result in `x0`: how many bytes it wrote, or a negative number that gives the error.
:::
:::python cpp java r
In high-level languages the call is hidden inside a library function. The function that prints goes through three steps: it turns the values into characters, gathers them in an area of memory called a buffer, hands the buffer to the kernel.
:::

:::python
```esempio vista=sistema
# Writes two texts and a total: it shows when the program really turns to the operating system.

# end="" avoids starting a new line: the text stays waiting in an intermediate memory.
print("Loading the data", end="")
# The end of the line sends off the request to write.
print("...")
# A calculation does not need the operating system.
total = 12 + 30
# Another write, another request.
print("Total:", total)
```
```uscita
Loading the data...
Total: 42
```

Toward the screen the buffer leaves at the end of every line, so the first two instructions produce a single call.
:::
:::cpp
```esempio vista=sistema
// Writes two texts and a total: it shows when the program really turns to the operating system.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The text stays waiting in an intermediate memory.
    std::cout << "Loading the data";
    // So does this one, until it needs to be shown.
    std::cout << "...\n";
    // A calculation does not need the operating system.
    int total = 12 + 30;
    // std::endl starts a new line and asks for everything to be written at once.
    std::cout << "Total: " << total << std::endl;
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
Loading the data...
Total: 42
```

Toward the screen the buffer leaves at the end of every line, so the first two instructions produce a single call. Toward a file it leaves when it is full: `std::endl` hands it over every time, `"\n"` only starts a new line, and with thousands of lines the second form is much faster.
:::
:::java
```esempio vista=sistema
// Writes two texts and a total: it shows when the program really turns to the operating system.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Writes without starting a new line.
        System.out.print("Loading the data");
        // Adds the rest and starts a new line.
        System.out.println("...");
        // A calculation does not need the operating system.
        int total = 12 + 30;
        // Another write, another request.
        System.out.println("Total: " + total);
    }
}
```
```uscita
Loading the data...
Total: 42
```

`System.out` hands over the text at the end of every instruction, even when the line is not complete: here there are three calls. A program that prints thousands of lines first gathers them in a `StringBuilder` and hands them over together.
:::
:::r
```esempio vista=sistema
# Writes two texts and a total: it shows when the program really turns to the operating system.

# Writes without starting a new line.
cat("Loading the data")
# Adds the rest and starts a new line.
cat("...\n")
# A calculation does not need the operating system.
total <- 12 + 30
# Another write, another request.
cat("Total:", total, "\n")
```
```uscita
Loading the data...
Total: 42
```

R does not wait for the end of the line: every `cat` hands over its text at once.
:::

:::python cpp java r
The buffer exists because every system call costs hundreds of times more than an addition: it is better to hand over many characters together. If a program stops suddenly, what was still in the buffer can be lost.
:::

## Files

A file is a sequence of bytes on the disk, with a name in a folder. To use it, ask the kernel to open it; in exchange comes a number, the descriptor, which identifies the file in the following requests. Here too the library uses a buffer: at the first reading it asks for a whole block, while what is written accumulates. When the file is closed, what was left in the buffer is handed to the kernel, which writes it on the disk. Three descriptors exist from the beginning: 0 for the keyboard, 1 for the screen, 2 for the error messages.

:::python
```esempio vista=sistema
# Writes a file and reads it back: every step is a request to the operating system.

# Asks to open the file for writing.
with open("measurements.txt", "w") as f:
    # Prepares the text to write.
    f.write("12\n15\n")
# The first block is over and the file has been closed; now it asks to open it for reading.
with open("measurements.txt") as f:
    # Reads everything and splits it into words.
    rows = f.read().split()
# Writes the list obtained.
print(rows)
```
```uscita
['12', '15']
```

`with` closes the file at the end of the block, even if an error happens in the meantime.
:::
:::cpp
```esempio vista=sistema
// Writes a file and reads it back: every step is a request to the operating system.

// Adds reading and writing files.
#include <fstream>
// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // A block of its own: at its end the file is closed.
    {
        // Asks to open the file for writing.
        std::ofstream output("measurements.txt");
        // Prepares the text to write.
        output << "12\n15\n";
    }
    // Asks to open the same file for reading.
    std::ifstream input_line("measurements.txt");
    // The first number.
    int a = 0;
    // The second one.
    int b = 0;
    // Reads them from the file.
    input_line >> a >> b;
    // Writes their sum.
    std::cout << a + b << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
27
```

The file opened for writing is closed when the variable leaves its block: this is why the reading that follows finds the data.
:::
:::java
```esempio vista=sistema
// Writes a file and reads it back: every step is a request to the operating system.

// Makes the operations on files available.
import java.nio.file.Files;
// Makes Path available, the name of a file.
import java.nio.file.Path;

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) throws Exception {
        // The name of the file.
        Path file = Path.of("measurements.txt");
        // Asks to create it and to write the text in it.
        Files.writeString(file, "12\n15\n");
        // Asks to open it and to read it all.
        String content = Files.readString(file);
        // trim() removes the last new line, replace() replaces the one in the middle.
        System.out.println(content.trim().replace("\n", " and "));
    }
}
```
```uscita
12 and 15
```
:::
:::r
```esempio vista=sistema
# Writes a file and reads it back: every step is a request to the operating system.

# Creates the file with two lines.
writeLines(c("12", "15"), "measurements.txt")
# Reads it back: every line becomes a text.
rows <- readLines("measurements.txt")
# Turns the texts into numbers.
sizes <- as.numeric(rows)
# Writes their sum.
print(sum(sizes))
```
```uscita
[1] 27
```
:::

In the laboratory the browser plays the role of the operating system: every program has a separate memory, the files stay in the page and a page cannot read the disk. The rule is the same, a program obtains only what it asks for and is granted.

## Three ways of entering the kernel

There are three cases in which execution goes from user mode to kernel mode. The first is the system call, wanted by the program. The second is the interrupt, which arrives from outside: a key pressed, a piece of data ready from the disk, the clock that signals the end of the turn of a process. The third is the exception, which is born from the current instruction when it cannot be completed. In every case the processor keeps the point it has reached and jumps to an address chosen by the kernel at startup.

## Exceptions

The same word names two different mechanisms, which often meet.

| Aspect | Exception of the processor | Exception of the language |
|---|---|---|
| Who reports it | the CPU, during an instruction | the interpreter, the virtual machine, the library or the program |
| Where it goes through | the kernel, which has prepared a table with an entry for every case | the running functions, backwards, one after the other |
| Who handles it | the kernel | the first suitable block, `except` or `catch` |
| If nobody handles it | the process receives a signal and is closed | the program ends with a message |

An address that does not belong to the program triggers an exception of the processor, which Linux calls “segmentation fault”. On x86-64 the same happens with a division between integers by zero; an ARM processor, such as that of a phone, gives 0 instead and goes on. Some exceptions of the processor are part of normal operation: when a program uses a page of memory for the first time, usually 4096 bytes, the CPU signals that it is missing, the kernel assigns it and the instruction starts over.

:::python
Python checks indexes and divisors before using them, so the error becomes an exception of the language, with a message that gives the line.

```esempio vista=sistema
# A division by zero is born in a function and goes up to whoever can handle it.

# Computes the average of the values received.
def average(values):
    # With an empty list here there is a division by zero.
    return sum(values) / len(values)

# Prepares a line with the name and the average.
def card(name, values):
    # Calls average: if it fails, the error goes through this function too.
    return name + ": " + str(average(values))

try:
    # A normal case.
    print(card("Ada", [28, 30]))
    # Leo has no grades: the error begins here.
    print(card("Leo", []))
# The error stops here.
except ZeroDivisionError:
    # The program goes on with a sensible answer.
    print("Leo has no grades")
```
```uscita
Ada: 29.0
Leo has no grades
```

The exception is born in `average`, which does not handle it; it goes to `card`, which does not handle it; it reaches the script, where `except` catches it. The two frames disappear from the stack and the program goes on. The kernel steps in only to write on the screen.
:::
:::cpp
In C++ many checks are missing, to save time: a wrong index can read another variable without any signal. The laboratory adds checks of its own, so the error is shown with its line. An exception of the language is born when the program, or the library, uses `throw`.

```esempio vista=sistema
// A function reports an error and whoever called it handles it.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the ready-made error types.
#include <stdexcept>

// Receives the sum of the grades and their number.
int average(int sum, int how_many) {
    // Checks before dividing.
    if (how_many == 0) {
        // throw reports the error and leaves the function.
        throw std::invalid_argument("no grades");
    }
    // Here the division is safe.
    return sum / how_many;
}

// The program begins here: main is the first function to run.
int main() {
    try {
        // A normal case.
        std::cout << average(58, 2) << "\n";
        // No grades: the error is born here.
        std::cout << average(0, 0) << "\n";
    // The error stops here.
    } catch (const std::invalid_argument& error) {
        // Writes the message received.
        std::cout << error.what() << "\n";
    }
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
29
no grades
```

The exception is born in `average`, which does not handle it, and reaches `main`, where `catch` catches it. Without the check on `how_many` the division would reach the processor: on x86-64 the exception would go through the kernel, which would close the process, and `catch` would be useless.
:::
:::java
The virtual machine checks indexes, divisors and references before using them, so the error becomes an exception of the language, with a message that gives the line.

```esempio vista=sistema
// A division by zero is born in a method and goes up to whoever can handle it.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives the grades.
    static int average(int[] grades) {
        // The sum starts from zero.
        int sum = 0;
        // Adds every grade.
        for (int v : grades) sum += v;
        // With an empty array here there is a division by zero.
        return sum / grades.length;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        try {
            // A normal case.
            System.out.println(average(new int[]{28, 30}));
            // No grades: the error is born here.
            System.out.println(average(new int[]{}));
        // The error stops here.
        } catch (ArithmeticException error) {
            // The program goes on with a sensible answer.
            System.out.println("no grades");
        }
    }
}
```
```uscita
29
no grades
```

The exception is born in `average`, which does not handle it, and reaches `main`, where `catch` catches it. The frame of `average` disappears from the stack and the program goes on. The kernel steps in only to write on the screen.
:::
:::r
R checks indexes and types before using them. Many situations that elsewhere would be errors give a special value here: `1/0` gives `Inf`, a missing element gives `NA`. To report a problem a function uses `stop`.

```esempio vista=sistema errore="no grades"
# A function reports an error that nobody catches: the script stops.

# Receives the grades.
average <- function(grades) {
  # Checks before dividing.
  if (length(grades) == 0) {
    # stop() reports the error and leaves the function.
    stop("no grades")
  }
  # Here the division is safe.
  sum(grades) / length(grades)
}
# A normal case.
print(average(c(28, 30)))
# No grades: the error is born here.
print(average(c()))
# This line is not executed.
print("end")
```

The error is born in `average`, which does not handle it, and reaches the script. Nobody catches it: the interpreter writes the message and ends, and the last line is not run. `tryCatch` makes it possible to catch it and go on.
:::
:::assembly
In assembly there are only the exceptions of the processor.

```esempio vista=sistema errore="Division by zero"
; An impossible division: the processor notices and calls the operating system.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The sum of the grades.
    mov rax, 58
    ; How many there are: none.
    mov rbx, 0
    ; Prepares rdx for the division.
    cqo
    ; Dividing by zero is impossible: an exception is born and the system stops the program.
    idiv rbx

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```

`idiv` cannot be completed. The CPU reads entry 0 of the table prepared by the kernel, the one for divisions, and finds there the address from which to go on in kernel mode. Linux sends the process the signal SIGFPE and closes it; the simulator stops at the same point with an explanation. Whoever writes in assembly therefore checks the divisor before dividing.
:::
:::arm
In assembly there are only the exceptions of the processor. Division by zero, which causes one on x86, gives 0 on ARM and the program goes on. An address that does not belong to the program, instead, causes one on both.

```esempio vista=sistema errore="address"
// An impossible reading: the processor notices and calls the operating system.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // An address that was never assigned to the program.
    mov x1, #0
    // The reading cannot take place: an exception is born and the system stops the program.
    ldr x0, [x1]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```

`ldr` cannot be completed. The CPU notes the reason in a register reserved for the kernel, `ESR`, and jumps to the table that the kernel prepared at startup. Linux sends the process the signal SIGSEGV and closes it; the simulator stops at the same point with an explanation.
:::

:::python java r
The two parts meet when a program opens a file that does not exist. The kernel answers with a negative number, which gives the reason; the library receives it and turns it into an exception of the language.
:::
:::cpp
The two parts meet when a program opens a file that does not exist. The kernel answers with a negative number, which gives the reason; the library notes it in the variable, which from that moment on counts as false. This is why after opening one writes `if (!input_line)`.
:::

## How a process ends

At the end a program hands the operating system a number, the exit code: 0 means that everything went well, another value reports a problem. Other programs use this number to decide how to go on.
