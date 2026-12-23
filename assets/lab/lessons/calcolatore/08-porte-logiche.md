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
# Somma due numeri di otto bit come fa un circuito: una colonna alla volta, con porte logiche e riporto.

# Il primo numero, in base due 01001101.
a <- 77L
# Il secondo, 00110111.
b <- 55L
# Il riporto parte da zero.
riporto <- 0L
# Il risultato, da comporre un bit alla volta.
somma <- 0L
# Le otto colonne, da destra.
for (k in 0:7) {
  # Prende il bit k del primo numero.
  x <- bitwAnd(bitwShiftR(a, k), 1L)
  # Prende il bit k del secondo.
  y <- bitwAnd(bitwShiftR(b, k), 1L)
  # La cifra della somma: XOR vale 1 quando i bit a 1 sono in numero dispari.
  cifra <- bitwXor(bitwXor(x, y), riporto)
  # Il nuovo riporto: 1 quando almeno due dei tre bit valgono 1.
  riporto <- bitwOr(bitwAnd(x, y), bitwAnd(riporto, bitwXor(x, y)))
  # Mette la cifra al suo posto nel risultato.
  somma <- somma + bitwShiftL(cifra, k)
}
# Mostra la somma e l’ultimo riporto.
c(somma = somma, riporto = riporto)
```
```uscita
  somma riporto 
    132       0
```
:::
:::python
```esempio vista="bit"
# Somma due numeri di otto bit come fa un circuito: una colonna alla volta, con porte logiche e riporto.

# I due numeri, in base due 01001101 e 00110111.
a, b = 77, 55
# Riporto e somma partono da zero.
riporto = somma = 0
# Le otto colonne, da destra.
for k in range(8):
    # >> sposta il bit k all’ultimo posto, & 1 lo isola.
    x, y = a >> k & 1, b >> k & 1
    # La cifra della somma: XOR vale 1 quando i bit a 1 sono in numero dispari.
    cifra = x ^ y ^ riporto
    # Il nuovo riporto: 1 quando almeno due dei tre bit valgono 1.
    riporto = x & y | riporto & (x ^ y)
    # Mette la cifra al suo posto nel risultato.
    somma |= cifra << k
# Scrive la somma e l’ultimo riporto.
print(somma, "riporto", riporto)
```
```uscita
132 riporto 0
```
:::
:::cpp
```esempio vista="bit"
// Somma due numeri di otto bit come fa un circuito: una colonna alla volta, con porte logiche e riporto.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // I due numeri, in base due 01001101 e 00110111; riporto e somma partono da zero.
    int a = 77, b = 55, riporto = 0, somma = 0;
    // Le otto colonne, da destra.
    for (int k = 0; k < 8; ++k) {
        // >> sposta il bit k all’ultimo posto, & 1 lo isola.
        int x = a >> k & 1, y = b >> k & 1;
        // La cifra della somma: XOR vale 1 quando i bit a 1 sono in numero dispari.
        int cifra = x ^ y ^ riporto;
        // Il nuovo riporto: 1 quando almeno due dei tre bit valgono 1.
        riporto = (x & y) | (riporto & (x ^ y));
        // Mette la cifra al suo posto nel risultato.
        somma |= cifra << k;
    }
    // Scrive la somma e l’ultimo riporto.
    std::cout << somma << " riporto " << riporto << "\n";
}
```
```uscita
132 riporto 0
```
:::
:::java
```esempio vista="bit"
// Somma due numeri di otto bit come fa un circuito: una colonna alla volta, con porte logiche e riporto.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // I due numeri, in base due 01001101 e 00110111; riporto e somma partono da zero.
        int a = 77, b = 55, riporto = 0, somma = 0;
        // Le otto colonne, da destra.
        for (int k = 0; k < 8; k++) {
            // >> sposta il bit k all’ultimo posto, & 1 lo isola.
            int x = a >> k & 1, y = b >> k & 1;
            // La cifra della somma: XOR vale 1 quando i bit a 1 sono in numero dispari.
            int cifra = x ^ y ^ riporto;
            // Il nuovo riporto: 1 quando almeno due dei tre bit valgono 1.
            riporto = x & y | riporto & (x ^ y);
            // Mette la cifra al suo posto nel risultato.
            somma |= cifra << k;
        }
        // Scrive la somma e l’ultimo riporto.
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
; Somma due numeri di otto bit come fa un circuito: una colonna alla volta, con porte logiche e riporto.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il primo numero, in base due 01001101.
    mov rdi, 77
    ; Il secondo, 00110111.
    mov rsi, 55
    ; La somma, da comporre un bit alla volta.
    mov rbx, 0
    ; Il riporto.
    mov r12, 0
    ; La colonna, da destra.
    mov rcx, 0
; L’inizio del ciclo.
giro:
    ; Copia il primo numero…
    mov rax, rdi
    ; … porta all’ultimo posto il bit della colonna…
    shr rax, cl
    ; … e lo isola.
    and rax, 1
    ; Lo stesso per il secondo numero.
    mov rdx, rsi
    ; Sposta il bit della colonna.
    shr rdx, cl
    ; Lo isola.
    and rdx, 1
    ; Copia il primo bit.
    mov r8, rax
    ; XOR dà 1 se i due bit sono diversi.
    xor r8, rdx
    ; Copia questo risultato.
    mov r9, r8
    ; XOR con il riporto: ecco la cifra della somma.
    xor r9, r12
    ; AND fra il riporto e «diversi»: un modo di avere il riporto.
    and r12, r8
    ; AND fra i due bit: l’altro modo.
    and rax, rdx
    ; OR riunisce i due modi: è il nuovo riporto.
    or r12, rax
    ; Porta la cifra al suo posto.
    shl r9, cl
    ; La aggiunge alla somma.
    or rbx, r9
    ; Passa alla colonna seguente.
    inc rcx
    ; Confronta con 8.
    cmp rcx, 8
    ; Se restano colonne ripete.
    jl giro

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 132
r12 = 0
```
:::
:::arm
```esempio vista="bit"
// Somma due numeri di otto bit come fa un circuito: una colonna alla volta, con porte logiche e riporto.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il primo numero, in base due 01001101.
    mov x0, #77
    // Il secondo, 00110111.
    mov x1, #55
    // La somma, da comporre un bit alla volta.
    mov x19, #0
    // Il riporto.
    mov x20, #0
    // La colonna, da destra.
    mov x2, #0
// L’inizio del ciclo: porta all’ultimo posto il bit della colonna…
1:  lsr x3, x0, x2
    // … e lo isola.
    and x3, x3, #1
    // Lo stesso per il secondo numero.
    lsr x4, x1, x2
    // Lo isola.
    and x4, x4, #1
    // XOR, che ARM chiama eor, dà 1 se i due bit sono diversi.
    eor x5, x3, x4
    // XOR con il riporto: ecco la cifra della somma.
    eor x6, x5, x20
    // AND fra il riporto e «diversi»: un modo di avere il riporto.
    and x20, x20, x5
    // AND fra i due bit: l’altro modo.
    and x3, x3, x4
    // OR riunisce i due modi: è il nuovo riporto.
    orr x20, x20, x3
    // Porta la cifra al suo posto.
    lsl x6, x6, x2
    // La aggiunge alla somma.
    orr x19, x19, x6
    // Passa alla colonna seguente.
    add x2, x2, #1
    // Confronta con 8.
    cmp x2, #8
    // Se restano colonne ripete.
    b.lt 1b

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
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
