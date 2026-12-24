---
titolo: Dati e modelli
obiettivo: Leggere dei dati, riassumerli, costruire un modello semplice e verificarlo.
---

## Il clima di una settimana {#clima}
Un’analisi completa con le sole funzioni del linguaggio: lettura, controlli, statistiche, grafico a caratteri.

```file nome="meteo.csv"
giorno,minima,massima,pioggia
lun,8,17,0
mar,9,19,0
mer,11,16,12.5
gio,10,,3.2
ven,7,15,20.1
sab,6,18,0
dom,8,21,0
```

```esempio
# Domanda: com’è stata la settimana? Il programma legge le misure, salta quelle mancanti e disegna un grafico.

# csv legge le tabelle scritte come testo.
import csv
# statistics calcola le medie.
import statistics

# Legge tutte le righe come dizionari.
with open("meteo.csv", encoding="utf-8") as file:
    # list() conserva tutte le righe, perché serviranno più volte.
    giorni = list(csv.DictReader(file))

# Trasforma un testo in numero, oppure in None quando la casella è vuota.
def numero(testo):
    # Un testo vuoto vale falso.
    return float(testo) if testo else None

# Aggiunge i numeri a ogni giorno.
for g in giorni:
    # Dà tre valori in una riga sola.
    g["min"], g["max"], g["mm"] = numero(g["minima"]), numero(g["massima"]), numero(g["pioggia"])

# Le massime presenti: una misura manca, e la media va fatta sulle altre sei.
massime = [g["max"] for g in giorni if g["max"] is not None]
# mean() calcola la media.
print(f"Massima media {statistics.mean(massime):.1f} °C su {len(massime)} giorni")
# Il giorno più caldo fra quelli misurati.
caldo = max((g for g in giorni if g["max"] is not None), key=lambda g: g["max"])
# Scrive il giorno e la sua temperatura.
print("Giorno più caldo:", caldo["giorno"], caldo["max"])
# La pioggia totale e i giorni in cui è piovuto.
print("Pioggia:", round(sum(g["mm"] for g in giorni), 1), "mm in", sum(g["mm"] > 0 for g in giorni), "giorni")

# Un grafico fatto di caratteri: una riga per giorno, la barra va dalla minima alla massima.
for g in giorni:
    # Quel giorno manca una misura.
    if g["max"] is None:
        # Lo dice, invece di disegnare una barra sbagliata.
        print(g["giorno"], "misura mancante")
    else:
        # Gli spazi arrivano fino alla minima, la barra è lunga quanto l’escursione.
        print(g["giorno"], " " * int(g["min"]) + "=" * int(g["max"] - g["min"]), f"{g['min']:.0f}-{g['max']:.0f}")
```
```uscita
Massima media 17.7 °C su 6 giorni
Giorno più caldo: dom 21.0
Pioggia: 35.8 mm in 3 giorni
lun         ========= 8-17
mar          ========== 9-19
mer            ===== 11-16
gio misura mancante
ven        ======== 7-15
sab       ============ 6-18
dom         ============= 8-21
```

## Una retta dai dati, passo per passo {#retta}
Il metodo dei minimi quadrati scritto per esteso, poi usato per prevedere.

```esempio
# Domanda: quanto vale un appartamento di 90 metri quadrati, dati i prezzi di altri otto?
# Il programma trova la retta che passa più vicino ai punti e misura quanto è affidabile.

# Metri quadrati e prezzo in migliaia di euro.
metri = [45, 55, 60, 72, 80, 95, 110, 120]
# I prezzi, nello stesso ordine.
prezzi = [128, 142, 171, 185, 224, 241, 296, 305]
# Quanti sono gli appartamenti.
n = len(metri)
# Le due medie: la retta migliore passa sempre per il punto medio.
mx, my = sum(metri) / n, sum(prezzi) / n
# Quanto metri e prezzi variano insieme, diviso per quanto variano i metri: è la pendenza.
insieme = sum((x - mx) * (y - my) for x, y in zip(metri, prezzi))
# La somma dei quadrati delle distanze dalla media.
da_soli = sum((x - mx) ** 2 for x in metri)
# Di quanto cresce il prezzo per ogni metro quadrato in più.
pendenza = insieme / da_soli
# Il valore di partenza della retta.
intercetta = my - pendenza * mx
# Scrive l’equazione della retta.
print(f"prezzo = {intercetta:.1f} + {pendenza:.2f} × metri")

# La previsione per ogni appartamento e la distanza dal prezzo vero.
previsti = [intercetta + pendenza * x for x in metri]
# La distanza fra prezzo vero e prezzo previsto.
scarti = [y - p for y, p in zip(prezzi, previsti)]
# R² è la parte di variazione spiegata dalla retta: 1 significa tutta.
r2 = 1 - sum(s * s for s in scarti) / sum((y - my) ** 2 for y in prezzi)
# Scrive R² con tre decimali.
print(f"R² = {r2:.3f}")
# La previsione richiesta e l’errore tipico, stimato dagli scarti; n − 2 perché due valori li ha scelti la retta.
errore = (sum(s * s for s in scarti) / (n - 2)) ** 0.5
# Usa la retta per un valore che non era fra i dati.
print(f"90 metri: circa {intercetta + pendenza * 90:.0f} mila euro, con errori tipici di {errore:.0f}")
```
```uscita
prezzo = 15.5 + 2.46 × metri
R² = 0.983
90 metri: circa 237 mila euro, con errori tipici di 9
```

## Riconoscere un fiore dai vicini {#vicini}
Il metodo dei vicini più prossimi: un oggetto nuovo assomiglia a quelli che gli stanno intorno.

```esempio
# Classifica dei fiori dalla lunghezza e dalla larghezza dei petali, in centimetri.
# Il programma misura la distanza da ogni fiore conosciuto e fa votare i tre più vicini.

# Counter servirà a contare i voti.
from collections import Counter

# Fiori già classificati: lunghezza, larghezza, specie.
noti = [(1.4, 0.2, "setosa"), (1.5, 0.3, "setosa"), (1.3, 0.2, "setosa"),
        (4.5, 1.5, "versicolor"), (4.1, 1.3, "versicolor"), (4.7, 1.4, "versicolor"), (4.8, 1.8, "versicolor"),
        (5.6, 2.1, "virginica"), (6.0, 2.5, "virginica"), (5.1, 1.9, "virginica")]

# Restituisce la specie più votata fra i k vicini.
def classifica(lunghezza, larghezza, esempi, k=3):
    # sorted() mette per primi i fiori più vicini: la distanza al quadrato basta per l’ordine.
    vicini = sorted(esempi, key=lambda f: (f[0] - lunghezza) ** 2 + (f[1] - larghezza) ** 2)[:k]
    # Counter conta i voti; most_common(1) dà il più frequente.
    return Counter(specie for _, _, specie in vicini).most_common(1)[0][0]

# Due fiori nuovi.
print(classifica(1.6, 0.4, noti))
# Un fiore con petali più grandi.
print(classifica(5.8, 2.2, noti))

# Quanto spesso il metodo ha ragione? Toglie un fiore alla volta e prova a classificarlo con gli altri.
giusti = 0
# Prende un fiore alla volta, con la sua posizione e la specie vera.
for i, (lunghezza, larghezza, vera) in enumerate(noti):
    # Tutti i fiori tranne quello in esame: un giudizio su dati già visti sarebbe troppo facile.
    altri = noti[:i] + noti[i + 1:]
    # Lo classifica usando soltanto gli altri.
    trovata = classifica(lunghezza, larghezza, altri)
    # Un confronto vero vale 1, uno falso 0.
    giusti += trovata == vera
    # Mostra gli errori: sono i casi più istruttivi.
    if trovata != vera:
        # Scrive le misure, la specie vera e quella proposta.
        print(f"Errore: ({lunghezza}, {larghezza}) è {vera}, il metodo dice {trovata}")
# Il risultato della verifica.
print(f"Risposte giuste: {giusti} su {len(noti)}")
```
```uscita
setosa
virginica
Errore: (5.1, 1.9) è virginica, il metodo dice versicolor
Risposte giuste: 9 su 10
```

## Imparare per tentativi {#discesa}
La discesa lungo il gradiente: il procedimento con cui si addestrano le reti neurali, su un problema con due numeri.

```esempio
# Trova la retta che descrive dei punti senza formule risolutive: parte da un’ipotesi e la corregge molte volte.

# I punti stanno vicino alla retta y = 2x + 1.
punti = [(0, 1.1), (1, 2.9), (2, 5.2), (3, 6.8), (4, 9.1)]
# L’ipotesi iniziale: pendenza e altezza valgono zero.
pendenza, altezza = 0.0, 0.0
# L’ampiezza di ogni correzione: troppo grande farebbe divergere il calcolo, troppo piccola lo rallenterebbe.
passo = 0.05

# Ripete la correzione cinquecento volte.
for giro in range(501):
    # Per ogni punto: previsione meno valore vero.
    errori = [(pendenza * x + altezza - y, x) for x, y in punti]
    # L’errore quadratico medio dice quanto è buona l’ipotesi.
    perdita = sum(e * e for e, _ in errori) / len(punti)
    # Mostra alcuni momenti dell’apprendimento.
    if giro in (0, 1, 10, 100, 500):
        # Scrive la situazione di quel momento.
        print(f"giro {giro:3}  pendenza {pendenza:.3f}  altezza {altezza:.3f}  errore {perdita:.4f}")
    # Il gradiente indica in quale direzione l’errore cresce più in fretta.
    verso_pendenza = 2 * sum(e * x for e, x in errori) / len(punti)
    # Lo stesso per l’altezza.
    verso_altezza = 2 * sum(e for e, _ in errori) / len(punti)
    # Fa un passo nella direzione opposta.
    pendenza -= passo * verso_pendenza
    # Corregge anche l’altezza.
    altezza -= passo * verso_altezza
```
```uscita
giro   0  pendenza 0.000  altezza 0.000  errore 33.1420
giro   1  pendenza 1.402  altezza 0.502  errore 3.6507
giro  10  pendenza 2.069  altezza 0.815  errore 0.0384
giro 100  pendenza 1.995  altezza 1.025  errore 0.0215
giro 500  pendenza 1.990  altezza 1.040  errore 0.0214
```

## Raggruppare dei punti {#kmeans}
Il metodo delle k medie: scegliere i centri, assegnare i punti, spostare i centri, ripetere.

```esempio
# Divide dei clienti in due gruppi secondo il numero di visite e la spesa, senza sapere prima quali siano.

# Visite in un mese e spesa media in euro.
clienti = [(2, 15), (3, 18), (1, 12), (2, 20), (9, 60), (10, 72), (8, 65), (11, 58)]
# Sceglie come centri iniziali due clienti qualunque, qui i primi due.
centri = [clienti[0], clienti[1]]

# Un limite al numero dei giri, per prudenza: di solito ne bastano pochi.
for giro in range(1, 20):
    # Un gruppo vuoto per ogni centro.
    gruppi = [[] for _ in centri]
    # Esamina un cliente alla volta.
    for visite, spesa in clienti:
        # Calcola la distanza al quadrato da ciascun centro.
        distanze = [(visite - v) ** 2 + (spesa - s) ** 2 for v, s in centri]
        # Assegna il cliente al centro più vicino.
        gruppi[distanze.index(min(distanze))].append((visite, spesa))
    # zip(*gruppo) separa le visite dalle spese: il nuovo centro è la media di ciascuna.
    nuovi = [tuple(sum(valori) / len(valori) for valori in zip(*gruppo)) for gruppo in gruppi]
    # Scrive i centri e quanti clienti ha ogni gruppo.
    print(f"giro {giro}: centri", [(round(v, 1), round(s, 1)) for v, s in nuovi], "gruppi", [len(g) for g in gruppi])
    # Se i centri non si spostano più, il lavoro è finito.
    if nuovi == centri:
        # Esce dal ciclo.
        break
    # Altrimenti i nuovi centri diventano quelli attuali.
    centri = nuovi
# I due gruppi trovati.
for gruppo in gruppi:
    # sorted() li mostra in ordine di visite.
    print(sorted(gruppo))
```
```uscita
giro 1: centri [(1.5, 13.5), (7.2, 48.8)] gruppi [2, 6]
giro 2: centri [(2.0, 16.2), (9.5, 63.8)] gruppi [4, 4]
giro 3: centri [(2.0, 16.2), (9.5, 63.8)] gruppi [4, 4]
[(1, 12), (2, 15), (2, 20), (3, 18)]
[(8, 65), (9, 60), (10, 72), (11, 58)]
```

## Un archivio con le domande giuste {#archivio}
Tre tabelle collegate e quattro domande scritte in SQL, il linguaggio delle basi di dati.

```esempio
# Crea una piccola base di dati di una biblioteca e la interroga.
# Le tabelle sono collegate dai codici: il prestito contiene il codice del libro, non il suo titolo.

# sqlite3 è una base di dati già inclusa in Python.
import sqlite3

# ":memory:" crea l’archivio nella memoria del computer: sparisce alla fine del programma.
archivio = sqlite3.connect(":memory:")
# executescript() esegue più istruzioni SQL. PRIMARY KEY è il codice che identifica una riga.
archivio.executescript("""
    CREATE TABLE libro(codice INTEGER PRIMARY KEY, titolo TEXT, anno INTEGER);
    CREATE TABLE prestito(libro INTEGER REFERENCES libro(codice), lettore TEXT, giorni INTEGER);
""")
# I punti interrogativi vengono riempiti da Python in modo sicuro, una riga alla volta.
archivio.executemany("INSERT INTO libro VALUES (?, ?, ?)",
                     [(1, "Decameron", 1353), (2, "Flatlandia", 1884), (3, "Ficciones", 1944)])
# Aggiunge i prestiti: codice del libro, lettore, giorni.
archivio.executemany("INSERT INTO prestito VALUES (?, ?, ?)",
                     [(1, "Ada", 21), (2, "Ada", 9), (2, "Alan", 14), (3, "Grace", 30), (2, "Grace", 7)])

# Esegue una domanda e ne scrive le righe.
def chiedi(spiegazione, domanda, valori=()):
    # Scrive di che domanda si tratta.
    print(spiegazione)
    # execute() invia la domanda e dà le righe della risposta.
    for riga in archivio.execute(domanda, valori):
        # L’asterisco separa i valori di una riga.
        print("  ", *riga)

# WHERE sceglie le righe.
chiedi("Libri prima del 1900:", "SELECT titolo, anno FROM libro WHERE anno < ?", (1900,))
# JOIN unisce due tabelle quando i codici coincidono.
chiedi("Chi ha preso Flatlandia:",
       "SELECT lettore FROM prestito JOIN libro ON libro = codice WHERE titolo = ? ORDER BY lettore", ("Flatlandia",))
# GROUP BY forma un gruppo per libro; count e avg riassumono ogni gruppo.
chiedi("Prestiti e durata media:",
       "SELECT titolo, count(*), avg(giorni) FROM prestito JOIN libro ON libro = codice GROUP BY codice ORDER BY count(*) DESC, titolo")
# HAVING sceglie i gruppi, dopo averli formati.
chiedi("Lettori con più di un libro:",
       "SELECT lettore, count(*) FROM prestito GROUP BY lettore HAVING count(*) > 1 ORDER BY lettore")
```
```uscita
Libri prima del 1900:
   Decameron 1353
   Flatlandia 1884
Chi ha preso Flatlandia:
   Ada
   Alan
   Grace
Prestiti e durata media:
   Flatlandia 3 10.0
   Decameron 1 21.0
   Ficciones 1 30.0
Lettori con più di un libro:
   Ada 2
   Grace 2
```
