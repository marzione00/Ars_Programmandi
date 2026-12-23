---
titolo: Numeri e calcoli
obiettivo: Operazioni, arrotondamenti, conversioni e numeri senza limiti di grandezza.
---

## Area e perimetro {#area}
Due misure, due formule e un risultato con l’unità scritta accanto.

```esempio
base = 12.5
altezza = 8
print("Area:", base * altezza, "cm²")
print("Perimetro:", 2 * (base + altezza), "cm")
```
```uscita
Area: 100.0 cm²
Perimetro: 41.0 cm
```

## Quoziente e resto {#resto}
`//` dà il quoziente intero e `%` il resto: insieme trasformano i minuti in ore e minuti.

```esempio
durata = 137
ore = durata // 60
minuti = durata % 60
print(f"{durata} minuti sono {ore} ore e {minuti} minuti")
```
```uscita
137 minuti sono 2 ore e 17 minuti
```

## Temperature {#temperature}
La formula di conversione applicata a una serie di valori, con una cifra decimale.

```esempio
for celsius in range(-10, 41, 10):
    fahrenheit = celsius * 9 / 5 + 32
    print(f"{celsius:4} °C = {fahrenheit:5.1f} °F")
```
```uscita
 -10 °C =  14.0 °F
   0 °C =  32.0 °F
  10 °C =  50.0 °F
  20 °C =  68.0 °F
  30 °C =  86.0 °F
  40 °C = 104.0 °F
```

## Interesse composto {#interesse}
Ogni anno l’interesse si calcola sul capitale già aumentato.

```esempio
capitale = 1000
tasso = 0.03
for anno in range(1, 6):
    capitale = capitale * (1 + tasso)
    print(f"Anno {anno}: {capitale:.2f} euro")
```
```uscita
Anno 1: 1030.00 euro
Anno 2: 1060.90 euro
Anno 3: 1092.73 euro
Anno 4: 1125.51 euro
Anno 5: 1159.27 euro
```

## Il problema dei decimali {#decimali}
`0.1` non ha una scrittura binaria finita: la somma differisce di pochissimo da `0.3`. Il confronto giusto ammette una tolleranza.

```esempio
import math

somma = 0.1 + 0.2
print(somma)
print(somma == 0.3)
print(math.isclose(somma, 0.3))
```
```uscita
0.30000000000000004
False
True
```

## Denaro senza errori {#denaro}
Il tipo `Decimal` conserva le cifre decimali come si scrivono: è adatto agli importi.

```esempio
from decimal import Decimal, ROUND_HALF_UP

prezzo = Decimal("19.90")
totale = prezzo * 3
iva = (totale * Decimal("0.22")).quantize(Decimal("0.01"), ROUND_HALF_UP)
print("Imponibile", totale)
print("IVA", iva)
print("Totale", totale + iva)
```
```uscita
Imponibile 59.70
IVA 13.13
Totale 72.83
```

## Frazioni {#frazioni}
`Fraction` calcola con numeratore e denominatore, senza arrotondare mai.

```esempio
from fractions import Fraction

a = Fraction(1, 3)
b = Fraction(1, 6)
print(a + b)
print(a * b)
print(sum(Fraction(1, n) for n in range(1, 11)))
```
```uscita
1/2
1/18
7381/2520
```

## Numeri grandissimi {#grandi}
Un `int` di Python cresce quanto serve: il numero di cifre è limitato soltanto dalla memoria.

```esempio
import math

n = math.factorial(30)
print(n)
print("cifre:", len(str(n)))
print(2 ** 100)
```
```uscita
265252859812191058636308480000000
cifre: 33
1267650600228229401496703205376
```

## Equazione di secondo grado {#secondo-grado}
Il segno del discriminante stabilisce quante sono le soluzioni reali.

```esempio
import math

def soluzioni(a, b, c):
    delta = b * b - 4 * a * c
    if delta < 0:
        return []
    if delta == 0:
        return [-b / (2 * a)]
    radice = math.sqrt(delta)
    return [(-b - radice) / (2 * a), (-b + radice) / (2 * a)]

print(soluzioni(1, -5, 6))
print(soluzioni(1, 2, 1))
print(soluzioni(1, 0, 4))
```
```uscita
[2.0, 3.0]
[-1.0]
[]
```

## Arrotondare {#arrotondare}
`round` porta i casi a metà verso il numero pari; `floor` e `ceil` scelgono sempre la stessa direzione.

```esempio
import math

for x in (2.5, 3.5, -2.5, 2.4):
    print(x, round(x), math.floor(x), math.ceil(x), int(x))
```
```uscita
2.5 2 2 3 2
3.5 4 3 4 3
-2.5 -2 -3 -2 -2
2.4 2 2 3 2
```

## Basi di numerazione {#basi}
Lo stesso numero in base 2, 8 e 16, e il ritorno alla base 10.

```esempio
n = 2026
print(bin(n), oct(n), hex(n))
print(int("7ea", 16), int("11111101010", 2))
print(f"{n:016b}")
```
```uscita
0b11111101010 0o3752 0x7ea
2026 2026
0000011111101010
```

## Statistiche essenziali {#statistiche}
Media, mediana e deviazione standard dal modulo `statistics`.

```esempio
import statistics as st

misure = [12.1, 11.8, 12.4, 12.0, 15.9]
print("media", round(st.mean(misure), 2))
print("mediana", st.median(misure))
print("deviazione standard", round(st.stdev(misure), 2))
```
```uscita
media 12.84
mediana 12.1
deviazione standard 1.72
```
