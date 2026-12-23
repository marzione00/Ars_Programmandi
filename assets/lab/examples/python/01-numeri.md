---
titolo: Numeri e calcoli
obiettivo: Operazioni, arrotondamenti, conversioni e numeri senza limiti di grandezza.
---

## Area e perimetro {#area}
Due misure, due formule e un risultato con l’unità scritta accanto.

```esempio
# Calcola l’area e il perimetro di un rettangolo a partire dai suoi due lati.

# Crea la variabile base e le dà il valore 12.5. Il separatore dei decimali è il punto.
base = 12.5
# Crea la variabile altezza e le dà il valore 8.
altezza = 8
# print() scrive sullo schermo: un testo fra virgolette, il risultato di base per altezza, l’unità di misura.
print("Area:", base * altezza, "cm²")
# Il perimetro è il doppio della somma dei due lati. Le parentesi fanno calcolare prima la somma.
print("Perimetro:", 2 * (base + altezza), "cm")
```
```uscita
Area: 100.0 cm²
Perimetro: 41.0 cm
```

## Quoziente e resto {#resto}
`//` dà il quoziente intero e `%` il resto: insieme trasformano i minuti in ore e minuti.

```esempio
# Trasforma una durata in minuti in ore e minuti, usando la divisione con il resto.

# La durata da convertire, in minuti.
durata = 137
# // divide e tiene la parte intera: quante ore complete ci sono.
ore = durata // 60
# % dà il resto della divisione: i minuti che avanzano.
minuti = durata % 60
# Nella stringa che comincia con f, al posto delle graffe compaiono i valori delle variabili.
print(f"{durata} minuti sono {ore} ore e {minuti} minuti")
```
```uscita
137 minuti sono 2 ore e 17 minuti
```

## Temperature {#temperature}
La formula di conversione applicata a una serie di valori, con una cifra decimale.

```esempio
# Scrive una tabella di temperature da −10 a 40 gradi Celsius con il valore in gradi Fahrenheit.

# Ripete le righe rientrate con celsius che va da −10 a 40, di 10 in 10. Il limite 41 è escluso.
for celsius in range(-10, 41, 10):
    # Applica la formula di conversione.
    fahrenheit = celsius * 9 / 5 + 32
    # Scrive una riga: :4 riserva quattro posti, :5.1f cinque posti con un decimale, così le colonne restano allineate.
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
# Mostra come cresce una somma di denaro in cinque anni, quando ogni anno l’interesse si aggiunge al capitale.

# Il capitale iniziale.
capitale = 1000
# Il tasso annuo: 0.03 significa 3 per cento.
tasso = 0.03
# Ripete le righe rientrate per gli anni da 1 a 5.
for anno in range(1, 6):
    # Il nuovo capitale è quello di prima aumentato del 3 per cento.
    capitale = capitale * (1 + tasso)
    # Scrive l’anno e il capitale con due cifre decimali.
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
# Mostra che 0.1 + 0.2 per il calcolatore non è esattamente 0.3, e come si confrontano due numeri decimali.

# Carica math, il modulo con le funzioni matematiche.
import math

# Calcola la somma.
somma = 0.1 + 0.2
# La scrive: compaiono le cifre che il calcolatore conserva davvero.
print(somma)
# Il confronto con == risponde False, cioè falso.
print(somma == 0.3)
# isclose() risponde True, vero, perché accetta una differenza piccolissima.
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
# Calcola un conto con l’imposta senza gli errori dei numeri decimali del calcolatore.

# Prende dal modulo decimal il tipo Decimal, che lavora in base 10, e la regola di arrotondamento.
from decimal import Decimal, ROUND_HALF_UP

# Crea il prezzo a partire da un testo, così resta esatto.
prezzo = Decimal("19.90")
# Tre pezzi allo stesso prezzo.
totale = prezzo * 3
# Calcola il 22 per cento e lo arrotonda ai centesimi; il mezzo centesimo va verso l’alto.
iva = (totale * Decimal("0.22")).quantize(Decimal("0.01"), ROUND_HALF_UP)
# Scrive il totale prima dell’imposta.
print("Imponibile", totale)
# Scrive l’imposta.
print("IVA", iva)
# Scrive la somma delle due.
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
# Fa i conti con le frazioni senza trasformarle in numeri decimali.

# Prende dal modulo fractions il tipo Fraction.
from fractions import Fraction

# Crea un terzo: numeratore 1, denominatore 3.
a = Fraction(1, 3)
# Crea un sesto.
b = Fraction(1, 6)
# Somma le due frazioni: il risultato è già semplificato.
print(a + b)
# Le moltiplica.
print(a * b)
# Somma 1 + 1/2 + 1/3 e così via fino a 1/10; n prende uno alla volta i valori da 1 a 10.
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
# Mostra che in Python i numeri interi possono avere quante cifre servono.

# Carica il modulo con le funzioni matematiche.
import math

# Calcola il fattoriale di 30, cioè il prodotto di tutti i numeri da 1 a 30.
n = math.factorial(30)
# Lo scrive per intero.
print(n)
# str() trasforma il numero in testo e len() ne conta i caratteri, cioè le cifre.
print("cifre:", len(str(n)))
# ** è la potenza: 2 moltiplicato per sé stesso 100 volte.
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
# Risolve le equazioni di secondo grado, ax² + bx + c = 0, e dice quante soluzioni hanno.

# Carica il modulo con la radice quadrata.
import math

# def crea una funzione: riceve i tre coefficienti.
def soluzioni(a, b, c):
    # Calcola il discriminante, che decide quante sono le soluzioni.
    delta = b * b - 4 * a * c
    # Se è negativo non ci sono soluzioni reali.
    if delta < 0:
        # return restituisce il risultato, una lista vuota, e chiude la funzione.
        return []
    # Se è zero la soluzione è una sola. Per confrontare si scrive ==.
    if delta == 0:
        # Restituisce quell’unica soluzione.
        return [-b / (2 * a)]
    # Negli altri casi calcola la radice del discriminante.
    radice = math.sqrt(delta)
    # Restituisce le due soluzioni.
    return [(-b - radice) / (2 * a), (-b + radice) / (2 * a)]

# Prova con un’equazione che ha due soluzioni, 2 e 3.
print(soluzioni(1, -5, 6))
# Prova con una che ne ha una sola.
print(soluzioni(1, 2, 1))
# Prova con una che non ne ha.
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
# Confronta quattro modi di togliere i decimali a un numero.

# Carica il modulo che contiene floor e ceil.
import math

# Ripete la riga rientrata per ciascuno dei quattro numeri.
for x in (2.5, 3.5, -2.5, 2.4):
    # round va all’intero più vicino e, a metà strada, a quello pari; floor va in basso, ceil in alto, int taglia i decimali.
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
# Scrive lo stesso numero in base 2, 8 e 16 e fa anche la strada inversa.

# Il numero in base 10.
n = 2026
# bin() lo scrive in base 2, oct() in base 8, hex() in base 16. I prefissi 0b, 0o e 0x indicano la base.
print(bin(n), oct(n), hex(n))
# int() con un secondo argomento legge un testo in quella base.
print(int("7ea", 16), int("11111101010", 2))
# Scrive il numero in base 2 su sedici posti, con zeri davanti.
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
# Calcola media, mediana e deviazione standard di cinque misure.

# Carica il modulo di statistica e gli dà il nome breve st.
import statistics as st

# Mette le misure in una lista, fra parentesi quadre.
misure = [12.1, 11.8, 12.4, 12.0, 15.9]
# La media: la somma divisa per quanti sono. round tiene due decimali.
print("media", round(st.mean(misure), 2))
# La mediana: il valore di mezzo dopo averle messe in ordine.
print("mediana", st.median(misure))
# La deviazione standard: quanto le misure si allontanano di solito dalla media.
print("deviazione standard", round(st.stdev(misure), 2))
```
```uscita
media 12.84
mediana 12.1
deviazione standard 1.72
```
