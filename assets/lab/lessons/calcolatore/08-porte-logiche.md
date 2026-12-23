---
titolo: Dalle porte logiche alla ALU
obiettivo: Costruire una somma con i circuiti elementari e capire che cosa scandisce il clock.
---
Un processore contiene miliardi di transistor, interruttori comandati da una tensione. Pochi transistor collegati fra loro formano una porta logica, un circuito che riceve uno o due bit e ne restituisce uno. Tutto il resto, dalla somma alla memoria, si costruisce con queste porte.

| Ingressi | AND | OR | XOR | NAND |
|---|---|---|---|---|
| 0, 0 | 0 | 0 | 0 | 1 |
| 0, 1 | 0 | 1 | 1 | 1 |
| 1, 0 | 0 | 1 | 1 | 1 |
| 1, 1 | 1 | 1 | 0 | 0 |

La porta NOT inverte il suo unico ingresso. Con la sola NAND si ottengono tutte le altre, e lo stesso vale per la NOR, cioè un OR invertito: il calcolatore di bordo delle missioni Apollo fu costruito quasi per intero con porte NOR.

## Sommare due cifre binarie

La somma di due bit produce una cifra e un riporto. La cifra vale 1 quando i bit sono diversi, cioè è il loro XOR; il riporto vale 1 quando sono entrambi 1, cioè è il loro AND. Per sommare numeri di più cifre ogni posizione riceve anche il riporto della precedente: il circuito che combina i tre ingressi si chiama sommatore completo.

Il programma ripete il sommatore completo otto volte, una per bit, usando soltanto le operazioni che corrispondono alle porte.
:::r
```esempio vista="perche"
a <- 77L
b <- 55L
riporto <- 0L
somma <- 0L
for (k in 0:7) {
  x <- bitwAnd(bitwShiftR(a, k), 1L)
  y <- bitwAnd(bitwShiftR(b, k), 1L)
  cifra <- bitwXor(bitwXor(x, y), riporto)
  riporto <- bitwOr(bitwAnd(x, y), bitwAnd(riporto, bitwXor(x, y)))
  somma <- somma + bitwShiftL(cifra, k)
}
c(somma = somma, riporto = riporto)
```
```uscita
  somma riporto 
    132       0
```
:::
:::python
```esempio vista="bit"
a, b = 77, 55
riporto = somma = 0
for k in range(8):
    x, y = a >> k & 1, b >> k & 1
    cifra = x ^ y ^ riporto
    riporto = x & y | riporto & (x ^ y)
    somma |= cifra << k
print(somma, "riporto", riporto)
```
```uscita
132 riporto 0
```
:::
:::cpp
```esempio vista="bit"
#include <iostream>

int main() {
    int a = 77, b = 55, riporto = 0, somma = 0;
    for (int k = 0; k < 8; ++k) {
        int x = a >> k & 1, y = b >> k & 1;
        int cifra = x ^ y ^ riporto;
        riporto = (x & y) | (riporto & (x ^ y));
        somma |= cifra << k;
    }
    std::cout << somma << " riporto " << riporto << "\n";
}
```
```uscita
132 riporto 0
```
:::
:::java
```esempio vista="bit"
public class Main {
    public static void main(String[] args) {
        int a = 77, b = 55, riporto = 0, somma = 0;
        for (int k = 0; k < 8; k++) {
            int x = a >> k & 1, y = b >> k & 1;
            int cifra = x ^ y ^ riporto;
            riporto = x & y | riporto & (x ^ y);
            somma |= cifra << k;
        }
        System.out.println(somma + " riporto " + riporto);
    }
}
```
```uscita
132 riporto 0
```
:::
:::assembly
```esempio vista="bit"
section .text
global _start

_start:
    mov rdi, 77
    mov rsi, 55
    mov rbx, 0                  ; somma
    mov r12, 0                  ; riporto
    mov rcx, 0                  ; posizione
giro:
    mov rax, rdi
    shr rax, cl
    and rax, 1                  ; bit del primo numero
    mov rdx, rsi
    shr rdx, cl
    and rdx, 1                  ; bit del secondo
    mov r8, rax
    xor r8, rdx                 ; diversi?
    mov r9, r8
    xor r9, r12                 ; cifra della somma
    and r12, r8
    and rax, rdx
    or r12, rax                 ; nuovo riporto
    shl r9, cl
    or rbx, r9
    inc rcx
    cmp rcx, 8
    jl giro

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 132
r12 = 0
```
:::
:::arm
```esempio vista="bit"
.text
.global _start

_start:
    mov x0, #77
    mov x1, #55
    mov x19, #0                 // somma
    mov x20, #0                 // riporto
    mov x2, #0                  // posizione
1:  lsr x3, x0, x2
    and x3, x3, #1              // bit del primo numero
    lsr x4, x1, x2
    and x4, x4, #1              // bit del secondo
    eor x5, x3, x4              // diversi?
    eor x6, x5, x20             // cifra della somma
    and x20, x20, x5
    and x3, x3, x4
    orr x20, x20, x3            // nuovo riporto
    lsl x6, x6, x2
    orr x19, x19, x6
    add x2, x2, #1
    cmp x2, #8
    b.lt 1b

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 132
x20 = 0
```
:::
Nel circuito i sommatori esistono tutti insieme, uno accanto all’altro, e il riporto passa da ciascuno al seguente. L’attesa del riporto è il limite di velocità di questa costruzione. I processori ne usano versioni più elaborate, che calcolano i riporti di più posizioni in anticipo, e completano una somma a 64 bit in un solo ciclo.

## Un circuito che sceglie

L’unità aritmetica e logica, ALU, contiene un circuito per ogni operazione. Tutti calcolano nello stesso momento; un selettore, chiamato multiplexer, lascia passare un solo risultato, secondo i bit dell’istruzione. Anche la sottrazione usa il sommatore: si invertono i bit del secondo numero e si mette a 1 il riporto iniziale, cioè si somma il complemento a due.

## Ricordare un bit

Le porte viste finora dimenticano: tolti gli ingressi, l’uscita cambia. Collegando l’uscita di due porte all’ingresso dell’altra si ottiene un circuito con due stati stabili, il latch, che conserva un bit finché riceve corrente. Due latch in fila formano un flip-flop, che accetta un nuovo valore soltanto a un preciso segnale. Un registro è una fila di 64 flip-flop. La cache usa una cella simile, di sei transistor; la RAM ne usa una con un solo transistor e un condensatore, più piccola ed economica, che perde la carica e va riscritta più volte al secondo.

## Il clock

Un segnale che oscilla a intervalli regolari dice a tutti i registri quando accettare il nuovo valore. Fra un battito e il successivo i segnali devono attraversare le porte e stabilizzarsi. A 4 GHz il tempo disponibile è un quarto di miliardesimo di secondo: in quell’intervallo la luce percorre circa sette centimetri. Aumentare la frequenza oltre questi valori richiede più tensione e produce più calore, e da circa vent’anni i progettisti cercano velocità soprattutto facendo lavorare più unità insieme.
