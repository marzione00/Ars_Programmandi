---
titolo: From source to executable
obiettivo: Going through the phases of a compiler by building a tiny one.
---
A compiler reads a text and writes another one. Between the two there are four phases, which are also found in interpreters.

| Phase | What it does | With `2 + 3 * 4` |
|---|---|---|
| lexical analysis | divides the characters into words | `2`, `+`, `3`, `*`, `4` |
| syntax analysis | discovers the structure | an addition between 2 and the product of 3 times 4 |
| type checking | verifies that the operations make sense | three integers: it is allowed |
| code generation | writes the instructions | push 2, push 3, push 4, multiply, add |

Syntax analysis builds a tree, in which the operations to be done first are lower down. Parentheses are no longer needed: precedence has become shape.

## Running the instructions produced

The list of instructions in the last row works on a stack: a number is put on it, an operation takes the two values on top and puts the result back. It is the way the virtual machines of Python and Java and WebAssembly work. The program contains this small machine.
:::r
```esempio vista="perche"
# A small stack machine runs the code of 2 + 3 × 4: it is the way virtual machines work.

# The program: the numbers come before the sign that uses them.
code <- c("2", "3", "4", "*", "+")
# The stack is empty.
stack <- numeric(0)
# Reads one instruction at a time.
for (instruction in code) {
  # Is it an operation?
  if (instruction %in% c("+", "*")) {
    # How many values there are in the stack.
    n <- length(stack)
    # Computes with the two values on top.
    result <- if (instruction == "+") stack[n - 1] + stack[n] else stack[n - 1] * stack[n]
    # Removes them and puts the result in their place.
    stack <- c(stack[seq_len(n - 2)], result)
  } else {
    # A number goes on top of the stack.
    stack <- c(stack, as.numeric(instruction))
  }
}
# At the end a single value is left: the result.
stack
```
```uscita
[1] 14
```
:::
:::python
```esempio vista="istruzioni"
# A small stack machine runs the code of 2 + 3 × 4: it is the way virtual machines work.

# ast reads an expression and works out its structure, as the compiler does.
import ast

# Receives a piece of the expression and gives the corresponding instructions.
def translate(node):
    # A number?
    if isinstance(node, ast.Constant):
        # The instruction is the number itself.
        return [node.value]
    # Otherwise it is an operation: recognizes its sign.
    sign = "+" if isinstance(node.op, ast.Add) else "*"
    # First the code of the two operands, then the sign.
    return translate(node.left) + translate(node.right) + [sign]

# Runs a list of instructions.
def run(code):
    # The stack is empty.
    stack = []
    # Reads one instruction at a time.
    for instruction in code:
        # Is it an operation?
        if instruction in ("+", "*"):
            # Takes the two values on top; the second operand comes out first.
            b, a = stack.pop(), stack.pop()
            # Puts the result on the stack.
            stack.append(a + b if instruction == "+" else a * b)
        else:
            # A number goes on top of the stack.
            stack.append(instruction)
    # At the end a single value is left: the result.
    return stack[0]

# Translates the expression.
code = translate(ast.parse("2 + 3 * 4", mode="eval").body)
# Writes the code and its result.
print(code, "=", run(code))
```
```uscita
[2, 3, 4, '*', '+'] = 14
```
:::
:::cpp
```esempio vista="perche"
// A small stack machine runs the code of 2 + 3 × 4: it is the way virtual machines work.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds string, the type of texts.
#include <string>
// Adds vector, a list that can grow.
#include <vector>

// Receives a program in which every character is an instruction.
int run(const std::string& code) {
    // The stack is empty.
    std::vector<int> stack;
    // Reads one instruction at a time.
    for (char instruction : code) {
        // Is it an operation?
        if (instruction == '+' || instruction == '*') {
            // Takes the value on top and removes it.
            int b = stack.back(); stack.pop_back();
            // Takes the next one.
            int a = stack.back(); stack.pop_back();
            // Puts the result on the stack.
            stack.push_back(instruction == '+' ? a + b : a * b);
        } else {
            // A number goes on top of the stack; taking away '0' turns the character into a value.
            stack.push_back(instruction - '0');
        }
    }
    // At the end a single value is left: the result.
    return stack.back();
}

// The program begins here: main is the first function to run.
int main() {
    // The code of 2 + 3 × 4.
    std::cout << "234*+ = " << run("234*+") << "\n";
}
```
```uscita
234*+ = 14
```
:::
:::java
```esempio vista="perche"
// A small stack machine runs the code of 2 + 3 × 4: it is the way virtual machines work.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives a program in which every character is an instruction.
    static int run(String code) {
        // The space for the stack.
        int[] stack = new int[10];
        // The first free place.
        int top = 0;
        // Reads one instruction at a time.
        for (char instruction : code.toCharArray()) {
            // Is it an operation?
            if (instruction == '+' || instruction == '*') {
                // Takes the two values on top: -- moves back before reading.
                int b = stack[--top], a = stack[--top];
                // Puts the result on top: ++ moves forward after writing.
                stack[top++] = instruction == '+' ? a + b : a * b;
            } else {
                // A number goes on top of the stack; taking away '0' turns the character into a value.
                stack[top++] = instruction - '0';
            }
        }
        // At the end a single value is left: the result.
        return stack[0];
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The code of 2 + 3 × 4.
        System.out.println("234*+ = " + run("234*+"));
    }
}
```
```uscita
234*+ = 14
```
:::
:::assembly
```esempio vista="perche"
; A small stack machine runs the code of 2 + 3 × 4: it is the way virtual machines work.

; From here on there are the data, already written in memory at the start.
section .data
; The code of 2 + 3 × 4; the zero marks the end.
code db "234*+", 0

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The address of the first instruction. The stack used is that of the processor.
    mov rsi, code
; The beginning of the loop.
cycle:
    ; Reads an instruction.
    movzx rax, byte [rsi]
    ; Goes to the next one.
    inc rsi
    ; Checks whether it is the final zero.
    test rax, rax
    ; If it is, it has finished.
    jz finish
    ; Is it an addition?
    cmp rax, '+'
    ; Goes to the addition.
    je total
    ; Is it a product?
    cmp rax, '*'
    ; Goes to the product.
    je product
    ; Otherwise it is a number: turns the character into a value.
    sub rax, '0'
    ; Puts it on top of the stack.
    push rax
    ; Goes on.
    jmp cycle
; The case of the addition.
total:
    ; Takes the value on top.
    pop rcx
    ; Takes the next one.
    pop rax
    ; Adds them.
    add rax, rcx
    ; Puts the result on top.
    push rax
    ; Goes on.
    jmp cycle
; The case of the product.
product:
    ; Takes the value on top.
    pop rcx
    ; Takes the next one.
    pop rax
    ; Multiplies them.
    imul rax, rcx
    ; Puts the result on top.
    push rax
    ; Goes on.
    jmp cycle
; The program is over.
finish:
    ; The value left is the result: 14.
    pop rbx

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 14
```
:::
:::arm
```esempio vista="perche"
// A small stack machine runs the code of 2 + 3 × 4: it is the way virtual machines work.

// From here on there are the data, already written in memory at the start.
.data
// The code of 2 + 3 × 4; .asciz adds a zero at the end.
code: .asciz "234*+"

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the first instruction. The stack used is that of the processor.
    ldr x1, =code
// The beginning of the loop.
cycle:
    // Reads an instruction and moves forward.
    ldrb w0, [x1], #1
    // The zero marks the end.
    cbz w0, finish
    // Is it an addition?
    cmp w0, #'+'
    // Goes to the addition.
    b.eq total
    // Is it a product?
    cmp w0, #'*'
    // Goes to the product.
    b.eq product
    // Otherwise it is a number: turns the character into a value.
    sub x0, x0, #'0'
    // Puts it on top of the stack.
    str x0, [sp, #-16]!
    // Goes on.
    b cycle
// The case of the addition.
total:
    // Takes the value on top.
    ldr x3, [sp], #16
    // Takes the next one.
    ldr x2, [sp], #16
    // Adds them.
    add x2, x2, x3
    // Puts the result on top.
    str x2, [sp, #-16]!
    // Goes on.
    b cycle
// The case of the product.
product:
    // Takes the value on top.
    ldr x3, [sp], #16
    // Takes the next one.
    ldr x2, [sp], #16
    // Multiplies them.
    mul x2, x2, x3
    // Puts the result on top.
    str x2, [sp, #-16]!
    // Goes on.
    b cycle
// The program is over.
finish:
    // The value left is the result: 14.
    ldr x19, [sp], #16

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 14
```
:::
## Doing less work

Before writing the code the compiler improves it. It computes in advance what does not depend on the data, `2 + 3 * 4` becomes 14; it takes out of a loop the calculations that always give the same result; it replaces the call of a short function with its content; it eliminates what nobody uses. The behavior of the program does not change, the speed often doubles or triples.

These transformations are based on a promise: that the program respects the rules of the language. In C++ reading beyond the end of an array, or going beyond the maximum of an `int`, is undefined behavior, and the compiler can reason as if it never happened. An error of this kind can therefore have effects far from the point where it is.

## Joining the pieces

A large program is divided into many files, translated one at a time into object files. Each one contains instructions and a list of names: those it offers and those it looks for elsewhere. The linker joins them, assigns an address to every name and reports those that are missing: the message “undefined reference” comes from it.

Libraries can be copied into the executable or loaded at the start. In the second case many programs share a single copy, and updating it corrects all of them together. It is also the reason why a program can stop working when a library changes: whoever uses it and whoever writes it have to agree on how arguments are passed, which registers are kept, how much space every type takes. This agreement is called the ABI.
