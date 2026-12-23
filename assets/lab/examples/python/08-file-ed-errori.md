---
titolo: File ed errori
obiettivo: Leggere, scrivere, controllare ciò che può andare storto.
---

## Scrivere e rileggere {#scrivere}
`with` chiude il file alla fine del blocco, anche se nel mezzo accade un errore.

```esempio
with open("appunti.txt", "w", encoding="utf-8") as f:
    f.write("prima riga\n")
    f.write("seconda riga\n")

with open("appunti.txt", encoding="utf-8") as f:
    for numero, riga in enumerate(f, 1):
        print(numero, riga.rstrip())
```
```uscita
1 prima riga
2 seconda riga
```

## Leggere un CSV {#csv}
`DictReader` usa la prima riga come nomi delle colonne.

```file nome=voti.csv
nome,voto
Ada,29
Alan,27
Grace,30
```
```esempio
import csv

with open("voti.csv", encoding="utf-8") as f:
    righe = list(csv.DictReader(f))
media = sum(float(r["voto"]) for r in righe) / len(righe)
print(len(righe), "righe, media", round(media, 2))
print(max(righe, key=lambda r: float(r["voto"]))["nome"])
```
```uscita
3 righe, media 28.67
Grace
```

## Dati in JSON {#json}
Liste e dizionari diventano testo e tornano com’erano: è il formato più usato fra programmi diversi.

```esempio
import json

dati = {"citta": "Milano", "misure": [12.1, 11.8], "completo": True}
testo = json.dumps(dati, indent=2)
print(testo)
print(json.loads(testo) == dati)
```
```uscita
{
  "citta": "Milano",
  "misure": [
    12.1,
    11.8
  ],
  "completo": true
}
True
```

## Gestire un errore {#gestire}
Si raccoglie soltanto l’eccezione che si sa trattare.

```esempio
def in_numero(testo):
    try:
        return int(testo)
    except ValueError:
        return None

for testo in ("42", "quaranta", " 7 "):
    print(repr(testo), "→", in_numero(testo))
```
```uscita
'42' → 42
'quaranta' → None
' 7 ' → 7
```

## else e finally {#finally}
`else` segue un blocco riuscito, `finally` viene eseguito in ogni caso.

```esempio
def dividi(a, b):
    try:
        risultato = a / b
    except ZeroDivisionError:
        print("divisione per zero")
    else:
        print("risultato", risultato)
    finally:
        print("fine del calcolo")

dividi(10, 4)
dividi(1, 0)
```
```uscita
risultato 2.5
fine del calcolo
divisione per zero
fine del calcolo
```

## Un’eccezione propria {#propria}
Una classe derivata da `Exception` dà un nome al problema e porta con sé i dati utili.

```esempio
class SaldoInsufficiente(Exception):
    def __init__(self, manca):
        super().__init__(f"mancano {manca} euro")
        self.manca = manca

def paga(saldo, importo):
    if importo > saldo:
        raise SaldoInsufficiente(importo - saldo)
    return saldo - importo

try:
    paga(20, 35)
except SaldoInsufficiente as errore:
    print(errore, errore.manca)
```
```uscita
mancano 15 euro 15
```

## Un errore non raccolto {#interrotto}
Senza `try` il programma si ferma: l’ultima riga del messaggio dice il tipo di errore, quelle prima indicano dove è nato.

```esempio errore="IndexError"
valori = [10, 20, 30]
for i in range(4):
    print(valori[i])
```

## Cercare in un registro {#registro}
Le righe si esaminano una alla volta: il file può essere molto più grande della memoria.

```file nome=eventi.log
08:00 INFO avvio
08:05 AVVISO spazio ridotto
08:09 ERRORE disco non raggiungibile
08:10 INFO nuovo tentativo
08:11 ERRORE scrittura fallita
```
```esempio
conteggio = {}
with open("eventi.log", encoding="utf-8") as f:
    for riga in f:
        livello = riga.split()[1]
        conteggio[livello] = conteggio.get(livello, 0) + 1
        if livello == "ERRORE":
            print(riga.strip())
print(conteggio)
```
```uscita
08:09 ERRORE disco non raggiungibile
08:11 ERRORE scrittura fallita
{'INFO': 2, 'AVVISO': 1, 'ERRORE': 2}
```

## Un file che manca {#manca}
Chiedere il permesso prima non basta: il file può sparire fra il controllo e l’uso. Conviene provare e gestire l’errore.

```esempio
from pathlib import Path

def leggi(nome):
    try:
        return Path(nome).read_text(encoding="utf-8")
    except FileNotFoundError:
        return "(assente)"

Path("nota.txt").write_text("promemoria", encoding="utf-8")
print(leggi("nota.txt"))
print(leggi("altro.txt"))
```
```uscita
promemoria
(assente)
```
