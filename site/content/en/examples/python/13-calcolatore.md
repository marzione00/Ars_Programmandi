---
titolo: Inside the computer
obiettivo: Bits, bytes, memory and instructions seen from Python.
---

## Operations on bits {#operations-on-bits}
AND keeps, OR turns on, XOR inverts, shifts multiply or divide by two.

```esempio
# Compares two numbers bit by bit and moves them to the left and to the right.

# 0b introduces a number written in base 2: they are 12 and 10.
a, b = 0b1100, 0b1010
# & keeps the bits on in both, | those on in at least one, ^ those that differ. :04b writes them in base 2 on four places.
print(f"{a & b:04b} {a | b:04b} {a ^ b:04b}")
# Moving two places to the left multiplies by 4, to the right divides by 4.
print(a << 2, a >> 2)
```
```uscita
1000 1110 0110
48 3
```

## Permissions in a number {#permissions-in-a-number}
Every bit is a permission: this is how Unix systems keep them.

```esempio
# Keeps three permissions in a single number, one bit for each.

# Every permission is a power of 2, that is a different bit.
READ, WRITE, EXECUTE = 4, 2, 1
# | turns on the two bits: reading and running are allowed.
permissions = READ | EXECUTE
# & checks a bit: it is on, so the answer is true.
print("can read:", bool(permissions & READ))
# The bit for writing is off.
print("can write:", bool(permissions & WRITE))
# |= turns that one on too.
permissions |= WRITE
# Now all three are on: 4 + 2 + 1 = 7.
print(permissions)
```
```uscita
can read: True
can write: False
7
```

## Two’s complement {#twos-complement}
The bits of an 8-bit negative number: invert those of the positive one and add one.

```esempio
# Shows how negative numbers are written in eight bits.

# Takes four numbers, two of which are negative.
for n in (5, -5, 127, -128):
    # & 0xFF keeps eight bits; :08b writes them. The negative ones begin with 1.
    print(f"{n:5} {n & 0xFF:08b}")
# Reads the byte fb again as a signed number: it is −5.
print(int.from_bytes(b"\xfb", signed=True))
```
```uscita
    5 00000101
   -5 11111011
  127 01111111
 -128 10000000
-5
```

## The order of the bytes {#the-order-of-the-bytes}
The same number written beginning from the most or from the least significant byte.

```esempio
# Shows in which order the four bytes of a number can be in memory.

# A number in base 16, with four bytes easy to recognize.
n = 0x11223344
# big: the most important byte first, as we write on paper.
print(n.to_bytes(4, "big").hex(" "))
# little: the least important first, as almost all processors do.
print(n.to_bytes(4, "little").hex(" "))
```
```uscita
11 22 33 44
44 33 22 11
```

## How a real number is made {#how-a-real-number-is-made}
Sign, exponent and mantissa of the 64 bits of a `float`.

```esempio
# Opens a floating-point number and shows the three parts that keep it: sign, exponent, mantissa.

# struct turns values into their bytes.
import struct

# Writes −6.25 in eight bytes, reads them back as an integer and makes a row of 64 bits.
bit = f"{struct.unpack('>Q', struct.pack('>d', -6.25))[0]:064b}"
# The first bit is the sign: 1 means negative.
print("sign", bit[0])
# The next eleven are the exponent, kept with 1023 added.
print("exponent", int(bit[1:12], 2) - 1023)
# The others are the digits after the point; in front there is a 1 that is not written.
print("mantissa 1." + bit[12:].rstrip("0"))
```
```uscita
sign 1
exponent 2
mantissa 1.1001
```

## The instructions of the interpreter {#the-instructions-of-the-interpreter}
The Python compiler translates the function into instructions, which the interpreter runs one at a time.

```esempio vista="istruzioni"
# Shows two of the instructions into which Python translates a function before running it.

# dis shows the instructions of the interpreter.
import dis

# A function with two numbers.
def average(a, b):
    # Computes their average: an addition and a division.
    return (a + b) / 2

# Goes through the instructions and keeps only the calculations and the return of the result.
print([instruction.opname for instruction in dis.get_instructions(average)
       if instruction.opname in ("BINARY_OP", "RETURN_VALUE")])
# Runs the function.
print(average(4, 9))
```
```uscita
['BINARY_OP', 'BINARY_OP', 'RETURN_VALUE']
6.5
```

## How much space an object takes {#how-much-space-an-object-takes}
A list contains references of eight bytes on 64 bits; the engine of the laboratory is a 32-bit one and uses four.

```esempio
# Compares how much memory small and large objects take.

# sys.getsizeof() gives the bytes taken by an object.
import sys

# A list of a thousand elements takes more than one of ten.
print(sys.getsizeof([1] * 1000) > sys.getsizeof([1] * 10))
# A number with many digits takes more than a small one too.
print(sys.getsizeof(10 ** 100) > sys.getsizeof(1))
# One more element in a list costs a reference: 8 bytes, or 4 in the browser.
print("bytes of a reference:", (sys.getsizeof([0] * 2) - sys.getsizeof([0])))
```
```uscita
True
True
bytes of a reference: 4
```

## A small processor {#a-small-processor}
The cycle fetch, decode, execute in about ten lines, with two registers and a program counter.

```esempio
# Simulates a miniature processor that computes the factorial of 5 with four types of instructions.

# The program to run: every instruction has a name and two operands.
program = [("put", "a", 1), ("put", "n", 5),
             # The loop multiplies a by n, decreases n and goes back as long as n is greater than zero.
             ("multiply", "a", "n"), ("subtract", "n", 1), ("jump_if", "n", 2)]
# registers keeps the values, pc points to the next instruction, steps counts them.
registers, pc, steps = {}, 0, 0
# Goes on as long as there are instructions.
while pc < len(program):
    # Fetches the instruction pointed to by pc.
    operation, first, second = program[pc]
    # Goes to the next one.
    pc += 1
    # Counts a step.
    steps += 1
    # put assigns a value to a register.
    if operation == "put":
        # Executes it.
        registers[first] = second
    # multiply uses two registers.
    elif operation == "multiply":
        # Executes it.
        registers[first] *= registers[second]
    # subtract takes a number away from a register.
    elif operation == "subtract":
        # Executes it.
        registers[first] -= second
    # jump_if goes back if the register is greater than zero.
    elif operation == "jump_if" and registers[first] > 0:
        # Changes pc: the next instruction will be the given one.
        pc = second
# Writes the content of the registers and how many instructions have been executed.
print(registers, "in", steps, "steps")
```
```uscita
{'a': 120, 'n': 0} in 17 steps
```

## An adder made of logic gates {#an-adder-made-of-logic-gates}
The sum of integers rebuilt with AND, OR and XOR, one binary digit at a time.

```esempio
# Adds two numbers as circuits do: one bit at a time, with the carry.

# Receives the two numbers and how many bits to use.
def total(a, b, bit=8):
    # At the beginning the carry is 0 and the result is empty.
    carry, result = 0, 0
    # Works from the least important bit to the most important one.
    for k in range(bit):
        # Takes bit k of each number.
        x, y = a >> k & 1, b >> k & 1
        # The bit of the sum is on if an odd number of the two bits and the carry are on.
        result |= (x ^ y ^ carry) << k
        # There is a carry if at least two are on.
        carry = x & y | carry & (x ^ y)
    # Returns the sum and the last carry.
    return result, carry

# A sum that fits in eight bits.
print(total(77, 55))
# A sum that does not fit: the final carry is 1.
print(total(200, 100))
```
```uscita
(132, 0)
(44, 1)
```
