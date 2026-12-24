---
titolo: Testi e dizionari
obiettivo: Suddividere un testo e associare valori a chiavi.
---
Un testo è una sequenza di caratteri e si percorre come una lista. I suoi metodi restituiscono testi nuovi, perché quello di partenza non può cambiare.

```esempio
# Pulisce una frase e la esamina.

# Un testo con spazi inutili all’inizio e alla fine.
frase = "  La misura precede il modello  "
# strip() toglie gli spazi ai due estremi e dà un testo nuovo.
pulita = frase.strip()
# upper() lo scrive in maiuscolo.
print(pulita.upper())
# replace() sostituisce una parola.
print(pulita.replace("modello", "calcolo"))
# split() divide il testo in una lista di parole.
print(pulita.split())
# in dice se una parola è presente, count() quante volte compare una lettera.
print("misura" in pulita, pulita.count("e"))
# join() unisce più testi con un separatore.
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
# Un dizionario associa a ogni materiale la sua densità, in grammi per centimetro cubo.

# Le parentesi graffe raccolgono coppie: chiave, due punti, valore.
densita = {"acqua": 1.00, "ferro": 7.87, "oro": 19.32}
# Fra parentesi quadre si scrive la chiave, non una posizione.
print(densita["ferro"])
# Una chiave nuova aggiunge una coppia.
densita["alluminio"] = 2.70
# items() dà a ogni giro la chiave e il valore.
for materiale, valore in densita.items():
    # Scrive la coppia con due decimali.
    print(f"{materiale}: {valore:.2f}")
# in controlla se una chiave esiste.
print("rame" in densita)
# get() permette di indicare una risposta quando la chiave manca.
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
# Conta quante volte compare ogni lettera di una parola.

# Un dizionario vuoto.
conteggi = {}
# Un testo si percorre una lettera alla volta.
for lettera in "banana":
    # get() dà il conto attuale, oppure 0 la prima volta; poi si aggiunge 1.
    conteggi[lettera] = conteggi.get(lettera, 0) + 1
# Mostra i conteggi.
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
