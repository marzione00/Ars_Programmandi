---
titolo: File ed errori
obiettivo: Leggere un file di dati e gestire i valori non validi.
---
I dati di un’analisi arrivano quasi sempre da un file. `open` lo apre e `with` garantisce che venga chiuso al termine del blocco, anche se nel frattempo si verifica un errore.

```file nome=temperature.txt
Milano 4.5
Roma 11.2
Palermo 15.8
```

```esempio
with open("temperature.txt") as archivio:
    for riga in archivio:
        citta, valore = riga.split()
        print(f"{citta:10}{float(valore):6.1f}")
```
```uscita
Milano       4.5
Roma        11.2
Palermo     15.8
```

Il file `temperature.txt` viene aggiunto alla cartella dell’esempio e compare nel pannello **File**, dal quale si possono caricare i propri dati. Nel formato, `:10` riserva dieci caratteri al testo e `:6.1f` sei caratteri al numero, con una cifra decimale.

## Scrivere un file

L’apertura con `"w"` crea il file, oppure ne sostituisce il contenuto. Il carattere `\n` termina la riga.

```esempio
with open("quadrati.csv", "w") as archivio:
    archivio.write("numero,quadrato\n")
    for n in range(1, 4):
        archivio.write(f"{n},{n * n}\n")
with open("quadrati.csv") as archivio:
    print(archivio.read())
```
```uscita
numero,quadrato
1,1
2,4
3,9
```

## Gestire un errore

Un’operazione che può fallire si scrive dentro `try`. Se si verifica l’errore indicato in `except`, il programma esegue quel blocco e prosegue.

```esempio
for testo in ["12", "ventidue", "30"]:
    try:
        numero = int(testo)
    except ValueError:
        print(testo, "non è un numero e viene saltato")
    else:
        print(numero * 2)
```
```uscita
24
ventidue non è un numero e viene saltato
60
```

Conviene indicare sempre il tipo di errore. Un `except` generico nasconderebbe anche gli errori di programmazione, che invece devono emergere.

## Segnalare un errore

Una funzione che riceve un valore inaccettabile può interrompere il calcolo con `raise`, spiegando il motivo.

```esempio
def radice(x):
    if x < 0:
        raise ValueError("la radice richiede un numero non negativo")
    return x ** 0.5

print(radice(9))
try:
    radice(-1)
except ValueError as errore:
    print("Errore:", errore)
```
```uscita
3.0
Errore: la radice richiede un numero non negativo
```

## Esercizio: Media con dati mancanti {#media_file}
Il file `misure.txt` contiene un valore per riga, ma alcune righe riportano testi come `n.d.` oppure sono vuote. Calcola la media dei soli valori numerici e stampa due righe: `Valori validi:` seguito dal numero di valori letti e `Media:` seguito dalla media con due decimali.

```file nome=misure.txt
10.5
n.d.
11.5

9.0
errore
13.0
```
```inizio
valori = []
with open("misure.txt") as archivio:
    for riga in archivio:
        valori.append(float(riga))
```
```soluzione
valori = []
with open("misure.txt") as archivio:
    for riga in archivio:
        try:
            valori.append(float(riga))
        except ValueError:
            continue
print("Valori validi:", len(valori))
print(f"Media: {sum(valori) / len(valori):.2f}")
```
```sbagliata
valori = []
with open("misure.txt") as archivio:
    for riga in archivio:
        try:
            valori.append(float(riga))
        except ValueError:
            valori.append(0)
print("Valori validi:", len(valori))
print(f"Media: {sum(valori) / len(valori):.2f}")
```
```prova
Valori validi: 4
Media: 11.00
```
```verifica nome="Con un altro file di misure" uscita="Valori validi: 2\nMedia: 3.50"
with open("misure.txt", "w") as archivio:
    archivio.write("3\nassente\n4\n")
exec(open("@PROGRAMMA@").read())
```
```suggerimento
`float` accetta gli spazi e la fine della riga, e segnala con `ValueError` un testo che non è un numero.
```
```suggerimento
Racchiudi soltanto la conversione dentro `try`; in `except ValueError` usa `continue` per passare alla riga successiva.
```
