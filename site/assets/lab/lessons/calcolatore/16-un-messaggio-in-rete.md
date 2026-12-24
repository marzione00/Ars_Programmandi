---
titolo: Un messaggio in rete
obiettivo: Seguire un testo da un calcolatore all’altro, diviso in pacchetti.
---
Due programmi su calcolatori diversi si scambiano byte. Fra loro ci sono cavi, onde radio e apparecchi che appartengono a persone diverse: per intendersi tutti seguono regole comuni, i protocolli, disposti a strati.

| Strato | Di che cosa si occupa | Esempio |
|---|---|---|
| applicazione | il significato del messaggio | HTTP, posta elettronica |
| trasporto | l’ordine e l’arrivo di tutti i pezzi | TCP, UDP, QUIC |
| rete | la strada fino al destinatario | IP |
| collegamento | il tratto fra due apparecchi vicini | Ethernet, Wi-Fi |

Ogni strato aggiunge davanti ai dati la propria intestazione, come una busta dentro un’altra, e chi riceve le apre nell’ordine inverso.

## Pacchetti

Un messaggio lungo viene diviso in pacchetti di circa 1500 byte, che viaggiano ciascuno per conto proprio. Possono seguire strade diverse, arrivare in disordine, andare perduti. Il protocollo TCP numera i byte: chi riceve li rimette in ordine e conferma ciò che ha avuto, chi trasmette rispedisce quello che non è stato confermato.

## Accorgersi di un errore

Un disturbo può cambiare qualche bit. Chi trasmette aggiunge una somma di controllo, chi riceve la ricalcola: se non coincide il pacchetto viene scartato. La somma usata da IP e TCP divide i dati in gruppi di 16 bit, li somma, rimette in fondo i riporti e inverte il risultato. Il programma la calcola su quattro gruppi, poi verifica: sommando anche il controllo si ottiene zero.
:::r
```esempio vista="perche"
# Calcola il codice di controllo di un messaggio di rete e scopre se è stato alterato durante il viaggio.

# Riceve il messaggio diviso in gruppi di 16 bit.
controllo <- function(gruppi) {
  # Li somma.
  somma <- sum(gruppi)
  # Finché la somma non entra in 16 bit riporta in fondo ciò che avanza.
  while (somma > 65535) somma <- somma %% 65536 + somma %/% 65536
  # Il codice è ciò che manca per arrivare a tutti 1.
  65535 - somma
}
# Quattro gruppi di un messaggio, in base sedici.
dati <- c(0x4500, 0x0073, 0xF000, 0x4011)
# Calcola il codice da spedire insieme al messaggio.
codice <- controllo(dati)
# Lo mostra in base sedici.
sprintf("%X", as.integer(codice))
# Chi riceve rifà il conto con il codice compreso: zero significa che tutto è arrivato bene.
controllo(c(dati, codice))
# Con un bit cambiato il risultato non è più zero.
controllo(c(0x4501, dati[-1], codice)) == 0
```
```uscita
[1] "8A7A"
[1] 0
[1] FALSE
```
:::
:::python
```esempio vista="bit"
# Calcola il codice di controllo di un messaggio di rete e scopre se è stato alterato durante il viaggio.

# Riceve il messaggio diviso in gruppi di 16 bit.
def controllo(gruppi):
    # Li somma.
    somma = sum(gruppi)
    # Continua finché la somma non entra in 16 bit.
    while somma > 0xFFFF:
        # Riporta in fondo ciò che avanza.
        somma = (somma & 0xFFFF) + (somma >> 16)
    # Il codice è ciò che manca per arrivare a tutti 1.
    return 0xFFFF - somma

# Quattro gruppi di un messaggio, in base sedici.
dati = [0x4500, 0x0073, 0xF000, 0x4011]
# Calcola il codice da spedire insieme al messaggio.
codice = controllo(dati)
# Lo mostra in base sedici.
print(f"controllo {codice:X}")
# Chi riceve rifà il conto con il codice compreso: zero significa che tutto è arrivato bene.
print("integro:", controllo(dati + [codice]) == 0)
# Con un bit cambiato il risultato non è più zero.
print("alterato:", controllo([0x4501] + dati[1:] + [codice]) == 0)
```
```uscita
controllo 8A7A
integro: True
alterato: False
```
:::
:::cpp
```esempio vista="bit"
// Calcola il codice di controllo di un messaggio di rete e scopre se è stato alterato durante il viaggio.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>

// Riceve il messaggio diviso in gruppi di 16 bit.
unsigned controllo(const std::vector<unsigned>& gruppi) {
    // La somma parte da zero.
    unsigned somma = 0;
    // Aggiunge ogni gruppo.
    for (unsigned g : gruppi) somma += g;
    // Finché la somma non entra in 16 bit riporta in fondo ciò che avanza.
    while (somma > 0xFFFF) somma = (somma & 0xFFFF) + (somma >> 16);
    // Il codice è ciò che manca per arrivare a tutti 1.
    return 0xFFFF - somma;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Quattro gruppi di un messaggio, in base sedici.
    std::vector<unsigned> dati{0x4500, 0x0073, 0xF000, 0x4011};
    // Calcola il codice.
    unsigned codice = controllo(dati);
    // Lo mostra in base sedici.
    std::cout << "controllo " << std::hex << std::uppercase << codice << "\n" << std::boolalpha;
    // Lo spedisce insieme al messaggio.
    dati.push_back(codice);
    // Chi riceve rifà il conto: zero significa che tutto è arrivato bene.
    std::cout << "integro: " << (controllo(dati) == 0) << "\n";
    // Un bit cambia durante il viaggio.
    dati[0] = 0x4501;
    // Il risultato non è più zero.
    std::cout << "alterato: " << (controllo(dati) == 0) << "\n";
}
```
```uscita
controllo 8A7A
integro: true
alterato: false
```
:::
:::java
```esempio vista="bit"
// Calcola il codice di controllo di un messaggio di rete e scopre se è stato alterato durante il viaggio.

// In Java tutto il codice sta dentro una classe: questa si chiama Main.
public class Main {
    // Riceve il messaggio diviso in gruppi di 16 bit.
    static int controllo(int[] gruppi) {
        // La somma parte da zero.
        int somma = 0;
        // Aggiunge ogni gruppo.
        for (int g : gruppi) somma += g;
        // Finché la somma non entra in 16 bit riporta in fondo ciò che avanza.
        while (somma > 0xFFFF) somma = (somma & 0xFFFF) + (somma >> 16);
        // Il codice è ciò che manca per arrivare a tutti 1.
        return 0xFFFF - somma;
    }

    // Il programma comincia da qui: main è il primo metodo eseguito.
    public static void main(String[] args) {
        // Quattro gruppi di un messaggio e il posto per il codice.
        int[] dati = {0x4500, 0x0073, 0xF000, 0x4011, 0};
        // Calcola il codice e lo aggiunge al messaggio.
        dati[4] = controllo(dati);
        // Lo mostra in base sedici.
        System.out.println("controllo " + Integer.toHexString(dati[4]).toUpperCase());
        // Chi riceve rifà il conto: zero significa che tutto è arrivato bene.
        System.out.println("integro: " + (controllo(dati) == 0));
        // Un bit cambia durante il viaggio.
        dati[0] = 0x4501;
        // Il risultato non è più zero.
        System.out.println("alterato: " + (controllo(dati) == 0));
    }
}
```
```uscita
controllo 8A7A
integro: true
alterato: false
```
:::
:::assembly
```esempio vista="bit"
; Calcola il codice di controllo di un messaggio di rete e scopre se è stato alterato durante il viaggio.

; Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
section .data
; Quattro gruppi di 16 bit e il posto per il codice.
dati dw 0x4500, 0x0073, 0xF000, 0x4011, 0

; Da qui in poi ci sono le istruzioni del programma.
section .text
; Rende visibile al sistema il punto di partenza.
global _start

; La funzione che calcola il codice.
controllo:
    ; La somma.
    mov rax, 0
    ; La posizione del gruppo.
    mov rcx, 0
; L’inizio del ciclo.
.giro:
    ; Legge un gruppo di due byte.
    movzx rdx, word [dati + rcx*2]
    ; Lo aggiunge.
    add rax, rdx
    ; Passa al seguente.
    inc rcx
    ; Confronta con 5.
    cmp rcx, 5
    ; Se ne restano ripete.
    jl .giro
; Ora i riporti.
.riporti:
    ; Copia la somma.
    mov rdx, rax
    ; Prende ciò che supera i 16 bit.
    shr rdx, 16
    ; Se non avanza nulla ha finito.
    jz .fine
    ; Tiene i 16 bit più bassi.
    and rax, 0xFFFF
    ; Vi aggiunge ciò che avanzava.
    add rax, rdx
    ; Controlla di nuovo.
    jmp .riporti
; La somma entra in 16 bit.
.fine:
    ; Inverte i 16 bit: è il codice.
    xor rax, 0xFFFF
    ; Torna a chi ha chiamato.
    ret

; Il programma comincia da qui.
_start:
    ; Calcola il codice del messaggio.
    call controllo
    ; Il codice da spedire.
    mov rbx, rax
    ; Lo aggiunge al messaggio.
    mov [dati + 8], ax
    ; Chi riceve rifà il conto.
    call controllo
    ; Zero: i dati sono integri.
    mov r12, rax

    ; Prepara la richiesta al sistema numero 60: terminare il programma.
    mov rax, 60
    ; Il codice 0 dice che tutto è andato bene.
    mov rdi, 0
    ; Chiede al sistema di eseguire: qui il programma finisce.
    syscall
```
```registri
rbx = 35450
r12 = 0
```
:::
:::arm
```esempio vista="bit"
// Calcola il codice di controllo di un messaggio di rete e scopre se è stato alterato durante il viaggio.

// Da qui in poi ci sono i dati, già scritti in memoria alla partenza.
.data
// Quattro gruppi di 16 bit e il posto per il codice.
dati: .hword 0x4500, 0x0073, 0xF000, 0x4011, 0

// Da qui in poi ci sono le istruzioni del programma.
.text
// Rende visibile al sistema il punto di partenza.
.global _start

// La funzione che calcola il codice.
controllo:
    // L’indirizzo del messaggio.
    ldr x1, =dati
    // Quanti gruppi restano.
    mov x2, #5
    // La somma.
    mov x0, #0
// L’inizio del ciclo: legge un gruppo di due byte e avanza.
1:  ldrh w3, [x1], #2
    // Lo aggiunge.
    add x0, x0, x3
    // Un gruppo in meno.
    subs x2, x2, #1
    // Se ne restano ripete.
    b.ne 1b
// Prende ciò che supera i 16 bit.
2:  lsr x3, x0, #16
    // Se non avanza nulla ha finito.
    cbz x3, 3f
    // Tiene i 16 bit più bassi.
    and x0, x0, #0xFFFF
    // Vi aggiunge ciò che avanzava.
    add x0, x0, x3
    // Controlla di nuovo.
    b 2b
// Inverte i 16 bit: è il codice.
3:  eor x0, x0, #0xFFFF
    // Torna a chi ha chiamato.
    ret

// Il programma comincia da qui.
_start:
    // Calcola il codice del messaggio.
    bl controllo
    // Il codice da spedire.
    mov x19, x0
    // L’indirizzo del messaggio.
    ldr x1, =dati
    // Aggiunge il codice in fondo.
    strh w0, [x1, #8]
    // Chi riceve rifà il conto.
    bl controllo
    // Zero: i dati sono integri.
    mov x20, x0

    // Il codice 0 dice che tutto è andato bene.
    mov x0, #0
    // Prepara la richiesta al sistema numero 93: terminare il programma.
    mov x8, #93
    // Chiede al sistema di eseguire: qui il programma finisce.
    svc #0
```
```registri
x19 = 35450
x20 = 0
```
:::
Questa somma protegge dai guasti: chi altera un pacchetto di proposito può ricalcolarla. Contro un cambiamento volontario serve un codice che dipenda da una chiave segreta.

## Dal nome all’indirizzo

Gli apparecchi in rete hanno un indirizzo numerico. Il nome di un sito viene tradotto da un servizio distribuito, il DNS, a cui il calcolatore si rivolge quando non ricorda già la risposta. Una volta trovato l’indirizzo, un secondo numero, la porta, dice a quale programma consegnare i dati: 443 è quella dei siti web protetti.

## Una busta chiusa

I pacchetti attraversano apparecchi altrui, che potrebbero leggerli o modificarli. Con HTTPS i due estremi concordano una chiave valida per quella sola conversazione e cifrano tutto. Il sito dimostra la propria identità con un certificato, firmato da un’autorità che il browser conosce. Chi sta nel mezzo vede ancora con chi si parla e quanti byte passano; il contenuto gli resta nascosto.
