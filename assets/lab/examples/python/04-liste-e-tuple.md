---
titolo: Liste e tuple
obiettivo: Raccogliere valori in ordine, trasformarli e selezionarli.
---

## Aggiungere e togliere {#aggiungere}
Le operazioni in fondo alla lista sono le più veloci.

```esempio
spesa = ["pane", "latte"]
spesa.append("mele")
spesa.insert(0, "uova")
tolto = spesa.pop()
spesa.remove("pane")
print(spesa, "tolto:", tolto)
```
```uscita
['uova', 'latte'] tolto: mele
```

## Sezioni di una lista {#sezioni}
`[inizio:fine:passo]` crea una lista nuova; l’estremo finale è escluso.

```esempio
v = [0, 1, 2, 3, 4, 5, 6, 7]
print(v[2:5])
print(v[:3], v[-3:])
print(v[::2])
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
prezzi = [12.0, 7.5, 30.0, 4.2]
scontati = [round(p * 0.9, 2) for p in prezzi if p > 5]
print(scontati)
```
```uscita
[10.8, 6.75, 27.0]
```

## Ordinare con un criterio {#ordinare}
`key` indica che cosa confrontare; `reverse` inverte l’ordine.

```esempio
citta = [("Milano", 1371), ("Roma", 2755), ("Torino", 846)]
print(sorted(citta))
print(sorted(citta, key=lambda c: c[1], reverse=True))
```
```uscita
[('Milano', 1371), ('Roma', 2755), ('Torino', 846)]
[('Roma', 2755), ('Milano', 1371), ('Torino', 846)]
```

## Due liste in parallelo {#zip}
`zip` accoppia gli elementi, `enumerate` ne aggiunge la posizione.

```esempio
nomi = ["Ada", "Alan", "Grace"]
anni = [1815, 1912, 1906]
for numero, (nome, anno) in enumerate(zip(nomi, anni), start=1):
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
misure = [18, 25, 21, 30, 27]
posizione = max(range(len(misure)), key=lambda i: misure[i])
print("massimo", misure[posizione], "in posizione", posizione)
```
```uscita
massimo 30 in posizione 3
```

## Una lista, due nomi {#copia}
L’assegnazione non copia: `b` indica la stessa lista di `a`. Per una lista indipendente serve `copy`.

```esempio
a = [1, 2, 3]
b = a
c = a.copy()
a.append(4)
print(b)
print(c)
```
```uscita
[1, 2, 3, 4]
[1, 2, 3]
```

## Tabella di numeri {#matrice}
Una lista di righe; la trasposta scambia righe e colonne.

```esempio
tabella = [[1, 2, 3], [4, 5, 6]]
trasposta = [list(colonna) for colonna in zip(*tabella)]
for riga in trasposta:
    print(riga)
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
codici = [7, 3, 7, 9, 3, 1]
print(list(dict.fromkeys(codici)))
```
```uscita
[7, 3, 9, 1]
```

## Tuple {#tuple}
Una tupla non può cambiare: va bene per dati che stanno insieme, come le coordinate.

```esempio
punto = (3, 4)
x, y = punto
print("distanza dall’origine", (x * x + y * y) ** 0.5)
primo, *altri, ultimo = (10, 20, 30, 40)
print(primo, altri, ultimo)
```
```uscita
distanza dall’origine 5.0
10 [20, 30] 40
```

## Media mobile {#media-mobile}
Ogni valore è la media di tre misure consecutive: attenua le oscillazioni.

```esempio
misure = [10, 12, 17, 13, 9, 11, 15]
finestra = 3
media = [round(sum(misure[i:i + finestra]) / finestra, 2)
         for i in range(len(misure) - finestra + 1)]
print(media)
```
```uscita
[13.0, 14.0, 13.0, 11.0, 11.67]
```

## Appiattire {#appiattire}
Da una lista di liste a un’unica lista: i due `for` si leggono nell’ordine in cui sarebbero scritti uno dentro l’altro.

```esempio
gruppi = [["Ada", "Alan"], ["Grace"], [], ["Edsger", "Barbara"]]
persone = [nome for gruppo in gruppi for nome in gruppo]
print(len(persone), persone)
```
```uscita
5 ['Ada', 'Alan', 'Grace', 'Edsger', 'Barbara']
```
