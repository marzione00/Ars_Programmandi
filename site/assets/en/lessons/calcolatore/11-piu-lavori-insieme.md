---
titolo: Several jobs together
obiettivo: Following two activities on the same data and recognizing a race condition.
---
A modern processor contains several cores, each able to run a program on its own. To use them a program divides into activities called threads: they have registers and stack of their own and share all the rest of memory. Sharing is convenient and dangerous, because nobody guarantees the order in which the activities proceed.

## An addition that gets lost

Increasing a counter by one takes three steps: reading, adding, writing. If two activities carry them out alternately, both read the same value and the second write wipes out the first. The program reproduces the alternation one step at a time: `a` and `b` represent the registers of two cores.
:::r
```esempio vista="perche"
# Two cores increase the same counter. The program imitates the unlucky order in which an increase is lost.

# The shared value.
counter <- 10
# The first core reads 10.
a <- counter
# The second one reads 10, before the other has written.
b <- counter
# The first computes 11.
a <- a + 1
# The second one computes 11 too.
b <- b + 1
# The first writes 11.
counter <- a
# The second one writes 11 again.
counter <- b
# Two increases, but the value has grown by one.
counter
```
```uscita
[1] 11
```
:::
:::python
```esempio vista="perche"
# Two cores increase the same counter. The program imitates the unlucky order in which an increase is lost.

# The shared value.
counter = 10
# The first core reads 10.
a = counter
# The second one reads 10, before the other has written.
b = counter
# The first computes 11.
a = a + 1
# The second one computes 11 too.
b = b + 1
# The first writes 11.
counter = a
# The second one writes 11 again.
counter = b
# Two increases, but the value has grown by one.
print("expected 12, obtained", counter)
```
```uscita
expected 12, obtained 11
```
:::
:::cpp
```esempio vista="perche"
// Two cores increase the same counter. The program imitates the unlucky order in which an increase is lost.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The shared value.
    int counter = 10;
    // The first core reads 10.
    int a = counter;
    // The second one reads 10, before the other has written.
    int b = counter;
    // The first computes 11.
    a = a + 1;
    // The second one computes 11 too.
    b = b + 1;
    // The first writes 11.
    counter = a;
    // The second one writes 11 again.
    counter = b;
    // Two increases, but the value has grown by one.
    std::cout << "expected 12, obtained " << counter << "\n";
}
```
```uscita
expected 12, obtained 11
```
:::
:::java
```esempio vista="perche"
// Two cores increase the same counter. The program imitates the unlucky order in which an increase is lost.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The shared value.
        int counter = 10;
        // The first core reads 10.
        int a = counter;
        // The second one reads 10, before the other has written.
        int b = counter;
        // The first computes 11.
        a = a + 1;
        // The second one computes 11 too.
        b = b + 1;
        // The first writes 11.
        counter = a;
        // The second one writes 11 again.
        counter = b;
        // Two increases, but the value has grown by one.
        System.out.println("expected 12, obtained " + counter);
    }
}
```
```uscita
expected 12, obtained 11
```
:::
:::assembly
```esempio vista="perche"
; Two cores increase the same counter. The program imitates the unlucky order in which an increase is lost.

; From here on there are the data, already written in memory at the start.
section .data
; The shared value, in memory.
counter dq 10

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The first core reads 10.
    mov rax, [counter]
    ; The second one reads 10, before the other has written.
    mov rcx, [counter]
    ; The first computes 11.
    add rax, 1
    ; The second one computes 11 too.
    add rcx, 1
    ; The first writes 11.
    mov [counter], rax
    ; The second one writes 11 again.
    mov [counter], rcx
    ; Two increases, but the value has grown by one.
    mov rbx, [counter]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 11
```
:::
:::arm
```esempio vista="perche"
// Two cores increase the same counter. The program imitates the unlucky order in which an increase is lost.

// From here on there are the data, already written in memory at the start.
.data
// The shared value, in memory.
counter: .quad 10

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Its address.
    ldr x9, =counter
    // The first core reads 10.
    ldr x0, [x9]
    // The second one reads 10, before the other has written.
    ldr x1, [x9]
    // The first computes 11.
    add x0, x0, #1
    // The second one computes 11 too.
    add x1, x1, #1
    // The first writes 11.
    str x0, [x9]
    // The second one writes 11 again.
    str x1, [x9]
    // Two increases, but the value has grown by one.
    ldr x19, [x9]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 11
```
:::
Two increases have produced a single effect. This error is called a race condition: the result depends on who arrives first. It is hard to find because it seldom appears, disappears when checks are added and cannot be repeated on command.

:::java
In Java threads can really be observed. Each of the two reads the counter, pauses for an instant and writes. With **Slow motion** the program can be seen going from one to the other: every thread has its own stack, while there is only one `counter`.

```esempio vista="perche"
// Two real threads increase the same counter without an agreement: an increase is lost.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The shared value.
    static int counter = 10;

    // The action carried out by each thread.
    static void increase() {
        // Reads the value.
        int read = counter;
        // Here the work goes to the other thread, which reads the same value.
        waitFor();
        // Writes the computed value, wiping out the other’s increase.
        counter = read + 1;
    }
    // A short wait.
    static void waitFor() {
        // sleep() gives way to the others for a millisecond.
        try { Thread.sleep(1); } catch (InterruptedException e) { }
    }
    // The program begins here: main is the first method to run.
    public static void main(String[] args) throws InterruptedException {
        // Prepares two threads with the same action.
        Thread a = new Thread(Main::increase), b = new Thread(Main::increase);
        // start() sets the first one in motion.
        a.start();
        // Sets the second one in motion.
        b.start();
        // join() waits for the end of the first one.
        a.join();
        // Waits for the end of the second one.
        b.join();
        // The result is 11, one less than expected.
        System.out.println("expected 12, obtained " + counter);
    }
}
```
```uscita
expected 12, obtained 11
```
:::
## One turn at a time

The remedy is to make the three steps indivisible. A lock, called a mutex, lets a single activity at a time enter the critical part; the others wait. For simple operations an atomic instruction is enough, which the processor executes without others being able to step in.
:::cpp
In C++ there are `std::mutex` together with `std::lock_guard`, which gives the lock back by itself at the end of the block, or `std::atomic<int>` for a simple counter.
:::
:::java
In Java there is a `synchronized` block, or `AtomicInteger` for a simple counter. The collections of the package `java.util.concurrent` are already protected. Here the second thread finds the padlock taken and waits for the first to finish writing.

```esempio vista="perche"
// The same two threads, but with a padlock: one at a time, and no increase is lost.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The shared value.
    static int counter = 10;
    // An object used as a padlock.
    static final Object padlock = new Object();

    // The action carried out by each thread.
    static void increase() {
        // synchronized lets one thread in at a time: the other waits outside.
        synchronized (padlock) {
            // Reads the value.
            int read = counter;
            // Even during the wait nobody else can enter.
            waitFor();
            // Writes the increased value; at the curly bracket the padlock opens.
            counter = read + 1;
        }
    }
    // A short wait.
    static void waitFor() {
        // sleep() gives way to the others for a millisecond.
        try { Thread.sleep(1); } catch (InterruptedException e) { }
    }
    // The program begins here: main is the first method to run.
    public static void main(String[] args) throws InterruptedException {
        // Prepares two threads with the same action.
        Thread a = new Thread(Main::increase), b = new Thread(Main::increase);
        // Sets the first one in motion.
        a.start();
        // Sets the second one in motion.
        b.start();
        // Waits for the end of the first one.
        a.join();
        // Waits for the end of the second one.
        b.join();
        // The result is 12.
        System.out.println("counter " + counter);
    }
}
```
```uscita
counter 12
```
:::
:::python
In Python there is `threading.Lock` with `with`. The interpreter usually runs a single thread at a time, but `counter += 1` corresponds to several instructions and the alternation can happen between one and the next.
:::
:::r
R runs the code in a single thread. The package `parallel` starts several processes, each with its own memory: the results are gathered at the end and the problem does not arise.
:::
:::assembly
On x86 the prefix `lock` makes atomic an instruction that reads and writes memory, such as `lock add` or `lock xadd`: the other cores cannot use that piece of data until it is finished.
:::
:::arm
On ARM the instructions `ldxr` and `stxr` read and write exclusively: if another core has changed the data in the meantime the write does not take place and the program repeats. Recent versions also have `ldadd`, which does everything at once.
:::
## When everybody waits

Locks have a risk of their own. If the first activity holds lock A and waits for B, while the second holds B and waits for A, neither goes on: it is a deadlock. It is avoided by always taking the locks in the same order.

## How much is gained

With four cores the time is divided by four only if all the work can be divided. If a part stays in line, that part sets the limit. With a tenth of the work in line, not even a thousand cores give a gain of more than ten times: it is Amdahl’s law.
:::r
```esempio vista="lavoro"
# Computes how much is gained with more cores when a part of the work cannot be divided.

# A tenth of the work has to be done in line.
in_a_row <- 0.1
# How many cores.
cores <- c(1, 2, 4, 16, 1000)
# Amdahl’s law: only the part that can be divided gets shorter. Even with a thousand cores the gain does not reach 10.
round(1 / (in_a_row + (1 - in_a_row) / cores), 2)
```
```uscita
[1] 1.00 1.82 3.08 6.40 9.91
```
:::
:::python
```esempio vista="lavoro"
# Computes how much is gained with more cores when a part of the work cannot be divided.

# A tenth of the work has to be done in line.
in_a_row = 0.1
# Tries an increasing number of cores.
for cores in (1, 2, 4, 16, 1000):
    # Amdahl’s law: only the part that can be divided gets shorter.
    gain = 1 / (in_a_row + (1 - in_a_row) / cores)
    # Even with a thousand cores the gain does not reach 10.
    print(cores, "cores:", round(gain, 2))
```
```uscita
1 cores: 1.0
2 cores: 1.82
4 cores: 3.08
16 cores: 6.4
1000 cores: 9.91
```
:::
:::cpp
```esempio vista="lavoro"
// Computes how much is gained with more cores when a part of the work cannot be divided.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>
// Adds the commands that decide how numbers appear.
#include <iomanip>

// The program begins here: main is the first function to run.
int main() {
    // A tenth of the work has to be done in line.
    double in_a_row = 0.1;
    // Tries an increasing number of cores.
    for (int cores : {1, 2, 4, 16, 1000}) {
        // Amdahl’s law: only the part that can be divided gets shorter.
        double gain = 1 / (in_a_row + (1 - in_a_row) / cores);
        // Even with a thousand cores the gain does not reach 10.
        std::cout << cores << " cores: " << std::setprecision(3) << gain << "\n";
    }
}
```
```uscita
1 cores: 1
2 cores: 1.82
4 cores: 3.08
16 cores: 6.4
1000 cores: 9.91
```
:::
:::java
```esempio vista="lavoro"
// Computes how much is gained with more cores when a part of the work cannot be divided.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // A tenth of the work has to be done in line.
        double inARow = 0.1;
        // Tries an increasing number of cores.
        for (int cores : new int[] {1, 2, 4, 16, 1000}) {
            // Amdahl’s law: only the part that can be divided gets shorter.
            double gain = 1 / (inARow + (1 - inARow) / cores);
            // Even with a thousand cores the gain does not reach 10.
            System.out.println(cores + " cores: " + Math.round(gain * 100) / 100.0);
        }
    }
}
```
```uscita
1 cores: 1.0
2 cores: 1.82
4 cores: 3.08
16 cores: 6.4
1000 cores: 9.91
```
:::
:::assembly
```esempio vista="lavoro"
; Computes how long a job lasts with more cores when a part cannot be divided.

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; duration of the job: 100 units, of which 10 stay in line
    mov rax, 90
    ; Prepares the division.
    mov rdx, 0
    ; Four cores.
    mov rcx, 4
    ; Divides the 90 units among them.
    div rcx
    ; Adds the 10 that stay in line: 32.
    lea rbx, [rax + 10]
    ; The 90 units again.
    mov rax, 90
    ; Prepares the division.
    mov rdx, 0
    ; A thousand cores.
    mov rcx, 1000
    ; Divides the work among them: almost nothing for each.
    div rcx
    ; The 10 units in line are left: no number of cores makes them shorter.
    lea r12, [rax + 10]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 32
r12 = 10
```
:::
:::arm
```esempio vista="lavoro"
// Computes how long a job lasts with more cores when a part cannot be divided.

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // duration of the job: 100 units, of which 10 stay in line
    mov x0, #90
    // Four cores.
    mov x1, #4
    // Divides the 90 units among them.
    udiv x2, x0, x1
    // Adds the 10 that stay in line: 32.
    add x19, x2, #10
    // A thousand cores.
    mov x1, #1000
    // Divides the work among them: almost nothing for each.
    udiv x2, x0, x1
    // The 10 units in line are left: no number of cores makes them shorter.
    add x20, x2, #10

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 32
x20 = 10
```
:::
:::assembly arm
With four cores the job goes down from 100 to 32 units, leaving out the decimals; with a thousand cores it goes down to 10 and cannot go any further.
:::
