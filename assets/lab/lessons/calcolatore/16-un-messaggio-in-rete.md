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
controllo <- function(gruppi) {
  somma <- sum(gruppi)
  while (somma > 65535) somma <- somma %% 65536 + somma %/% 65536
  65535 - somma
}
dati <- c(0x4500, 0x0073, 0xF000, 0x4011)
codice <- controllo(dati)
sprintf("%X", as.integer(codice))
controllo(c(dati, codice))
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
def controllo(gruppi):
    somma = sum(gruppi)
    while somma > 0xFFFF:
        somma = (somma & 0xFFFF) + (somma >> 16)
    return 0xFFFF - somma

dati = [0x4500, 0x0073, 0xF000, 0x4011]
codice = controllo(dati)
print(f"controllo {codice:X}")
print("integro:", controllo(dati + [codice]) == 0)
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
#include <iostream>
#include <vector>
#include <algorithm>

unsigned controllo(const std::vector<unsigned>& gruppi) {
    unsigned somma = 0;
    for (unsigned g : gruppi) somma += g;
    while (somma > 0xFFFF) somma = (somma & 0xFFFF) + (somma >> 16);
    return 0xFFFF - somma;
}

int main() {
    std::vector<unsigned> dati{0x4500, 0x0073, 0xF000, 0x4011};
    unsigned codice = controllo(dati);
    std::cout << "controllo " << std::hex << std::uppercase << codice << "\n" << std::boolalpha;
    dati.push_back(codice);
    std::cout << "integro: " << (controllo(dati) == 0) << "\n";
    dati[0] = 0x4501;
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
public class Main {
    static int controllo(int[] gruppi) {
        int somma = 0;
        for (int g : gruppi) somma += g;
        while (somma > 0xFFFF) somma = (somma & 0xFFFF) + (somma >> 16);
        return 0xFFFF - somma;
    }

    public static void main(String[] args) {
        int[] dati = {0x4500, 0x0073, 0xF000, 0x4011, 0};
        dati[4] = controllo(dati);
        System.out.println("controllo " + Integer.toHexString(dati[4]).toUpperCase());
        System.out.println("integro: " + (controllo(dati) == 0));
        dati[0] = 0x4501;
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
section .data
dati dw 0x4500, 0x0073, 0xF000, 0x4011, 0

section .text
global _start

controllo:
    mov rax, 0
    mov rcx, 0
.giro:
    movzx rdx, word [dati + rcx*2]
    add rax, rdx
    inc rcx
    cmp rcx, 5
    jl .giro
.riporti:
    mov rdx, rax
    shr rdx, 16
    jz .fine
    and rax, 0xFFFF
    add rax, rdx            ; i riporti tornano in fondo
    jmp .riporti
.fine:
    xor rax, 0xFFFF         ; inverte i 16 bit
    ret

_start:
    call controllo
    mov rbx, rax                ; il controllo da spedire
    mov [dati + 8], ax
    call controllo
    mov r12, rax                ; zero: i dati sono integri

    mov rax, 60
    mov rdi, 0
    syscall
```
```registri
rbx = 35450
r12 = 0
```
:::
:::arm
```esempio vista="bit"
.data
dati: .hword 0x4500, 0x0073, 0xF000, 0x4011, 0

.text
.global _start

controllo:
    ldr x1, =dati
    mov x2, #5
    mov x0, #0
1:  ldrh w3, [x1], #2
    add x0, x0, x3
    subs x2, x2, #1
    b.ne 1b
2:  lsr x3, x0, #16
    cbz x3, 3f
    and x0, x0, #0xFFFF
    add x0, x0, x3          // i riporti tornano in fondo
    b 2b
3:  eor x0, x0, #0xFFFF     // inverte i 16 bit
    ret

_start:
    bl controllo
    mov x19, x0                 // il controllo da spedire
    ldr x1, =dati
    strh w0, [x1, #8]
    bl controllo
    mov x20, x0                 // zero: i dati sono integri

    mov x0, #0
    mov x8, #93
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
