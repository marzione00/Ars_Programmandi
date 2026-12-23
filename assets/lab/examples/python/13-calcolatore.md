---
titolo: Dentro il calcolatore
obiettivo: Bit, byte, memoria e istruzioni visti da Python.
---

## Operazioni sui bit {#bit}
AND conserva, OR accende, XOR inverte, gli spostamenti moltiplicano o dividono per due.

```esempio
a, b = 0b1100, 0b1010
print(f"{a & b:04b} {a | b:04b} {a ^ b:04b}")
print(a << 2, a >> 2)
```
```uscita
1000 1110 0110
48 3
```

## Permessi in un numero {#permessi}
Ogni bit è un permesso: è il modo in cui li conservano i sistemi Unix.

```esempio
LETTURA, SCRITTURA, ESECUZIONE = 4, 2, 1
permessi = LETTURA | ESECUZIONE
print("può leggere:", bool(permessi & LETTURA))
print("può scrivere:", bool(permessi & SCRITTURA))
permessi |= SCRITTURA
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
for n in (5, -5, 127, -128):
    print(f"{n:5} {n & 0xFF:08b}")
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
n = 0x11223344
print(n.to_bytes(4, "big").hex(" "))
print(n.to_bytes(4, "little").hex(" "))
```
```uscita
11 22 33 44
44 33 22 11
```

## Com’è fatto un numero reale {#float}
Segno, esponente e mantissa dei 64 bit di un `float`.

```esempio
import struct

bit = f"{struct.unpack('>Q', struct.pack('>d', -6.25))[0]:064b}"
print("segno", bit[0])
print("esponente", int(bit[1:12], 2) - 1023)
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
import dis

def media(a, b):
    return (a + b) / 2

print([istruzione.opname for istruzione in dis.get_instructions(media)
       if istruzione.opname in ("BINARY_OP", "RETURN_VALUE")])
print(media(4, 9))
```
```uscita
['BINARY_OP', 'BINARY_OP', 'RETURN_VALUE']
6.5
```

## Quanto occupa un oggetto {#dimensioni}
Una lista contiene riferimenti da otto byte a 64 bit; il motore del laboratorio è a 32 bit e ne usa quattro.

```esempio
import sys

print(sys.getsizeof([1] * 1000) > sys.getsizeof([1] * 10))
print(sys.getsizeof(10 ** 100) > sys.getsizeof(1))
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
programma = [("metti", "a", 1), ("metti", "n", 5),
             ("moltiplica", "a", "n"), ("sottrai", "n", 1), ("salta_se", "n", 2)]
registri, pc, passi = {}, 0, 0
while pc < len(programma):
    operazione, primo, secondo = programma[pc]
    pc += 1
    passi += 1
    if operazione == "metti":
        registri[primo] = secondo
    elif operazione == "moltiplica":
        registri[primo] *= registri[secondo]
    elif operazione == "sottrai":
        registri[primo] -= secondo
    elif operazione == "salta_se" and registri[primo] > 0:
        pc = secondo
print(registri, "in", passi, "passi")
```
```uscita
{'a': 120, 'n': 0} in 17 passi
```

## Un addizionatore di porte logiche {#sommatore}
La somma fra interi ricostruita con AND, OR e XOR, una cifra binaria alla volta.

```esempio
def somma(a, b, bit=8):
    riporto, risultato = 0, 0
    for k in range(bit):
        x, y = a >> k & 1, b >> k & 1
        risultato |= (x ^ y ^ riporto) << k
        riporto = x & y | riporto & (x ^ y)
    return risultato, riporto

print(somma(77, 55))
print(somma(200, 100))
```
```uscita
(132, 0)
(44, 1)
```
