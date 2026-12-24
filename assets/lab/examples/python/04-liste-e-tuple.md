---
titolo: Liste e tuple
obiettivo: Raccogliere valori in ordine, trasformarli e selezionarli.
---

## Aggiungere e togliere {#aggiungere}
Le operazioni in fondo alla lista sono le più veloci.

```esempio
# Modifica una lista della spesa aggiungendo e togliendo elementi.

# Crea una lista con due testi.
spesa = ["pane", "latte"]
# append() aggiunge in fondo.
spesa.append("mele")
# insert(0, …) aggiunge al primo posto: le posizioni si contano da 0.
spesa.insert(0, "uova")
# pop() toglie l’ultimo elemento e lo restituisce.
tolto = spesa.pop()
# remove() cerca un valore e lo toglie.
spesa.remove("pane")
# Scrive ciò che resta e ciò che è stato tolto con pop().
print(spesa, "tolto:", tolto)
```
```uscita
['uova', 'latte'] tolto: mele
```

## Sezioni di una lista {#sezioni}
`[inizio:fine:passo]` crea una lista nuova; l’estremo finale è escluso.

```esempio
# Prende parti di una lista indicando da dove a dove. L’elemento finale è sempre escluso.

# Crea la lista dei numeri da 0 a 7.
v = [0, 1, 2, 3, 4, 5, 6, 7]
# Dalla posizione 2 alla 4.
print(v[2:5])
# I primi tre e gli ultimi tre: un numero negativo conta dalla fine.
print(v[:3], v[-3:])
# Un elemento sì e uno no.
print(v[::2])
# Tutta la lista al contrario.
print(v[::-1])
```
```uscita
[2, 3, 4]
[0, 1, 2] [5, 6, 7]
[0, 2, 4, 6]
[7, 6, 5, 4, 3, 2, 1, 0]
```

## Trasformare e filtrare {#comprensione}
In una sola espressione: che cosa calcolare, su quali valori, a quale condizione.

```esempio
# Applica uno sconto del 10 per cento ai prezzi sopra 5 euro.

# I prezzi di partenza.
prezzi = [12.0, 7.5, 30.0, 4.2]
# Costruisce una lista nuova: per ogni prezzo p maggiore di 5 calcola il 90 per cento e lo arrotonda.
scontati = [round(p * 0.9, 2) for p in prezzi if p > 5]
# Scrive i prezzi scontati.
print(scontati)
```
```uscita
[10.8, 6.75, 27.0]
```

## Ordinare con un criterio {#ordinare}
`key` indica che cosa confrontare; `reverse` inverte l’ordine.

```esempio
# Ordina alcune città, prima per nome e poi per numero di abitanti.

# Ogni città è una coppia: nome e abitanti in migliaia.
citta = [("Milano", 1371), ("Roma", 2755), ("Torino", 846)]
# sorted() mette in ordine secondo il primo elemento della coppia, il nome.
print(sorted(citta))
# key indica su che cosa ordinare: lambda è una piccola funzione che di ogni coppia prende gli abitanti, c[1]. reverse=True comincia dai più grandi.
print(sorted(citta, key=lambda c: c[1], reverse=True))
```
```uscita
[('Milano', 1371), ('Roma', 2755), ('Torino', 846)]
[('Roma', 2755), ('Milano', 1371), ('Torino', 846)]
```

## Due liste in parallelo {#zip}
`zip` accoppia gli elementi, `enumerate` ne aggiunge la posizione.

```esempio
# Percorre due liste insieme e numera le righe.

# La lista dei nomi.
nomi = ["Ada", "Alan", "Grace"]
# La lista degli anni di nascita, nello stesso ordine.
anni = [1815, 1912, 1906]
# zip() accoppia gli elementi delle due liste, enumerate() aggiunge un numero a partire da 1.
for numero, (nome, anno) in enumerate(zip(nomi, anni), start=1):
    # Scrive numero, nome e anno.
    print(numero, nome, anno)
```
```uscita
1 Ada 1815
2 Alan 1912
3 Grace 1906
```

## Massimo e posizione {#massimo}
La posizione si ottiene cercando il massimo fra gli indici.

```esempio
# Trova il valore più grande e in quale posizione si trova.

# La lista delle misure.
misure = [18, 25, 21, 30, 27]
# Fra tutte le posizioni sceglie quella con la misura più grande.
posizione = max(range(len(misure)), key=lambda i: misure[i])
# Scrive il valore e la posizione, contata da 0.
print("massimo", misure[posizione], "in posizione", posizione)
```
```uscita
massimo 30 in posizione 3
```

## Una lista, due nomi {#copia}
L’assegnazione non copia: `b` indica la stessa lista di `a`. Per una lista indipendente serve `copy`.

```esempio
# Mostra la differenza fra dare un secondo nome a una lista e farne una copia.

# Crea una lista e la chiama a.
a = [1, 2, 3]
# b è un secondo nome della stessa lista: nessuna copia.
b = a
# copy() crea una lista nuova con gli stessi valori.
c = a.copy()
# Aggiunge un elemento alla lista chiamata a.
a.append(4)
# La modifica si vede anche da b, perché la lista è la stessa.
print(b)
# La copia è rimasta com’era.
print(c)
```
```uscita
[1, 2, 3, 4]
[1, 2, 3]
```

## Tabella di numeri {#matrice}
Una lista di righe; la trasposta scambia righe e colonne.

```esempio
# Scambia righe e colonne di una tabella di numeri.

# Una tabella è una lista di righe, e ogni riga è una lista.
tabella = [[1, 2, 3], [4, 5, 6]]
# zip(*tabella) prende il primo elemento di ogni riga, poi il secondo, e così via: sono le colonne.
trasposta = [list(colonna) for colonna in zip(*tabella)]
# Passa le righe della nuova tabella.
for riga in trasposta:
    # Le scrive una per volta.
    print(riga)
# Somma i valori di ogni riga della tabella di partenza.
print("somma delle righe", [sum(riga) for riga in tabella])
```
```uscita
[1, 4]
[2, 5]
[3, 6]
somma delle righe [6, 15]
```

## Togliere i doppioni {#doppioni}
Le chiavi di un dizionario sono uniche e conservano l’ordine di arrivo.

```esempio
# Toglie i valori ripetuti da una lista e conserva l’ordine in cui sono apparsi.

# La lista con alcuni codici ripetuti.
codici = [7, 3, 7, 9, 3, 1]
# Un dizionario tiene ogni chiave una volta sola: fromkeys() usa i codici come chiavi, list() li riprende.
print(list(dict.fromkeys(codici)))
```
```uscita
[7, 3, 9, 1]
```

## Tuple {#tuple}
Una tupla non può cambiare: va bene per dati che stanno insieme, come le coordinate.

```esempio
# Usa le tuple, file di valori che dopo la creazione non cambiano.

# Crea una tupla con le due coordinate di un punto.
punto = (3, 4)
# Assegna i due valori a due nomi in una volta sola.
x, y = punto
# Calcola la distanza con il teorema di Pitagora; ** 0.5 è la radice quadrata.
print("distanza dall’origine", (x * x + y * y) ** 0.5)
# Separa il primo e l’ultimo valore; l’asterisco raccoglie tutti gli altri in una lista.
primo, *altri, ultimo = (10, 20, 30, 40)
# Scrive le tre parti.
print(primo, altri, ultimo)
```
```uscita
distanza dall’origine 5.0
10 [20, 30] 40
```

## Media mobile {#media-mobile}
Ogni valore è la media di tre misure consecutive: attenua le oscillazioni.

```esempio
# Rende più regolare una fila di misure sostituendo ogni gruppo di tre con la sua media.

# Le misure.
misure = [10, 12, 17, 13, 9, 11, 15]
# Quante misure considerare per volta.
finestra = 3
# Per ogni posizione prende tre misure vicine, le somma e divide per tre.
media = [round(sum(misure[i:i + finestra]) / finestra, 2)
         # L’ultima posizione utile è quella da cui restano ancora tre misure.
         for i in range(len(misure) - finestra + 1)]
# Scrive le medie.
print(media)
```
```uscita
[13.0, 14.0, 13.0, 11.0, 11.67]
```

## Appiattire {#appiattire}
Da una lista di liste a un’unica lista: i due `for` si leggono nell’ordine in cui sarebbero scritti uno dentro l’altro.

```esempio
# Trasforma una lista di gruppi in un’unica lista di persone.

# Quattro gruppi, uno dei quali è vuoto.
gruppi = [["Ada", "Alan"], ["Grace"], [], ["Edsger", "Barbara"]]
# Prende ogni gruppo e, dentro ogni gruppo, ogni nome.
persone = [nome for gruppo in gruppi for nome in gruppo]
# Scrive quante persone sono e la lista.
print(len(persone), persone)
```
```uscita
5 ['Ada', 'Alan', 'Grace', 'Edsger', 'Barbara']
```
