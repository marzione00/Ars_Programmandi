---
titolo: Password e impronte
obiettivo: Conservare una password senza conoscerla e confrontarla senza rivelarla.
---
Un servizio deve riconoscere la password di un utente e non dovrebbe mai possederla: se l’archivio viene rubato, le password in chiaro aprono anche gli altri siti in cui la stessa persona le ha usate. La soluzione si basa su una funzione che si calcola in un solo verso.

## Una funzione a senso unico

Una funzione hash trasforma un testo di qualunque lunghezza in un numero di lunghezza fissa, l’impronta. Lo stesso testo dà sempre la stessa impronta, un testo appena diverso ne dà una del tutto diversa. Il servizio conserva l’impronta e, a ogni accesso, calcola quella della password ricevuta e confronta.

Il programma mostra il comportamento con FNV, una funzione hash breve, adatta alle tabelle e del tutto inadatta alla sicurezza: è facile costruire testi con l’impronta voluta.
:::r
```esempio vista="perche"
fnv <- function(testo) {
  h <- 2166136261
  for (byte in as.integer(charToRaw(testo))) {
    basso <- bitwXor(as.integer(h %% 65536), byte)
    h <- h - h %% 65536 + basso
    h <- ((h %% 65536) * 16777619 + (h %/% 65536 * 16777619) %% 65536 * 65536) %% 2^32
  }
  sprintf("%04X%04X", as.integer(h %/% 65536), as.integer(h %% 65536))
}
fnv("gatto")
fnv("gatta")
```
```uscita
[1] "B7BC03CE"
[1] "B1BBFA5C"
```
:::
:::python
```esempio vista="bit"
def fnv(testo):
    h = 2166136261
    for byte in testo.encode():
        h = (h ^ byte) * 16777619 % 2**32
    return f"{h:08X}"

print("gatto", fnv("gatto"))
print("gatta", fnv("gatta"))
```
```uscita
gatto B7BC03CE
gatta B1BBFA5C
```
:::
:::cpp
```esempio vista="bit"
#include <iostream>
#include <iomanip>
#include <string>
#include <algorithm>
#include <cstdint>

std::uint32_t fnv(const std::string& testo) {
    std::uint32_t h = 2166136261u;
    for (unsigned char byte : testo) h = (h ^ byte) * 16777619u;
    return h;
}

int main() {
    for (std::string testo : {"gatto", "gatta"})
        std::cout << testo << " " << std::hex << std::uppercase << std::setfill('0') << std::setw(8) << fnv(testo) << "\n";
}
```
```uscita
gatto B7BC03CE
gatta B1BBFA5C
```
:::
:::java
```esempio vista="bit"
public class Main {
    static int fnv(String testo) {
        int h = (int) 2166136261L;
        for (int i = 0; i < testo.length(); i++) h = (h ^ testo.charAt(i)) * 16777619;
        return h;
    }

    public static void main(String[] args) {
        for (String testo : new String[] {"gatto", "gatta"})
            System.out.println(testo + " " + String.format("%08X", fnv(testo)));
    }
}
```
```uscita
gatto B7BC03CE
gatta B1BBFA5C
```
:::
:::assembly
```esempio vista="bit"
section .data
uno db "gatto", 0
due db "gatta", 0

section .text
global _start

; fnv: impronta a 32 bit del testo che comincia a rdi
fnv:
    mov eax, 2166136261
.giro:
    movzx ecx, byte [rdi]
    inc rdi
    test ecx, ecx
    jz .fine
    xor eax, ecx
    imul eax, eax, 16777619
    jmp .giro
.fine:
    ret

_start:
    mov rdi, uno
    call fnv
    mov rbx, rax
    mov rdi, due
    call fnv
    mov r12, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 3082552270
r12 = 2981886556
```
:::
:::arm
```esempio vista="bit"
.data
uno: .asciz "gatto"
due: .asciz "gatta"

.text
.global _start

// fnv: impronta a 32 bit del testo che comincia a x0
fnv:
    ldr w1, =2166136261
    ldr w2, =16777619
1:  ldrb w3, [x0], #1
    cbz w3, 2f
    eor w1, w1, w3
    mul w1, w1, w2
    b 1b
2:  mov w0, w1
    ret

_start:
    ldr x0, =uno
    bl fnv
    mov w19, w0
    ldr x0, =due
    bl fnv
    mov w20, w0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 3082552270
x20 = 2981886556
```
:::
## Il sale e la lentezza

Chi ruba un archivio di impronte può calcolare quelle delle password più comuni e cercare le corrispondenze. Due accorgimenti rendono il lavoro molto più lungo.

Il **sale** è un valore casuale, diverso per ogni utente, unito alla password prima del calcolo e conservato accanto all’impronta. Due persone con la stessa password hanno impronte diverse, e un elenco preparato in anticipo non serve più: bisogna ricominciare per ciascun utente.

La **lentezza** è voluta. Le funzioni per le password, come Argon2, scrypt, bcrypt e PBKDF2, ripetono il calcolo migliaia di volte e alcune occupano anche molta memoria. Per chi accede un decimo di secondo in più passa inosservato, per chi deve provare un miliardo di password diventano anni.

Non si scrive mai una propria funzione per le password: si usa una di queste, dalla libreria del linguaggio o da una libreria conosciuta.

## Confrontare senza fretta

Un confronto ordinario si ferma alla prima differenza. Misurando il tempo di molte risposte si può capire quanti caratteri iniziali erano giusti, e indovinare un codice un carattere alla volta. Il confronto a tempo costante esamina sempre tutto e accumula le differenze.
:::r
```esempio vista="lavoro"
uguali <- function(a, b) {
  a <- as.integer(charToRaw(a))
  b <- as.integer(charToRaw(b))
  if (length(a) != length(b)) return(FALSE)
  differenze <- 0L
  for (i in seq_along(a)) differenze <- bitwOr(differenze, bitwXor(a[i], b[i]))
  differenze == 0L
}
c(uguali("a1b2c3", "a1b2c3"), uguali("a1b2c3", "x1b2c3"), uguali("a1b2c3", "a1b2cX"))
```
```uscita
[1]  TRUE FALSE FALSE
```
:::
:::python
```esempio vista="lavoro"
def uguali(a, b):
    if len(a) != len(b):
        return False
    differenze = 0
    for x, y in zip(a.encode(), b.encode()):
        differenze |= x ^ y
    return differenze == 0

print(uguali("a1b2c3", "a1b2c3"), uguali("a1b2c3", "x1b2c3"), uguali("a1b2c3", "a1b2cX"))
```
```uscita
True False False
```
:::
:::cpp
```esempio vista="lavoro"
#include <iostream>
#include <string>

bool uguali(const std::string& a, const std::string& b) {
    if (a.size() != b.size()) return false;
    int differenze = 0;
    for (std::size_t i = 0; i < a.size(); ++i) differenze |= a[i] ^ b[i];
    return differenze == 0;
}

int main() {
    std::cout << std::boolalpha << uguali("a1b2c3", "a1b2c3") << " " << uguali("a1b2c3", "x1b2c3") << " " << uguali("a1b2c3", "a1b2cX") << "\n";
}
```
```uscita
true false false
```
:::
:::java
```esempio vista="lavoro"
public class Main {
    static boolean uguali(String a, String b) {
        if (a.length() != b.length()) return false;
        int differenze = 0;
        for (int i = 0; i < a.length(); i++) differenze |= a.charAt(i) ^ b.charAt(i);
        return differenze == 0;
    }

    public static void main(String[] args) {
        System.out.println(uguali("a1b2c3", "a1b2c3") + " " + uguali("a1b2c3", "x1b2c3") + " " + uguali("a1b2c3", "a1b2cX"));
    }
}
```
```uscita
true false false
```
:::
:::assembly
```esempio vista="lavoro"
section .data
giusto db "a1b2c3"
prova db "x1b2c3"

section .text
global _start

; uguali: 1 se i sei byte a rdi e rsi coincidono; compie sempre sei giri
uguali:
    mov rax, 0
    mov rcx, 0
.giro:
    mov dl, [rdi + rcx]
    xor dl, [rsi + rcx]
    or al, dl
    inc rcx
    cmp rcx, 6
    jl .giro
    test al, al
    setz al
    movzx rax, al
    ret

_start:
    mov rdi, giusto
    mov rsi, giusto
    call uguali
    mov rbx, rax
    mov rdi, giusto
    mov rsi, prova              ; la differenza è nel primo carattere
    call uguali
    mov r12, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 1
r12 = 0
```
:::
:::arm
```esempio vista="lavoro"
.data
giusto: .ascii "a1b2c3"
prova: .ascii "x1b2c3"

.text
.global _start

// uguali: 1 se i sei byte a x0 e x1 coincidono; compie sempre sei giri
uguali:
    mov x2, #6
    mov w3, #0
1:  ldrb w4, [x0], #1
    ldrb w5, [x1], #1
    eor w4, w4, w5
    orr w3, w3, w4
    subs x2, x2, #1
    b.ne 1b
    cmp w3, #0
    cset x0, eq
    ret

_start:
    ldr x0, =giusto
    ldr x1, =giusto
    bl uguali
    mov x19, x0
    ldr x0, =giusto
    ldr x1, =prova              // la differenza è nel primo carattere
    bl uguali
    mov x20, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 1
x20 = 0
```
:::
La vista **Lavoro** conferma che il numero dei passaggi è lo stesso ovunque si trovi la differenza.

## Fuori dal codice

Una password robusta è lunga, più che complicata, e diversa per ogni servizio: un gestore di password le ricorda al posto nostro. Un secondo fattore, come un codice generato dal telefono o una chiave fisica, protegge anche quando la password è stata scoperta. Nel codice, infine, non si scrivono mai segreti: finirebbero nella cronologia del progetto, dove restano anche dopo averli cancellati.
