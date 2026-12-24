---
titolo: File ed errori
obiettivo: Leggere, scrivere, controllare ciò che può andare storto.
---

## Scrivere e rileggere {#scrivere}
`with` chiude il file alla fine del blocco, anche se nel mezzo accade un errore.

```esempio
# Scrive due righe in un file e poi lo rilegge.

# open() con "w" apre il file per scrivere e lo crea se non c’è; with lo chiude da sé alla fine.
with open("appunti.txt", "w", encoding="utf-8") as f:
    # Scrive la prima riga; \n manda a capo.
    f.write("prima riga\n")
    # Scrive la seconda.
    f.write("seconda riga\n")

# Riapre lo stesso file per leggerlo.
with open("appunti.txt", encoding="utf-8") as f:
    # Un file si percorre una riga alla volta; enumerate le numera da 1.
    for numero, riga in enumerate(f, 1):
        # rstrip() toglie l’a capo finale.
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
# Legge una tabella di voti da un file CSV e ne calcola la media.

# Carica il modulo che legge i file CSV.
import csv

# Apre il file.
with open("voti.csv", encoding="utf-8") as f:
    # DictReader usa la prima riga come nomi delle colonne: ogni riga diventa un dizionario.
    righe = list(csv.DictReader(f))
# float() trasforma ogni voto in numero; poi somma e divide per il numero delle righe.
media = sum(float(r["voto"]) for r in righe) / len(righe)
# Scrive quante righe ci sono e la media.
print(len(righe), "righe, media", round(media, 2))
# Trova la riga con il voto più alto e ne scrive il nome.
print(max(righe, key=lambda r: float(r["voto"]))["nome"])
```
```uscita
3 righe, media 28.67
Grace
```

## Dati in JSON {#json}
Liste e dizionari diventano testo e tornano com’erano: è il formato più usato fra programmi diversi.

```esempio
# Trasforma dei dati in JSON, un formato di testo che molti programmi sanno leggere, e poi li ricostruisce.

# Carica il modulo json.
import json

# I dati: un testo, una lista e un valore vero.
dati = {"citta": "Milano", "misure": [12.1, 11.8], "completo": True}
# dumps() li trasforma in testo; indent=2 li dispone su più righe.
testo = json.dumps(dati, indent=2)
# Scrive il testo.
print(testo)
# loads() fa la strada inversa: i dati ricostruiti sono uguali a quelli di partenza.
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
# Trasforma dei testi in numeri senza fermarsi quando non è possibile.

# La funzione riceve un testo.
def in_numero(testo):
    try:
        # try prova: int() converte il testo.
        return int(testo)
    # Se il testo non è un numero, int() segnala un ValueError e si arriva qui.
    except ValueError:
        # Restituisce None, cioè nessun valore.
        return None

# Prova tre testi.
for testo in ("42", "quaranta", " 7 "):
    # repr() mostra il testo con le virgolette, così gli spazi si vedono.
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
# Mostra in quale ordine vengono eseguite le quattro parti di un controllo degli errori.

# La funzione riceve due numeri.
def dividi(a, b):
    try:
        # La parte da provare: la divisione.
        risultato = a / b
    # Viene eseguita se il divisore è zero.
    except ZeroDivisionError:
        # Scrive il motivo.
        print("divisione per zero")
    else:
        # else viene eseguita soltanto se tutto è andato bene.
        print("risultato", risultato)
    # finally viene eseguita in ogni caso.
    finally:
        # Scrive che il calcolo è finito.
        print("fine del calcolo")

# Una divisione possibile.
dividi(10, 4)
# Una divisione per zero.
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
# Crea un tipo di errore proprio, che porta con sé la somma mancante.

# Il nuovo errore è un tipo particolare di Exception.
class SaldoInsufficiente(Exception):
    # Nasce con la somma che manca.
    def __init__(self, manca):
        # Prepara il messaggio.
        super().__init__(f"mancano {manca} euro")
        # Conserva anche il numero, per chi raccoglierà l’errore.
        self.manca = manca

# La funzione che paga.
def paga(saldo, importo):
    # Controlla se il denaro basta.
    if importo > saldo:
        # Se non basta segnala l’errore con la differenza.
        raise SaldoInsufficiente(importo - saldo)
    # Altrimenti restituisce quello che resta.
    return saldo - importo

try:
    # Prova a pagare più di quanto c’è.
    paga(20, 35)
# Raccoglie proprio quel tipo di errore.
except SaldoInsufficiente as errore:
    # Scrive il messaggio e il numero.
    print(errore, errore.manca)
```
```uscita
mancano 15 euro 15
```

## Un errore non raccolto {#interrotto}
Senza `try` il programma si ferma: l’ultima riga del messaggio dice il tipo di errore, quelle prima indicano dove è nato.

```esempio errore="IndexError"
# Un programma che si interrompe: chiede un elemento che la lista non ha.

# La lista ha tre elementi, nelle posizioni 0, 1 e 2.
valori = [10, 20, 30]
# Il ciclo va da 0 a 3: una posizione di troppo.
for i in range(4):
    # Al quarto giro la posizione 3 non esiste e Python si ferma con un errore, IndexError.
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
# Legge un registro di eventi, conta i livelli e mostra le righe con un errore.

# Il dizionario dei conteggi parte vuoto.
conteggio = {}
# Apre il registro.
with open("eventi.log", encoding="utf-8") as f:
    # Prende una riga alla volta.
    for riga in f:
        # Divide la riga in parole e prende la seconda: è il livello.
        livello = riga.split()[1]
        # Aggiunge 1 al conteggio di quel livello.
        conteggio[livello] = conteggio.get(livello, 0) + 1
        # Controlla se è un errore.
        if livello == "ERRORE":
            # In quel caso scrive la riga.
            print(riga.strip())
# Alla fine scrive tutti i conteggi.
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
# Legge un file e, se manca, usa un testo al suo posto.

# Path rappresenta il percorso di un file.
from pathlib import Path

# La funzione riceve il nome del file.
def leggi(nome):
    try:
        # Prova a leggere tutto il contenuto.
        return Path(nome).read_text(encoding="utf-8")
    # Se il file manca, arriva qui.
    except FileNotFoundError:
        # Restituisce un testo che lo dice.
        return "(assente)"

# Crea un file con una parola dentro.
Path("nota.txt").write_text("promemoria", encoding="utf-8")
# Legge quello che esiste.
print(leggi("nota.txt"))
# Legge quello che manca.
print(leggi("altro.txt"))
```
```uscita
promemoria
(assente)
```
