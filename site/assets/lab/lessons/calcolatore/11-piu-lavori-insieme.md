---
titolo: Più lavori insieme
obiettivo: Seguire due attività sugli stessi dati e riconoscere una corsa critica.
---
Un processore attuale contiene più nuclei, ciascuno capace di eseguire un programma per conto proprio. Per usarli un programma si divide in attività chiamate thread: hanno registri e stack propri e condividono tutto il resto della memoria. La condivisione è comoda e pericolosa, perché nessuno garantisce l’ordine in cui le attività procedono.

## Una somma che si perde

Aumentare di uno un contatore richiede tre passi: leggere, sommare, scrivere. Se due attività li compiono alternandosi, entrambe leggono lo stesso valore e la seconda scrittura cancella la prima. Il programma riproduce l’alternanza un passo alla volta: `a` e `b` rappresentano i registri di due nuclei.
:::r
```esempio vista="perche"
# Due nuclei aumentano lo stesso contatore. Il programma imita l’ordine sfortunato in cui un aumento va perso.

# Il valore condiviso.
contatore <- 10
# Il primo nucleo legge 10.
a <- contatore
# Il secondo legge 10, prima che l’altro abbia scritto.
b <- contatore
# Il primo calcola 11.
a <- a + 1
# Anche il secondo calcola 11.
b <- b + 1
# Il primo scrive 11.
contatore <- a
# Il secondo scrive ancora 11.
contatore <- b
# Due aumenti, ma il valore è cresciuto di uno.
contatore
```
```uscita
[1] 11
```
:::
:::python
```esempio vista="perche"
# Due nuclei aumentano lo stesso contatore. Il programma imita l’ordine sfortunato in cui un aumento va perso.

# Il valore condiviso.
contatore = 10
# Il primo nucleo legge 10.
a = contatore
# Il secondo legge 10, prima che l’altro abbia scritto.
b = contatore
# Il primo calcola 11.
a = a + 1
# Anche il secondo calcola 11.
b = b + 1
# Il primo scrive 11.
contatore = a
# Il secondo scrive ancora 11.
contatore = b
# Due aumenti, ma il valore è cresciuto di uno.
print("atteso 12, ottenuto", contatore)
```
```uscita
atteso 12, ottenuto 11
```
:::
:::cpp
```esempio vista="perche"
// Due nuclei aumentano lo stesso contatore. Il programma imita l’ordine sfortunato in cui un aumento va perso.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il valore condiviso.
    int contatore = 10;
    // Il primo nucleo legge 10.
    int a = contatore;
    // Il secondo legge 10, prima che l’altro abbia scritto.
    int b = contatore;
    // Il primo calcola 11.
    a = a + 1;
    // Anche il secondo calcola 11.
    b = b + 1;
    // Il primo scrive 11.
    contatore = a;
    // Il secondo scrive ancora 11.
    contatore = b;
    // Due aumenti, ma il valore è cresciuto di uno.
    std::cout << "atteso 12, ottenuto " << contatore << "\n";
}
```
```uscita
atteso 12, ottenuto 11
```
:::
:::java
```esempio vista="perche"
// Due nuclei aumentano lo stesso contatore. Il programma imita l’ordine sfortunato in cui un aumento va perso.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Il valore condiviso.
        int contatore = 10;
        // Il primo nucleo legge 10.
        int a = contatore;
        // Il secondo legge 10, prima che l’altro abbia scritto.
        int b = contatore;
        // Il primo calcola 11.
        a = a + 1;
        // Anche il secondo calcola 11.
        b = b + 1;
        // Il primo scrive 11.
        contatore = a;
        // Il secondo scrive ancora 11.
        contatore = b;
        // Due aumenti, ma il valore è cresciuto di uno.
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
; Due nuclei aumentano lo stesso contatore. Il programma imita l’ordine sfortunato in cui un aumento va perso.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Il valore condiviso, in memoria.
contatore dq 10

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Il primo nucleo legge 10.
    mov rax, [contatore]
    ; Il secondo legge 10, prima che l’altro abbia scritto.
    mov rcx, [contatore]
    ; Il primo calcola 11.
    add rax, 1
    ; Anche il secondo calcola 11.
    add rcx, 1
    ; Il primo scrive 11.
    mov [contatore], rax
    ; Il secondo scrive ancora 11.
    mov [contatore], rcx
    ; Due aumenti, ma il valore è cresciuto di uno.
    mov rbx, [contatore]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 11
```
:::
:::arm
```esempio vista="perche"
// Due nuclei aumentano lo stesso contatore. Il programma imita l’ordine sfortunato in cui un aumento va perso.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Il valore condiviso, in memoria.
contatore: .quad 10

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Il suo indirizzo.
    ldr x9, =contatore
    // Il primo nucleo legge 10.
    ldr x0, [x9]
    // Il secondo legge 10, prima che l’altro abbia scritto.
    ldr x1, [x9]
    // Il primo calcola 11.
    add x0, x0, #1
    // Anche il secondo calcola 11.
    add x1, x1, #1
    // Il primo scrive 11.
    str x0, [x9]
    // Il secondo scrive ancora 11.
    str x1, [x9]
    // Due aumenti, ma il valore è cresciuto di uno.
    ldr x19, [x9]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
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
// Due thread veri aumentano lo stesso contatore senza accordarsi: un aumento va perso.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il valore condiviso.
    static int contatore = 10;

    // L’azione svolta da ciascun thread.
    static void aumenta() {
        // Legge il valore.
        int letto = contatore;
        // Qui il lavoro passa all’altro thread, che legge lo stesso valore.
        attendi();
        // Scrive il valore calcolato, cancellando l’aumento dell’altro.
        contatore = letto + 1;
    }
    // Una breve attesa.
    static void attendi() {
        // sleep() lascia il posto agli altri per un millisecondo.
        try { Thread.sleep(1); } catch (InterruptedException e) { }
    }
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) throws InterruptedException {
        // Prepara due thread con la stessa azione.
        Thread a = new Thread(Main::aumenta), b = new Thread(Main::aumenta);
        // start() mette in moto il primo.
        a.start();
        // Mette in moto il secondo.
        b.start();
        // join() aspetta la fine del primo.
        a.join();
        // Aspetta la fine del secondo.
        b.join();
        // Il risultato è 11 e non 12.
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
// Gli stessi due thread, ma con un lucchetto: uno alla volta, e nessun aumento va perso.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il valore condiviso.
    static int contatore = 10;
    // Un oggetto usato come lucchetto.
    static final Object lucchetto = new Object();

    // L’azione svolta da ciascun thread.
    static void aumenta() {
        // synchronized fa entrare un thread alla volta: l’altro aspetta fuori.
        synchronized (lucchetto) {
            // Legge il valore.
            int letto = contatore;
            // Anche durante l’attesa nessun altro può entrare.
            attendi();
            // Scrive il valore aumentato; alla graffa il lucchetto si apre.
            contatore = letto + 1;
        }
    }
    // Una breve attesa.
    static void attendi() {
        // sleep() lascia il posto agli altri per un millisecondo.
        try { Thread.sleep(1); } catch (InterruptedException e) { }
    }
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) throws InterruptedException {
        // Prepara due thread con la stessa azione.
        Thread a = new Thread(Main::aumenta), b = new Thread(Main::aumenta);
        // Mette in moto il primo.
        a.start();
        // Mette in moto il secondo.
        b.start();
        // Aspetta la fine del primo.
        a.join();
        // Aspetta la fine del secondo.
        b.join();
        // Il risultato è 12.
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
# Calcola quanto si guadagna con più nuclei quando una parte del lavoro non si può dividere.

# Un decimo del lavoro deve essere svolto in fila.
in_fila <- 0.1
# Quanti nuclei.
nuclei <- c(1, 2, 4, 16, 1000)
# Legge di Amdahl: solo la parte divisibile si accorcia. Anche con mille nuclei il guadagno non arriva a 10.
round(1 / (in_fila + (1 - in_fila) / nuclei), 2)
```
```uscita
[1] 1.00 1.82 3.08 6.40 9.91
```
:::
:::python
```esempio vista="lavoro"
# Calcola quanto si guadagna con più nuclei quando una parte del lavoro non si può dividere.

# Un decimo del lavoro deve essere svolto in fila.
in_fila = 0.1
# Prova un numero crescente di nuclei.
for nuclei in (1, 2, 4, 16, 1000):
    # Legge di Amdahl: solo la parte divisibile si accorcia.
    guadagno = 1 / (in_fila + (1 - in_fila) / nuclei)
    # Anche con mille nuclei il guadagno non arriva a 10.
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
// Calcola quanto si guadagna con più nuclei quando una parte del lavoro non si può dividere.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i comandi che decidono come appaiono i numeri.
#include <iomanip>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un decimo del lavoro deve essere svolto in fila.
    double in_fila = 0.1;
    // Prova un numero crescente di nuclei.
    for (int nuclei : {1, 2, 4, 16, 1000}) {
        // Legge di Amdahl: solo la parte divisibile si accorcia.
        double guadagno = 1 / (in_fila + (1 - in_fila) / nuclei);
        // Anche con mille nuclei il guadagno non arriva a 10.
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
// Calcola quanto si guadagna con più nuclei quando una parte del lavoro non si può dividere.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Un decimo del lavoro deve essere svolto in fila.
        double inFila = 0.1;
        // Prova un numero crescente di nuclei.
        for (int nuclei : new int[] {1, 2, 4, 16, 1000}) {
            // Legge di Amdahl: solo la parte divisibile si accorcia.
            double guadagno = 1 / (inFila + (1 - inFila) / nuclei);
            // Anche con mille nuclei il guadagno non arriva a 10.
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
; Calcola quanto dura un lavoro con più nuclei quando una parte non si può dividere.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; durata del lavoro: 100 unità, di cui 10 restano in fila
    mov rax, 90
    ; Prepara la divisione.
    mov rdx, 0
    ; Quattro nuclei.
    mov rcx, 4
    ; Divide fra loro le 90 unità.
    div rcx
    ; Aggiunge le 10 che restano in fila: 32.
    lea rbx, [rax + 10]
    ; Di nuovo le 90 unità.
    mov rax, 90
    ; Prepara la divisione.
    mov rdx, 0
    ; Mille nuclei.
    mov rcx, 1000
    ; Divide fra loro il lavoro: quasi nulla per ciascuno.
    div rcx
    ; Restano le 10 unità in fila: nessun numero di nuclei le accorcia.
    lea r12, [rax + 10]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 32
r12 = 10
```
:::
:::arm
```esempio vista="lavoro"
// Calcola quanto dura un lavoro con più nuclei quando una parte non si può dividere.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // durata del lavoro: 100 unità, di cui 10 restano in fila
    mov x0, #90
    // Quattro nuclei.
    mov x1, #4
    // Divide fra loro le 90 unità.
    udiv x2, x0, x1
    // Aggiunge le 10 che restano in fila: 32.
    add x19, x2, #10
    // Mille nuclei.
    mov x1, #1000
    // Divide fra loro il lavoro: quasi nulla per ciascuno.
    udiv x2, x0, x1
    // Restano le 10 unità in fila: nessun numero di nuclei le accorcia.
    add x20, x2, #10

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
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
