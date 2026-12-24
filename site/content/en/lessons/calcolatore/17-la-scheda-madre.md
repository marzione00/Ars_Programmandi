---
titolo: The motherboard and its roads
obiettivo: Recognizing the components of a computer and the lines that connect them.
---
A processor alone can do nothing: it needs a memory to read from, a disk that keeps the programs, something that shows the results. The motherboard holds these pieces together. It is a sheet of fiberglass with several layers of copper, and in every layer there are etched the traces that carry signals and current from one component to another.

| Component | Task |
|---|---|
| processor | executes the instructions; contains the cores, the caches and the memory and PCI Express controllers |
| RAM modules | hold the programs and data in use |
| disk | keeps programs and data without power |
| graphics card | computes the points of the image |
| chipset | gathers the slow devices: keyboard, network, sound, other disks |
| firmware | contains the first program executed at power-on |
| regulators | turn the 12 volts of the power supply into the voltages of the chips |

In the **Motherboard** view these components light up when the program makes them work. A tap on one of them shows its inside.

## The roads

Once all the components shared the same group of wires, the bus, and talked one at a time. Today almost every pair has a link of its own.

- **The memory channel** has 64 data wires per module, which work together, plus those for addresses and commands. It is the fastest, and its traces must be short and all of the same length: this is why RAM is next to the processor.
- **PCI Express** connects graphics card and disks. It is made of independent lanes: each one transmits one bit after the other on a pair of wires for each direction, and whoever needs more uses more of them. A disk has four, a graphics card sixteen.
- **USB** reaches the outside and accepts devices connected while the computer is on.

The program computes how long two gigabytes take to travel along four roads, at the maximum speed of each one.
:::r
```esempio vista="scheda"
# Computes how long it takes to move two gigabytes along the different roads of the motherboard.

# The megabytes to move.
data <- 2000
# How many megabytes per second go through every road.
roads <- c(ram = 89600, disk = 7800, usb3 = 500, usb2 = 60)
# Data divided by speed gives the seconds; times 1000 they become milliseconds.
round(data * 1000 / roads)
```
```uscita
  ram  disk  usb3  usb2
   22   256  4000 33333
```
:::
:::python
```esempio vista="scheda"
# Computes how long it takes to move two gigabytes along the different roads of the motherboard.

# The megabytes to move.
data = 2000
# How many megabytes per second go through every road.
roads = {"RAM": 89600, "disk": 7800, "USB 3": 500, "USB 2": 60}
# Examines one road at a time.
for name, speed in roads.items():
    # Data divided by speed gives the seconds; times 1000 they become milliseconds.
    print(name, data * 1000 // speed, "ms")
```
```uscita
RAM 22 ms
disk 256 ms
USB 3 4000 ms
USB 2 33333 ms
```
:::
:::cpp
```esempio vista="scheda"
// Computes how long it takes to move two gigabytes along the different roads of the motherboard.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The names of the roads.
    const char* names[] = {"RAM", "disk", "USB 3", "USB 2"};
    // How many megabytes per second go through each one.
    int speed[] = {89600, 7800, 500, 60};
    // The megabytes to move.
    int data = 2000;
    // Examines one road at a time.
    for (int i = 0; i < 4; ++i)
        // Data divided by speed gives the seconds; times 1000 they become milliseconds.
        std::cout << names[i] << " " << data * 1000 / speed[i] << " ms\n";
}
```
```uscita
RAM 22 ms
disk 256 ms
USB 3 4000 ms
USB 2 33333 ms
```
:::
:::java
```esempio vista="scheda"
// Computes how long it takes to move two gigabytes along the different roads of the motherboard.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The names of the roads.
        String[] names = {"RAM", "disk", "USB 3", "USB 2"};
        // How many megabytes per second go through each one.
        int[] speed = {89600, 7800, 500, 60};
        // The megabytes to move.
        int data = 2000;
        // Examines one road at a time.
        for (int i = 0; i < names.length; i++)
            // Data divided by speed gives the seconds; times 1000 they become milliseconds.
            System.out.println(names[i] + " " + data * 1000 / speed[i] + " ms");
    }
}
```
```uscita
RAM 22 ms
disk 256 ms
USB 3 4000 ms
USB 2 33333 ms
```
:::
:::assembly
```esempio vista="scheda"
; Computes how long it takes to move two gigabytes along the different roads of the motherboard.

; From here on there are the data, already written in memory at the start.
section .data
; The megabytes per second of RAM, disk, USB 3 and USB 2.
speed dq 89600, 7800, 500, 60

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; 2000 megabytes times 1000: this way the result is already in milliseconds.
    mov rbx, 2000000
    ; The number to divide goes in rax.
    mov rax, rbx
    ; Clears the high part: a register in XOR with itself gives zero.
    xor rdx, rdx
    ; Divides by the speed of RAM.
    div qword [speed]
    ; The time of RAM, 22 milliseconds.
    mov r12, rax
    ; Takes the number to divide again.
    mov rax, rbx
    ; Clears the high part.
    xor rdx, rdx
    ; Divides by the speed of the disk.
    div qword [speed + 8]
    ; The time of the disk.
    mov r13, rax
    ; Takes the number to divide again.
    mov rax, rbx
    ; Clears the high part.
    xor rdx, rdx
    ; Divides by the speed of USB 3.
    div qword [speed + 16]
    ; The time of USB 3.
    mov r14, rax
    ; Takes the number to divide again.
    mov rax, rbx
    ; Clears the high part.
    xor rdx, rdx
    ; Divides by the speed of USB 2.
    div qword [speed + 24]
    ; The time of USB 2: more than half a minute.
    mov r15, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
r12 = 22
r13 = 256
r14 = 4000
r15 = 33333
```
:::
:::arm
```esempio vista="scheda"
// Computes how long it takes to move two gigabytes along the different roads of the motherboard.

// From here on there are the data, already written in memory at the start.
.data
// The megabytes per second of RAM, disk, USB 3 and USB 2.
speed: .quad 89600, 7800, 500, 60

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // 2000 megabytes times 1000: this way the result is already in milliseconds.
    ldr x0, =2000000
    // The address of the speeds.
    ldr x1, =speed
    // Reads the first two.
    ldp x2, x3, [x1]
    // Reads the other two.
    ldp x4, x5, [x1, #16]
    // The time of RAM, 22 milliseconds.
    udiv x19, x0, x2
    // The time of the disk.
    udiv x20, x0, x3
    // The time of USB 3.
    udiv x21, x0, x4
    // The time of USB 2: more than half a minute.
    udiv x22, x0, x5

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 22
x20 = 256
x21 = 4000
x22 = 33333
```
:::

These numbers concern the quantity carried in one second, the bandwidth. The wait before the first byte arrives is something else, and is called latency: RAM answers after about fifty billionths of a second, a disk after almost a hundred thousand. A road can be wide and far away at the same time.

## Distance matters too

In one cycle of a 4 GHz processor, a quarter of a billionth of a second, a signal travels about four centimeters in copper. A question to RAM and its answer already cost some cycles of travel alone, without counting the work of the module. It is one of the reasons why the caches are inside the processor.

## Who moves the data

If every byte of a file went through the registers, a core would be busy for the whole copy. Fast devices do it by themselves: the kernel names an area of RAM, the disk leaves the data there and gives notice at the end with an interrupt. It is called direct memory access, DMA for short. In the **Motherboard** view, when a program opens a file, the packet goes from the disk to RAM without touching the cores.

A device that can write in RAM can also read what does not belong to it. This is why a controller called IOMMU works between devices and memory, and lets each one reach only the pages named by the kernel.

## A single board

A phone, or one of the small computers used to learn electronics, has the same components arranged in another way. A single chip contains the cores, the graphics and almost all the controllers; RAM is soldered next to it; in place of the disk there is a small memory card. Distances are minimal and consumption is low, but nothing can be replaced. It is the drawing that accompanies the programs in ARM assembly.
