---
titolo: Algoritmi
obiettivo: Cercare, ordinare, esplorare: i procedimenti classici in poche righe.
---

## Ricerca lineare {#lineare}
Si guarda un elemento alla volta: con dati qualunque non c’è modo migliore.

```esempio
# Cerca un valore in una lista guardando gli elementi uno dopo l’altro.

# La funzione riceve la lista e il valore cercato.
def cerca(valori, obiettivo):
    # enumerate() dà la posizione e il valore di ogni elemento.
    for i, valore in enumerate(valori):
        # Confronta il valore con quello cercato.
        if valore == obiettivo:
            # Se è lui restituisce la posizione e smette di cercare.
            return i
    # Se il ciclo finisce, il valore non c’è: −1 è la risposta convenuta.
    return -1

# Il 9 si trova in posizione 2.
print(cerca([8, 3, 9, 1], 9))
# Il 5 non c’è.
print(cerca([8, 3, 9, 1], 5))
```
```uscita
2
-1
```

## Ricerca binaria {#binaria}
In un elenco ordinato ogni confronto elimina metà dei valori rimasti.

```esempio
# Cerca un valore in una lista ordinata dimezzando a ogni passo la parte in cui può trovarsi.

# La funzione riceve la lista ordinata e il valore cercato.
def cerca(valori, obiettivo):
    # La zona da esaminare va dalla prima all’ultima posizione; passi conta i tentativi.
    basso, alto, passi = 0, len(valori) - 1, 0
    # Continua finché la zona non è vuota.
    while basso <= alto:
        # Conta un tentativo.
        passi += 1
        # Trova la posizione a metà della zona.
        centro = (basso + alto) // 2
        # Guarda l’elemento che sta lì.
        if valori[centro] == obiettivo:
            # Se è quello cercato restituisce posizione e passi.
            return centro, passi
        # Se è più piccolo, il valore cercato sta più avanti.
        if valori[centro] < obiettivo:
            # Tiene soltanto la metà destra.
            basso = centro + 1
        else:
            # Altrimenti tiene soltanto la metà sinistra.
            alto = centro - 1
    # La zona è vuota: il valore non c’è.
    return -1, passi

# Prepara un milione di numeri pari, già in ordine.
numeri = list(range(0, 2_000_000, 2))
# Trova il valore in una ventina di passi.
print(cerca(numeri, 777_778))
# Il 5 è dispari: manca, e anche questo si scopre in una ventina di passi.
print(cerca(numeri, 5))
```
```uscita
(388889, 20)
(-1, 20)
```

## Ordinamento per inserzione {#inserzione}
Come le carte in mano: ogni valore scorre a sinistra fino al proprio posto.

```esempio
# Mette in ordine una lista come si ordinano le carte in mano: prende un valore e lo inserisce al suo posto fra i precedenti.

# La funzione modifica la lista che riceve.
def ordina(v):
    # Comincia dal secondo elemento.
    for i in range(1, len(v)):
        # Prende il valore da sistemare e ricorda la sua posizione.
        valore, j = v[i], i
        # Finché il valore che lo precede è più grande.
        while j > 0 and v[j - 1] > valore:
            # Sposta quel valore di un posto a destra.
            v[j] = v[j - 1]
            # Arretra di una posizione.
            j -= 1
        # Ha trovato il posto: ci mette il valore.
        v[j] = valore
        # Scrive la lista dopo ogni inserimento.
        print(v)

# Ordina cinque numeri.
ordina([5, 2, 4, 6, 1])
```
```uscita
[2, 5, 4, 6, 1]
[2, 4, 5, 6, 1]
[2, 4, 5, 6, 1]
[1, 2, 4, 5, 6]
```

## Ordinamento per fusione {#fusione}
Si ordinano le due metà, poi si uniscono prendendo ogni volta il più piccolo dei due primi.

```esempio
# Mette in ordine una lista dividendola a metà, ordinando le due parti e unendole.

# La funzione restituisce una lista nuova.
def ordina(v):
    # Una lista con meno di due elementi è già in ordine.
    if len(v) < 2:
        # La restituisce com’è.
        return v
    # Trova la metà.
    centro = len(v) // 2
    # Ordina le due metà chiamando sé stessa.
    a, b = ordina(v[:centro]), ordina(v[centro:])
    # Prepara la lista del risultato e una posizione per ciascuna metà.
    unito, i, j = [], 0, 0
    # Finché entrambe le metà hanno ancora elementi.
    while i < len(a) and j < len(b):
        # Confronta i primi due non ancora usati.
        if a[i] <= b[j]:
            # Prende il più piccolo e avanza in quella metà.
            unito.append(a[i]); i += 1
        else:
            # Lo stesso per l’altra metà.
            unito.append(b[j]); j += 1
    # Una delle due è finita: aggiunge in fondo ciò che resta dell’altra.
    return unito + a[i:] + b[j:]

# Ordina sette numeri.
print(ordina([38, 27, 43, 3, 9, 82, 10]))
```
```uscita
[3, 9, 10, 27, 38, 43, 82]
```

## Quicksort {#quicksort}
Un valore scelto come perno divide gli altri in minori e maggiori; le due parti si ordinano allo stesso modo.

```esempio
# Mette in ordine una lista scegliendo un valore, il perno, e separando i più piccoli dai più grandi.

# La funzione restituisce una lista nuova.
def quicksort(v):
    # Con meno di due elementi non c’è niente da ordinare.
    if len(v) < 2:
        # Restituisce la lista com’è.
        return v
    # Il perno è l’elemento di mezzo.
    perno = v[len(v) // 2]
    # Prima vengono i più piccoli, ordinati allo stesso modo.
    return (quicksort([x for x in v if x < perno])
            # Poi quelli uguali al perno.
            + [x for x in v if x == perno]
            # Infine i più grandi, ordinati allo stesso modo.
            + quicksort([x for x in v if x > perno]))

# Ordina sette numeri.
print(quicksort([33, 4, 15, 8, 42, 8, 1]))
```
```uscita
[1, 4, 8, 8, 15, 33, 42]
```

## Massimo comun divisore {#mcd}
L’algoritmo di Euclide sostituisce la coppia con il divisore e il resto, finché il resto è zero.

```esempio
# Trova il massimo comun divisore di due numeri con il metodo di Euclide.

# La funzione riceve i due numeri.
def mcd(a, b):
    # Continua finché il secondo numero è diverso da zero.
    while b:
        # Scrive la coppia, per seguire i passaggi.
        print(a, b)
        # Il primo diventa il secondo; il secondo diventa il resto della divisione.
        a, b = b, a % b
    # Quando il resto è zero, il primo numero è il risultato.
    return a

# Calcola il massimo comun divisore di 1071 e 462.
print("MCD", mcd(1071, 462))
```
```uscita
1071 462
462 147
147 21
MCD 21
```

## Crivello di Eratostene {#crivello}
Si cancellano i multipli di ogni primo; ciò che resta è primo.

```esempio
# Trova i numeri primi con il crivello di Eratostene: parte da tutti e cancella i multipli.

# La funzione riceve il limite.
def primi(limite):
    # Prepara una lista di True: all’inizio tutti i numeri sono candidati.
    crivello = [True] * (limite + 1)
    # Lo 0 e l’1 non sono primi.
    crivello[0:2] = [False, False]
    # Prova i numeri fino alla radice quadrata del limite.
    for n in range(2, int(limite ** 0.5) + 1):
        # Se n non è stato cancellato, è primo.
        if crivello[n]:
            # Percorre i suoi multipli a partire da n per n.
            for multiplo in range(n * n, limite + 1, n):
                # Li cancella.
                crivello[multiplo] = False
    # Raccoglie i numeri rimasti.
    return [n for n, primo in enumerate(crivello) if primo]

# Scrive i numeri primi fino a 60.
print(primi(60))
# Conta quelli fino a centomila.
print(len(primi(100_000)))
```
```uscita
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59]
9592
```

## Scomposizione in fattori primi {#fattori}
Si divide per il più piccolo fattore possibile finché si può.

```esempio
# Scompone un numero in fattori primi: 360 diventa 2, 2, 2, 3, 3, 5.

# La funzione riceve il numero.
def fattori(n):
    # La lista dei fattori è vuota e il primo divisore da provare è 2.
    trovati, d = [], 2
    # Oltre la radice quadrata non serve cercare.
    while d * d <= n:
        # Finché d divide n senza resto.
        while n % d == 0:
            # Aggiunge d ai fattori.
            trovati.append(d)
            # Divide n per d.
            n //= d
        # Passa al divisore successivo.
        d += 1
    # Se è rimasto un numero maggiore di 1, è l’ultimo fattore.
    return trovati + ([n] if n > 1 else [])

# Scompone 360.
print(fattori(360))
# Scompone 2026.
print(fattori(2026))
```
```uscita
[2, 2, 2, 3, 3, 5]
[2, 1013]
```

## Parentesi equilibrate {#parentesi}
Ogni parentesi chiusa deve corrispondere all’ultima aperta: una pila le ricorda nell’ordine giusto.

```esempio
# Controlla che in un testo ogni parentesi aperta venga chiusa, e nell’ordine giusto.

# La funzione riceve il testo.
def equilibrate(testo):
    # Un dizionario associa ogni chiusura alla sua apertura; la pila ricorda le parentesi ancora aperte.
    coppie, pila = {")": "(", "]": "[", "}": "{"}, []
    # Guarda un carattere alla volta.
    for c in testo:
        # È una parentesi aperta?
        if c in "([{":
            # La mette in cima alla pila.
            pila.append(c)
        # Se è una chiusura, deve corrispondere all’ultima aperta.
        elif c in coppie and (not pila or pila.pop() != coppie[c]):
            # Altrimenti il testo è sbagliato.
            return False
    # Alla fine non deve restare niente di aperto.
    return not pila

# Un testo corretto.
print(equilibrate("f(a[2], {x})"))
# Un testo sbagliato: la quadra non è stata chiusa.
print(equilibrate("f(a[2)]"))
```
```uscita
True
False
```

## Labirinto: la via più breve {#labirinto}
La visita in ampiezza raggiunge prima le caselle vicine: il primo arrivo all’uscita è anche il più breve.

```esempio
# Trova la via più breve per uscire da un labirinto, esplorando prima le caselle vicine e poi quelle lontane.

# deque è una coda: si aggiunge in fondo e si prende dall’inizio.
from collections import deque

# La mappa: S è la partenza, E l’uscita, # un muro.
mappa = ["S.#.",
         # Seconda riga della mappa.
         "..#.",
         # Terza riga.
         "#...",
         # Quarta riga.
         "#.#E"]
# La coda contiene la partenza; distanza ricorda quanti passi servono per ogni casella.
coda, distanza = deque([(0, 0)]), {(0, 0): 0}
# Finché ci sono caselle da esplorare.
while coda:
    # Prende la prima della coda: riga e colonna.
    r, c = coda.popleft()
    # È l’uscita?
    if mappa[r][c] == "E":
        # Scrive quanti passi sono serviti.
        print("uscita in", distanza[r, c], "passi")
        # Ha finito.
        break
    # Guarda le quattro caselle vicine: sotto, sopra, a destra, a sinistra.
    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
        # Va bene se sta nella mappa, non è un muro e non è già stata vista.
        if 0 <= nr < 4 and 0 <= nc < 4 and mappa[nr][nc] != "#" and (nr, nc) not in distanza:
            # Dista un passo in più della casella da cui si arriva.
            distanza[nr, nc] = distanza[r, c] + 1
            # La mette in coda.
            coda.append((nr, nc))
```
```uscita
uscita in 6 passi
```

## Cammini minimi di Dijkstra {#dijkstra}
Si visita ogni volta la città raggiungibile con la strada più corta fra quelle note.

```esempio
# Trova la strada più corta da una città a tutte le altre con il metodo di Dijkstra.

# heapq mantiene una lista da cui si prende sempre l’elemento più piccolo.
import heapq

# Per ogni città, le vicine e i chilometri.
strade = {
    # Da A si va a B in 7 e a C in 3; da C si può raggiungere B in 1.
    "A": {"B": 7, "C": 3}, "B": {"D": 2}, "C": {"B": 1, "D": 8}, "D": {},
}
# La distanza di A è zero; in coda c’è soltanto la partenza.
distanze, coda = {"A": 0}, [(0, "A")]
# Finché c’è qualcosa in coda.
while coda:
    # Prende la città più vicina fra quelle in attesa.
    km, citta = heapq.heappop(coda)
    # Se nel frattempo si è trovata una strada più corta, questa voce è vecchia.
    if km > distanze[citta]:
        # Passa alla successiva.
        continue
    # Percorre le strade che partono da qui.
    for vicina, tratto in strade[citta].items():
        # Calcola la distanza passando da questa città.
        nuova = km + tratto
        # È più corta di quella conosciuta? inf è infinito, per le città mai raggiunte.
        if nuova < distanze.get(vicina, float("inf")):
            # Conserva la distanza migliore.
            distanze[vicina] = nuova
            # Mette la città in coda.
            heapq.heappush(coda, (nuova, vicina))
# Scrive le distanze: per B conviene passare da C.
print(distanze)
```
```uscita
{'A': 0, 'B': 4, 'C': 3, 'D': 6}
```

## Resto con poche monete {#monete}
Programmazione dinamica: il numero minimo per ogni importo si ricava da quelli più piccoli.

```esempio
# Trova con quante monete, al minimo, si può comporre una somma.

# La funzione riceve l’importo e i valori delle monete.
def monete_minime(importo, tagli):
    # minimo[v] dirà quante monete servono per v; all’inizio mette un numero troppo grande.
    minimo = [0] + [importo + 1] * importo
    # Risolve prima gli importi piccoli, poi quelli più grandi.
    for valore in range(1, importo + 1):
        # Prova ogni moneta.
        for taglio in tagli:
            # La moneta deve entrare nell’importo.
            if taglio <= valore:
                # Usarla costa una moneta più quelle per il resto, già calcolate: tiene la scelta migliore.
                minimo[valore] = min(minimo[valore], minimo[valore - taglio] + 1)
    # Restituisce la risposta per l’importo intero.
    return minimo[importo]

# Per 63 bastano tre monete da 21.
print(monete_minime(63, [1, 5, 10, 21, 25]))
```
```uscita
3
```

## Otto regine {#regine}
Si prova una riga alla volta e si torna indietro quando nessuna colonna è libera.

```esempio
# Conta in quanti modi si possono mettere n regine su una scacchiera senza che si minaccino.

# riga è quella da riempire, scelte contiene le colonne già occupate.
def regine(n, riga=0, scelte=()):
    # Tutte le righe sono state riempite.
    if riga == n:
        # Ha trovato un modo.
        return 1
    # Prova ogni colonna di questa riga e somma i modi che ne derivano.
    return sum(regine(n, riga + 1, scelte + (c,)) for c in range(n)
               # Una colonna va bene se nessuna regina sta sulla stessa colonna o sulla stessa diagonale.
               if all(c != d and abs(c - d) != riga - r for r, d in enumerate(scelte)))

# Conta i modi per scacchiere da 1 a 7.
print([regine(n) for n in range(1, 8)])
```
```uscita
[1, 0, 0, 2, 10, 4, 40]
```

## Pi greco con il caso {#montecarlo}
La frazione di punti casuali che cade nel cerchio si avvicina a π/4. Il seme rende ripetibile l’esperimento.

```esempio
# Stima pi greco gettando punti a caso in un quadrato e contando quelli dentro un quarto di cerchio.

# Carica il modulo dei numeri casuali.
import random

# seed() fissa il punto di partenza: il risultato si ripete uguale.
random.seed(2026)
# Il numero dei punti; il trattino basso separa le migliaia.
prove = 100_000
# Un punto è dentro se x² + y² non supera 1. Ogni vero vale 1, e sum() li conta.
dentro = sum(random.random() ** 2 + random.random() ** 2 <= 1 for _ in range(prove))
# La parte di punti dentro, moltiplicata per 4, si avvicina a pi greco.
print(round(4 * dentro / prove, 2))
```
```uscita
3.15
```
