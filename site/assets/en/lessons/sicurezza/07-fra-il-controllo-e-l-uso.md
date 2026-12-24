---
titolo: Between the check and the use
obiettivo: Recognizing a check that no longer holds when it matters.
---
A check says how things were at the moment it was made. If time passes between the check and the use, someone can change them. This window, however short, is enough for someone who can repeat the attempt thousands of times.

## Two withdrawals together

An account contains 100 euros. Two requests for 80 arrive at the same moment. Each one checks the balance, then withdraws. The program runs them alternately, as a processor with two cores could do.
:::r
```esempio vista="perche"
# Two withdrawals check the balance before either of them changes it: both are allowed and the account goes below zero.

# The money in the account.
balance <- 100
# The first request checks.
first_allowed <- balance >= 80
# The second one checks, before the other withdraws: it still finds 100.
second_allowed <- balance >= 80
# The first withdrawal.
if (first_allowed) balance <- balance - 80
# The second one, allowed with a check that is now old.
if (second_allowed) balance <- balance - 80
# The balance has become negative.
balance
```
```uscita
[1] -60
```
:::
:::python
```esempio vista="perche"
# Two withdrawals check the balance before either of them changes it: both are allowed and the account goes below zero.

# The money in the account.
balance = 100
# The first request checks.
first_allowed = balance >= 80
# The second one checks, before the other withdraws: it still finds 100.
second_allowed = balance >= 80
# The first was allowed…
if first_allowed:
    # … and withdraws.
    balance -= 80
# So is the second one, with a check that is now old…
if second_allowed:
    # … and withdraws.
    balance -= 80
# The balance has become negative.
print("balance", balance)
```
```uscita
balance -60
```
:::
:::cpp
```esempio vista="perche"
// Two withdrawals check the balance before either of them changes it: both are allowed and the account goes below zero.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The program begins here: main is the first function to run.
int main() {
    // The money in the account.
    int balance = 100;
    // The first request checks.
    bool first_allowed = balance >= 80;
    // The second one checks, before the other withdraws: it still finds 100.
    bool second_allowed = balance >= 80;
    // The first withdrawal.
    if (first_allowed) balance -= 80;
    // The second one, allowed with a check that is now old.
    if (second_allowed) balance -= 80;
    // The balance has become negative.
    std::cout << "balance " << balance << "\n";
}
```
```uscita
balance -60
```
:::
:::java
```esempio vista="perche"
// Two withdrawals check the balance before either of them changes it: both are allowed and the account goes below zero.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // The money in the account.
        int balance = 100;
        // The first request checks.
        boolean firstAllowed = balance >= 80;
        // The second one checks, before the other withdraws: it still finds 100.
        boolean secondAllowed = balance >= 80;
        // The first withdrawal.
        if (firstAllowed) balance -= 80;
        // The second one, allowed with a check that is now old.
        if (secondAllowed) balance -= 80;
        // The balance has become negative.
        System.out.println("balance " + balance);
    }
}
```
```uscita
balance -60
```
:::
:::assembly
```esempio vista="perche"
; Two withdrawals check the balance before either of them changes it: both are allowed and the account goes below zero.

; From here on there are the data, already written in memory at the start.
section .data
; The money in the account.
balance dq 100

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; The program begins here.
_start:
    ; The first request checks the balance…
    cmp qword [balance], 80
    ; … and remembers the outcome.
    setge al
    ; The second one checks, before the other withdraws: it still finds 100.
    cmp qword [balance], 80
    ; Remembers the outcome.
    setge cl
    ; Was the first one allowed?
    test al, al
    ; If it was not, jumps.
    jz second
    ; The first withdrawal.
    sub qword [balance], 80
; The turn of the second one.
second:
    ; Was it allowed?
    test cl, cl
    ; If it was not, jumps.
    jz finish
    ; The second withdrawal, allowed with a check that is now old.
    sub qword [balance], 80
; The end.
finish:
    ; The balance has become negative.
    mov rbx, [balance]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = -60
```
:::
:::arm
```esempio vista="perche"
// Two withdrawals check the balance before either of them changes it: both are allowed and the account goes below zero.

// From here on there are the data, already written in memory at the start.
.data
// The money in the account.
balance: .quad 100

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// The program begins here.
_start:
    // Its address.
    ldr x9, =balance
    // The first request reads the balance…
    ldr x0, [x9]
    // … checks it…
    cmp x0, #80
    // … and remembers the outcome.
    cset x1, ge
    // The second one reads before the other withdraws: it still finds 100.
    ldr x0, [x9]
    // Checks it.
    cmp x0, #80
    // Remembers the outcome.
    cset x2, ge
    // If the first one was not allowed jumps.
    cbz x1, 1f
    // Reads the balance again.
    ldr x0, [x9]
    // The first withdrawal.
    sub x0, x0, #80
    // Writes the new balance.
    str x0, [x9]
// If the second one was not allowed jumps.
1:  cbz x2, 2f
    // Reads the balance again.
    ldr x0, [x9]
    // The second withdrawal, allowed with a check that is now old.
    sub x0, x0, #80
    // Writes the new balance.
    str x0, [x9]
// The balance has become negative.
2:  ldr x19, [x9]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = -60
```
:::
Both checks were right, and the account ended up at −60. The remedy makes check and withdrawal a single thing: whoever arrives second finds the balance already updated.
:::r
```esempio vista="perche"
# Check and withdrawal are in the same operation: the second request finds the balance already updated.

# The money in the account.
balance <- 100
# The only way to withdraw.
withdraw <- function(amount) {
  # If the balance is not enough it refuses.
  if (balance < amount) return(FALSE)
  # <<- changes the outer balance; between check and withdrawal there is no room for anything else.
  balance <<- balance - amount
  # Withdrawal successful.
  TRUE
}
# The first one succeeds, the second is refused.
c(withdraw(80), withdraw(80))
# The balance is right.
balance
```
```uscita
[1]  TRUE FALSE
[1] 20
```
:::
:::python
```esempio vista="perche"
# Check and withdrawal are in the same operation: the second request finds the balance already updated.

# Lock is a lock: whoever closes it makes the others wait.
from threading import Lock

# The account gathers the balance and the operations allowed.
class Account:
    # Prepares a new account.
    def __init__(self, balance):
        # The money in the account.
        self.balance = balance
        # The lock of this account.
        self.turn = Lock()

    # The only way to withdraw.
    def withdraw(self, amount):
        # with closes the lock and opens it again at the end: check and withdrawal happen together.
        with self.turn:
            # Is the balance not enough?
            if self.balance < amount:
                # Refuses.
                return False
            # Withdraws.
            self.balance -= amount
            # Withdrawal successful.
            return True

# Creates the account.
account = Account(100)
# The first withdrawal succeeds, the second is refused.
print(account.withdraw(80), account.withdraw(80), account.balance)
```
```uscita
True False 20
```
:::
:::cpp
```esempio vista="perche"
// Check and withdrawal are in the same operation: the second request finds the balance already updated.

// Adds the tools to write on the screen and read from the keyboard.
#include <iostream>

// The account gathers the balance and the operations allowed.
class Account {
    // The balance cannot be touched from outside.
    int balance_;
public:
    // The constructor receives the initial balance.
    explicit Account(int balance) : balance_(balance) {}
    // The only way to withdraw. With several threads a lock would be needed too, std::lock_guard, as the first instruction.
    bool withdraw(int amount) {
        // If the balance is not enough it refuses.
        if (balance_ < amount) return false;
        // Withdraws.
        balance_ -= amount;
        // Withdrawal successful.
        return true;
    }
    // Allows the balance to be read without being changed.
    int balance() const { return balance_; }
};

// The program begins here: main is the first function to run.
int main() {
    // Creates the account.
    Account account(100);
    // Two requests for 80.
    bool before = account.withdraw(80), second = account.withdraw(80);
    // The first one succeeds, the second is refused.
    std::cout << std::boolalpha << before << " " << second << " " << account.balance() << "\n";
}
```
```uscita
true false 20
```
:::
:::java
```esempio vista="perche"
// Check and withdrawal are in the same operation: the second request finds the balance already updated.

// In Java all the code is inside a class: this one is called Main.
public class Main {
    // The account gathers the balance and the operations allowed.
    static class Account {
        // The balance cannot be touched from outside.
        private int balance;
        // The constructor receives the initial balance.
        Account(int balance) { this.balance = balance; }
        // synchronized lets one thread in at a time: check and withdrawal happen together.
        synchronized boolean withdraw(int amount) {
            // If the balance is not enough it refuses.
            if (balance < amount) return false;
            // Withdraws.
            balance -= amount;
            // Withdrawal successful.
            return true;
        }
        // Reading too waits until a withdrawal in progress is finished.
        synchronized int balance() { return balance; }
    }

    // The program begins here: main is the first method to run.
    public static void main(String[] args) {
        // Creates the account.
        Account account = new Account(100);
        // The first withdrawal succeeds, the second is refused.
        System.out.println(account.withdraw(80) + " " + account.withdraw(80) + " " + account.balance());
    }
}
```
```uscita
true false 20
```
:::
:::assembly
```esempio vista="perche"
; Check and withdrawal are in the same operation: the second request finds the balance already updated.

; From here on there are the data, already written in memory at the start.
section .data
; The money in the account.
balance dq 100

; From here on there are the instructions of the program.
section .text
; Makes the starting point visible to the system.
global _start

; withdraw: 1 if the balance was enough. With several cores the write would use lock cmpxchg.
withdraw:
    ; Reads the balance.
    mov rcx, [balance]
    ; The answer starts from 0, refused.
    mov rax, 0
    ; Compares the balance with the request.
    cmp rcx, rdi
    ; If it is not enough the refusal stays.
    jl .done
    ; Withdraws.
    sub rcx, rdi
    ; Writes the new balance.
    mov [balance], rcx
    ; 1 means successful.
    mov rax, 1
; The exit point.
.done:
    ; Goes back to the caller.
    ret

; The program begins here.
_start:
    ; The first request.
    mov rdi, 80
    ; Calls the function.
    call withdraw
    ; Successful: 1.
    mov rbx, rax
    ; The second request.
    mov rdi, 80
    ; Calls the function.
    call withdraw
    ; Refused: 0.
    mov r12, rax
    ; The balance is right.
    mov r13, [balance]

    ; Prepares system request number 60: ending the program.
    mov rax, 60
    ; The code 0 says that everything went well.
    mov rdi, 0
    ; Asks the system to carry it out: here the program ends.
    syscall
```
```registri
rbx = 1
r12 = 0
r13 = 20
```
:::
:::arm
```esempio vista="perche"
// Check and withdrawal are in the same operation: the second request finds the balance already updated.

// From here on there are the data, already written in memory at the start.
.data
// The money in the account.
balance: .quad 100

// From here on there are the instructions of the program.
.text
// Makes the starting point visible to the system.
.global _start

// withdraw: 1 if the balance was enough. With several cores ldxr and stxr would be used.
withdraw:
    // The address of the balance.
    ldr x9, =balance
    // Reads the balance.
    ldr x1, [x9]
    // Takes away the request and updates the flags.
    subs x1, x1, x0
    // If the result is negative the balance is not enough.
    b.lt 1f
    // Writes the new balance.
    str x1, [x9]
    // 1 means successful.
    mov x0, #1
    // Goes back to the caller.
    ret
// The case of the refusal: the balance has not been touched.
1:  mov x0, #0
    // Goes back to the caller.
    ret

// The program begins here.
_start:
    // The first request.
    mov x0, #80
    // Calls the function.
    bl withdraw
    // Successful: 1.
    mov x19, x0
    // The second request.
    mov x0, #80
    // Calls the function.
    bl withdraw
    // Refused: 0.
    mov x20, x0
    // The address of the balance.
    ldr x9, =balance
    // The balance is right.
    ldr x21, [x9]

    // The code 0 says that everything went well.
    mov x0, #0
    // Prepares system request number 93: ending the program.
    mov x8, #93
    // Asks the system to carry it out: here the program ends.
    svc #0
```
```registri
x19 = 1
x20 = 0
x21 = 20
```
:::
## Other dangerous intervals

**A file that changes.** A program verifies that it can write a file, then opens it. In between, someone can replace it with a link to a file of the system. Open the file at once and check what was obtained, or try the operation and handle the error.

**Memory already given back.** A block of the heap is freed, but a pointer still points to it. The manager assigns the same block to another use; when the old pointer is used, it reads or changes data that belong to someone else. It is one of the most exploited defects in programs written in C and C++.
:::cpp
The remedy is to entrust ownership to a single object: `std::unique_ptr` frees the block once and nobody else can do it. The laboratory stops the program if a pointer to a freed block is used.
:::
:::python r java
In this language the case does not arise: memory becomes free again only when no name points to it any longer. It remains possible in the libraries written in C on which the program relies.
:::
:::assembly arm
In assembly there is no protection: whoever frees a block has to know that nobody will use it again.
:::
**A permission withdrawn.** A system checks the permissions at the moment of access and never again: whoever has lost them goes on working until they log out. The permission has to be verified at every important operation, on the side of the service.
