---
titolo: From numbers to the points on the screen
obiettivo: Following a character down to the bright points that draw it.
---
A program does not draw letters: it hands over numbers. To write an A it sends the number 65 to the screen. Between that number and the shape one sees there are the terminal, the graphics card and the screen.

## The shape of a letter

A typeface is an archive of shapes. In the first computers every shape was a small grid of points on and off, and a row of the grid fitted in one byte. Today the shapes are described by curves, which are valid for every size, but before reaching the screen they become points all the same.

The program draws an A from seven numbers. In binary 14 is `01110` and 17 is `10001`: every 1 is a point that is on.
:::r
```esempio vista="schermo"
# Draws the letter A point by point: every row of the letter is a number, and its bits say which points to turn on.

# The seven rows of the letter: 14 is 01110 in base two.
shape <- c(14, 17, 17, 31, 17, 17, 17)
# Draws one row at a time.
for (row in shape) {
  # Examines the five bits, from the left: TRUE where the bit is 1.
  switched_on <- bitwAnd(bitwShiftR(row, 4:0), 1) == 1
  # Writes a hash sign for the points that are switched on and a point for the others.
  cat(ifelse(switched_on, "#", "."), "\n", sep = "")
}
```
```uscita
.###.
#...#
#...#
#####
#...#
#...#
#...#
```
:::
:::python
```esempio vista="schermo"
# Draws the letter A point by point: every row of the letter is a number, and its bits say which points to turn on.

# The seven rows of the letter: 14 is 01110 in base two.
shape = [14, 17, 17, 31, 17, 17, 17]
# Draws one row at a time.
for row in shape:
    # The row to compose, empty for now.
    points = ""
    # The five bits, from the left: 4, 3, 2, 1, 0.
    for column in range(4, -1, -1):
        # If the bit is 1 the point is on.
        points += "#" if row >> column & 1 else "."
    # Shows the row.
    print(points)
```
```uscita
.###.
#...#
#...#
#####
#...#
#...#
#...#
```
:::
:::cpp
```esempio vista="schermo"
// Draws the letter A point by point: every row of the letter is a number, and its bits say which points to turn on.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The seven rows of the letter: 14 is 01110 in base two.
    int shape[] = {14, 17, 17, 31, 17, 17, 17};
    // Draws one row at a time.
    for (int row : shape) {
        // The five bits, from the left.
        for (int column = 4; column >= 0; --column)
            // If the bit is 1 the point is on.
            std::cout << (row >> column & 1 ? '#' : '.');
        // Starts a new line.
        std::cout << "\n";
    }
}
```
```uscita
.###.
#...#
#...#
#####
#...#
#...#
#...#
```
:::
:::java
```esempio vista="schermo"
// Draws the letter A point by point: every row of the letter is a number, and its bits say which points to turn on.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The seven rows of the letter: 14 is 01110 in base two.
        int[] shape = {14, 17, 17, 31, 17, 17, 17};
        // Draws one row at a time.
        for (int row : shape) {
            // The row to compose, empty for now.
            String points = "";
            // The five bits, from the left.
            for (int column = 4; column >= 0; column--)
                // If the bit is 1 the point is on.
                points += (row >> column & 1) == 1 ? "#" : ".";
            // Shows the row.
            System.out.println(points);
        }
    }
}
```
```uscita
.###.
#...#
#...#
#####
#...#
#...#
#...#
```
:::
:::assembly
```esempio vista="schermo"
; Draws the letter A point by point: every row of the letter is a number, and its bits say which points to turn on.

; From here on there are the data, already written in memory at the start.
section .data
; The seven rows of the letter: 14 is 01110 in base two.
shape db 14, 17, 17, 31, 17, 17, 17
; The row to show: five points and the new line.
points db ".....", 10

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; Which row of the letter.
    mov r12, 0
; The loop of the rows.
row:
    ; Reads the bits of the row.
    movzx rax, byte [shape + r12]
    ; Five points, starting from the last one.
    mov rcx, 5
; The loop of the points.
point:
    ; The sign of a point that is off.
    mov dl, '.'
    ; Examines the last bit.
    test al, 1
    ; If it is zero the sign is fine.
    jz write
    ; Otherwise the point is on.
    mov dl, '#'
; The sign is decided.
write:
    ; Puts it in its place in the row.
    mov [points + rcx - 1], dl
    ; Brings the next bit to the end.
    shr al, 1
    ; One point less.
    dec rcx
    ; If some are left, repeats.
    jnz point

    ; Request number 1: writing.
    mov rax, 1
    ; On the screen.
    mov rdi, 1
    ; The composed row.
    mov rsi, points
    ; Six bytes.
    mov rdx, 6
    ; Passes the request.
    syscall
    ; Goes to the next line.
    inc r12
    ; Compares with 7.
    cmp r12, 7
    ; If some are left, repeats.
    jne row

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```uscita
.###.
#...#
#...#
#####
#...#
#...#
#...#
```
:::
:::arm
```esempio vista="schermo"
// Draws the letter A point by point: every row of the letter is a number, and its bits say which points to turn on.

// From here on there are the data, already written in memory at the start.
.data
// The seven rows of the letter: 14 is 01110 in base two.
shape: .byte 14, 17, 17, 31, 17, 17, 17
// The row to show: five points and the new line.
points: .ascii ".....\n"

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // The address of the letter.
    ldr x19, =shape
    // The address of the row to compose.
    ldr x20, =points
    // Which row of the letter.
    mov x21, #0
// The loop of the rows.
row:
    // Reads the bits of the row.
    ldrb w0, [x19, x21]
    // Five points, starting from the last one.
    mov x1, #5
// The loop of the points.
point:
    // The sign of a point that is off.
    mov w2, #'.'
    // If the last bit is zero the sign is fine.
    tbz w0, #0, write
    // Otherwise the point is on.
    mov w2, #'#'
// The sign is decided.
write:
    // One point less.
    sub x1, x1, #1
    // Puts the sign in its place in the row.
    strb w2, [x20, x1]
    // Brings the next bit to the end.
    lsr w0, w0, #1
    // If points are left, repeats.
    cbnz x1, point

    // On the screen.
    mov x0, #1
    // The composed row.
    mov x1, x20
    // Six bytes.
    mov x2, #6
    // Request number 64: writing.
    mov x8, #64
    // Passes the request.
    svc #0
    // Goes to the next line.
    add x21, x21, #1
    // Compares with 7.
    cmp x21, #7
    // If some are left, repeats.
    b.ne row

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```uscita
.###.
#...#
#...#
#####
#...#
#...#
#...#
```
:::

The **Screen** view shows the same points for the text that your program writes.

## An image is a table

The image on the screen is in memory as a long row of numbers, the *framebuffer*: three bytes for every point, one for red, one for green, one for blue. The color `F2B648` has a lot of red, a little less green, little blue, and it is the yellow of these pages. The point in column 10 of row 2, on a screen 1920 wide, begins from byte (2 · 1920 + 10) · 3 = 11,550.

| Screen | Points | Bytes per image |
|---|---|---|
| 1920 × 1080 | 2 million | 6 million |
| 3840 × 2160 | 8 million | 25 million |

The screen does not keep the image: it reads it again from beginning to end, at least sixty times per second. For the first format it is 373 million bytes per second, even when nothing moves.

## The graphics card

Computing millions of points sixty times per second is repetitive work: the same operations, on different data, without one point having to wait for another. A processor has a few very elaborate cores, suited to programs full of choices. A graphics card has thousands of simple units, which execute the same instruction in groups. For the same reason it is used for machine learning, which multiplies large tables of numbers.

The program does not talk to the card directly: it hands text or figures to a library, the library prepares lists of commands and the driver puts them in a queue in RAM. The card fetches them by itself, like the disk with its own requests.

## Two images

If the card changed the image while the screen is reading it, one would see the upper half of one and the lower half of the other. So two are used: one is shown, the other is prepared, and they are swapped at the end of a reading. This is why what a program writes appears at most a sixtieth of a second later.
