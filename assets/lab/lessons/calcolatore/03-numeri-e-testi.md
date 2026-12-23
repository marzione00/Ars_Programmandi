---
titolo: Numeri e testi in bit
obiettivo: Leggere come stanno in memoria interi, numeri con la virgola e caratteri.
---
Un circuito distingue bene due soli stati, per esempio tensione alta e tensione bassa. Con essi si scrivono le cifre 0 e 1, i bit. Otto bit formano un byte, che può assumere 256 configurazioni diverse. Numeri, lettere, colori e suoni sono convenzioni che assegnano un significato a queste configurazioni.

## Gli interi

In base dieci la cifra 2 di 205 vale duecento perché occupa il terzo posto. In base due vale la stessa regola, con le potenze di 2 al posto di quelle di 10: 1011 significa 8 + 0 + 2 + 1, cioè 11. La scrittura esadecimale, in base sedici, riassume quattro bit in una cifra da 0 a F, quindi un byte in due cifre.

Per i numeri negativi si usa il complemento a due: il primo bit pesa in negativo e gli altri in positivo. Con otto bit, 11111111 vale −128 + 127, cioè −1. La somma funziona così con gli stessi circuiti per tutti i segni.

:::python
```esempio vista=bit
a = 5
b = -300
c = 2 ** 70
print(a + b, c)
```
```uscita
-295 1180591620717411303424
```

La vista **Bit** segue il valore appena modificato; dal menu se ne può scegliere un altro. In Python un `int` occupa tutto lo spazio che gli serve, quindi un risultato grande resta esatto. Il prezzo è un calcolo più lento, eseguito a pezzi di 30 bit.
:::
:::cpp
```esempio vista=bit
#include <iostream>

int main() {
    int a = 5;
    int b = -300;
    unsigned char c = 250;
    c = c + 10;
    std::cout << a + b << " " << static_cast<int>(c) << "\n";
    return 0;
}
```
```uscita
-295 4
```

La vista **Bit** segue il valore appena modificato; dal menu se ne può scegliere un altro. Un `unsigned char` ha otto bit e arriva a 255: il risultato 260 richiederebbe nove bit, il nono si perde e resta 4. Con i tipi senza segno questo comportamento è stabilito dallo standard; con un `int` il superamento del limite è un errore del programma.
:::
:::java
```esempio vista=bit
public class Main {
    public static void main(String[] args) {
        int a = 5;
        int b = -300;
        int massimo = 2147483647;
        int oltre = massimo + 1;
        System.out.println((a + b) + " " + oltre);
    }
}
```
```uscita
-295 -2147483648
```

La vista **Bit** segue il valore appena modificato; dal menu se ne può scegliere un altro. Un `int` ha 32 bit. Sommando 1 al valore più grande il riporto arriva al primo bit, quello che pesa in negativo, e il risultato diventa il numero più piccolo. Java prosegue senza avvisare: quando i valori possono essere grandi si usa `long`, con 64 bit, oppure `Math.addExact`, che segnala l’errore.
:::
:::r
```esempio vista=bit
a <- 5L
b <- -300L
massimo <- .Machine$integer.max
oltre <- suppressWarnings(massimo + 1L)
print(c(a + b, oltre))
```
```uscita
[1] -295   NA
```

La vista **Bit** segue il valore appena modificato; dal menu se ne può scegliere un altro. In R un intero si scrive con la `L`, ha 32 bit e arriva a 2147483647. Oltre questo limite R restituisce `NA` con un avviso. Un numero scritto senza `L` è invece `numeric`, cioè un numero con la virgola a 64 bit, esatto per gli interi fino a circa nove milioni di miliardi.
:::
:::assembly
```esempio vista=bit
section .text
global _start

_start:
    mov rbx, 5
    mov r12, -300
    add r12, rbx
    mov r13, 250
    add r13b, 10        ; otto bit: 260 non entra

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
r12 = -295
r13 = 4
```

La vista **Bit** segue il registro appena modificato; dal menu se ne può scegliere un altro. Gli stessi bit si leggono con segno o senza: la vista mostra entrambe le letture. In `r13b`, che ha otto bit, il risultato 260 non entra: il nono bit finisce nel flag CF e resta 4.
:::
:::arm
```esempio vista=bit
.text
.global _start

_start:
    mov x1, #5
    mov x19, #-300
    add x19, x19, x1
    ldr w20, =4000000000
    adds w20, w20, w20          // 32 bit: 8 miliardi non entrano
    cset x21, cs                // il riporto, dal flag C

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = -295
x20 = 3705032704
x21 = 1
```

La vista **Bit** segue il registro appena modificato; dal menu se ne può scegliere un altro. Gli stessi bit si leggono con segno o senza: la vista mostra entrambe le letture. In `w20`, che ha 32 bit, il risultato 8 000 000 000 non entra: il trentatreesimo bit finisce nel flag C e nel registro resta il numero diminuito di $2^{32}$.
:::

## I numeri con la virgola

I numeri con la virgola si scrivono come in notazione scientifica, con la base 2: un segno, una mantissa e un esponente. Il formato più usato, stabilito dallo standard IEEE 754, occupa 64 bit: uno per il segno, undici per l’esponente, 52 per la mantissa. La prima cifra della mantissa vale quasi sempre 1, quindi non viene scritta: le cifre significative sono 53.

Un numero come 0,1 in base due è periodico, come 1/3 in base dieci, quindi viene arrotondato alla cifra più vicina. L’errore è minuscolo, meno di una parte su un milione di miliardi, però può comparire nei confronti.

:::python
```esempio vista=bit
x = 0.1
y = x + 0.2
print(y, y == 0.3)
print(abs(y - 0.3) < 1e-9)
```
```uscita
0.30000000000000004 False
True
```
:::
:::cpp
```esempio vista=bit
#include <cmath>
#include <iostream>

int main() {
    double x = 0.1;
    double y = x + 0.2;
    std::cout << std::boolalpha << (y == 0.3) << "\n";
    std::cout << (std::abs(y - 0.3) < 1e-9) << "\n";
    return 0;
}
```
```uscita
false
true
```
:::
:::java
```esempio vista=bit
public class Main {
    public static void main(String[] args) {
        double x = 0.1;
        double y = x + 0.2;
        System.out.println(y + " " + (y == 0.3));
        System.out.println(Math.abs(y - 0.3) < 1e-9);
    }
}
```
```uscita
0.30000000000000004 false
true
```
:::
:::r
```esempio vista=bit
x <- 0.1
y <- x + 0.2
print(y == 0.3)
print(isTRUE(all.equal(y, 0.3)))
```
```uscita
[1] FALSE
[1] TRUE
```

R stampa sette cifre significative, quindi `print(y)` mostra 0.3 e nasconde la differenza.
:::
:::assembly
I numeri con la virgola hanno registri propri, da `xmm0` a `xmm15`, e istruzioni proprie, come `movsd` e `addsd`. `ucomisd` confronta due numeri e `movq` copia i 64 bit così come sono in un registro ordinario.

```esempio vista=bit
section .data
x dq 0.1
y dq 0.2
z dq 0.3

section .text
global _start

_start:
    movsd xmm0, [x]
    addsd xmm0, [y]     ; 0,30000000000000004
    mov rbx, 0
    ucomisd xmm0, [z]
    sete bl             ; 1 se fossero uguali
    movq r12, xmm0      ; gli stessi 64 bit, letti come intero

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 0
r12 = 4599075939470750516
```

Per questo motivo due numeri con la virgola si confrontano ammettendo una piccola differenza. Quando bastano pochi decimali si può lavorare con interi, scegliendo un’unità più piccola: 12,10 euro diventano 1210 centesimi.

```esempio vista=bit
section .text
global _start

_start:
    mov rax, 1210       ; 12,10 euro in centesimi
    add rax, 2490       ; 24,90 euro
    mov rcx, 100
    cqo
    idiv rcx
    mov rbx, rax        ; euro
    mov r12, rdx        ; centesimi

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 37
r12 = 0
```
:::
:::arm
I numeri con la virgola hanno registri propri, da `d0` a `d31`, e istruzioni proprie, come `fadd`. `fcmp` confronta due numeri e `fmov` copia i 64 bit così come sono in un registro ordinario.

```esempio vista=bit
.data
x: .double 0.1
y: .double 0.2
z: .double 0.3

.text
.global _start

_start:
    ldr x9, =x
    ldr d0, [x9]                // 0,1
    ldr d1, [x9, #8]            // 0,2
    ldr d2, [x9, #16]           // 0,3
    fadd d0, d0, d1             // 0,30000000000000004
    fcmp d0, d2
    cset x19, eq                // 1 se fossero uguali
    fmov x20, d0                // gli stessi 64 bit, letti come intero

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 0
x20 = 4599075939470750516
```

Per questo motivo due numeri con la virgola si confrontano ammettendo una piccola differenza. Quando bastano pochi decimali si può lavorare con interi, scegliendo un’unità più piccola: 12,10 euro diventano 1210 centesimi.

```esempio vista=bit
.text
.global _start

_start:
    mov x0, #1210               // 12,10 euro in centesimi
    mov x1, #2490               // 24,90 euro
    add x0, x0, x1
    mov x2, #100
    udiv x19, x0, x2            // euro
    msub x20, x19, x2, x0       // centesimi

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 37
x20 = 0
```
:::

:::python cpp java r
Per questo motivo due numeri con la virgola si confrontano ammettendo una piccola differenza. Gli importi di denaro si conservano di solito in centesimi, come interi.
:::

## I testi

Un testo è una sequenza di numeri, uno per carattere. La tabella Unicode assegna un numero a ogni carattere delle lingue scritte: 65 ad A, 224 ad à, 8364 a €. La codifica UTF-8 stabilisce come scrivere quel numero in byte: uno per le lettere inglesi, due per le lettere accentate e per alfabeti come il greco, il cirillico e l’arabo, tre o quattro per gli altri segni.

:::python
```esempio vista=bit
nome = "Città"
print(len(nome), len(nome.encode()))
```
```uscita
5 6
```
:::
:::cpp
```esempio vista=bit
#include <iostream>
#include <string>

int main() {
    std::string nome = "Città";
    std::cout << nome.size() << "\n";
    return 0;
}
```
```uscita
6
```

Per C++ una `std::string` è una sequenza di byte: `size` ne conta sei, anche se i caratteri sono cinque.
:::
:::java
```esempio vista=bit
import java.nio.charset.StandardCharsets;

public class Main {
    public static void main(String[] args) {
        String nome = "Città";
        int byteUtf8 = nome.getBytes(StandardCharsets.UTF_8).length;
        System.out.println(nome.length() + " " + byteUtf8);
    }
}
```
```uscita
5 6
```
:::
:::r
```esempio vista=bit
nome <- "Città"
print(c(nchar(nome), nchar(nome, type = "bytes")))
```
```uscita
[1] 5 6
```
:::
:::assembly
```esempio vista=bit
section .data
    nome db "Città"
    lunghezza equ $ - nome

section .text
global _start

_start:
    mov rbx, lunghezza
    movzx r12, byte [nome]          ; C
    movzx r13, byte [nome + 4]      ; primo byte di à
    movzx r14, byte [nome + 5]      ; secondo byte di à

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 6
r12 = 67
r13 = 0xC3
r14 = 0xA0
```
:::
:::arm
```esempio vista=bit
.data
nome:   .ascii "Città"
        lunghezza = . - nome

.text
.global _start

_start:
    mov x19, #lunghezza
    ldr x1, =nome
    ldrb w20, [x1]              // C
    ldrb w21, [x1, #4]          // primo byte di à
    ldrb w22, [x1, #5]          // secondo byte di à

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 6
x20 = 67
x21 = 0xC3
x22 = 0xA0
```
:::

Quando un testo mostra «CittÃ » al posto di «Città», i byte sono corretti: chi li legge ha usato una convenzione diversa da quella di chi li ha scritti.
