---
titolo: Oltre il confine di un array
obiettivo: Capire perché scrivere un elemento di troppo è pericoloso e come si evita.
---
Un array occupa un tratto di memoria con altri dati subito prima e subito dopo. Che cosa accade se il programma scrive nella posizione che segue l’ultima? Dipende dal linguaggio, e la risposta spiega una buona parte degli attacchi informatici degli ultimi quarant’anni.

## Chi controlla l’indice
:::python java r
Il linguaggio confronta ogni indice con la lunghezza prima di usarlo. L’errore resta un errore, visibile e senza effetti sugli altri dati.
:::
:::cpp
C++ non controlla l’indice di un array: un controllo a ogni accesso costerebbe tempo, e la responsabilità è lasciata a chi scrive. Il laboratorio aggiunge il controllo durante l’esecuzione; un programma compilato in modo ordinario scriverebbe altrove e proseguirebbe.
:::
:::assembly arm
Il processore non sa che cosa sia un array: riceve un indirizzo e, se la pagina appartiene al programma, scrive. Nell’esempio `voti` ha quattro posti e `presenze` si trova subito dopo. Il ciclo ne scrive uno di troppo.
:::
:::r
```esempio vista="perche"
voti <- c(7, 8, 6, 9)
posizione <- 5
tryCatch(voti[[posizione]], error = function(e) cat("rifiutato:", conditionMessage(e), "\n"))
voti[posizione] <- 10       # in scrittura R allunga il vettore, senza toccare altro
voti
```
```uscita
rifiutato: subscript out of bounds 
[1]  7  8  6  9 10
```
:::
:::python
```esempio vista="perche"
voti = [7, 8, 6, 9]
try:
    voti[4] = 10
except IndexError as errore:
    print("rifiutato:", errore)
print(voti)
```
```uscita
rifiutato: list assignment index out of range
[7, 8, 6, 9]
```
:::
:::cpp
```esempio errore="out of bounds"
#include <iostream>

int main() {
    int voti[4] = {7, 8, 6, 9};
    for (int i = 0; i <= 4; ++i) voti[i] = 10;      // <= invece di <: un giro di troppo
    std::cout << voti[0] << "\n";
}
```
:::
:::java
```esempio vista="perche"
public class Main {
    public static void main(String[] args) {
        int[] voti = {7, 8, 6, 9};
        try {
            voti[4] = 10;
        } catch (ArrayIndexOutOfBoundsException errore) {
            System.out.println("rifiutato: " + errore.getMessage());
        }
    }
}
```
```uscita
rifiutato: Index 4 out of bounds for length 4
```
:::
:::assembly
```esempio vista="perche"
section .data
voti dq 0, 0, 0, 0
presenze dq 25

section .text
global _start

_start:
    mov rcx, 0
giro:
    mov qword [voti + rcx*8], 10
    inc rcx
    cmp rcx, 4
    jle giro                    ; jle invece di jl: un giro di troppo
    mov rbx, [presenze]         ; era 25

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 10
```
:::
:::arm
```esempio vista="perche"
.data
voti: .quad 0, 0, 0, 0
presenze: .quad 25

.text
.global _start

_start:
    ldr x1, =voti
    mov x2, #0
    mov x3, #10
1:  str x3, [x1, x2, lsl #3]
    add x2, x2, #1
    cmp x2, #4
    b.le 1b                     // b.le invece di b.lt: un giro di troppo
    ldr x4, =presenze
    ldr x19, [x4]               // era 25

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 10
```
:::
:::assembly arm
Il numero delle presenze è diventato 10 senza che nessuna istruzione lo nominasse. Il programma prosegue con un dato falso, e l’errore apparirà molto più tardi.
:::
## Perché interessa a chi attacca

Se la quantità scritta dipende da un dato esterno, chi lo fornisce decide che cosa finisce oltre il confine. Sullo stack, poco lontano dalle variabili, c’è l’indirizzo a cui la funzione deve tornare: cambiandolo si cambia la prossima istruzione del programma. Questo errore si chiama buffer overflow. Fu sfruttato già nel 1988 da uno dei primi programmi che si diffusero da soli attraverso Internet, e compare ancora fra i difetti più gravi segnalati ogni anno.

Anche leggere oltre il confine è pericoloso. Nel 2014 un difetto di una libreria molto usata, noto come Heartbleed, permetteva di chiedere più byte di quelli inviati: la risposta conteneva pezzi di memoria altrui, talvolta password e chiavi.

## La forma corretta

Il numero di elementi da scrivere si confronta con lo spazio disponibile, sempre prima di scrivere.
:::r
```esempio vista="perche"
copia <- function(origine, spazio) {
  n <- min(length(origine), spazio)
  if (n < length(origine)) cat("scartati", length(origine) - n, "valori\n")
  origine[seq_len(n)]
}
copia(c(5, 6, 7, 8, 9, 10), 4)
```
```uscita
scartati 2 valori
[1] 5 6 7 8
```
:::
:::python
```esempio vista="perche"
def copia(origine, destinazione):
    n = min(len(origine), len(destinazione))
    destinazione[:n] = origine[:n]
    return len(origine) - n

voti = [0] * 4
scartati = copia([5, 6, 7, 8, 9, 10], voti)
print(voti, "scartati", scartati)
```
```uscita
[5, 6, 7, 8] scartati 2
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>
#include <vector>
#include <array>
#include <algorithm>
#include <span>

std::size_t copia(const std::vector<int>& origine, std::span<int> destinazione) {
    std::size_t n = std::min(origine.size(), destinazione.size());
    for (std::size_t i = 0; i < n; ++i) destinazione[i] = origine[i];
    return origine.size() - n;
}

int main() {
    std::array<int, 4> voti{};
    std::size_t scartati = copia({5, 6, 7, 8, 9, 10}, voti);
    for (int v : voti) std::cout << v << " ";
    std::cout << "scartati " << scartati << "\n";
}
```
```uscita
5 6 7 8 scartati 2
```
:::
:::java
```esempio vista="perche"
public class Main {
    static int copia(int[] origine, int[] destinazione) {
        int n = Math.min(origine.length, destinazione.length);
        for (int i = 0; i < n; i++) destinazione[i] = origine[i];
        return origine.length - n;
    }

    public static void main(String[] args) {
        int[] voti = new int[4];
        int scartati = copia(new int[] {5, 6, 7, 8, 9, 10}, voti);
        System.out.println(voti[0] + " … " + voti[3] + ", scartati " + scartati);
    }
}
```
```uscita
5 … 8, scartati 2
```
:::
:::assembly
```esempio vista="perche"
section .data
origine dq 5, 6, 7, 8, 9, 10
arrivati equ ($ - origine) / 8
voti dq 0, 0, 0, 0
posti equ ($ - voti) / 8
presenze dq 25

section .text
global _start

_start:
    mov rdx, arrivati
    mov rax, posti
    cmp rdx, rax
    cmova rdx, rax              ; al massimo i posti disponibili
    mov rcx, 0
giro:
    cmp rcx, rdx
    jae fine
    mov rax, [origine + rcx*8]
    mov [voti + rcx*8], rax
    inc rcx
    jmp giro
fine:
    mov rbx, [voti + 24]        ; l'ultimo copiato
    mov r12, arrivati
    sub r12, rdx                ; quanti sono stati scartati
    mov r13, [presenze]         ; ancora 25

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 8
r12 = 2
r13 = 25
```
:::
:::arm
```esempio vista="perche"
.data
origine: .quad 5, 6, 7, 8, 9, 10
arrivati = (. - origine) / 8
voti: .quad 0, 0, 0, 0
posti = (. - voti) / 8
presenze: .quad 25

.text
.global _start

_start:
    mov x2, #arrivati
    mov x3, #posti
    cmp x2, x3
    csel x4, x2, x3, lo         // al massimo i posti disponibili
    sub x20, x2, x4             // quanti saranno scartati
    ldr x0, =origine
    ldr x1, =voti
1:  cbz x4, 2f
    ldr x5, [x0], #8
    str x5, [x1], #8
    sub x4, x4, #1
    b 1b
2:  ldr x19, [x1, #-8]      // l'ultimo copiato
    ldr x6, =presenze
    ldr x21, [x6]               // ancora 25

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 8
x20 = 2
x21 = 25
```
:::
## Le difese automatiche

Compilatori e sistemi operativi aggiungono ostacoli. Un valore casuale, il canarino, viene messo prima dell’indirizzo di ritorno e controllato alla fine della funzione: se è cambiato, qualcuno ha scritto troppo e il programma si ferma. Le pagine dei dati non si possono eseguire. Gli indirizzi cambiano a ogni avvio. I processori più recenti possono firmare gli indirizzi di ritorno. Sono reti di sicurezza: rendono l’attacco difficile e lasciano l’errore dov’è.

La soluzione più efficace è un linguaggio in cui l’errore non si può commettere. Per questo parti di sistemi operativi e browser vengono riscritte in linguaggi che controllano la memoria durante la compilazione.
