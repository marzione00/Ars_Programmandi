---
titolo: Dentro il calcolatore
obiettivo: Bit, byte, memoria e istruzioni visti da Python.
---

## Operazioni sui bit {#bit}
AND conserva, OR accende, XOR inverte, gli spostamenti moltiplicano o dividono per due.

```esempio
# Confronta due numeri bit per bit e li sposta a sinistra e a destra.

# 0b introduce un numero scritto in base 2: sono 12 e 10.
a, b = 0b1100, 0b1010
# & tiene i bit accesi in entrambi, | quelli accesi in almeno uno, ^ quelli diversi. :04b li scrive in base 2 su quattro posti.
print(f"{a & b:04b} {a | b:04b} {a ^ b:04b}")
# Spostare a sinistra di due posti moltiplica per 4, a destra divide per 4.
print(a << 2, a >> 2)
```
```uscita
1000 1110 0110
48 3
```

## Permessi in un numero {#permessi}
Ogni bit è un permesso: è il modo in cui li conservano i sistemi Unix.

```esempio
# Conserva tre permessi in un solo numero, un bit per ciascuno.

# Ogni permesso vale una potenza di 2, cioè un bit diverso.
LETTURA, SCRITTURA, ESECUZIONE = 4, 2, 1
# | accende i due bit: si può leggere ed eseguire.
permessi = LETTURA | ESECUZIONE
# & controlla un bit: è acceso, quindi la risposta è vero.
print("può leggere:", bool(permessi & LETTURA))
# Il bit della scrittura è spento.
print("può scrivere:", bool(permessi & SCRITTURA))
# |= accende anche quello.
permessi |= SCRITTURA
# Ora sono accesi tutti e tre: 4 + 2 + 1 = 7.
print(permessi)
```
```uscita
può leggere: True
può scrivere: False
7
```

## Complemento a due {#complemento}
I bit di un numero negativo a 8 bit: si invertono quelli del positivo e si aggiunge uno.

```esempio
# Mostra come i numeri negativi vengono scritti in otto bit.

# Prende quattro numeri, due dei quali negativi.
for n in (5, -5, 127, -128):
    # & 0xFF tiene otto bit; :08b li scrive. I negativi cominciano con 1.
    print(f"{n:5} {n & 0xFF:08b}")
# Rilegge il byte fb come numero con segno: è −5.
print(int.from_bytes(b"\xfb", signed=True))
```
```uscita
    5 00000101
   -5 11111011
  127 01111111
 -128 10000000
-5
```

## L’ordine dei byte {#endian}
Lo stesso numero scritto a cominciare dal byte più o dal meno significativo.

```esempio
# Mostra in quale ordine i quattro byte di un numero possono stare in memoria.

# Un numero in base 16, con quattro byte facili da riconoscere.
n = 0x11223344
# big: prima il byte più importante, come si scrive sulla carta.
print(n.to_bytes(4, "big").hex(" "))
# little: prima il meno importante, come fanno quasi tutti i processori.
print(n.to_bytes(4, "little").hex(" "))
```
```uscita
11 22 33 44
44 33 22 11
```

## Com’è fatto un numero reale {#float}
Segno, esponente e mantissa dei 64 bit di un `float`.

```esempio
# Apre un numero con la virgola e mostra le tre parti con cui è conservato: segno, esponente, mantissa.

# struct trasforma i valori nei loro byte.
import struct

# Scrive −6.25 in otto byte, li rilegge come numero intero e ne fa una fila di 64 bit.
bit = f"{struct.unpack('>Q', struct.pack('>d', -6.25))[0]:064b}"
# Il primo bit è il segno: 1 vuol dire negativo.
print("segno", bit[0])
# Gli undici successivi sono l’esponente, conservato con 1023 in più.
print("esponente", int(bit[1:12], 2) - 1023)
# Gli altri sono le cifre dopo la virgola; davanti c’è un 1 che non si scrive.
print("mantissa 1." + bit[12:].rstrip("0"))
```
```uscita
segno 1
esponente 2
mantissa 1.1001
```

## Le istruzioni dell’interprete {#bytecode}
Il compilatore di Python traduce la funzione in istruzioni, che l’interprete esegue una alla volta.

```esempio vista="istruzioni"
# Mostra due delle istruzioni in cui Python traduce una funzione prima di eseguirla.

# dis mostra le istruzioni dell’interprete.
import dis

# Una funzione con due numeri.
def media(a, b):
    # Ne calcola la media: una somma e una divisione.
    return (a + b) / 2

# Percorre le istruzioni e tiene soltanto i calcoli e la restituzione del risultato.
print([istruzione.opname for istruzione in dis.get_instructions(media)
       if istruzione.opname in ("BINARY_OP", "RETURN_VALUE")])
# Esegue la funzione.
print(media(4, 9))
```
```uscita
['BINARY_OP', 'BINARY_OP', 'RETURN_VALUE']
6.5
```

## Quanto occupa un oggetto {#dimensioni}
Una lista contiene riferimenti da otto byte a 64 bit; il motore del laboratorio è a 32 bit e ne usa quattro.

```esempio
# Confronta quanto spazio occupano in memoria oggetti piccoli e grandi.

# sys.getsizeof() dà i byte occupati da un oggetto.
import sys

# Una lista di mille elementi occupa più di una di dieci.
print(sys.getsizeof([1] * 1000) > sys.getsizeof([1] * 10))
# Anche un numero con molte cifre occupa più di uno piccolo.
print(sys.getsizeof(10 ** 100) > sys.getsizeof(1))
# Un elemento in più in una lista costa un riferimento: 8 byte, o 4 nel browser.
print("byte di un riferimento:", (sys.getsizeof([0] * 2) - sys.getsizeof([0])))
```
```uscita
True
True
byte di un riferimento: 4
```

## Un piccolo processore {#processore}
Il ciclo prendi, riconosci, esegui in una decina di righe, con due registri e un contatore di programma.

```esempio
# Simula un processore in miniatura che calcola il fattoriale di 5 con quattro tipi di istruzioni.

# Il programma da eseguire: ogni istruzione ha un nome e due operandi.
programma = [("metti", "a", 1), ("metti", "n", 5),
             # Il ciclo moltiplica a per n, diminuisce n e torna indietro finché n è maggiore di zero.
             ("moltiplica", "a", "n"), ("sottrai", "n", 1), ("salta_se", "n", 2)]
# registri conserva i valori, pc indica la prossima istruzione, passi le conta.
registri, pc, passi = {}, 0, 0
# Continua finché ci sono istruzioni.
while pc < len(programma):
    # Preleva l’istruzione indicata da pc.
    operazione, primo, secondo = programma[pc]
    # Passa alla successiva.
    pc += 1
    # Conta un passo.
    passi += 1
    # metti assegna un valore a un registro.
    if operazione == "metti":
        # Lo esegue.
        registri[primo] = secondo
    # moltiplica usa due registri.
    elif operazione == "moltiplica":
        # Lo esegue.
        registri[primo] *= registri[secondo]
    # sottrai toglie un numero da un registro.
    elif operazione == "sottrai":
        # Lo esegue.
        registri[primo] -= secondo
    # salta_se torna indietro se il registro è maggiore di zero.
    elif operazione == "salta_se" and registri[primo] > 0:
        # Cambia pc: la prossima istruzione sarà quella indicata.
        pc = secondo
# Scrive il contenuto dei registri e quante istruzioni sono state eseguite.
print(registri, "in", passi, "passi")
```
```uscita
{'a': 120, 'n': 0} in 17 passi
```

## Un addizionatore di porte logiche {#sommatore}
La somma fra interi ricostruita con AND, OR e XOR, una cifra binaria alla volta.

```esempio
# Somma due numeri come fanno i circuiti: un bit alla volta, con il riporto.

# Riceve i due numeri e quanti bit usare.
def somma(a, b, bit=8):
    # All’inizio il riporto è 0 e il risultato è vuoto.
    riporto, risultato = 0, 0
    # Lavora dal bit meno importante al più importante.
    for k in range(bit):
        # Prende il bit k di ciascun numero.
        x, y = a >> k & 1, b >> k & 1
        # Il bit della somma è acceso se fra i due bit e il riporto ce n’è un numero dispari.
        risultato |= (x ^ y ^ riporto) << k
        # C’è riporto se almeno due sono accesi.
        riporto = x & y | riporto & (x ^ y)
    # Restituisce la somma e l’ultimo riporto.
    return risultato, riporto

# Una somma che entra in otto bit.
print(somma(77, 55))
# Una somma che non ci entra: il riporto finale vale 1.
print(somma(200, 100))
```
```uscita
(132, 0)
(44, 1)
```
