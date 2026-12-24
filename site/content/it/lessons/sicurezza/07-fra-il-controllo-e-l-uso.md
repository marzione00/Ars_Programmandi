---
titolo: Fra il controllo e l’uso
obiettivo: Riconoscere un controllo che non vale più quando serve.
---
Un controllo dice com’erano le cose nel momento in cui è stato fatto. Se fra il controllo e l’uso passa del tempo, qualcuno può cambiarle. Questa finestra, per quanto breve, basta a chi può ripetere il tentativo migliaia di volte.

## Due prelievi insieme

Un conto contiene 100 euro. Arrivano nello stesso momento due richieste da 80. Ognuna controlla il saldo, poi preleva. Il programma le esegue alternandole, come potrebbe fare un processore con due nuclei.
:::r
```esempio vista="perche"
# Due prelievi controllano il saldo prima che uno dei due lo cambi: entrambi vengono ammessi e il conto va sotto zero.

# Il denaro sul conto.
saldo <- 100
# La prima richiesta controlla.
prima_ammessa <- saldo >= 80
# La seconda controlla, prima che l’altra prelevi: trova ancora 100.
seconda_ammessa <- saldo >= 80
# Il primo prelievo.
if (prima_ammessa) saldo <- saldo - 80
# Il secondo, ammesso con un controllo ormai vecchio.
if (seconda_ammessa) saldo <- saldo - 80
# Il saldo è diventato negativo.
saldo
```
```uscita
[1] -60
```
:::
:::python
```esempio vista="perche"
# Due prelievi controllano il saldo prima che uno dei due lo cambi: entrambi vengono ammessi e il conto va sotto zero.

# Il denaro sul conto.
saldo = 100
# La prima richiesta controlla.
prima_ammessa = saldo >= 80
# La seconda controlla, prima che l’altra prelevi: trova ancora 100.
seconda_ammessa = saldo >= 80
# La prima era ammessa…
if prima_ammessa:
    # … e preleva.
    saldo -= 80
# Anche la seconda, con un controllo ormai vecchio…
if seconda_ammessa:
    # … e preleva.
    saldo -= 80
# Il saldo è diventato negativo.
print("saldo", saldo)
```
```uscita
saldo -60
```
:::
:::cpp
```esempio vista="perche"
// Due prelievi controllano il saldo prima che uno dei due lo cambi: entrambi vengono ammessi e il conto va sotto zero.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il denaro sul conto.
    int saldo = 100;
    // La prima richiesta controlla.
    bool prima_ammessa = saldo >= 80;
    // La seconda controlla, prima che l’altra prelevi: trova ancora 100.
    bool seconda_ammessa = saldo >= 80;
    // Il primo prelievo.
    if (prima_ammessa) saldo -= 80;
    // Il secondo, ammesso con un controllo ormai vecchio.
    if (seconda_ammessa) saldo -= 80;
    // Il saldo è diventato negativo.
    std::cout << "saldo " << saldo << "\n";
}
```
```uscita
saldo -60
```
:::
:::java
```esempio vista="perche"
// Due prelievi controllano il saldo prima che uno dei due lo cambi: entrambi vengono ammessi e il conto va sotto zero.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Il denaro sul conto.
        int saldo = 100;
        // La prima richiesta controlla.
        boolean primaAmmessa = saldo >= 80;
        // La seconda controlla, prima che l’altra prelevi: trova ancora 100.
        boolean secondaAmmessa = saldo >= 80;
        // Il primo prelievo.
        if (primaAmmessa) saldo -= 80;
        // Il secondo, ammesso con un controllo ormai vecchio.
        if (secondaAmmessa) saldo -= 80;
        // Il saldo è diventato negativo.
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
; Due prelievi controllano il saldo prima che uno dei due lo cambi: entrambi vengono ammessi e il conto va sotto zero.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Il denaro sul conto.
saldo dq 100

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; La prima richiesta controlla il saldo…
    cmp qword [saldo], 80
    ; … e ricorda l’esito.
    setge al
    ; La seconda controlla, prima che l’altra prelevi: trova ancora 100.
    cmp qword [saldo], 80
    ; Ricorda l’esito.
    setge cl
    ; La prima era ammessa?
    test al, al
    ; Se non lo era salta.
    jz seconda
    ; Il primo prelievo.
    sub qword [saldo], 80
; Il turno della seconda.
seconda:
    ; Era ammessa?
    test cl, cl
    ; Se non lo era salta.
    jz fine
    ; Il secondo prelievo, ammesso con un controllo ormai vecchio.
    sub qword [saldo], 80
; La fine.
fine:
    ; Il saldo è diventato negativo.
    mov rbx, [saldo]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = -60
```
:::
:::arm
```esempio vista="perche"
// Due prelievi controllano il saldo prima che uno dei due lo cambi: entrambi vengono ammessi e il conto va sotto zero.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Il denaro sul conto.
saldo: .quad 100

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il suo indirizzo.
    ldr x9, =saldo
    // La prima richiesta legge il saldo…
    ldr x0, [x9]
    // … lo controlla…
    cmp x0, #80
    // … e ricorda l’esito.
    cset x1, ge
    // La seconda legge prima che l’altra prelevi: trova ancora 100.
    ldr x0, [x9]
    // Lo controlla.
    cmp x0, #80
    // Ricorda l’esito.
    cset x2, ge
    // Se la prima non era ammessa salta.
    cbz x1, 1f
    // Rilegge il saldo.
    ldr x0, [x9]
    // Il primo prelievo.
    sub x0, x0, #80
    // Scrive il nuovo saldo.
    str x0, [x9]
// Se la seconda non era ammessa salta.
1:  cbz x2, 2f
    // Rilegge il saldo.
    ldr x0, [x9]
    // Il secondo prelievo, ammesso con un controllo ormai vecchio.
    sub x0, x0, #80
    // Scrive il nuovo saldo.
    str x0, [x9]
// Il saldo è diventato negativo.
2:  ldr x19, [x9]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = -60
```
:::
Entrambi i controlli erano giusti, e il conto è finito a −60. Il rimedio rende controllo e prelievo una cosa sola: chi arriva secondo trova il saldo già aggiornato.
:::r
```esempio vista="perche"
# Controllo e prelievo stanno nella stessa operazione: la seconda richiesta trova il saldo già aggiornato.

# Il denaro sul conto.
saldo <- 100
# L’unico modo di prelevare.
preleva <- function(importo) {
  # Se il saldo non basta rifiuta.
  if (saldo < importo) return(FALSE)
  # <<- modifica il saldo esterno; fra controllo e prelievo non c’è spazio per altro.
  saldo <<- saldo - importo
  # Prelievo riuscito.
  TRUE
}
# Il primo riesce, il secondo viene rifiutato.
c(preleva(80), preleva(80))
# Il saldo è giusto.
saldo
```
```uscita
[1]  TRUE FALSE
[1] 20
```
:::
:::python
```esempio vista="perche"
# Controllo e prelievo stanno nella stessa operazione: la seconda richiesta trova il saldo già aggiornato.

# Lock è un lucchetto: chi lo chiude fa aspettare gli altri.
from threading import Lock

# Il conto riunisce il saldo e le operazioni permesse.
class Conto:
    # Prepara un conto nuovo.
    def __init__(self, saldo):
        # Il denaro sul conto.
        self.saldo = saldo
        # Il lucchetto di questo conto.
        self.turno = Lock()

    # L’unico modo di prelevare.
    def preleva(self, importo):
        # with chiude il lucchetto e lo riapre alla fine: controllo e prelievo avvengono insieme.
        with self.turno:
            # Il saldo non basta?
            if self.saldo < importo:
                # Rifiuta.
                return False
            # Preleva.
            self.saldo -= importo
            # Prelievo riuscito.
            return True

# Crea il conto.
conto = Conto(100)
# Il primo prelievo riesce, il secondo viene rifiutato.
print(conto.preleva(80), conto.preleva(80), conto.saldo)
```
```uscita
True False 20
```
:::
:::cpp
```esempio vista="perche"
// Controllo e prelievo stanno nella stessa operazione: la seconda richiesta trova il saldo già aggiornato.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il conto riunisce il saldo e le operazioni permesse.
class Conto {
    // Il saldo non si può toccare da fuori.
    int saldo_;
public:
    // Il costruttore riceve il saldo iniziale.
    explicit Conto(int saldo) : saldo_(saldo) {}
    // L’unico modo di prelevare. Con più thread servirebbe anche un lucchetto, std::lock_guard, come prima istruzione.
    bool preleva(int importo) {
        // Se il saldo non basta rifiuta.
        if (saldo_ < importo) return false;
        // Preleva.
        saldo_ -= importo;
        // Prelievo riuscito.
        return true;
    }
    // Permette di leggere il saldo senza cambiarlo.
    int saldo() const { return saldo_; }
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Crea il conto.
    Conto conto(100);
    // Due richieste da 80.
    bool prima = conto.preleva(80), seconda = conto.preleva(80);
    // La prima riesce, la seconda viene rifiutata.
    std::cout << std::boolalpha << prima << " " << seconda << " " << conto.saldo() << "\n";
}
```
```uscita
true false 20
```
:::
:::java
```esempio vista="perche"
// Controllo e prelievo stanno nella stessa operazione: la seconda richiesta trova il saldo già aggiornato.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il conto riunisce il saldo e le operazioni permesse.
    static class Conto {
        // Il saldo non si può toccare da fuori.
        private int saldo;
        // Il costruttore riceve il saldo iniziale.
        Conto(int saldo) { this.saldo = saldo; }
        // synchronized fa entrare un thread alla volta: controllo e prelievo avvengono insieme.
        synchronized boolean preleva(int importo) {
            // Se il saldo non basta rifiuta.
            if (saldo < importo) return false;
            // Preleva.
            saldo -= importo;
            // Prelievo riuscito.
            return true;
        }
        // Anche la lettura aspetta che un prelievo in corso sia finito.
        synchronized int saldo() { return saldo; }
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Crea il conto.
        Conto conto = new Conto(100);
        // Il primo prelievo riesce, il secondo viene rifiutato.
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
; Controllo e prelievo stanno nella stessa operazione: la seconda richiesta trova il saldo già aggiornato.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Il denaro sul conto.
saldo dq 100

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; preleva: 1 se il saldo bastava. Con più nuclei la scrittura userebbe lock cmpxchg.
preleva:
    ; Legge il saldo.
    mov rcx, [saldo]
    ; La risposta parte da 0, rifiutato.
    mov rax, 0
    ; Confronta il saldo con la richiesta.
    cmp rcx, rdi
    ; Se non basta resta il rifiuto.
    jl .fine
    ; Preleva.
    sub rcx, rdi
    ; Scrive il nuovo saldo.
    mov [saldo], rcx
    ; 1 significa riuscito.
    mov rax, 1
; Il punto di uscita.
.fine:
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; La prima richiesta.
    mov rdi, 80
    ; Chiama la funzione.
    call preleva
    ; Riuscita: 1.
    mov rbx, rax
    ; La seconda richiesta.
    mov rdi, 80
    ; Chiama la funzione.
    call preleva
    ; Rifiutata: 0.
    mov r12, rax
    ; Il saldo è giusto.
    mov r13, [saldo]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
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
// Controllo e prelievo stanno nella stessa operazione: la seconda richiesta trova il saldo già aggiornato.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Il denaro sul conto.
saldo: .quad 100

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// preleva: 1 se il saldo bastava. Con più nuclei si userebbero ldxr e stxr.
preleva:
    // L’indirizzo del saldo.
    ldr x9, =saldo
    // Legge il saldo.
    ldr x1, [x9]
    // Toglie la richiesta e aggiorna i flag.
    subs x1, x1, x0
    // Se il risultato è negativo il saldo non basta.
    b.lt 1f
    // Scrive il nuovo saldo.
    str x1, [x9]
    // 1 significa riuscito.
    mov x0, #1
    // Torna a chi ha chiamato.
    ret
// Il caso del rifiuto: il saldo non è stato toccato.
1:  mov x0, #0
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // La prima richiesta.
    mov x0, #80
    // Chiama la funzione.
    bl preleva
    // Riuscita: 1.
    mov x19, x0
    // La seconda richiesta.
    mov x0, #80
    // Chiama la funzione.
    bl preleva
    // Rifiutata: 0.
    mov x20, x0
    // L’indirizzo del saldo.
    ldr x9, =saldo
    // Il saldo è giusto.
    ldr x21, [x9]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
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
