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
# Mostra come i bit rappresentano numeri interi, negativi e troppo grandi.

# Un numero positivo.
a = 5
# Un numero negativo.
b = -300
# Due alla settantesima: più di 64 bit.
c = 2 ** 70
# Scrive la somma e il numero grande.
print(a + b, c)
```
```uscita
-295 1180591620717411303424
```

La vista **Bit** segue il valore appena modificato; dal menu se ne può scegliere un altro. In Python un `int` occupa tutto lo spazio che gli serve, quindi un risultato grande resta esatto. Il prezzo è un calcolo più lento, eseguito a pezzi di 30 bit.
:::
:::cpp
```esempio vista=bit
// Mostra come i bit rappresentano numeri interi, negativi e troppo grandi.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un numero positivo in quattro byte.
    int a = 5;
    // Un numero negativo.
    int b = -300;
    // unsigned char usa un solo byte e arriva a 255.
    unsigned char c = 250;
    // Il risultato supera 255: la parte che non entra si perde.
    c = c + 10;
    // static_cast<int> fa scrivere il valore come numero e non come carattere.
    std::cout << a + b << " " << static_cast<int>(c) << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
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
// Mostra come i bit rappresentano numeri interi, negativi e troppo grandi.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un numero positivo in quattro byte.
        int a = 5;
        // Un numero negativo.
        int b = -300;
        // Il più grande valore di un int.
        int massimo = 2147483647;
        // Aggiunge 1: il risultato ricomincia dal valore più piccolo.
        int oltre = massimo + 1;
        // Le parentesi fanno calcolare la somma prima di unirla al testo.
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
# Mostra come i bit rappresentano numeri interi, negativi e troppo grandi.

# La L indica un intero di 32 bit.
a <- 5L
# Un intero negativo.
b <- -300L
# Il più grande intero di R.
massimo <- .Machine$integer.max
# Aggiunge 1: il risultato non è rappresentabile e diventa NA. L’avviso viene spento.
oltre <- suppressWarnings(massimo + 1L)
# Scrive la somma e il valore mancante.
print(c(a + b, oltre))
```
```uscita
[1] -295   NA
```

La vista **Bit** segue il valore appena modificato; dal menu se ne può scegliere un altro. In R un intero si scrive con la `L`, ha 32 bit e arriva a 2147483647. Oltre questo limite R restituisce `NA` con un avviso. Un numero scritto senza `L` è invece `numeric`, cioè un numero con la virgola a 64 bit, esatto per gli interi fino a circa nove milioni di miliardi.
:::
:::assembly
```esempio vista=bit
; Mostra come i bit rappresentano numeri interi, negativi e troppo grandi.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Un numero positivo in 64 bit.
    mov rbx, 5
    ; Un numero negativo: i bit più alti valgono tutti 1.
    mov r12, -300
    ; La somma usa gli stessi circuiti per tutti i segni.
    add r12, rbx
    ; Un numero che sta in un byte.
    mov r13, 250
    ; r13b è un registro di otto bit: 260 non entra e resta 4.
    add r13b, 10

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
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
// Mostra come i bit rappresentano numeri interi, negativi e troppo grandi.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Un numero positivo in 64 bit.
    mov x1, #5
    // Un numero negativo: i bit più alti valgono tutti 1.
    mov x19, #-300
    // La somma usa gli stessi circuiti per tutti i segni.
    add x19, x19, x1
    // Quattro miliardi, in 32 bit.
    ldr w20, =4000000000
    // Il doppio non entra in 32 bit: la parte in più si perde.
    adds w20, w20, w20
    // Il riporto resta nel flag C: 1 significa che il risultato non è entrato.
    cset x21, cs

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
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
# Somma 0,1 e 0,2: in base due questi numeri sono approssimati, e il risultato non è esattamente 0,3.

# Il valore più vicino a 0,1 che i bit permettono.
x = 0.1
# La somma eredita le approssimazioni.
y = x + 0.2
# Scrive il risultato e il confronto con 0.3.
print(y, y == 0.3)
# Due numeri con la virgola si confrontano ammettendo una piccola differenza.
print(abs(y - 0.3) < 1e-9)
```
```uscita
0.30000000000000004 False
True
```
:::
:::cpp
```esempio vista=bit
// Somma 0,1 e 0,2: in base due questi numeri sono approssimati, e il risultato non è esattamente 0,3.

// Aggiunge le funzioni matematiche, come la radice quadrata.
#include <cmath>
// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il valore più vicino a 0,1 che i bit permettono.
    double x = 0.1;
    // La somma eredita le approssimazioni.
    double y = x + 0.2;
    // boolalpha scrive true e false al posto di 1 e 0; il confronto è falso.
    std::cout << std::boolalpha << (y == 0.3) << "\n";
    // Due numeri con la virgola si confrontano ammettendo una piccola differenza.
    std::cout << (std::abs(y - 0.3) < 1e-9) << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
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
// Somma 0,1 e 0,2: in base due questi numeri sono approssimati, e il risultato non è esattamente 0,3.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Il valore più vicino a 0,1 che i bit permettono.
        double x = 0.1;
        // La somma eredita le approssimazioni.
        double y = x + 0.2;
        // Scrive il risultato e il confronto con 0.3.
        System.out.println(y + " " + (y == 0.3));
        // Due numeri con la virgola si confrontano ammettendo una piccola differenza.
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
# Somma 0,1 e 0,2: in base due questi numeri sono approssimati, e il risultato non è esattamente 0,3.

# Il valore più vicino a 0,1 che i bit permettono.
x <- 0.1
# La somma eredita le approssimazioni.
y <- x + 0.2
# Il confronto esatto è falso.
print(y == 0.3)
# all.equal() ammette una piccola differenza; isTRUE() dà una risposta sicura.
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
; Somma 0,1 e 0,2: in base due questi numeri sono approssimati, e il risultato non è esattamente 0,3.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Tre numeri con la virgola, otto byte ciascuno.
x dq 0.1
; Il secondo.
y dq 0.2
; Il terzo, per il confronto.
z dq 0.3

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; I numeri con la virgola hanno registri propri, da xmm0 a xmm15.
    movsd xmm0, [x]
    ; La somma dà 0,30000000000000004.
    addsd xmm0, [y]
    ; Prepara la risposta: 0 significa diversi.
    mov rbx, 0
    ; Confronta con 0,3.
    ucomisd xmm0, [z]
    ; sete scrive 1 se i due numeri sono uguali.
    sete bl
    ; Copia gli stessi 64 bit in un registro intero, per vederli.
    movq r12, xmm0

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 0
r12 = 4599075939470750516
```

Per questo motivo due numeri con la virgola si confrontano ammettendo una piccola differenza. Quando bastano pochi decimali si può lavorare con interi, scegliendo un’unità più piccola: 12,10 euro diventano 1210 centesimi.

```esempio vista=bit
; Somma due importi contando i centesimi: con gli interi il risultato è esatto.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; 12,10 euro in centesimi.
    mov rax, 1210
    ; Aggiunge 24,90 euro.
    add rax, 2490
    ; Il divisore: cento centesimi fanno un euro.
    mov rcx, 100
    ; Prepara rdx per la divisione.
    cqo
    ; Divide.
    idiv rcx
    ; Il quoziente sono gli euro.
    mov rbx, rax
    ; Il resto sono i centesimi.
    mov r12, rdx

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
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
// Somma 0,1 e 0,2: in base due questi numeri sono approssimati, e il risultato non è esattamente 0,3.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Tre numeri con la virgola, otto byte ciascuno.
x: .double 0.1
// Il secondo.
y: .double 0.2
// Il terzo, per il confronto.
z: .double 0.3

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // L’indirizzo del primo.
    ldr x9, =x
    // I numeri con la virgola hanno registri propri, da d0 a d31: legge 0,1.
    ldr d0, [x9]
    // Legge 0,2.
    ldr d1, [x9, #8]
    // Legge 0,3.
    ldr d2, [x9, #16]
    // La somma dà 0,30000000000000004.
    fadd d0, d0, d1
    // Confronta con 0,3.
    fcmp d0, d2
    // 1 se fossero uguali.
    cset x19, eq
    // Copia gli stessi 64 bit in un registro intero, per vederli.
    fmov x20, d0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 0
x20 = 4599075939470750516
```

Per questo motivo due numeri con la virgola si confrontano ammettendo una piccola differenza. Quando bastano pochi decimali si può lavorare con interi, scegliendo un’unità più piccola: 12,10 euro diventano 1210 centesimi.

```esempio vista=bit
// Somma due importi contando i centesimi: con gli interi il risultato è esatto.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // 12,10 euro in centesimi.
    mov x0, #1210
    // 24,90 euro.
    mov x1, #2490
    // La somma.
    add x0, x0, x1
    // Il divisore: cento centesimi fanno un euro.
    mov x2, #100
    // Il quoziente sono gli euro.
    udiv x19, x0, x2
    // Il resto sono i centesimi.
    msub x20, x19, x2, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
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
# Conta i caratteri di una parola e i byte che occupa: una lettera accentata ne richiede due.

# Cinque lettere, una accentata.
nome = "Città"
# len() conta i caratteri; encode() trasforma il testo in byte.
print(len(nome), len(nome.encode()))
```
```uscita
5 6
```
:::
:::cpp
```esempio vista=bit
// Conta i caratteri di una parola e i byte che occupa: una lettera accentata ne richiede due.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Cinque lettere, una accentata.
    std::string nome = "Città";
    // In C++ size() conta i byte: 6.
    std::cout << nome.size() << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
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
// Conta i caratteri di una parola e i byte che occupa: una lettera accentata ne richiede due.

// Rende disponibili i nomi delle codifiche.
import java.nio.charset.StandardCharsets;

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Cinque lettere, una accentata.
        String nome = "Città";
        // Trasforma il testo in byte e li conta.
        int byteUtf8 = nome.getBytes(StandardCharsets.UTF_8).length;
        // length() conta i caratteri.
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
# Conta i caratteri di una parola e i byte che occupa: una lettera accentata ne richiede due.

# Cinque lettere, una accentata.
nome <- "Città"
# nchar() conta i caratteri oppure, se richiesto, i byte.
print(c(nchar(nome), nchar(nome, type = "bytes")))
```
```uscita
[1] 5 6
```
:::
:::assembly
```esempio vista=bit
; Conta i caratteri di una parola e i byte che occupa: una lettera accentata ne richiede due.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
    ; L’assemblatore mette in memoria i byte del testo.
    nome db "Città"
    ; La lunghezza in byte: 6.
    lunghezza equ $ - nome

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La copia in un registro.
    mov rbx, lunghezza
    ; Il primo byte: 67, il codice della C.
    movzx r12, byte [nome]
    ; La à occupa due byte: questo è il primo…
    movzx r13, byte [nome + 4]
    ; … e questo il secondo.
    movzx r14, byte [nome + 5]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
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
// Conta i caratteri di una parola e i byte che occupa: una lettera accentata ne richiede due.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// L’assemblatore mette in memoria i byte del testo.
nome:   .ascii "Città"
        // La lunghezza in byte: 6.
        lunghezza = . - nome

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // La copia in un registro.
    mov x19, #lunghezza
    // L’indirizzo del testo.
    ldr x1, =nome
    // Il primo byte: 67, il codice della C.
    ldrb w20, [x1]
    // La à occupa due byte: questo è il primo…
    ldrb w21, [x1, #4]
    // … e questo il secondo.
    ldrb w22, [x1, #5]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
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
