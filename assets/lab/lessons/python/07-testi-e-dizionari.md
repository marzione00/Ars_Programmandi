---
titolo: Testi e dizionari
obiettivo: Suddividere un testo e associare valori a chiavi.
---
Un testo è una sequenza di caratteri e si percorre come una lista. I suoi metodi restituiscono testi nuovi, perché quello di partenza non può cambiare.

```esempio
frase = "  La misura precede il modello  "
pulita = frase.strip()
print(pulita.upper())
print(pulita.replace("modello", "calcolo"))
print(pulita.split())
print("misura" in pulita, pulita.count("e"))
print("-".join(["2026", "12", "22"]))
```
```uscita
LA MISURA PRECEDE IL MODELLO
La misura precede il calcolo
['La', 'misura', 'precede', 'il', 'modello']
True 4
2026-12-22
```

`split` divide un testo dove trova degli spazi, oppure il separatore indicato fra parentesi; `join` compie l’operazione inversa.

## Dizionari

Una lista associa un valore a una posizione, un dizionario lo associa a una chiave scelta da chi programma.

```esempio
densita = {"acqua": 1.00, "ferro": 7.87, "oro": 19.32}
print(densita["ferro"])
densita["alluminio"] = 2.70
for materiale, valore in densita.items():
    print(f"{materiale}: {valore:.2f}")
print("rame" in densita)
print(densita.get("rame", "valore non disponibile"))
```
```uscita
7.87
acqua: 1.00
ferro: 7.87
oro: 19.32
alluminio: 2.70
False
valore non disponibile
```

La scrittura `densita["rame"]` interromperebbe il programma con un `KeyError`. `get` restituisce invece il secondo argomento quando la chiave manca.

## Contare

Contare quante volte compare ciascun elemento è l’uso più frequente di un dizionario: le chiavi sono gli elementi, i valori sono i conteggi.

```esempio
conteggi = {}
for lettera in "banana":
    conteggi[lettera] = conteggi.get(lettera, 0) + 1
print(conteggi)
```
```uscita
{'b': 1, 'a': 3, 'n': 2}
```

## Esercizio: Conteggio delle parole {#parole}
Leggi una frase e conta quante volte compare ciascuna parola, senza distinguere fra maiuscole e minuscole. Stampa le parole in ordine alfabetico, una per riga, nel formato `parola: conteggio`.

```inizio
frase = input()
```
```soluzione
frase = input()
conteggi = {}
for parola in frase.lower().split():
    conteggi[parola] = conteggi.get(parola, 0) + 1
for parola in sorted(conteggi):
    print(f"{parola}: {conteggi[parola]}")
```
```sbagliata
frase = input()
conteggi = {}
for parola in frase.split():
    conteggi[parola] = conteggi.get(parola, 0) + 1
for parola in sorted(conteggi):
    print(f"{parola}: {conteggi[parola]}")
```
```sbagliata
frase = input()
conteggi = {}
for parola in frase.lower().split():
    conteggi[parola] = conteggi.get(parola, 0) + 1
for parola in conteggi:
    print(f"{parola}: {conteggi[parola]}")
```
```prova ingresso="il gatto e il topo\n"
e: 1
gatto: 1
il: 2
topo: 1
```
```prova nome="Maiuscole e minuscole indicano la stessa parola." ingresso="Un giorno un re un Regno\n"
giorno: 1
re: 1
regno: 1
un: 3
```
```suggerimento
`frase.lower()` è la frase in minuscolo; `split()` la divide in parole.
```
```suggerimento
`sorted(conteggi)` restituisce le chiavi in ordine alfabetico.
```

## Esercizio: Palindromi {#palindromo}
Scrivi la funzione `palindromo(testo)` che restituisce `True` se il testo si legge allo stesso modo nei due versi. Spazi e differenze fra maiuscole e minuscole non contano: `Anna` e `i topi non avevano nipoti` sono palindromi.

```inizio
def palindromo(testo):
    """Vero se il testo è uguale letto al contrario."""
    
```
```soluzione
def palindromo(testo):
    """Vero se il testo è uguale letto al contrario."""
    lettere = testo.lower().replace(" ", "")
    return lettere == lettere[::-1]
```
```sbagliata
def palindromo(testo):
    return testo == testo[::-1]
```
```verifica nome="palindromo(\"Anna\")" uscita="True"
from @MODULO@ import palindromo
print(palindromo("Anna"))
```
```verifica nome="Una frase con spazi" uscita="True"
from @MODULO@ import palindromo
print(palindromo("i topi non avevano nipoti"))
```
```verifica nome="Un testo che non è palindromo" uscita="False"
from @MODULO@ import palindromo
print(palindromo("laboratorio"))
```
```suggerimento
Prima prepara il testo: minuscolo e senza spazi.
```
```suggerimento
`t[::-1]` è il testo `t` letto dalla fine all’inizio.
```
