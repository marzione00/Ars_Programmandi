---
titolo: Più lavori insieme
obiettivo: Seguire due attività sugli stessi dati e riconoscere una corsa critica.
---
Un processore attuale contiene più nuclei, ciascuno capace di eseguire un programma per conto proprio. Per usarli un programma si divide in attività chiamate thread: hanno registri e stack propri e condividono tutto il resto della memoria. La condivisione è comoda e pericolosa, perché nessuno garantisce l’ordine in cui le attività procedono.

## Una somma che si perde

Aumentare di uno un contatore richiede tre passi: leggere, sommare, scrivere. Se due attività li compiono alternandosi, entrambe leggono lo stesso valore e la seconda scrittura cancella la prima. Il programma riproduce l’alternanza un passo alla volta: `a` e `b` rappresentano i registri di due nuclei.
:::r
```esempio vista="perche"
contatore <- 10
a <- contatore          # il primo nucleo legge 10
b <- contatore          # il secondo legge 10, prima che l'altro abbia scritto
a <- a + 1
b <- b + 1
contatore <- a          # il primo scrive 11
contatore <- b          # il secondo scrive ancora 11
contatore
```
```uscita
[1] 11
```
:::
:::python
```esempio vista="perche"
contatore = 10
a = contatore           # il primo nucleo legge 10
b = contatore           # il secondo legge 10, prima che l'altro abbia scritto
a = a + 1
b = b + 1
contatore = a           # il primo scrive 11
contatore = b           # il secondo scrive ancora 11
print("atteso 12, ottenuto", contatore)
```
```uscita
atteso 12, ottenuto 11
```
:::
:::cpp
```esempio vista="perche"
#include <iostream>

int main() {
    int contatore = 10;
    int a = contatore;      // il primo nucleo legge 10
    int b = contatore;      // il secondo legge 10, prima che l'altro abbia scritto
    a = a + 1;
    b = b + 1;
    contatore = a;          // il primo scrive 11
    contatore = b;          // il secondo scrive ancora 11
    std::cout << "atteso 12, ottenuto " << contatore << "\n";
}
```
```uscita
atteso 12, ottenuto 11
```
:::
:::java
```esempio vista="perche"
public class Main {
    public static void main(String[] args) {
        int contatore = 10;
        int a = contatore;      // il primo nucleo legge 10
        int b = contatore;      // il secondo legge 10, prima che l'altro abbia scritto
        a = a + 1;
        b = b + 1;
        contatore = a;          // il primo scrive 11
        contatore = b;          // il secondo scrive ancora 11
        System.out.println("atteso 12, ottenuto " + contatore);
    }
}
```
```uscita
atteso 12, ottenuto 11
```
:::
:::assembly
```esempio vista="perche"
section .data
contatore dq 10

section .text
global _start

_start:
    mov rax, [contatore]        ; il primo nucleo legge 10
    mov rcx, [contatore]        ; il secondo legge 10, prima che l'altro abbia scritto
    add rax, 1
    add rcx, 1
    mov [contatore], rax        ; il primo scrive 11
    mov [contatore], rcx        ; il secondo scrive ancora 11
    mov rbx, [contatore]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 11
```
:::
:::arm
```esempio vista="perche"
.data
contatore: .quad 10

.text
.global _start

_start:
    ldr x9, =contatore
    ldr x0, [x9]                // il primo nucleo legge 10
    ldr x1, [x9]                // il secondo legge 10, prima che l'altro abbia scritto
    add x0, x0, #1
    add x1, x1, #1
    str x0, [x9]                // il primo scrive 11
    str x1, [x9]                // il secondo scrive ancora 11
    ldr x19, [x9]

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 11
```
:::
Due aumenti hanno prodotto un solo effetto. Questo errore si chiama corsa critica: il risultato dipende da chi arriva prima. È difficile da trovare perché compare di rado, scompare quando si aggiungono controlli e non si ripete a comando.

:::java
In Java i thread si possono osservare davvero. Ciascuno dei due legge il contatore, si ferma un istante e scrive. Con **Al rallentatore** si vede il programma passare dall’uno all’altro: ogni thread ha il proprio stack, mentre `contatore` è uno solo.

```esempio vista="perche"
public class Main {
    static int contatore = 10;

    static void aumenta() {
        int letto = contatore;
        attendi();                      // qui il lavoro passa all'altro thread
        contatore = letto + 1;
    }
    static void attendi() {
        try { Thread.sleep(1); } catch (InterruptedException e) { }
    }
    public static void main(String[] args) throws InterruptedException {
        Thread a = new Thread(Main::aumenta), b = new Thread(Main::aumenta);
        a.start();
        b.start();
        a.join();
        b.join();
        System.out.println("atteso 12, ottenuto " + contatore);
    }
}
```
```uscita
atteso 12, ottenuto 11
```
:::
## Un turno per volta

La cura consiste nel rendere indivisibile il gruppo dei tre passi. Un lucchetto, detto mutex, permette a una sola attività per volta di entrare nella parte critica; le altre aspettano. Per operazioni semplici basta un’istruzione atomica, che il processore esegue senza che altri possano inserirsi.
:::cpp
In C++ si usano `std::mutex` insieme a `std::lock_guard`, che restituisce il lucchetto da sé alla fine del blocco, oppure `std::atomic<int>` per un semplice contatore.
:::
:::java
In Java si usa un blocco `synchronized`, oppure `AtomicInteger` per un semplice contatore. Le raccolte del pacchetto `java.util.concurrent` sono già protette. Qui il secondo thread trova il lucchetto occupato e aspetta che il primo abbia scritto.

```esempio vista="perche"
public class Main {
    static int contatore = 10;
    static final Object lucchetto = new Object();

    static void aumenta() {
        synchronized (lucchetto) {      // uno alla volta
            int letto = contatore;
            attendi();
            contatore = letto + 1;
        }
    }
    static void attendi() {
        try { Thread.sleep(1); } catch (InterruptedException e) { }
    }
    public static void main(String[] args) throws InterruptedException {
        Thread a = new Thread(Main::aumenta), b = new Thread(Main::aumenta);
        a.start();
        b.start();
        a.join();
        b.join();
        System.out.println("contatore " + contatore);
    }
}
```
```uscita
contatore 12
```
:::
:::python
In Python si usa `threading.Lock` con `with`. L’interprete esegue di solito un solo thread per volta, ma `contatore += 1` corrisponde a più istruzioni e l’alternanza può capitare fra l’una e l’altra.
:::
:::r
R esegue il codice in un solo thread. Il pacchetto `parallel` avvia più processi, ciascuno con la propria memoria: i risultati si riuniscono alla fine e il problema non si presenta.
:::
:::assembly
In x86 il prefisso `lock` rende atomica un’istruzione che legge e scrive la memoria, come `lock add` o `lock xadd`: gli altri nuclei non possono usare quel dato finché non è finita.
:::
:::arm
In ARM le istruzioni `ldxr` e `stxr` leggono e scrivono in modo esclusivo: se un altro nucleo ha modificato il dato nel frattempo la scrittura non avviene e il programma ripete. Le versioni recenti hanno anche `ldadd`, che fa tutto in una volta.
:::
## Quando tutti aspettano

I lucchetti hanno un rischio proprio. Se la prima attività possiede il lucchetto A e aspetta B, mentre la seconda possiede B e aspetta A, nessuna delle due prosegue: è uno stallo, in inglese deadlock. Si evita prendendo i lucchetti sempre nello stesso ordine.

## Quanto si guadagna

Con quattro nuclei il tempo si divide per quattro soltanto se tutto il lavoro si può dividere. Se una parte resta in fila, quella parte stabilisce il limite. Con un decimo del lavoro in fila, nemmeno mille nuclei fanno guadagnare più di dieci volte: è la legge di Amdahl.
:::r
```esempio vista="lavoro"
in_fila <- 0.1
nuclei <- c(1, 2, 4, 16, 1000)
round(1 / (in_fila + (1 - in_fila) / nuclei), 2)
```
```uscita
[1] 1.00 1.82 3.08 6.40 9.91
```
:::
:::python
```esempio vista="lavoro"
in_fila = 0.1
for nuclei in (1, 2, 4, 16, 1000):
    guadagno = 1 / (in_fila + (1 - in_fila) / nuclei)
    print(nuclei, "nuclei:", round(guadagno, 2))
```
```uscita
1 nuclei: 1.0
2 nuclei: 1.82
4 nuclei: 3.08
16 nuclei: 6.4
1000 nuclei: 9.91
```
:::
:::cpp
```esempio vista="lavoro"
#include <iostream>
#include <iomanip>

int main() {
    double in_fila = 0.1;
    for (int nuclei : {1, 2, 4, 16, 1000}) {
        double guadagno = 1 / (in_fila + (1 - in_fila) / nuclei);
        std::cout << nuclei << " nuclei: " << std::setprecision(3) << guadagno << "\n";
    }
}
```
```uscita
1 nuclei: 1
2 nuclei: 1.82
4 nuclei: 3.08
16 nuclei: 6.4
1000 nuclei: 9.91
```
:::
:::java
```esempio vista="lavoro"
public class Main {
    public static void main(String[] args) {
        double inFila = 0.1;
        for (int nuclei : new int[] {1, 2, 4, 16, 1000}) {
            double guadagno = 1 / (inFila + (1 - inFila) / nuclei);
            System.out.println(nuclei + " nuclei: " + Math.round(guadagno * 100) / 100.0);
        }
    }
}
```
```uscita
1 nuclei: 1.0
2 nuclei: 1.82
4 nuclei: 3.08
16 nuclei: 6.4
1000 nuclei: 9.91
```
:::
:::assembly
```esempio vista="lavoro"
section .text
global _start

_start:
    ; durata del lavoro: 100 unità, di cui 10 restano in fila
    mov rax, 90
    mov rdx, 0
    mov rcx, 4                  ; quattro nuclei
    div rcx
    lea rbx, [rax + 10]         ; durata totale
    mov rax, 90
    mov rdx, 0
    mov rcx, 1000               ; mille nuclei
    div rcx
    lea r12, [rax + 10]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 32
r12 = 10
```
:::
:::arm
```esempio vista="lavoro"
.text
.global _start

_start:
    // durata del lavoro: 100 unità, di cui 10 restano in fila
    mov x0, #90
    mov x1, #4                  // quattro nuclei
    udiv x2, x0, x1
    add x19, x2, #10            // durata totale
    mov x1, #1000               // mille nuclei
    udiv x2, x0, x1
    add x20, x2, #10

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 32
x20 = 10
```
:::
:::assembly arm
Con quattro nuclei il lavoro scende da 100 a 32 unità, trascurando i decimali; con mille nuclei scende a 10 e oltre non può andare.
:::
