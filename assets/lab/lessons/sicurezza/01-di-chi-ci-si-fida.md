---
titolo: Di chi ci si fida
obiettivo: Riconoscere il punto in cui un dato entra nel programma e controllarlo lì.
---
Un programma sicuro continua a comportarsi come previsto anche quando qualcuno cerca di fargli fare altro. Quasi sempre chi attacca non forza nulla: consegna al programma un dato che l’autore non aveva immaginato. La prima domanda da farsi è quindi da dove arrivano i dati.

## Il confine

Ciò che il programma ha calcolato da sé è affidabile. Tutto il resto viene da fuori: la tastiera, un file, la rete, il nome di un documento, perfino la risposta di un altro servizio. Il punto in cui questi dati entrano si chiama confine di fiducia. L’insieme dei punti di ingresso è la superficie d’attacco: meno sono, meno c’è da difendere.

## Controllare all’ingresso

Il controllo si fa una volta, al confine, prima che il dato si diffonda nel programma. La regola più solida descrive che cosa è ammesso e rifiuta tutto il resto. L’approccio opposto, un elenco di ciò che è vietato, fallisce appena qualcuno trova un caso che manca dall’elenco.

Il programma accetta un’età scritta con sole cifre, fra 0 e 130.
:::r
```esempio vista="perche"
leggi_eta <- function(testo) {
  if (!grepl("^[0-9]{1,3}$", testo)) return(NA)
  eta <- as.integer(testo)
  if (eta <= 130) eta else NA
}
for (testo in c("42", "-5", "999", "12; esci")) {
  eta <- leggi_eta(testo)
  cat(testo, if (is.na(eta)) "rifiutato" else "accettato", "\n")
}
```
```uscita
42 accettato 
-5 rifiutato 
999 rifiutato 
12; esci rifiutato
```
:::
:::python
```esempio vista="perche"
def leggi_eta(testo):
    if not (testo.isascii() and testo.isdigit() and len(testo) <= 3):
        return None
    eta = int(testo)
    return eta if eta <= 130 else None

for testo in ("42", "-5", "999", "12; esci"):
    print(testo, "rifiutato" if leggi_eta(testo) is None else "accettato")
```
```uscita
42 accettato
-5 rifiutato
999 rifiutato
12; esci rifiutato
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>
#include <string>
#include <optional>

std::optional<int> leggi_eta(const std::string& testo) {
    if (testo.empty() || testo.size() > 3) return std::nullopt;
    int eta = 0;
    for (char c : testo) {
        if (c < '0' || c > '9') return std::nullopt;
        eta = eta * 10 + (c - '0');
    }
    if (eta > 130) return std::nullopt;
    return eta;
}

int main() {
    for (std::string testo : {"42", "-5", "999", "12; esci"})
        std::cout << testo << (leggi_eta(testo) ? " accettato" : " rifiutato") << "\n";
}
```
```uscita
42 accettato
-5 rifiutato
999 rifiutato
12; esci rifiutato
```
:::
:::java
```esempio vista="perche"
public class Main {
    static Integer leggiEta(String testo) {
        if (testo.isEmpty() || testo.length() > 3) return null;
        int eta = 0;
        for (char c : testo.toCharArray()) {
            if (c < '0' || c > '9') return null;
            eta = eta * 10 + (c - '0');
        }
        return eta <= 130 ? eta : null;
    }

    public static void main(String[] args) {
        for (String testo : new String[] {"42", "-5", "999", "12; esci"})
            System.out.println(testo + (leggiEta(testo) == null ? " rifiutato" : " accettato"));
    }
}
```
```uscita
42 accettato
-5 rifiutato
999 rifiutato
12; esci rifiutato
```
:::
:::assembly
```esempio vista="perche"
section .data
buono db "42", 0
grande db "999", 0
strano db "12; esci", 0

section .text
global _start

; leggi_eta: il numero scritto a rdi, oppure -1 se non è ammesso
leggi_eta:
    mov rax, 0
    mov rcx, 0
.giro:
    movzx rdx, byte [rdi + rcx]
    test rdx, rdx
    jz .fine
    sub rdx, '0'
    cmp rdx, 9
    ja .rifiuta             ; non è una cifra
    imul rax, 10
    add rax, rdx
    inc rcx
    cmp rcx, 3
    jbe .giro
.rifiuta:
    mov rax, -1
    ret
.fine:
    test rcx, rcx
    jz .rifiuta             ; testo vuoto
    cmp rax, 130
    ja .rifiuta
    ret

_start:
    mov rdi, buono
    call leggi_eta
    mov rbx, rax
    mov rdi, grande
    call leggi_eta
    mov r12, rax
    mov rdi, strano
    call leggi_eta
    mov r13, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 42
r12 = -1
r13 = -1
```
:::
:::arm
```esempio vista="perche"
.data
buono: .asciz "42"
grande: .asciz "999"
strano: .asciz "12; esci"

.text
.global _start

// leggi_eta: il numero scritto a x0, oppure -1 se non è ammesso
leggi_eta:
    mov x1, #0
    mov x2, #0
    mov x3, #10
1:  ldrb w4, [x0, x2]
    cbz w4, 2f
    sub w4, w4, #'0'
    cmp w4, #9
    b.hi 3f                 // non è una cifra
    madd x1, x1, x3, x4
    add x2, x2, #1
    cmp x2, #3
    b.ls 1b
3:  mov x0, #-1
    ret
2:  cbz x2, 3b              // testo vuoto
    cmp x1, #130
    b.hi 3b
    mov x0, x1
    ret

_start:
    ldr x0, =buono
    bl leggi_eta
    mov x19, x0
    ldr x0, =grande
    bl leggi_eta
    mov x20, x0
    ldr x0, =strano
    bl leggi_eta
    mov x21, x0

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 42
x20 = -1
x21 = -1
```
:::
Il controllo riguarda tre aspetti: la forma, sole cifre; la lunghezza, al massimo tre; il significato, un valore plausibile. Dimenticarne uno lascia aperta una strada.

## Il minimo necessario

Anche un programma scritto bene può contenere un errore. Il danno dipende da ciò che il programma ha il permesso di fare. Un’applicazione che legge le previsioni del tempo non ha bisogno dei contatti né dei file personali: se non li può usare, nemmeno chi la controlla li può rubare. Il principio del privilegio minimo chiede di concedere a ogni parte soltanto ciò che le serve, per il tempo in cui le serve.

## Più difese, una dietro l’altra

Nessuna difesa è perfetta, quindi se ne dispongono diverse. Questo sito ne è un esempio: i programmi che scrivi vengono eseguiti in un ambiente separato dalla pagina; il browser riceve l’elenco dei soli indirizzi che la pagina può contattare; ogni file ha un’impronta che viene controllata prima dell’uso. Perché un attacco riesca devono cedere tutte.
