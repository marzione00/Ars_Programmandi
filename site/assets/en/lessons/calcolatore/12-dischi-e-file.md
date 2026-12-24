---
titolo: Disks and file systems
obiettivo: Following a file from its name to the blocks of the disk.
---
RAM loses its content when the power is missing. The data to keep are on a disk, which today is almost always made of flash memory. A disk is read and written in blocks, typically of 4096 bytes: to change one character the block that contains it is read, changed in RAM and written back whole.

| Where the data is | Time to reach it |
|---|---|
| L1 cache | about a billionth of a second |
| RAM | about a hundred billionths |
| flash memory disk | from twenty to a hundred millionths |
| magnetic disk | about ten thousandths |

Between the first row and the last there is a factor of ten million.

## One name, one number, many blocks

The file system turns an expanse of numbered blocks into folders and files. For every file it keeps a record, which in the systems derived from Unix is called an inode: size, owner, permissions, dates, and the list of the blocks where the content is. The name is not part of the record. A folder is in turn a file, which associates names with inode numbers: this is why a file can have several names, and renaming it does not move a single byte of the content.

The program looks for byte 9000 of a file whose blocks are in distant points of the disk.
:::r
```esempio vista="perche"
# Finds in which block of the disk a point of a file is.

# The file takes four blocks, which are not close on the disk.
blocks <- c(120, 121, 500, 87)
# The byte to reach, counting from the beginning of the file.
position <- 9000
# Every block contains 4096 bytes: the division says in which one it is.
index <- position %/% 4096
# The remainder says at what distance from the beginning of the block.
distance <- position %% 4096
# Shows the three numbers; + 1 because in R counting starts from 1.
c(file_block = index, disk_block = blocks[index + 1], distance = distance)
```
```uscita
file_block disk_block   distance
         2        500        808
```
:::
:::python
```esempio vista="perche"
# Finds in which block of the disk a point of a file is.

# The file takes four blocks, which are not close on the disk.
blocks = [120, 121, 500, 87]
# The byte to reach, counting from the beginning of the file.
position = 9000
# Every block contains 4096 bytes: divmod() gives together the block and the distance from its beginning.
index, distance = divmod(position, 4096)
# Looks up the block in the list and writes the three numbers.
print("block", index, "of the file, block", blocks[index], "of the disk, distance", distance)
```
```uscita
block 2 of the file, block 500 of the disk, distance 808
```
:::
:::cpp
```esempio vista="perche"
// Finds in which block of the disk a point of a file is.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds vector, a list that can grow.
#include <vector>

// The program begins here: main is the first function to run.
int main() {
    // The file takes four blocks, which are not close on the disk.
    std::vector<int> blocks{120, 121, 500, 87};
    // The byte to reach, counting from the beginning of the file.
    int position = 9000;
    // Every block contains 4096 bytes: the division gives the block, the remainder the distance from its beginning.
    int index = position / 4096, distance = position % 4096;
    // Looks up the block in the list and writes the three numbers.
    std::cout << "block " << index << " of the file, block " << blocks[index] << " of the disk, distance " << distance << "\n";
}
```
```uscita
block 2 of the file, block 500 of the disk, distance 808
```
:::
:::java
```esempio vista="perche"
// Finds in which block of the disk a point of a file is.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The file takes four blocks, which are not close on the disk.
        int[] blocks = {120, 121, 500, 87};
        // The byte to reach, counting from the beginning of the file.
        int position = 9000;
        // Every block contains 4096 bytes: the division gives the block, the remainder the distance from its beginning.
        int index = position / 4096, distance = position % 4096;
        // Looks up the block in the list and writes the three numbers.
        System.out.println("block " + index + " of the file, block " + blocks[index] + " of the disk, distance " + distance);
    }
}
```
```uscita
block 2 of the file, block 500 of the disk, distance 808
```
:::
:::assembly
```esempio vista="perche"
; Finds in which block of the disk a point of a file is.

; From here on there are the data, already written in memory at the start.
section .data
; The file takes four blocks, which are not close on the disk.
blocks dq 120, 121, 500, 87

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The byte to reach, counting from the beginning of the file.
    mov rax, 9000
    ; Makes a copy of it.
    mov rbx, rax
    ; Shifting by 12 bits is equivalent to dividing by 4096: this is the block of the file.
    shr rbx, 12
    ; Looks up the block of the disk in the list.
    mov r12, [blocks + rbx*8]
    ; Another copy.
    mov r13, rax
    ; The last 12 bits are the distance from the beginning of the block.
    and r13, 4095

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 2
r12 = 500
r13 = 808
```
:::
:::arm
```esempio vista="perche"
// Finds in which block of the disk a point of a file is.

// From here on there are the data, already written in memory at the start.
.data
// The file takes four blocks, which are not close on the disk.
blocks: .quad 120, 121, 500, 87

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The byte to reach, counting from the beginning of the file.
    mov x0, #9000
    // Shifting by 12 bits is equivalent to dividing by 4096: this is the block of the file.
    lsr x19, x0, #12
    // The address of the list.
    ldr x1, =blocks
    // Looks up the block of the disk in the list.
    ldr x20, [x1, x19, lsl #3]
    // The last 12 bits are the distance from the beginning of the block.
    and x21, x0, #4095

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 2
x20 = 500
x21 = 808
```
:::
## The path of a write

When a program writes in a file, the characters first stop in the buffer of the library. When this is full, or the file is closed, they go to the kernel, which keeps them in RAM and answers at once. They reach the disk a little later, together with others. Every stop gathers many small writes into a few large ones and saves time.

The price is a risk: if the power fails at the wrong moment, what was still in RAM is lost. A program that cannot afford it, such as a database, asks the kernel to wait until the data are really on the disk, with a call named `fsync`.

## Staying whole

Adding a block to a file requires several writes: the content, the record, the list of the free blocks. If the computer turns off halfway, the pieces of information no longer agree. Many file systems first note in a register, the journal, what they are about to do: at the next start they read the journal again and complete or undo the operation left pending.

A program can protect itself too. To replace an important file, first write a new file with another name, then rename it: the change of name happens all at once, and at every moment a complete version exists.

## Deleting

Deleting a file removes the name from the folder and marks the blocks as free. The content stays on the disk until other data overwrite it: this is why a file deleted by mistake can sometimes be recovered. A flash memory disk is notified by the system and empties those blocks when it is convenient, at a moment that nobody knows. This is why a disk has to be encrypted before it contains confidential data. Without the key what remains is unreadable.
