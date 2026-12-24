---
titolo: Power and heat
obiettivo: Understanding what the consumption of a processor depends on and why speed has a limit.
---
A processor is made of billions of switches. Turning one on means charging a tiny capacitor, turning it off means discharging it. That energy does not come back: it becomes heat.

## From the outlet to the cores

The outlet supplies 230 volts of alternating current, 120 in North America. The power supply turns them into 12 direct volts, which travel through the motherboard to the regulators, placed next to the processor. The regulators lower them to about one volt, turning the current on and off hundreds of thousands of times per second and smoothing the result with coils and capacitors. There are several of them, which work in turns.

The transformation happens so close for a precise reason. A processor that consumes 110 watts at 1.1 volts draws 100 amperes, much more than a whole home: on a long and thin trace such a current would be lost for the most part.

## The calculation of the consumption

The power of a circuit that switches is about C · V² · f: it depends on the quantity of switches in action, on the square of the voltage and on the frequency. The program compares the same work done at 4 GHz with 1.1 volts and at 3 GHz with 0.9 volts. At 4 GHz the processor consumes 65 watts and takes 12 seconds.
:::r
```esempio vista="corrente"
# Compares the energy spent for the same work at full speed and slowing down the processor.

# The watts consumed at full speed.
fast <- 65
# The power depends on the square of the voltage, which goes down from 1.1 to 0.9 volts, and on the frequency, which goes down by a quarter.
slow <- 65 * (0.9 / 1.1)^2 * 3 / 4
# The work of 12 seconds lasts longer, because the frequency has gone down.
time <- 12 * 4 / 3
# The energy is power times time.
energy <- c(fast = fast * 12, slow = slow * time)
# Shows the watts of the second case and the joules of both.
round(c(watt = slow, energy))
```
```uscita
watt fast slow
  33  780  522
```
:::
:::python
```esempio vista="corrente"
# Compares the energy spent for the same work at full speed and slowing down the processor.

# The watts consumed at full speed.
fast = 65
# The power depends on the square of the voltage, which goes down from 1.1 to 0.9 volts, and on the frequency, which goes down by a quarter.
slow = 65 * (0.9 / 1.1) ** 2 * 3 / 4
# The work of 12 seconds lasts longer, because the frequency has gone down.
time = 12 * 4 / 3
# The energy is power times time.
print("fast:", fast * 12, "joules in 12 seconds")
# Slower, but with less energy.
print("slow:", round(slow * time), "joules in", round(time), "seconds")
```
```uscita
fast: 780 joules in 12 seconds
slow: 522 joules in 16 seconds
```
:::
:::cpp
```esempio vista="corrente"
// Compares the energy spent for the same work at full speed and slowing down the processor.

// Adds the mathematical functions, such as the square root.
#include <cmath>
// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The watts consumed at full speed.
    double fast = 65;
    // The power depends on the square of the voltage, which goes down from 1.1 to 0.9 volts, and on the frequency, which goes down by a quarter.
    double slow = 65 * std::pow(0.9 / 1.1, 2) * 3 / 4;
    // The work of 12 seconds lasts longer, because the frequency has gone down.
    double time = 12.0 * 4 / 3;
    // The energy is power times time.
    std::cout << "fast: " << fast * 12 << " joules in 12 seconds\n";
    // Slower, but with less energy.
    std::cout << "slow: " << std::round(slow * time) << " joules in " << time << " seconds\n";
}
```
```uscita
fast: 780 joules in 12 seconds
slow: 522 joules in 16 seconds
```
:::
:::java
```esempio vista="corrente"
// Compares the energy spent for the same work at full speed and slowing down the processor.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The watts consumed at full speed.
        double fast = 65;
        // The power depends on the square of the voltage, which goes down from 1.1 to 0.9 volts, and on the frequency, which goes down by a quarter.
        double slow = 65 * Math.pow(0.9 / 1.1, 2) * 3 / 4;
        // The work of 12 seconds lasts longer, because the frequency has gone down.
        double time = 12.0 * 4 / 3;
        // The energy is power times time.
        System.out.println("fast: " + Math.round(fast * 12) + " joules in 12 seconds");
        // Slower, but with less energy.
        System.out.println("slow: " + Math.round(slow * time) + " joules in " + Math.round(time) + " seconds");
    }
}
```
```uscita
fast: 780 joules in 12 seconds
slow: 522 joules in 16 seconds
```
:::
:::assembly
```esempio vista="corrente"
; Compares the energy spent for the same work at full speed and slowing down the processor.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The watts consumed at full speed.
    mov rax, 65
    ; Multiplies by 90 · 90 · 30: voltage squared times frequency, in the slower case.
    imul rax, rax, 243000
    ; 110 · 110 · 40: the same values at full speed.
    mov rbx, 484000
    ; Clears the high part of the number to divide.
    xor rdx, rdx
    ; The ratio between the two gives the new power.
    div rbx
    ; The watts at lower voltage and frequency.
    mov r12, rax
    ; The watts at full speed again.
    mov r13, 65
    ; Times 12 seconds: the energy in joules.
    imul r13, r13, 12
    ; The watts of the slower case.
    mov r14, r12
    ; Times 16 seconds: less energy, even if the work lasts longer.
    imul r14, r14, 16

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
r12 = 32
r13 = 780
r14 = 512
```
:::
:::arm
```esempio vista="corrente"
// Compares the energy spent for the same work at full speed and slowing down the processor.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The watts consumed at full speed.
    mov x0, #65
    // 90 · 90 · 30: voltage squared times frequency, in the slower case.
    ldr x1, =243000
    // 110 · 110 · 40: the same values at full speed.
    ldr x2, =484000
    // Multiplies before dividing, so as not to lose the decimals.
    mul x3, x0, x1
    // The watts at lower voltage and frequency.
    udiv x19, x3, x2
    // The seconds at full speed.
    mov x4, #12
    // Watts times seconds: the energy in joules.
    mul x20, x0, x4
    // Times 16 seconds, shifting by 4 bits: less energy, even if the work lasts longer.
    lsl x21, x19, #4

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 32
x20 = 780
x21 = 512
```
:::

:::assembly arm
With integers the division discards the decimals, and 32.6 watts become 32: the exact energy is 522 joules.
:::

The work lasts a third longer and uses a third less energy. It is the reason why a phone keeps voltage and frequency low as long as it can, and raises them for a few instants when the screen is touched.

## Heat has to get out

A chip as large as a fingernail that consumes a hundred watts produces, for the same surface, more heat than a lit stove. A metal plate spreads it, the fins of the heat sink give it to the air, a fan renews it. Some sensors measure the temperature: near a hundred degrees the processor lowers its frequency by itself, and a demanding program becomes slower without anyone having changed the code.

## Why speed has stopped

Until the early 2000s every new generation of transistors, smaller than the last, worked at a lower voltage: the frequency grew without increasing the consumption. Below about one volt the switches no longer close completely, and the voltage has stopped going down. Since then the frequency has stayed between 3 and 6 GHz, and the extra transistors have been used to add cores, caches and specialized units.

## Waiting without consuming

A program that waits for the keyboard with a loop that checks all the time keeps the core at maximum consumption. If instead it asks the kernel to be woken up, the core stops: the clock turns off, the voltage goes down, and consumption is reduced to a small part. The **Power** view shows the difference when a program reads from the keyboard or pauses.
