---
titolo: Dizionari e insiemi
obiettivo: Trovare un valore dalla sua chiave, confrontare raccolte senza doppioni.
---

## Una rubrica {#rubrica}
`get` risponde con un valore di riserva quando la chiave manca.

```esempio
rubrica = {"Ada": "02 555 01", "Alan": "02 555 02"}
rubrica["Grace"] = "02 555 03"
print(rubrica["Alan"])
print(rubrica.get("Edsger", "numero non trovato"))
print("Ada" in rubrica, len(rubrica))
```
```uscita
02 555 02
numero non trovato
True 3
```

## Percorrere chiavi e valori {#percorrere}
`items` restituisce le coppie nell’ordine in cui sono state inserite.

```esempio
prezzi = {"mele": 2.4, "pere": 3.1, "uva": 4.8}
for frutto, prezzo in prezzi.items():
    print(f"{frutto:5} {prezzo:.2f} €/kg")
print("più cara:", max(prezzi, key=prezzi.get))
```
```uscita
mele  2.40 €/kg
pere  3.10 €/kg
uva   4.80 €/kg
più cara: uva
```

## Contare le lettere {#conta-lettere}
Ogni lettera incontrata aumenta il proprio contatore, che parte da zero.

```esempio
conteggio = {}
for lettera in "mississippi":
    conteggio[lettera] = conteggio.get(lettera, 0) + 1
print(conteggio)
```
```uscita
{'m': 1, 'i': 4, 's': 4, 'p': 2}
```

## Raggruppare {#raggruppare}
`defaultdict` crea da sé la lista vuota per una chiave nuova.

```esempio
from collections import defaultdict

parole = ["sole", "luna", "stella", "lago", "mare", "monte"]
per_iniziale = defaultdict(list)
for parola in parole:
    per_iniziale[parola[0]].append(parola)
print(dict(per_iniziale))
```
```uscita
{'s': ['sole', 'stella'], 'l': ['luna', 'lago'], 'm': ['mare', 'monte']}
```

## Invertire un dizionario {#invertire}
Chiavi e valori si scambiano: funziona se i valori sono tutti diversi.

```esempio
sigle = {"MI": "Milano", "TO": "Torino", "NA": "Napoli"}
nomi = {nome: sigla for sigla, nome in sigle.items()}
print(nomi["Napoli"])
```
```uscita
NA
```

## Operazioni fra insiemi {#insiemi}
Unione, intersezione e differenza rispondono a domande su due gruppi.

```esempio
inglese = {"Ada", "Alan", "Grace"}
tedesco = {"Alan", "Edsger"}
print("entrambe", sorted(inglese & tedesco))
print("almeno una", sorted(inglese | tedesco))
print("solo inglese", sorted(inglese - tedesco))
```
```uscita
entrambe ['Alan']
almeno una ['Ada', 'Alan', 'Edsger', 'Grace']
solo inglese ['Ada', 'Grace']
```

## Dizionari annidati {#annidati}
Un valore può essere a sua volta un dizionario: i dati si raggiungono un livello alla volta.

```esempio
studenti = {
    "s01": {"nome": "Ada", "voti": [28, 30]},
    "s02": {"nome": "Alan", "voti": [25, 27, 30]},
}
for codice, scheda in studenti.items():
    media = sum(scheda["voti"]) / len(scheda["voti"])
    print(codice, scheda["nome"], round(media, 2))
```
```uscita
s01 Ada 29.0
s02 Alan 27.33
```

## Ordinare per valore {#ordina-valore}
Le coppie si ordinano con una chiave che guarda il secondo elemento.

```esempio
punti = {"rossi": 41, "verdi": 57, "blu": 49}
classifica = sorted(punti.items(), key=lambda coppia: coppia[1], reverse=True)
for posto, (squadra, valore) in enumerate(classifica, 1):
    print(posto, squadra, valore)
```
```uscita
1 verdi 57
2 blu 49
3 rossi 41
```

## Ricordare i risultati {#memoria}
Il dizionario conserva i valori già calcolati: ogni elemento della successione si calcola una sola volta.

```esempio
ricordati = {0: 0, 1: 1}

def fib(n):
    if n not in ricordati:
        ricordati[n] = fib(n - 1) + fib(n - 2)
    return ricordati[n]

print(fib(80))
print(len(ricordati), "valori conservati")
```
```uscita
23416728348467685
81 valori conservati
```

## Unire dizionari {#unire}
Con `|` prevalgono i valori del dizionario che sta a destra.

```esempio
predefinite = {"colore": "nero", "righe": 20, "margine": 2}
scelte = {"colore": "blu"}
print(predefinite | scelte)
```
```uscita
{'colore': 'blu', 'righe': 20, 'margine': 2}
```
