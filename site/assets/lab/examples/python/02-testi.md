---
titolo: Testi
obiettivo: Cercare, dividere, contare e formattare caratteri e parole.
---

## Iniziali maiuscole {#iniziali}
Dal nome completo alle iniziali, prendendo il primo carattere di ogni parola.

```esempio
# Prende un nome completo e ne ricava le iniziali, poi lo riscrive con le maiuscole.

# Il nome, scritto tutto in minuscolo.
nome = "rita levi montalcini"
# split() lo divide in parole; di ognuna prende la prima lettera, [0], e la rende maiuscola; join() le unisce senza spazi.
iniziali = "".join(parola[0].upper() for parola in nome.split())
# Scrive le iniziali.
print(iniziali)
# title() mette la maiuscola all’inizio di ogni parola.
print(nome.title())
```
```uscita
RLM
Rita Levi Montalcini
```

## Contare le vocali {#vocali}
L’operatore `in` verifica se un carattere appartiene a un gruppo.

```esempio
# Conta quante vocali contiene una frase.

# La frase da esaminare.
testo = "La biblioteca apre alle nove"
# Guarda un carattere alla volta, in minuscolo; per ogni vocale vale 1, e sum() somma.
vocali = sum(1 for carattere in testo.lower() if carattere in "aeiou")
# Scrive il conteggio e il numero totale dei caratteri, che len() conta spazi compresi.
print(vocali, "vocali su", len(testo), "caratteri")
```
```uscita
12 vocali su 28 caratteri
```

## Palindromo {#palindromo}
Si confrontano soltanto le lettere, senza spazi né maiuscole, con la sequenza rovesciata.

```esempio
# Controlla se una frase si legge uguale anche al contrario, senza badare a spazi e maiuscole.

# Crea la funzione palindromo, che riceve una frase.
def palindromo(frase):
    # Costruisce la lista delle sole lettere, in minuscolo; isalpha() riconosce le lettere.
    lettere = [c for c in frase.lower() if c.isalpha()]
    # [::-1] rovescia la lista; il confronto risponde vero se è uguale a quella di partenza.
    return lettere == lettere[::-1]

# Una frase palindroma: scrive True.
print(palindromo("I topi non avevano nipoti"))
# Una frase qualunque: scrive False.
print(palindromo("Domani piove"))
```
```uscita
True
False
```

## Parole più frequenti {#frequenti}
`Counter` conta gli elementi e li restituisce dal più comune.

```esempio
# Trova le tre parole più usate in un testo.

# Prende dal modulo collections lo strumento Counter, che conta.
from collections import Counter

# Il testo da esaminare.
testo = "il gatto e il cane e il topo e la luna"
# split() divide in parole, Counter le conta, most_common(3) dà le prime tre con il loro numero.
for parola, volte in Counter(testo.split()).most_common(3):
    # Scrive la parola, su sei posti, e quante volte compare.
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
# Scrive un elenco di articoli in colonne allineate.

# Ogni articolo è una terna: nome, prezzo, numero di pezzi. Le terne stanno in una lista.
righe = [("Matita", 0.8, 12), ("Quaderno", 2.35, 4), ("Zaino", 39.9, 1)]
# Scrive i titoli: < allinea a sinistra, > a destra, il numero dice quanti posti riservare.
print(f"{'Articolo':<10}{'Prezzo':>8}{'Pezzi':>7}")
# Prende una terna alla volta e dà un nome ai suoi tre valori.
for nome, prezzo, pezzi in righe:
    # Scrive la riga con le stesse larghezze; .2f chiede due cifre decimali.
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
# Cifra un messaggio spostando ogni lettera di alcuni posti nell’alfabeto. È un metodo antico, facile da scoprire.

# La funzione riceve il testo e la chiave, cioè di quanti posti spostare.
def cesare(testo, chiave):
    # Il risultato parte vuoto.
    risultato = ""
    # Prende un carattere alla volta.
    for c in testo:
        # Lavora soltanto sulle lettere senza accento; spazi e segni restano come sono.
        if c.isascii() and c.isalpha():
            # ord() dà il numero di un carattere: qui quello della A, maiuscola o minuscola secondo la lettera.
            base = ord("A") if c.isupper() else ord("a")
            # Sposta la lettera; % 26 fa ricominciare da A dopo la Z; chr() ritrasforma il numero in lettera.
            c = chr((ord(c) - base + chiave) % 26 + base)
        # Aggiunge il carattere al risultato.
        risultato += c
    # Restituisce il testo cifrato.
    return risultato

# Cifra una frase spostando di tre posti.
segreto = cesare("Attraversare il fiume", 3)
# La scrive.
print(segreto)
# Con la chiave opposta torna la frase di partenza.
print(cesare(segreto, -3))
```
```uscita
Dwwudyhuvduh lo ilxph
Attraversare il fiume
```

## Anagrammi {#anagrammi}
Due parole sono anagrammi quando, ordinate le lettere, coincidono.

```esempio
# Dice se due parole sono formate dalle stesse lettere.

# La funzione riceve le due parole.
def anagrammi(a, b):
    # sorted() mette in ordine le lettere di ciascuna: se le due file sono uguali, sono anagrammi.
    return sorted(a.lower()) == sorted(b.lower())

# attore e teatro hanno le stesse lettere: scrive True.
print(anagrammi("attore", "teatro"))
# roma e mare no: scrive False.
print(anagrammi("roma", "mare"))
```
```uscita
True
False
```

## Separare un nome di file {#percorso}
Il modulo `pathlib` conosce le parti di un percorso.

```esempio
# Divide il percorso di un file nelle sue parti: cartella, nome, estensione.

# Prende lo strumento che conosce la forma dei percorsi, senza aprire i file.
from pathlib import PurePosixPath

# Crea il percorso da esaminare.
percorso = PurePosixPath("dati/2026/misure.gennaio.csv")
# name è il nome completo del file.
print(percorso.name)
# stem è il nome senza l’ultima estensione.
print(percorso.stem)
# suffix è l’ultima estensione, con il punto.
print(percorso.suffix)
# parent è la cartella che contiene il file.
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
# Cerca le date dentro un testo e le riscrive con l’anno davanti.

# Carica il modulo delle espressioni regolari, che descrivono la forma di un testo.
import re

# Il testo che contiene due date.
testo = "Consegna 14/03/2026, revisione 02/04/2026."
# \d{2} significa due cifre; le parentesi separano giorno, mese e anno. findall() dà tutte le date trovate.
for giorno, mese, anno in re.findall(r"(\d{2})/(\d{2})/(\d{4})", testo):
    # Riscrive ogni data nell’ordine anno, mese, giorno.
    print(f"{anno}-{mese}-{giorno}")
```
```uscita
2026-03-14
2026-04-02
```

## Caratteri e codici {#codici}
Ogni carattere ha un numero Unicode e, in UTF-8, uno o più byte.

```esempio
# Mostra il numero che corrisponde a ogni carattere e i byte con cui viene conservato in UTF-8.

# Esamina quattro caratteri, uno alla volta.
for c in "Aè€😀":
    # encode() trasforma il carattere nei byte che finiscono nella memoria o nei file.
    codifica = c.encode("utf-8")
    # ord() dà il numero del carattere, len() quanti byte occupa, hex() li scrive in base 16.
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
# Accorcia un testo scrivendo quante volte si ripete ogni carattere: aaa diventa 3a.

# Prende groupby, che riunisce gli elementi uguali vicini.
from itertools import groupby

# La funzione riceve il testo.
def comprimi(testo):
    # Per ogni gruppo scrive quanti elementi contiene e il carattere, poi unisce tutto.
    return "".join(f"{len(list(gruppo))}{c}" for c, gruppo in groupby(testo))

# Un testo con molte ripetizioni si accorcia.
print(comprimi("aaabbbbccd"))
# Un testo senza ripetizioni si allunga: il metodo non conviene sempre.
print(comprimi("abcd"))
```
```uscita
3a4b2c1d
1a1b1c1d
```

## Andare a capo {#paragrafo}
`textwrap` divide un testo lungo in righe di una larghezza massima.

```esempio
# Divide una frase lunga in righe di larghezza limitata senza spezzare le parole.

# Carica il modulo che sistema i testi in righe.
import textwrap

# La frase; due testi fra virgolette scritti di seguito diventano uno solo.
testo = ("Un programma viene letto molte più volte di quante venga scritto: "
         "la chiarezza vale più di una riga risparmiata.")
# fill() va a capo prima di superare 36 caratteri.
print(textwrap.fill(testo, width=36))
```
```uscita
Un programma viene letto molte più
volte di quante venga scritto: la
chiarezza vale più di una riga
risparmiata.
```
