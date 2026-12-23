---
titolo: Testi
obiettivo: Cercare, dividere, contare e formattare caratteri e parole.
---

## Iniziali maiuscole {#iniziali}
Dal nome completo alle iniziali, prendendo il primo carattere di ogni parola.

```esempio
nome = "rita levi montalcini"
iniziali = "".join(parola[0].upper() for parola in nome.split())
print(iniziali)
print(nome.title())
```
```uscita
RLM
Rita Levi Montalcini
```

## Contare le vocali {#vocali}
L’operatore `in` verifica se un carattere appartiene a un gruppo.

```esempio
testo = "La biblioteca apre alle nove"
vocali = sum(1 for carattere in testo.lower() if carattere in "aeiou")
print(vocali, "vocali su", len(testo), "caratteri")
```
```uscita
12 vocali su 28 caratteri
```

## Palindromo {#palindromo}
Si confrontano soltanto le lettere, senza spazi né maiuscole, con la sequenza rovesciata.

```esempio
def palindromo(frase):
    lettere = [c for c in frase.lower() if c.isalpha()]
    return lettere == lettere[::-1]

print(palindromo("I topi non avevano nipoti"))
print(palindromo("Domani piove"))
```
```uscita
True
False
```

## Parole più frequenti {#frequenti}
`Counter` conta gli elementi e li restituisce dal più comune.

```esempio
from collections import Counter

testo = "il gatto e il cane e il topo e la luna"
for parola, volte in Counter(testo.split()).most_common(3):
    print(f"{parola:6} {volte}")
```
```uscita
il     3
e      3
gatto  1
```

## Una tabella allineata {#tabella}
Dopo i due punti si indicano larghezza, allineamento e decimali.

```esempio
righe = [("Matita", 0.8, 12), ("Quaderno", 2.35, 4), ("Zaino", 39.9, 1)]
print(f"{'Articolo':<10}{'Prezzo':>8}{'Pezzi':>7}")
for nome, prezzo, pezzi in righe:
    print(f"{nome:<10}{prezzo:>8.2f}{pezzi:>7}")
```
```uscita
Articolo    Prezzo  Pezzi
Matita        0.80     12
Quaderno      2.35      4
Zaino        39.90      1
```

## Cifrario di Cesare {#cesare}
Ogni lettera avanza di un numero fisso di posti. È un esercizio storico: si decifra in pochi istanti.

```esempio
def cesare(testo, chiave):
    risultato = ""
    for c in testo:
        if c.isascii() and c.isalpha():
            base = ord("A") if c.isupper() else ord("a")
            c = chr((ord(c) - base + chiave) % 26 + base)
        risultato += c
    return risultato

segreto = cesare("Attraversare il fiume", 3)
print(segreto)
print(cesare(segreto, -3))
```
```uscita
Dwwudyhuvduh lo ilxph
Attraversare il fiume
```

## Anagrammi {#anagrammi}
Due parole sono anagrammi quando, ordinate le lettere, coincidono.

```esempio
def anagrammi(a, b):
    return sorted(a.lower()) == sorted(b.lower())

print(anagrammi("attore", "teatro"))
print(anagrammi("roma", "mare"))
```
```uscita
True
False
```

## Separare un nome di file {#percorso}
Il modulo `pathlib` conosce le parti di un percorso.

```esempio
from pathlib import PurePosixPath

percorso = PurePosixPath("dati/2026/misure.gennaio.csv")
print(percorso.name)
print(percorso.stem)
print(percorso.suffix)
print(percorso.parent)
```
```uscita
misure.gennaio.csv
misure.gennaio
.csv
dati/2026
```

## Espressioni regolari {#regolari}
Il modello descrive la forma di una data; i gruppi fra parentesi ne restituiscono le parti.

```esempio
import re

testo = "Consegna 14/03/2026, revisione 02/04/2026."
for giorno, mese, anno in re.findall(r"(\d{2})/(\d{2})/(\d{4})", testo):
    print(f"{anno}-{mese}-{giorno}")
```
```uscita
2026-03-14
2026-04-02
```

## Caratteri e codici {#codici}
Ogni carattere ha un numero Unicode e, in UTF-8, uno o più byte.

```esempio
for c in "Aè€😀":
    codifica = c.encode("utf-8")
    print(c, ord(c), len(codifica), codifica.hex(" "))
```
```uscita
A 65 1 41
è 232 2 c3 a8
€ 8364 3 e2 82 ac
😀 128512 4 f0 9f 98 80
```

## Comprimere le ripetizioni {#ripetizioni}
`groupby` riunisce i caratteri uguali consecutivi: la stringa si accorcia quando le ripetizioni sono lunghe.

```esempio
from itertools import groupby

def comprimi(testo):
    return "".join(f"{len(list(gruppo))}{c}" for c, gruppo in groupby(testo))

print(comprimi("aaabbbbccd"))
print(comprimi("abcd"))
```
```uscita
3a4b2c1d
1a1b1c1d
```

## Andare a capo {#paragrafo}
`textwrap` divide un testo lungo in righe di una larghezza massima.

```esempio
import textwrap

testo = ("Un programma viene letto molte più volte di quante venga scritto: "
         "la chiarezza vale più di una riga risparmiata.")
print(textwrap.fill(testo, width=36))
```
```uscita
Un programma viene letto molte più
volte di quante venga scritto: la
chiarezza vale più di una riga
risparmiata.
```
