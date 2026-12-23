---
titolo: Corrente e calore
obiettivo: Capire da che cosa dipende il consumo di un processore e perché la velocità ha un limite.
---
Un processore è fatto di miliardi di interruttori. Accenderne uno significa caricare un minuscolo condensatore, spegnerlo significa scaricarlo. Quell’energia non torna indietro: diventa calore.

## Dalla presa ai nuclei

La presa fornisce 230 volt in corrente alternata. L’alimentatore li trasforma in 12 volt continui, che percorrono la scheda madre fino ai regolatori, disposti accanto al processore. I regolatori li abbassano a circa un volt, accendendo e spegnendo la corrente centinaia di migliaia di volte al secondo e livellando il risultato con bobine e condensatori. Ce ne sono diversi, che lavorano a turno.

La trasformazione avviene così vicino per una ragione precisa. Un processore che consuma 110 watt a 1,1 volt assorbe 100 ampere, molto più di un’intera abitazione: su una pista lunga e sottile una corrente simile andrebbe in gran parte perduta.

## Il conto del consumo

La potenza di un circuito che commuta è circa C · V² · f: dipende dalla quantità di interruttori in azione, dal quadrato della tensione e dalla frequenza. Il programma confronta lo stesso lavoro svolto a 4 GHz con 1,1 volt e a 3 GHz con 0,9 volt. A 4 GHz il processore consuma 65 watt e impiega 12 secondi.
:::r
```esempio vista="corrente"
veloce <- 65
lento <- 65 * (0.9 / 1.1)^2 * 3 / 4          # watt a tensione e frequenza più basse
tempo <- 12 * 4 / 3                          # secondi: la frequenza è scesa di un quarto
energia <- c(veloce = veloce * 12, lento = lento * tempo)
round(c(watt = lento, energia))              # l'energia è in joule
```
```uscita
  watt veloce  lento 
    33    780    522 
```
:::
:::python
```esempio vista="corrente"
veloce = 65
lento = 65 * (0.9 / 1.1) ** 2 * 3 / 4        # watt a tensione e frequenza più basse
tempo = 12 * 4 / 3                           # secondi: la frequenza è scesa di un quarto
print("veloce:", veloce * 12, "joule in 12 secondi")
print("lento:", round(lento * tempo), "joule in", round(tempo), "secondi")
```
```uscita
veloce: 780 joule in 12 secondi
lento: 522 joule in 16 secondi
```
:::
:::cpp
```esempio vista="corrente"
#include <cmath>
#include <iostream>

int main() {
    double veloce = 65;
    double lento = 65 * std::pow(0.9 / 1.1, 2) * 3 / 4;     // watt a tensione e frequenza più basse
    double tempo = 12.0 * 4 / 3;                            // secondi: la frequenza è scesa di un quarto
    std::cout << "veloce: " << veloce * 12 << " joule in 12 secondi\n";
    std::cout << "lento: " << std::round(lento * tempo) << " joule in " << tempo << " secondi\n";
}
```
```uscita
veloce: 780 joule in 12 secondi
lento: 522 joule in 16 secondi
```
:::
:::java
```esempio vista="corrente"
public class Main {
    public static void main(String[] args) {
        double veloce = 65;
        double lento = 65 * Math.pow(0.9 / 1.1, 2) * 3 / 4;     // watt a tensione e frequenza più basse
        double tempo = 12.0 * 4 / 3;                            // secondi: la frequenza è scesa di un quarto
        System.out.println("veloce: " + Math.round(veloce * 12) + " joule in 12 secondi");
        System.out.println("lento: " + Math.round(lento * tempo) + " joule in " + Math.round(tempo) + " secondi");
    }
}
```
```uscita
veloce: 780 joule in 12 secondi
lento: 522 joule in 16 secondi
```
:::
:::assembly
```esempio vista="corrente"
section .text
global _start

_start:
    mov rax, 65                 ; watt alla velocità piena
    imul rax, rax, 243000       ; 90 per 90 per 30: tensione al quadrato per frequenza
    mov rbx, 484000             ; 110 per 110 per 40
    xor rdx, rdx
    div rbx
    mov r12, rax                ; watt a tensione e frequenza più basse
    mov r13, 65
    imul r13, r13, 12           ; joule in 12 secondi a velocità piena
    mov r14, r12
    imul r14, r14, 16           ; joule in 16 secondi, più lentamente

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
r12 = 32
r13 = 780
r14 = 512
```
:::
:::arm
```esempio vista="corrente"
.text
.global _start

_start:
    mov x0, #65                 // watt alla velocità piena
    ldr x1, =243000             // 90 per 90 per 30: tensione al quadrato per frequenza
    ldr x2, =484000             // 110 per 110 per 40
    mul x3, x0, x1
    udiv x19, x3, x2            // watt a tensione e frequenza più basse
    mov x4, #12
    mul x20, x0, x4             // joule in 12 secondi a velocità piena
    lsl x21, x19, #4            // joule in 16 secondi, più lentamente

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 32
x20 = 780
x21 = 512
```
:::

:::assembly arm
Con i numeri interi la divisione scarta i decimali, e 32,6 watt diventano 32: l’energia esatta è 522 joule.
:::

Il lavoro dura un terzo in più e consuma un terzo in meno. È la ragione per cui un telefono tiene bassi tensione e frequenza finché può, e le alza per pochi istanti quando si tocca lo schermo.

## Il calore deve uscire

Un chip grande come un’unghia che consuma cento watt produce, a parità di superficie, più calore di un fornello acceso. Una lastra di metallo lo distribuisce, le alette del dissipatore lo cedono all’aria, una ventola la rinnova. Alcuni sensori misurano la temperatura: vicino ai cento gradi il processore abbassa da solo la frequenza, e un programma impegnativo diventa più lento senza che nessuno abbia cambiato il codice.

## Perché la velocità si è fermata

Fino ai primi anni duemila ogni nuova generazione di transistor, più piccoli, funzionava a una tensione più bassa: la frequenza cresceva senza aumentare il consumo. Sotto un volt circa gli interruttori non si chiudono più del tutto e la tensione ha smesso di scendere. Da allora la frequenza è rimasta fra 3 e 6 GHz, e i transistor in più sono serviti ad aggiungere nuclei, cache e unità specializzate.

## Aspettare senza consumare

Un programma che aspetta la tastiera con un ciclo che controlla di continuo tiene il nucleo al massimo consumo. Se invece chiede al kernel di essere svegliato, il nucleo si ferma: il clock si spegne, la tensione scende, e il consumo si riduce a una piccola parte. La vista **Corrente** mostra la differenza quando un programma legge dalla tastiera o si mette in pausa.
