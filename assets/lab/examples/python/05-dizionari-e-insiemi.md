---
titolo: Dizionari e insiemi
obiettivo: Trovare un valore dalla sua chiave, confrontare raccolte senza doppioni.
---

## Una rubrica {#rubrica}
`get` risponde con un valore di riserva quando la chiave manca.

```esempio
# Conserva dei numeri di telefono in un dizionario, che a ogni nome associa un valore.

# Crea il dizionario: a sinistra dei due punti la chiave, a destra il valore.
rubrica = {"Ada": "02 555 01", "Alan": "02 555 02"}
# Assegnare a una chiave nuova aggiunge una voce.
rubrica["Grace"] = "02 555 03"
# Fra parentesi quadre si scrive la chiave per avere il valore.
print(rubrica["Alan"])
# get() evita l’errore quando la chiave manca: restituisce il testo indicato.
print(rubrica.get("Edsger", "numero non trovato"))
# in chiede se una chiave esiste; len() conta le voci.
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
# Scrive il listino della frutta e trova quella più cara.

# A ogni frutto è associato un prezzo al chilo.
prezzi = {"mele": 2.4, "pere": 3.1, "uva": 4.8}
# items() dà una coppia alla volta: chiave e valore.
for frutto, prezzo in prezzi.items():
    # Scrive il nome su cinque posti e il prezzo con due decimali.
    print(f"{frutto:5} {prezzo:.2f} €/kg")
# max() cerca la chiave il cui prezzo, dato da get, è il più alto.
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
# Conta quante volte compare ogni lettera di una parola.

# Comincia da un dizionario vuoto.
conteggio = {}
# Prende una lettera alla volta.
for lettera in "mississippi":
    # get() dà il conteggio fatto finora, o 0 se la lettera è nuova; poi aggiunge 1.
    conteggio[lettera] = conteggio.get(lettera, 0) + 1
# Scrive il dizionario con tutti i conteggi.
print(conteggio)
```
```uscita
{'m': 1, 'i': 4, 's': 4, 'p': 2}
```

## Raggruppare {#raggruppare}
`defaultdict` crea da sé la lista vuota per una chiave nuova.

```esempio
# Raggruppa alcune parole secondo la loro iniziale.

# defaultdict è un dizionario che crea da sé il valore di una chiave nuova.
from collections import defaultdict

# Le parole da raggruppare.
parole = ["sole", "luna", "stella", "lago", "mare", "monte"]
# Ogni chiave nuova parte da una lista vuota.
per_iniziale = defaultdict(list)
# Prende una parola alla volta.
for parola in parole:
    # La aggiunge alla lista della sua prima lettera.
    per_iniziale[parola[0]].append(parola)
# dict() lo trasforma in un dizionario normale, più facile da leggere.
print(dict(per_iniziale))
```
```uscita
{'s': ['sole', 'stella'], 'l': ['luna', 'lago'], 'm': ['mare', 'monte']}
```

## Invertire un dizionario {#invertire}
Chiavi e valori si scambiano: funziona se i valori sono tutti diversi.

```esempio
# Scambia chiavi e valori: dalla sigla alla città diventa dalla città alla sigla.

# Il dizionario di partenza.
sigle = {"MI": "Milano", "TO": "Torino", "NA": "Napoli"}
# Costruisce un dizionario nuovo in cui il nome è la chiave e la sigla il valore.
nomi = {nome: sigla for sigla, nome in sigle.items()}
# Chiede la sigla di Napoli.
print(nomi["Napoli"])
```
```uscita
NA
```

## Operazioni fra insiemi {#insiemi}
Unione, intersezione e differenza rispondono a domande su due gruppi.

```esempio
# Confronta due gruppi di persone con gli insiemi, raccolte senza doppioni e senza ordine.

# Chi studia inglese. Le graffe senza due punti creano un insieme.
inglese = {"Ada", "Alan", "Grace"}
# Chi studia tedesco.
tedesco = {"Alan", "Edsger"}
# & tiene chi sta in entrambi; sorted() mette in ordine alfabetico.
print("entrambe", sorted(inglese & tedesco))
# | riunisce chi sta in almeno uno.
print("almeno una", sorted(inglese | tedesco))
# - toglie dal primo chi sta anche nel secondo.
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
# Conserva le schede degli studenti in un dizionario che contiene altri dizionari, e ne calcola le medie.

# La chiave è il codice dello studente, il valore è la sua scheda.
studenti = {
    # Ogni scheda è a sua volta un dizionario, con un nome e una lista di voti.
    "s01": {"nome": "Ada", "voti": [28, 30]},
    # La seconda scheda ha tre voti.
    "s02": {"nome": "Alan", "voti": [25, 27, 30]},
}
# Prende un codice e la sua scheda alla volta.
for codice, scheda in studenti.items():
    # Somma i voti e divide per quanti sono.
    media = sum(scheda["voti"]) / len(scheda["voti"])
    # Scrive codice, nome e media con due decimali.
    print(codice, scheda["nome"], round(media, 2))
```
```uscita
s01 Ada 29.0
s02 Alan 27.33
```

## Ordinare per valore {#ordina-valore}
Le coppie si ordinano con una chiave che guarda il secondo elemento.

```esempio
# Fa la classifica di tre squadre secondo i punti.

# A ogni squadra sono associati i suoi punti.
punti = {"rossi": 41, "verdi": 57, "blu": 49}
# Ordina le coppie secondo il secondo elemento, i punti, dal più alto al più basso.
classifica = sorted(punti.items(), key=lambda coppia: coppia[1], reverse=True)
# enumerate() numera i posti a partire da 1; ogni coppia si divide in squadra e punti.
for posto, (squadra, valore) in enumerate(classifica, 1):
    # Scrive posto, squadra e punti.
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
# Calcola i numeri di Fibonacci ricordando quelli già trovati, così ognuno si calcola una volta sola.

# I primi due numeri sono già noti.
ricordati = {0: 0, 1: 1}

# La funzione riceve la posizione del numero.
def fib(n):
    # Controlla se il risultato non è ancora stato calcolato.
    if n not in ricordati:
        # In quel caso somma i due numeri precedenti e conserva il risultato.
        ricordati[n] = fib(n - 1) + fib(n - 2)
    # Restituisce il valore conservato.
    return ricordati[n]

# Chiede il numero in posizione 80: senza ricordare ci vorrebbero migliaia di anni.
print(fib(80))
# Scrive quanti valori sono stati conservati.
print(len(ricordati), "valori conservati")
```
```uscita
23416728348467685
81 valori conservati
```

## Unire dizionari {#unire}
Con `|` prevalgono i valori del dizionario che sta a destra.

```esempio
# Parte dalle impostazioni predefinite e le aggiorna con le scelte di chi usa il programma.

# Le impostazioni predefinite.
predefinite = {"colore": "nero", "righe": 20, "margine": 2}
# Le scelte: cambia soltanto il colore.
scelte = {"colore": "blu"}
# | unisce i due dizionari; per le chiavi in comune vale il secondo.
print(predefinite | scelte)
```
```uscita
{'colore': 'blu', 'righe': 20, 'margine': 2}
```
