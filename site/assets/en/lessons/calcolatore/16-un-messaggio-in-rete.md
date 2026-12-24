---
titolo: A message on the network
obiettivo: Following a text from one computer to another, divided into packets.
---
Two programs on different computers exchange bytes. Between them there are cables, radio waves and equipment that belong to different people: to understand each other they all follow common rules, the protocols, arranged in layers.

| Layer | What it deals with | Example |
|---|---|---|
| application | the meaning of the message | HTTP, email |
| transport | the order and arrival of all the pieces | TCP, UDP, QUIC |
| network | the road to the recipient | IP |
| link | the stretch between two neighboring devices | Ethernet, Wi-Fi |

Every layer adds its own header in front of the data, like one envelope inside another, and whoever receives them opens them in reverse order.

## Packets

A long message is divided into packets of about 1500 bytes, each of which travels on its own. They can follow different roads, arrive out of order, get lost. The TCP protocol numbers the bytes: whoever receives them puts them back in order and confirms what has arrived, whoever sends them sends again what has not been confirmed.

## Noticing an error

A disturbance can change some bits. The sender adds a checksum, the receiver computes it again: if it does not match, the packet is discarded. The sum used by IP and TCP divides the data into groups of 16 bits, adds them, puts the carries back at the end and inverts the result. The program computes it on four groups, then verifies: adding the check too gives zero.
:::r
```esempio vista="perche"
# Computes the check code of a network message and finds out whether it was altered during the journey.

# Receives the message divided into groups of 16 bits.
check <- function(groups) {
  # Adds them.
  total <- sum(groups)
  # As long as the sum does not fit in 16 bits it carries the excess back to the end.
  while (total > 65535) total <- total %% 65536 + total %/% 65536
  # The code is what is missing to reach all ones.
  65535 - total
}
# Four groups of a message, in base sixteen.
data <- c(0x4500, 0x0073, 0xF000, 0x4011)
# Computes the code to send together with the message.
code <- check(data)
# Shows it in base sixteen.
sprintf("%X", as.integer(code))
# The receiver repeats the calculation with the code included: zero means that everything arrived well.
check(c(data, code))
# With one bit changed the result is no longer zero.
check(c(0x4501, data[-1], code)) == 0
```
```uscita
[1] "8A7A"
[1] 0
[1] FALSE
```
:::
:::python
```esempio vista="bit"
# Computes the check code of a network message and finds out whether it was altered during the journey.

# Receives the message divided into groups of 16 bits.
def check(groups):
    # Adds them.
    total = sum(groups)
    # Goes on as long as the sum does not fit in 16 bits.
    while total > 0xFFFF:
        # Carries the excess back to the end.
        total = (total & 0xFFFF) + (total >> 16)
    # The code is what is missing to reach all ones.
    return 0xFFFF - total

# Four groups of a message, in base sixteen.
data = [0x4500, 0x0073, 0xF000, 0x4011]
# Computes the code to send together with the message.
code = check(data)
# Shows it in base sixteen.
print(f"check {code:X}")
# The receiver repeats the calculation with the code included: zero means that everything arrived well.
print("intact:", check(data + [code]) == 0)
# With one bit changed the result is no longer zero.
print("altered:", check([0x4501] + data[1:] + [code]) == 0)
```
```uscita
check 8A7A
intact: True
altered: False
```
:::
:::cpp
```esempio vista="bit"
// Computes the check code of a network message and finds out whether it was altered during the journey.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>
// Adds ready-made functions such as sort, find and max.
#include <algorithm>

// Receives the message divided into groups of 16 bits.
unsigned check(const std::vector<unsigned>& groups) {
    // The sum starts from zero.
    unsigned total = 0;
    // Adds every group.
    for (unsigned g : groups) total += g;
    // As long as the sum does not fit in 16 bits it carries the excess back to the end.
    while (total > 0xFFFF) total = (total & 0xFFFF) + (total >> 16);
    // The code is what is missing to reach all ones.
    return 0xFFFF - total;
}

// The program begins here: main is the first function to run.
int main() {
    // Four groups of a message, in base sixteen.
    std::vector<unsigned> data{0x4500, 0x0073, 0xF000, 0x4011};
    // Computes the code.
    unsigned code = check(data);
    // Shows it in base sixteen.
    std::cout << "check " << std::hex << std::uppercase << code << "\n" << std::boolalpha;
    // Sends it together with the message.
    data.push_back(code);
    // The receiver repeats the calculation: zero means that everything arrived well.
    std::cout << "intact: " << (check(data) == 0) << "\n";
    // One bit changes during the journey.
    data[0] = 0x4501;
    // The result is no longer zero.
    std::cout << "altered: " << (check(data) == 0) << "\n";
}
```
```uscita
check 8A7A
intact: true
altered: false
```
:::
:::java
```esempio vista="bit"
// Computes the check code of a network message and finds out whether it was altered during the journey.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // Receives the message divided into groups of 16 bits.
    static int check(int[] groups) {
        // The sum starts from zero.
        int total = 0;
        // Adds every group.
        for (int g : groups) total += g;
        // As long as the sum does not fit in 16 bits it carries the excess back to the end.
        while (total > 0xFFFF) total = (total & 0xFFFF) + (total >> 16);
        // The code is what is missing to reach all ones.
        return 0xFFFF - total;
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Four groups of a message and the place for the code.
        int[] data = {0x4500, 0x0073, 0xF000, 0x4011, 0};
        // Computes the code and adds it to the message.
        data[4] = check(data);
        // Shows it in base sixteen.
        System.out.println("check " + Integer.toHexString(data[4]).toUpperCase());
        // The receiver repeats the calculation: zero means that everything arrived well.
        System.out.println("intact: " + (check(data) == 0));
        // One bit changes during the journey.
        data[0] = 0x4501;
        // The result is no longer zero.
        System.out.println("altered: " + (check(data) == 0));
    }
}
```
```uscita
check 8A7A
intact: true
altered: false
```
:::
:::assembly
```esempio vista="bit"
; Computes the check code of a network message and finds out whether it was altered during the journey.

; From here on there are the data, already written in memory at the start.
section .data
; Four groups of 16 bits and the place for the code.
data dw 0x4500, 0x0073, 0xF000, 0x4011, 0

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The function that computes the code.
check:
    ; The sum.
    mov rax, 0
    ; The position of the group.
    mov rcx, 0
; The beginning of the loop.
.loop:
    ; Reads a group of two bytes.
    movzx rdx, word [data + rcx*2]
    ; Adds it.
    add rax, rdx
    ; Goes to the next one.
    inc rcx
    ; Compares with 5.
    cmp rcx, 5
    ; If some are left, repeats.
    jl .loop
; Now the carries.
.carries:
    ; Copies the sum.
    mov rdx, rax
    ; Takes what goes beyond the 16 bits.
    shr rdx, 16
    ; If nothing is left over it has finished.
    jz .done
    ; Keeps the 16 lowest bits.
    and rax, 0xFFFF
    ; Adds what was left over to them.
    add rax, rdx
    ; Checks again.
    jmp .carries
; The sum fits in 16 bits.
.done:
    ; Inverts the 16 bits: it is the code.
    xor rax, 0xFFFF
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; Computes the code of the message.
    call check
    ; The code to send.
    mov rbx, rax
    ; Adds it to the message.
    mov [data + 8], ax
    ; The receiver repeats the calculation.
    call check
    ; Zero: the data are intact.
    mov r12, rax

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 35450
r12 = 0
```
:::
:::arm
```esempio vista="bit"
// Computes the check code of a network message and finds out whether it was altered during the journey.

// From here on there are the data, already written in memory at the start.
.data
// Four groups of 16 bits and the place for the code.
data: .hword 0x4500, 0x0073, 0xF000, 0x4011, 0

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The function that computes the code.
check:
    // The address of the message.
    ldr x1, =data
    // How many groups are left.
    mov x2, #5
    // The sum.
    mov x0, #0
// The beginning of the loop: reads a group of two bytes and moves forward.
1:  ldrh w3, [x1], #2
    // Adds it.
    add x0, x0, x3
    // One group less.
    subs x2, x2, #1
    // If some are left, repeats.
    b.ne 1b
// Takes what goes beyond the 16 bits.
2:  lsr x3, x0, #16
    // If nothing is left over it has finished.
    cbz x3, 3f
    // Keeps the 16 lowest bits.
    and x0, x0, #0xFFFF
    // Adds what was left over to them.
    add x0, x0, x3
    // Checks again.
    b 2b
// Inverts the 16 bits: it is the code.
3:  eor x0, x0, #0xFFFF
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // Computes the code of the message.
    bl check
    // The code to send.
    mov x19, x0
    // The address of the message.
    ldr x1, =data
    // Adds the code at the end.
    strh w0, [x1, #8]
    // The receiver repeats the calculation.
    bl check
    // Zero: the data are intact.
    mov x20, x0

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 35450
x20 = 0
```
:::
This sum protects against faults: whoever alters a packet on purpose can compute it again. Against a deliberate change a code is needed that depends on a secret key.

## From name to address

The devices on the network have a numeric address. The name of a site is translated by a distributed service, the DNS, to which the computer turns when it does not already remember the answer. Once the address is found, a second number, the port, says which program to deliver the data to: 443 is that of protected websites.

## A closed envelope

Packets go through other people’s equipment, which could read or change them. With HTTPS the two ends agree on a key valid for that conversation only and encrypt everything. The site proves its identity with a certificate, signed by an authority that the browser knows. Whoever is in the middle still sees who is talking to whom and how many bytes go by; the content stays hidden.
