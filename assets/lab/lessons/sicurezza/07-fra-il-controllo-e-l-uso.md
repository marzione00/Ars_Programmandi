---
titolo: Fra il controllo e l’uso
obiettivo: Riconoscere un controllo che non vale più quando serve.
---
Un controllo dice com’erano le cose nel momento in cui è stato fatto. Se fra il controllo e l’uso passa del tempo, qualcuno può cambiarle. Questa finestra, per quanto breve, basta a chi può ripetere il tentativo migliaia di volte.

## Due prelievi insieme

Un conto contiene 100 euro. Arrivano nello stesso momento due richieste da 80. Ognuna controlla il saldo, poi preleva. Il programma le esegue alternandole, come potrebbe fare un processore con due nuclei.
:::r
```esempio vista="perche"
saldo <- 100
prima_ammessa <- saldo >= 80      # la prima richiesta controlla
seconda_ammessa <- saldo >= 80    # la seconda controlla, prima che l'altra prelevi
if (prima_ammessa) saldo <- saldo - 80
if (seconda_ammessa) saldo <- saldo - 80
saldo
```
```uscita
[1] -60
```
:::
:::python
```esempio vista="perche"
saldo = 100
prima_ammessa = saldo >= 80       # la prima richiesta controlla
seconda_ammessa = saldo >= 80     # la seconda controlla, prima che l'altra prelevi
if prima_ammessa:
    saldo -= 80
if seconda_ammessa:
    saldo -= 80
print("saldo", saldo)
```
```uscita
saldo -60
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>

int main() {
    int saldo = 100;
    bool prima_ammessa = saldo >= 80;      // la prima richiesta controlla
    bool seconda_ammessa = saldo >= 80;    // la seconda controlla, prima che l'altra prelevi
    if (prima_ammessa) saldo -= 80;
    if (seconda_ammessa) saldo -= 80;
    std::cout << "saldo " << saldo << "\n";
}
```
```uscita
saldo -60
```
:::
:::java
```esempio vista="perche"
public class Main {
    public static void main(String[] args) {
        int saldo = 100;
        boolean primaAmmessa = saldo >= 80;       // la prima richiesta controlla
        boolean secondaAmmessa = saldo >= 80;     // la seconda controlla, prima che l'altra prelevi
        if (primaAmmessa) saldo -= 80;
        if (secondaAmmessa) saldo -= 80;
        System.out.println("saldo " + saldo);
    }
}
```
```uscita
saldo -60
```
:::
:::assembly
```esempio vista="perche"
section .data
saldo dq 100

section .text
global _start

_start:
    cmp qword [saldo], 80
    setge al                    ; la prima richiesta controlla
    cmp qword [saldo], 80
    setge cl                    ; la seconda controlla, prima che l'altra prelevi
    test al, al
    jz seconda
    sub qword [saldo], 80
seconda:
    test cl, cl
    jz fine
    sub qword [saldo], 80
fine:
    mov rbx, [saldo]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = -60
```
:::
:::arm
```esempio vista="perche"
.data
saldo: .quad 100

.text
.global _start

_start:
    ldr x9, =saldo
    ldr x0, [x9]
    cmp x0, #80
    cset x1, ge                 // la prima richiesta controlla
    ldr x0, [x9]
    cmp x0, #80
    cset x2, ge                 // la seconda controlla, prima che l'altra prelevi
    cbz x1, 1f
    ldr x0, [x9]
    sub x0, x0, #80
    str x0, [x9]
1:  cbz x2, 2f
    ldr x0, [x9]
    sub x0, x0, #80
    str x0, [x9]
2:  ldr x19, [x9]

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = -60
```
:::
Entrambi i controlli erano giusti, e il conto è finito a −60. Il rimedio rende controllo e prelievo una cosa sola: chi arriva secondo trova il saldo già aggiornato.
:::r
```esempio vista="perche"
saldo <- 100
preleva <- function(importo) {
  if (saldo < importo) return(FALSE)
  saldo <<- saldo - importo       # controllo e prelievo nella stessa funzione
  TRUE
}
c(preleva(80), preleva(80))
saldo
```
```uscita
[1]  TRUE FALSE
[1] 20
```
:::
:::python
```esempio vista="perche"
from threading import Lock

class Conto:
    def __init__(self, saldo):
        self.saldo = saldo
        self.turno = Lock()

    def preleva(self, importo):
        with self.turno:            # uno per volta: controllo e prelievo insieme
            if self.saldo < importo:
                return False
            self.saldo -= importo
            return True

conto = Conto(100)
print(conto.preleva(80), conto.preleva(80), conto.saldo)
```
```uscita
True False 20
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>

class Conto {
    int saldo_;
public:
    explicit Conto(int saldo) : saldo_(saldo) {}
    bool preleva(int importo) {       // con più thread: std::lock_guard nella prima riga
        if (saldo_ < importo) return false;
        saldo_ -= importo;
        return true;
    }
    int saldo() const { return saldo_; }
};

int main() {
    Conto conto(100);
    bool prima = conto.preleva(80), seconda = conto.preleva(80);
    std::cout << std::boolalpha << prima << " " << seconda << " " << conto.saldo() << "\n";
}
```
```uscita
true false 20
```
:::
:::java
```esempio vista="perche"
public class Main {
    static class Conto {
        private int saldo;
        Conto(int saldo) { this.saldo = saldo; }
        synchronized boolean preleva(int importo) {    // uno per volta
            if (saldo < importo) return false;
            saldo -= importo;
            return true;
        }
        synchronized int saldo() { return saldo; }
    }

    public static void main(String[] args) {
        Conto conto = new Conto(100);
        System.out.println(conto.preleva(80) + " " + conto.preleva(80) + " " + conto.saldo());
    }
}
```
```uscita
true false 20
```
:::
:::assembly
```esempio vista="perche"
section .data
saldo dq 100

section .text
global _start

; preleva: 1 se il saldo bastava. Con più nuclei la scrittura userebbe lock cmpxchg.
preleva:
    mov rcx, [saldo]
    mov rax, 0
    cmp rcx, rdi
    jl .fine
    sub rcx, rdi
    mov [saldo], rcx
    mov rax, 1
.fine:
    ret

_start:
    mov rdi, 80
    call preleva
    mov rbx, rax
    mov rdi, 80
    call preleva
    mov r12, rax
    mov r13, [saldo]

    mov rax, 60
    mov rdi, 0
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
.data
saldo: .quad 100

.text
.global _start

// preleva: 1 se il saldo bastava. Con più nuclei si userebbero ldxr e stxr.
preleva:
    ldr x9, =saldo
    ldr x1, [x9]
    subs x1, x1, x0
    b.lt 1f
    str x1, [x9]
    mov x0, #1
    ret
1:  mov x0, #0
    ret

_start:
    mov x0, #80
    bl preleva
    mov x19, x0
    mov x0, #80
    bl preleva
    mov x20, x0
    ldr x9, =saldo
    ldr x21, [x9]

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 1
x20 = 0
x21 = 20
```
:::
## Altri intervalli pericolosi

**Un file che cambia.** Un programma verifica di poter scrivere un file, poi lo apre. Nel mezzo qualcuno può sostituirlo con un collegamento a un file del sistema. Si apre subito il file e si controlla ciò che si è ottenuto, oppure si tenta l’operazione e si gestisce l’errore.

**Una memoria già restituita.** Un blocco dello heap viene liberato, ma un puntatore lo indica ancora. Il gestore assegna lo stesso blocco a un altro uso; quando il vecchio puntatore viene usato, legge o modifica dati che appartengono a qualcun altro. È uno dei difetti più sfruttati nei programmi scritti in C e C++.
:::cpp
Il rimedio è affidare la proprietà a un oggetto solo: `std::unique_ptr` libera il blocco una volta e nessun altro può farlo. Il laboratorio ferma il programma se un puntatore a un blocco liberato viene usato.
:::
:::python r java
In questo linguaggio il caso non si presenta: la memoria torna libera soltanto quando nessun nome la indica più. Resta possibile nelle librerie scritte in C a cui il programma si appoggia.
:::
:::assembly arm
In assembly non esiste alcuna protezione: chi libera un blocco deve sapere che nessuno lo userà più.
:::
**Un permesso ritirato.** Un sistema controlla i permessi al momento dell’accesso e non più in seguito: chi li ha persi continua a lavorare finché non si disconnette. Il permesso va verificato a ogni operazione importante, dal lato del servizio.
