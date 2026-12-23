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
def fattoriale(n):
    if n == 1:
        return 1
    return n * fattoriale(n - 1)

print(fattoriale(3))
```
```uscita
6
```
:::
:::cpp
```esempio vista=perche
#include <iostream>

int fattoriale(int n) {
    if (n == 1) {
        return 1;
    }
    return n * fattoriale(n - 1);
}

int main() {
    std::cout << fattoriale(3) << "\n";
    return 0;
}
```
```uscita
6
```
:::
:::java
```esempio vista=perche
public class Main {
    static int fattoriale(int n) {
        if (n == 1) {
            return 1;
        }
        return n * fattoriale(n - 1);
    }

    public static void main(String[] args) {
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
fattoriale <- function(n) {
  if (n == 1) {
    return(1)
  }
  n * fattoriale(n - 1)
}
print(fattoriale(3))
```
```uscita
[1] 6
```

In R il posto delle variabili locali è un ambiente, una tabella di nomi creata per ogni chiamata.
:::
:::assembly
```esempio vista=perche
section .text
global _start

; fattoriale: n in rdi, risultato in rax
fattoriale:
    push rbp            ; conserva l'inizio del riquadro precedente
    mov rbp, rsp        ; da qui comincia il riquadro di questa chiamata
    sub rsp, 16         ; spazio per una variabile locale
    mov [rbp - 8], rdi
    mov rax, 1
    cmp rdi, 1
    jle .fine
    dec rdi
    call fattoriale
    imul rax, [rbp - 8]
.fine:
    leave               ; toglie il riquadro
    ret

_start:
    mov rdi, 3
    call fattoriale
    mov rbx, rax

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 6
```

Il registro `rsp` indica la cima dello stack, `rbp` l’inizio del riquadro in uso. All’indirizzo contenuto in `rbp` si trova il valore precedente di `rbp`, otto byte più avanti l’indirizzo di ritorno depositato da `call`; le variabili locali occupano gli indirizzi che precedono. Lo stack cresce infatti verso gli indirizzi più bassi.
:::
:::arm
```esempio vista=perche
.text
.global _start

// fattoriale: n in x0, risultato in x0
fattoriale:
    stp x29, x30, [sp, #-32]!   // un riquadro di 32 byte, con l'indirizzo di ritorno
    mov x29, sp                 // da qui comincia il riquadro di questa chiamata
    str x0, [x29, #16]          // una variabile locale
    cmp x0, #1
    b.le 1f
    sub x0, x0, #1
    bl fattoriale
    ldr x1, [x29, #16]
    mul x0, x0, x1
    b 2f
1:  mov x0, #1
2:  ldp x29, x30, [sp], #32     // toglie il riquadro
    ret

_start:
    mov x0, #3
    bl fattoriale
    mov x19, x0

    mov x0, #0
    mov x8, #93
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
section .text
global _start

_start:
    mov rax, 12             ; brk
    mov rdi, 0
    syscall                 ; in rax la fine attuale
    mov r13, rax

    lea rdi, [r13+16]       ; 16 byte in più
    mov rax, 12
    syscall

    mov qword [r13], 40     ; la memoria nuova si usa come l'altra
    add qword [r13], 2
    mov rbx, [r13]

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 42
```
:::
:::arm
```esempio vista="cache"
.text
.global _start

_start:
    mov x8, #214                // brk
    mov x0, #0
    svc #0                      // in x0 la fine attuale
    mov x20, x0

    add x0, x20, #16            // 16 byte in più
    mov x8, #214
    svc #0

    mov x1, #40
    str x1, [x20]               // la memoria nuova si usa come l'altra
    ldr x2, [x20]
    add x2, x2, #2
    str x2, [x20]
    ldr x19, [x20]

    mov x0, #0
    mov x8, #93
    svc #0
```
```registri
x19 = 42
```
:::

:::python
La conseguenza più importante riguarda l’assegnazione: fa indicare a un nome un oggetto e non copia l’oggetto.

```esempio vista=perche
voti = [24, 30]
altri = voti
altri.append(27)
print(voti)
copia = voti.copy()
copia.append(18)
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
#include <iostream>
#include <vector>

int main() {
    std::vector<int> voti{24, 30};
    std::vector<int> copia = voti;
    std::vector<int>& altro = voti;
    altro.push_back(27);
    std::cout << voti.size() << " " << copia.size() << "\n";
    int* p = new int(18);
    delete p;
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
public class Main {
    public static void main(String[] args) {
        int a = 24;
        int b = a;
        b = 30;
        int[] voti = {24, 30};
        int[] altri = voti;
        altri[0] = 18;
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
voti <- c(24, 30)
altri <- voti
altri[1] <- 18
print(voti)
print(altri)
```
```uscita
[1] 24 30
[1] 18 30
```

Dopo la seconda riga i due nomi indicano lo stesso vettore. La terza riga ne modifica uno: in quel momento R crea la copia, e `voti` resta com’era. Una modifica ripetuta in un ciclo su un vettore con due nomi costa quindi una copia intera al primo giro. Quando nessun nome indica più un vettore, il garbage collector può liberarne la memoria.
:::
