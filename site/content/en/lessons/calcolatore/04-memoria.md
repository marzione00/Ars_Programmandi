---
titolo: The memory of a program
obiettivo: Distinguishing stack and heap, copying and sharing a value.
---
The operating system assigns to every program an area of memory of its own, divided into parts with different tasks.

| Part | Content | Duration |
|---|---|---|
| Code | the instructions | the whole execution |
| Data | constants and global variables | the whole execution |
| Stack | one frame for every running function | until the function ends |
| Heap | objects created during execution | as long as they are needed |

## The stack and the calls

When a function begins, its frame is added on top of the stack. It contains the arguments, the local variables and the address to go back to. When the function ends the frame disappears and execution resumes from the point of the call. The last one added is always the first to be removed.

A function can call itself, because every call has a frame of its own.

:::python
```esempio vista=perche
# Computes 3 × 2 × 1 with a function that calls itself: every call has a frame of its own on the stack.

# The function receives a number.
def factorial(n):
    # The simplest case: here the calls stop.
    if n == 1:
        # Returns 1 and its frame disappears.
        return 1
    # To compute the result it waits for that of the next call.
    return n * factorial(n - 1)

# The first call.
print(factorial(3))
```
```uscita
6
```
:::
:::cpp
```esempio vista=perche
// Computes 3 × 2 × 1 with a function that calls itself: every call has a frame of its own on the stack.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The function receives a number.
int factorial(int n) {
    // The simplest case: here the calls stop.
    if (n == 1) {
        // Returns 1 and its frame disappears.
        return 1;
    }
    // To compute the result it waits for that of the next call.
    return n * factorial(n - 1);
}

// The program begins here: main is the first function to run.
int main() {
    // The first call.
    std::cout << factorial(3) << "\n";
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
6
```
:::
:::java
```esempio vista=perche
// Computes 3 × 2 × 1 with a function that calls itself: every call has a frame of its own on the stack.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The method receives a number.
    static int factorial(int n) {
        // The simplest case: here the calls stop.
        if (n == 1) {
            // Returns 1 and its frame disappears.
            return 1;
        }
        // To compute the result it waits for that of the next call.
        return n * factorial(n - 1);
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The first call.
        System.out.println(factorial(3));
    }
}
```
```uscita
6
```
:::
:::r
```esempio vista=perche
# Computes 3 × 2 × 1 with a function that calls itself: every call has a frame of its own on the stack.

# The function receives a number.
factorial <- function(n) {
  # The simplest case: here the calls stop.
  if (n == 1) {
    # Returns 1 and its frame disappears.
    return(1)
  }
  # To compute the result it waits for that of the next call.
  n * factorial(n - 1)
}
# The first call.
print(factorial(3))
```
```uscita
[1] 6
```

In R the place of the local variables is an environment, a table of names created for every call.
:::
:::assembly
```esempio vista=perche
; Computes 3 × 2 × 1 with a function that calls itself: every call has a frame of its own on the stack.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; factorial: n in rdi, result in rax
factorial:
    ; Keeps on the stack the beginning of the caller’s frame.
    push rbp
    ; The frame of this call begins here.
    mov rbp, rsp
    ; Reserves sixteen bytes for a local variable.
    sub rsp, 16
    ; Puts the number received there.
    mov [rbp - 8], rdi
    ; The result of the simplest case.
    mov rax, 1
    ; Compares the number with 1.
    cmp rdi, 1
    ; If it is not larger the result is ready.
    jle .done
    ; The previous number.
    dec rdi
    ; Calls itself: another frame is born.
    call factorial
    ; Multiplies the result by the number kept.
    imul rax, [rbp - 8]
; The exit point.
.done:
    ; leave removes the frame.
    leave
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; The number whose factorial is to be computed.
    mov rdi, 3
    ; The first call.
    call factorial
    ; Keeps the result, 6.
    mov rbx, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 6
```

The register `rsp` points to the top of the stack, `rbp` to the beginning of the frame in use. At the address contained in `rbp` there is the previous value of `rbp`, eight bytes further on the return address left by `call`; the local variables take the addresses that come before. The stack in fact grows toward lower addresses.
:::
:::arm
```esempio vista=perche
// Computes 3 × 2 × 1 with a function that calls itself: every call has a frame of its own on the stack.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// factorial: n in x0, result in x0
factorial:
    // Reserves 32 bytes and saves the return address there, which the next call would change.
    stp x29, x30, [sp, #-32]!
    // The frame of this call begins here.
    mov x29, sp
    // Keeps the number received in the frame.
    str x0, [x29, #16]
    // Compares it with 1.
    cmp x0, #1
    // If it is not larger goes to the simplest case.
    b.le 1f
    // The previous number.
    sub x0, x0, #1
    // Calls itself: another frame is born.
    bl factorial
    // Takes back the number kept.
    ldr x1, [x29, #16]
    // Multiplies it by the result.
    mul x0, x0, x1
    // Goes to the exit.
    b 2f
// The simplest case: the result is 1.
1:  mov x0, #1
// Removes the frame.
2:  ldp x29, x30, [sp], #32
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // The number whose factorial is to be computed.
    mov x0, #3
    // The first call.
    bl factorial
    // Keeps the result, 6.
    mov x19, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 6
```

The register `sp` points to the top of the stack, `x29` to the frame in use. The instruction `bl` puts the return address in `x30`; since the next call writes it again, the function leaves it in its own frame together with the previous value of `x29`. The stack grows toward lower addresses, by 16 bytes at a time or a multiple of them.
:::

Stopping the execution when `n` is 1 shows three frames of `factorial`, each with its own `n`. If the stopping condition is missing, the frames increase until they fill the space available: it is the stack overflow error.

:::cpp
The same frame contains variables and return address, close to each other. A program that writes beyond the end of an array can therefore change that address and make execution go on elsewhere: many computer attacks are based on this error, the buffer overflow.
:::
:::assembly
Local variables and return address are close. A program that writes beyond the space of a variable can change that address, and `ret` will jump where the new value says: many computer attacks are based on this error, the buffer overflow.
:::
:::arm
Local variables and return address are close. A program that writes beyond the space of a variable can change that address; when `ldp` takes it back into `x30`, `ret` will jump where the new value says. Many computer attacks are based on this error, the buffer overflow. Recent ARM processors can sign the address before leaving it on the stack and check the signature on return.
:::

:::python cpp java r
## The heap and the objects

A list that grows or a text of variable length does not have a size known in advance. Its space is requested during execution and is in the heap. The stack keeps a reference, that is the position of the object.
:::
:::assembly arm
## Data and the heap

The section `.data` contains values known in advance. When the amount of data is known only during execution, a program asks the operating system for more memory, with the services `brk` or `mmap`, and divides it into blocks: this area is the heap. High-level languages do it in place of the programmer.

The service `brk` moves the end of the heap. With the argument 0 it only answers where it is now; with a higher address, the memory between the old end and the new one becomes usable.
:::
:::assembly
```esempio vista="cache"
; Asks the system for more memory and uses it: this is how the heap grows.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Request number 12, brk: it moves the end of the heap.
    mov rax, 12
    ; With 0 it only asks where it is now.
    mov rdi, 0
    ; The current end arrives in rax.
    syscall
    ; Keeps it: the new memory will begin here.
    mov r13, rax

    ; lea computes an address sixteen bytes further on.
    lea rdi, [r13+16]
    ; brk again.
    mov rax, 12
    ; The system moves the end: now there are sixteen more bytes.
    syscall

    ; The new memory is used like the rest.
    mov qword [r13], 40
    ; Adds 2 to the value it contains.
    add qword [r13], 2
    ; Reads it again: 42.
    mov rbx, [r13]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 42
```
:::
:::arm
```esempio vista="cache"
// Asks the system for more memory and uses it: this is how the heap grows.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Request number 214, brk: it moves the end of the heap.
    mov x8, #214
    // With 0 it only asks where it is now.
    mov x0, #0
    // The current end arrives in x0.
    svc #0
    // Keeps it: the new memory will begin here.
    mov x20, x0

    // Sixteen bytes further on.
    add x0, x20, #16
    // brk again.
    mov x8, #214
    // The system moves the end: now there are sixteen more bytes.
    svc #0

    // A value to write.
    mov x1, #40
    // The new memory is used like the rest.
    str x1, [x20]
    // Reads it again.
    ldr x2, [x20]
    // Adds 2.
    add x2, x2, #2
    // Writes it back.
    str x2, [x20]
    // Reads it again as a check: 42.
    ldr x19, [x20]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 42
```
:::

:::python
The most important consequence concerns assignment: it makes a name refer to an object and does not copy the object.

```esempio vista=perche
# Shows when two names refer to the same data and when a copy is born.

# Creates a list.
grades = [24, 30]
# A second name for the same list: no copy is born.
others = grades
# The change goes through the second name…
others.append(27)
# … and can be seen from the first.
print(grades)
# copy() creates a new list with the same values.
duplicate = grades.copy()
# The change concerns only the copy.
duplicate.append(18)
# The original has not changed.
print(grades)
```
```uscita
[24, 30, 27]
[24, 30, 27]
```

`grades` and `others` are two names of the same list, so the change can be seen from both. `duplicate` refers instead to a new list. With numbers and texts the distinction goes unnoticed, because these objects do not change: an operation always produces a new one.

Every object counts how many references point to it. When the count reaches zero the interpreter frees its memory; a second mechanism takes care of the objects that point to each other.
:::
:::cpp
In C++ assignment copies the value, even that of a large object. A pointer or a reference makes it possible to share it.

```esempio vista=perche
// Shows when two names refer to the same data and when a copy is born.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>

// The program begins here: main is the first function to run.
int main() {
    // A list of two numbers.
    std::vector<int> grades{24, 30};
    // In C++ assignment copies all the values.
    std::vector<int> copy = grades;
    // The sign & creates instead another name for the same list.
    std::vector<int>& other = grades;
    // Adds a value going through the second name.
    other.push_back(27);
    // grades has three elements, the copy two.
    std::cout << grades.size() << " " << copy.size() << "\n";
    // new creates a number in the heap and gives its address.
    int* p = new int(18);
    // delete frees it: in C++ it is up to the program.
    delete p;
    // Returns 0 to the system: the program has ended without errors.
    return 0;
}
```
```uscita
3 2
```

`copy` has elements of its own, `other` is a second name of `grades`. The memory requested with `new` stays taken until `delete`: if it is missing, the space is lost; if it happens twice, the program is wrong. Containers such as `vector` take care of it by themselves, when the variable leaves its block.
:::
:::java
In Java a variable of type `int` or `double` contains the value; a variable of an array or class type contains a reference.

```esempio vista=perche
// Shows when two names refer to the same data and when a copy is born.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A simple variable contains the value.
        int a = 24;
        // Assigning it copies the value.
        int b = a;
        // Changing b does not change a.
        b = 30;
        // A variable of an array type contains a reference.
        int[] grades = {24, 30};
        // Assigning it copies the reference: there is still only one array.
        int[] others = grades;
        // The change goes through the second name…
        others[0] = 18;
        // … and can be seen from the first: it writes 24 and 18.
        System.out.println(a + " " + grades[0]);
    }
}
```
```uscita
24 18
```

The change of `b` leaves `a` as it was, because the value was copied. `grades` and `others` lead to the same array, so the change can be seen from both. When no variable leads to an object any longer, the garbage collector can free its memory.
:::
:::r
In R assignment binds a name to a vector, and the vector is copied only when one of the names changes it.

```esempio vista=perche
# Shows when two names refer to the same data and when a copy is born.

# Creates a vector.
grades <- c(24, 30)
# For now the two names refer to the same vector.
others <- grades
# When one of the two changes, R makes a copy of it.
others[1] <- 18
# The original has stayed as it was.
print(grades)
# The copy contains the new value.
print(others)
```
```uscita
[1] 24 30
[1] 18 30
```

After the second line the two names refer to the same vector. The third line changes one of them: at that moment R creates the copy, and `grades` stays as it was. A change repeated in a loop on a vector with two names therefore costs a whole copy at the first pass. When no name refers to a vector any longer, the garbage collector can free its memory.
:::
