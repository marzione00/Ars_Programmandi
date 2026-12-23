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
# Legge un file di temperature e le scrive in una tabella allineata.

# Apre il file; with lo chiude alla fine del blocco.
with open("temperature.txt") as archivio:
    # Un file si percorre una riga alla volta.
    for riga in archivio:
        # Divide la riga in due parti e dà un nome a ciascuna.
        citta, valore = riga.split()
        # :10 riserva dieci caratteri al nome, :6.1f sei al numero con un decimale.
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
# Scrive una tabella in un file, poi la rilegge.

# "w" apre il file per scriverlo: se esisteva già, il contenuto precedente si perde.
with open("quadrati.csv", "w") as archivio:
    # Scrive i titoli delle colonne; \n manda a capo.
    archivio.write("numero,quadrato\n")
    # Ripete per i numeri da 1 a 3.
    for n in range(1, 4):
        # Scrive il numero e il suo quadrato, separati da una virgola.
        archivio.write(f"{n},{n * n}\n")
# Riapre il file, questa volta per leggerlo.
with open("quadrati.csv") as archivio:
    # read() dà tutto il contenuto in un testo solo.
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
# Converte dei testi in numeri e prosegue anche quando uno non è un numero.

# Esamina i testi uno alla volta.
for testo in ["12", "ventidue", "30"]:
    try:
        # Prova a convertire: con «ventidue» Python segnala un errore.
        numero = int(testo)
    # except raccoglie l’errore, così il programma non si ferma.
    except ValueError:
        # Dice quale testo è stato saltato.
        print(testo, "non è un numero e viene saltato")
    else:
        # Il blocco else si esegue quando non ci sono stati errori.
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
# Una funzione che rifiuta i valori sbagliati, e chi la chiama gestisce il rifiuto.

# La funzione riceve un numero.
def radice(x):
    # Controlla il valore prima di usarlo.
    if x < 0:
        # raise segnala un errore e interrompe la funzione.
        raise ValueError("la radice richiede un numero non negativo")
    # Elevare a 0.5 equivale a estrarre la radice quadrata.
    return x ** 0.5

# Un valore accettabile.
print(radice(9))
try:
    # Un valore rifiutato: qui nasce l’errore.
    radice(-1)
# as dà un nome all’errore ricevuto.
except ValueError as errore:
    # Ne scrive il messaggio.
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
