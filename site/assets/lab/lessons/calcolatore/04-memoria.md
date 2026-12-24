---
titolo: La memoria di un programma
obiettivo: Distinguere stack e heap, copia e condivisione di un valore.
---
Il sistema operativo assegna a ogni programma una propria zona di memoria, divisa in parti con compiti diversi.

| Parte | Contenuto | Durata |
|---|---|---|
| Codice | le istruzioni | tutta l’esecuzione |
| Dati | costanti e variabili globali | tutta l’esecuzione |
| Stack | un riquadro per ogni funzione in corso | fino al termine della funzione |
| Heap | oggetti creati durante l’esecuzione | finché servono |

## Lo stack e le chiamate

Quando una funzione comincia, in cima allo stack si aggiunge il suo riquadro. Contiene gli argomenti, le variabili locali e l’indirizzo a cui tornare. Quando la funzione termina il riquadro sparisce e si riprende dal punto della chiamata. L’ultimo aggiunto è sempre il primo a essere tolto.

Una funzione può chiamare se stessa, perché ogni chiamata ha il proprio riquadro.

:::python
```esempio vista=perche
# Calcola 3 × 2 × 1 con una funzione che richiama sé stessa: ogni chiamata ha un proprio riquadro sullo stack.

# La funzione riceve un numero.
def fattoriale(n):
    # Il caso più semplice: qui le chiamate si fermano.
    if n == 1:
        # Restituisce 1 e il suo riquadro scompare.
        return 1
    # Per calcolare il risultato aspetta quello della chiamata seguente.
    return n * fattoriale(n - 1)

# La prima chiamata.
print(fattoriale(3))
```
```uscita
6
```
:::
:::cpp
```esempio vista=perche
// Calcola 3 × 2 × 1 con una funzione che richiama sé stessa: ogni chiamata ha un proprio riquadro sullo stack.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// La funzione riceve un numero.
int fattoriale(int n) {
    // Il caso più semplice: qui le chiamate si fermano.
    if (n == 1) {
        // Restituisce 1 e il suo riquadro scompare.
        return 1;
    }
    // Per calcolare il risultato aspetta quello della chiamata seguente.
    return n * fattoriale(n - 1);
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // La prima chiamata.
    std::cout << fattoriale(3) << "\n";
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
6
```
:::
:::java
```esempio vista=perche
// Calcola 3 × 2 × 1 con una funzione che richiama sé stessa: ogni chiamata ha un proprio riquadro sullo stack.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il metodo riceve un numero.
    static int fattoriale(int n) {
        // Il caso più semplice: qui le chiamate si fermano.
        if (n == 1) {
            // Restituisce 1 e il suo riquadro scompare.
            return 1;
        }
        // Per calcolare il risultato aspetta quello della chiamata seguente.
        return n * fattoriale(n - 1);
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // La prima chiamata.
        System.out.println(fattoriale(3));
    }
}
```
```uscita
6
```
:::
:::r
```esempio vista=perche
# Calcola 3 × 2 × 1 con una funzione che richiama sé stessa: ogni chiamata ha un proprio riquadro sullo stack.

# La funzione riceve un numero.
fattoriale <- function(n) {
  # Il caso più semplice: qui le chiamate si fermano.
  if (n == 1) {
    # Restituisce 1 e il suo riquadro scompare.
    return(1)
  }
  # Per calcolare il risultato aspetta quello della chiamata seguente.
  n * fattoriale(n - 1)
}
# La prima chiamata.
print(fattoriale(3))
```
```uscita
[1] 6
```

In R il posto delle variabili locali è un ambiente, una tabella di nomi creata per ogni chiamata.
:::
:::assembly
```esempio vista=perche
; Calcola 3 × 2 × 1 con una funzione che richiama sé stessa: ogni chiamata ha un proprio riquadro sullo stack.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; fattoriale: n in rdi, risultato in rax
fattoriale:
    ; Conserva sullo stack l’inizio del riquadro di chi ha chiamato.
    push rbp
    ; Da qui comincia il riquadro di questa chiamata.
    mov rbp, rsp
    ; Riserva sedici byte per una variabile locale.
    sub rsp, 16
    ; Vi mette il numero ricevuto.
    mov [rbp - 8], rdi
    ; Il risultato del caso più semplice.
    mov rax, 1
    ; Confronta il numero con 1.
    cmp rdi, 1
    ; Se non è più grande il risultato è pronto.
    jle .fine
    ; Il numero precedente.
    dec rdi
    ; Chiama sé stessa: nasce un altro riquadro.
    call fattoriale
    ; Moltiplica il risultato per il numero conservato.
    imul rax, [rbp - 8]
; Il punto di uscita.
.fine:
    ; leave toglie il riquadro.
    leave
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Il numero di cui calcolare il fattoriale.
    mov rdi, 3
    ; La prima chiamata.
    call fattoriale
    ; Conserva il risultato, 6.
    mov rbx, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 6
```

Il registro `rsp` indica la cima dello stack, `rbp` l’inizio del riquadro in uso. All’indirizzo contenuto in `rbp` si trova il valore precedente di `rbp`, otto byte più avanti l’indirizzo di ritorno depositato da `call`; le variabili locali occupano gli indirizzi che precedono. Lo stack cresce infatti verso gli indirizzi più bassi.
:::
:::arm
```esempio vista=perche
// Calcola 3 × 2 × 1 con una funzione che richiama sé stessa: ogni chiamata ha un proprio riquadro sullo stack.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// fattoriale: n in x0, risultato in x0
fattoriale:
    // Riserva 32 byte e vi salva l’indirizzo di ritorno, che la prossima chiamata cambierebbe.
    stp x29, x30, [sp, #-32]!
    // Da qui comincia il riquadro di questa chiamata.
    mov x29, sp
    // Conserva nel riquadro il numero ricevuto.
    str x0, [x29, #16]
    // Lo confronta con 1.
    cmp x0, #1
    // Se non è più grande va al caso più semplice.
    b.le 1f
    // Il numero precedente.
    sub x0, x0, #1
    // Chiama sé stessa: nasce un altro riquadro.
    bl fattoriale
    // Riprende il numero conservato.
    ldr x1, [x29, #16]
    // Lo moltiplica per il risultato.
    mul x0, x0, x1
    // Va all’uscita.
    b 2f
// Il caso più semplice: il risultato è 1.
1:  mov x0, #1
// Toglie il riquadro.
2:  ldp x29, x30, [sp], #32
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Il numero di cui calcolare il fattoriale.
    mov x0, #3
    // La prima chiamata.
    bl fattoriale
    // Conserva il risultato, 6.
    mov x19, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 6
```

Il registro `sp` indica la cima dello stack, `x29` il riquadro in uso. L’istruzione `bl` mette l’indirizzo di ritorno in `x30`; poiché la chiamata seguente lo riscrive, la funzione lo deposita nel proprio riquadro insieme al valore precedente di `x29`. Lo stack cresce verso gli indirizzi più bassi, di 16 byte per volta o di un loro multiplo.
:::

Fermando l’esecuzione quando `n` vale 1 si vedono tre riquadri di `fattoriale`, ciascuno con il proprio `n`. Se la condizione di arresto manca, i riquadri aumentano fino a riempire lo spazio disponibile: è l’errore di stack esaurito.

:::cpp
Lo stesso riquadro contiene variabili e indirizzo di ritorno, uno vicino all’altra. Un programma che scrive oltre la fine di un array può quindi modificare quell’indirizzo e far proseguire l’esecuzione altrove: su questo errore, il buffer overflow, si basano molti attacchi informatici.
:::
:::assembly
Variabili locali e indirizzo di ritorno sono vicini. Un programma che scrive oltre lo spazio di una variabile può modificare quell’indirizzo, e `ret` salterà dove dice il nuovo valore: su questo errore, il buffer overflow, si basano molti attacchi informatici.
:::
:::arm
Variabili locali e indirizzo di ritorno sono vicini. Un programma che scrive oltre lo spazio di una variabile può modificare quell’indirizzo; quando `ldp` lo riporta in `x30`, `ret` salterà dove dice il nuovo valore. Su questo errore, il buffer overflow, si basano molti attacchi informatici. I processori ARM recenti possono firmare l’indirizzo prima di depositarlo e controllare la firma al ritorno.
:::

:::python cpp java r
## Lo heap e gli oggetti

Una lista che cresce o un testo di lunghezza variabile non hanno una dimensione nota in anticipo. Il loro spazio si chiede durante l’esecuzione e si trova nello heap. Nello stack resta un riferimento, cioè la posizione dell’oggetto.
:::
:::assembly arm
## I dati e lo heap

La sezione `.data` contiene valori noti in anticipo. Quando la quantità di dati si conosce soltanto durante l’esecuzione, un programma chiede altra memoria al sistema operativo, con i servizi `brk` o `mmap`, e la divide in blocchi: questa zona è lo heap. I linguaggi ad alto livello lo fanno al posto del programmatore.

Il servizio `brk` sposta la fine dello heap. Con l’argomento 0 risponde soltanto dove si trova adesso; con un indirizzo più alto, la memoria fra la vecchia fine e la nuova diventa utilizzabile.
:::
:::assembly
```esempio vista="cache"
; Chiede al sistema altra memoria e la usa: è così che cresce lo heap.

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; Il programma comincia da qui.
_start:
    ; Richiesta numero 12, brk: sposta la fine dello heap.
    mov rax, 12
    ; Con 0 chiede soltanto dove si trova adesso.
    mov rdi, 0
    ; In rax arriva la fine attuale.
    syscall
    ; La conserva: da qui comincerà la memoria nuova.
    mov r13, rax

    ; lea calcola un indirizzo sedici byte più avanti.
    lea rdi, [r13+16]
    ; Di nuovo brk.
    mov rax, 12
    ; Il sistema sposta la fine: ora ci sono sedici byte in più.
    syscall

    ; La memoria nuova si usa come l’altra.
    mov qword [r13], 40
    ; Aggiunge 2 al valore che contiene.
    add qword [r13], 2
    ; Lo rilegge: 42.
    mov rbx, [r13]

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 42
```
:::
:::arm
```esempio vista="cache"
// Chiede al sistema altra memoria e la usa: è così che cresce lo heap.

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// Il programma comincia da qui.
_start:
    // Richiesta numero 214, brk: sposta la fine dello heap.
    mov x8, #214
    // Con 0 chiede soltanto dove si trova adesso.
    mov x0, #0
    // In x0 arriva la fine attuale.
    svc #0
    // La conserva: da qui comincerà la memoria nuova.
    mov x20, x0

    // Sedici byte più avanti.
    add x0, x20, #16
    // Di nuovo brk.
    mov x8, #214
    // Il sistema sposta la fine: ora ci sono sedici byte in più.
    svc #0

    // Un valore da scrivere.
    mov x1, #40
    // La memoria nuova si usa come l’altra.
    str x1, [x20]
    // Lo rilegge.
    ldr x2, [x20]
    // Aggiunge 2.
    add x2, x2, #2
    // Lo riscrive.
    str x2, [x20]
    // Lo rilegge per controllo: 42.
    ldr x19, [x20]

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 42
```
:::

:::python
La conseguenza più importante riguarda l’assegnazione: fa indicare a un nome un oggetto e non copia l’oggetto.

```esempio vista=perche
# Mostra quando due nomi indicano lo stesso dato e quando ne nasce una copia.

# Crea una lista.
voti = [24, 30]
# Un secondo nome per la stessa lista: non nasce alcuna copia.
altri = voti
# La modifica passa dal secondo nome…
altri.append(27)
# … e si vede dal primo.
print(voti)
# copy() crea una lista nuova con gli stessi valori.
copia = voti.copy()
# La modifica riguarda soltanto la copia.
copia.append(18)
# L’originale non è cambiata.
print(voti)
```
```uscita
[24, 30, 27]
[24, 30, 27]
```

`voti` e `altri` sono due nomi della stessa lista, perciò la modifica si vede da entrambi. `copia` indica invece una lista nuova. Con i numeri e i testi la distinzione non si nota, perché questi oggetti non cambiano: un’operazione ne produce sempre uno nuovo.

Ogni oggetto conta quanti riferimenti lo indicano. Quando il conto arriva a zero l’interprete libera la sua memoria; un secondo meccanismo si occupa degli oggetti che si indicano a vicenda.
:::
:::cpp
In C++ l’assegnazione copia il valore, anche quello di un oggetto grande. Un puntatore o un riferimento permettono di condividerlo.

```esempio vista=perche
// Mostra quando due nomi indicano lo stesso dato e quando ne nasce una copia.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un elenco di due numeri.
    std::vector<int> voti{24, 30};
    // In C++ l’assegnazione copia tutti i valori.
    std::vector<int> copia = voti;
    // Il segno & crea invece un altro nome per lo stesso elenco.
    std::vector<int>& altro = voti;
    // Aggiunge un valore passando dal secondo nome.
    altro.push_back(27);
    // voti ha tre elementi, la copia due.
    std::cout << voti.size() << " " << copia.size() << "\n";
    // new crea un numero nello heap e ne dà l’indirizzo.
    int* p = new int(18);
    // delete lo libera: in C++ tocca al programma.
    delete p;
    // Restituisce 0 al sistema: il programma è finito senza errori.
    return 0;
}
```
```uscita
3 2
```

`copia` ha i propri elementi, `altro` è un secondo nome di `voti`. La memoria chiesta con `new` resta occupata fino a `delete`: se manca, lo spazio si perde; se avviene due volte, il programma è errato. I contenitori come `vector` se ne occupano da sé, quando la variabile esce dal suo blocco.
:::
:::java
In Java una variabile di tipo `int` o `double` contiene il valore; una variabile di tipo array o classe contiene un riferimento.

```esempio vista=perche
// Mostra quando due nomi indicano lo stesso dato e quando ne nasce una copia.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Una variabile semplice contiene il valore.
        int a = 24;
        // Assegnarla copia il valore.
        int b = a;
        // Cambiare b non cambia a.
        b = 30;
        // Una variabile di tipo array contiene un riferimento.
        int[] voti = {24, 30};
        // Assegnarla copia il riferimento: l’array resta uno solo.
        int[] altri = voti;
        // La modifica passa dal secondo nome…
        altri[0] = 18;
        // … e si vede dal primo: scrive 24 e 18.
        System.out.println(a + " " + voti[0]);
    }
}
```
```uscita
24 18
```

La modifica di `b` lascia `a` com’era, perché il valore è stato copiato. `voti` e `altri` portano allo stesso array, perciò la modifica si vede da entrambi. Quando nessuna variabile conduce più a un oggetto, il garbage collector può liberarne la memoria.
:::
:::r
In R l’assegnazione lega un nome a un vettore, e il vettore viene copiato soltanto quando uno dei nomi lo modifica.

```esempio vista=perche
# Mostra quando due nomi indicano lo stesso dato e quando ne nasce una copia.

# Crea un vettore.
voti <- c(24, 30)
# Per ora i due nomi indicano lo stesso vettore.
altri <- voti
# Quando uno dei due cambia, R ne fa una copia.
altri[1] <- 18
# L’originale è rimasto com’era.
print(voti)
# La copia contiene il valore nuovo.
print(altri)
```
```uscita
[1] 24 30
[1] 18 30
```

Dopo la seconda riga i due nomi indicano lo stesso vettore. La terza riga ne modifica uno: in quel momento R crea la copia, e `voti` resta com’era. Una modifica ripetuta in un ciclo su un vettore con due nomi costa quindi una copia intera al primo giro. Quando nessun nome indica più un vettore, il garbage collector può liberarne la memoria.
:::
