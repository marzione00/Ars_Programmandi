---
titolo: Liste
obiettivo: Raccogliere molti valori ed elaborarli in sequenza.
---
Una lista contiene più valori in ordine. Si scrive fra parentesi quadre e ogni elemento si raggiunge con la sua posizione, detta indice. Il primo elemento ha indice 0.

```esempio
misure = [12.1, 11.8, 12.4, 12.0]
print(misure[0])
print(misure[-1])
print(len(misure))
misure.append(11.9)
misure[1] = 11.7
print(misure)
```
```uscita
12.1
12.0
4
[12.1, 11.7, 12.4, 12.0, 11.9]
```

L’indice `-1` indica l’ultimo elemento. Dopo `append` la lista ha cinque elementi e gli indici validi vanno da 0 a 4: chiedere `misure[5]` produce un `IndexError`.

## Scorrere una lista

`for` assegna alla variabile, uno dopo l’altro, gli elementi della lista. Se serve anche la posizione si usa `enumerate`.

```esempio
nomi = ["Ada", "Alan", "Grace"]
for nome in nomi:
    print("Ciao", nome)
for i, nome in enumerate(nomi, start=1):
    print(i, nome)
```
```uscita
Ciao Ada
Ciao Alan
Ciao Grace
1 Ada
2 Alan
3 Grace
```

## Costruire una lista da un’altra

Il modo esteso prepara una lista vuota e aggiunge gli elementi. La forma compatta, detta comprensione, scrive lo stesso procedimento su una riga.

```esempio
numeri = [3, 8, 5, 12, 7]
pari = []
for n in numeri:
    if n % 2 == 0:
        pari.append(n)
print(pari)

quadrati = [n * n for n in numeri if n % 2 == 1]
print(quadrati)
```
```uscita
[8, 12]
[9, 25, 49]
```

## Porzioni e operazioni pronte

`v[1:4]` è la lista degli elementi con indice 1, 2 e 3. Le funzioni `sum`, `min`, `max` e `sorted` lavorano sull’intera lista.

```esempio
v = [4, 9, 1, 7, 3]
print(v[1:4])
print(sum(v), min(v), max(v))
print(sorted(v))
print(v)
```
```uscita
[9, 1, 7]
24 1 9
[1, 3, 4, 7, 9]
[4, 9, 1, 7, 3]
```

`sorted` restituisce una lista nuova e lascia intatta quella di partenza; `v.sort()` riordina invece la lista stessa.

## Esercizio: Media delle misure {#media}
Il programma legge una riga con alcuni numeri separati da spazi e li mette nella lista `misure`. Completa il programma: stampa la media con due cifre decimali e, nella riga successiva, quante misure sono maggiori della media.

```inizio
misure = [float(x) for x in input().split()]
```
```soluzione
misure = [float(x) for x in input().split()]
media = sum(misure) / len(misure)
sopra = 0
for m in misure:
    if m > media:
        sopra += 1
print(f"{media:.2f}")
print(sopra)
```
```sbagliata
misure = [float(x) for x in input().split()]
media = sum(misure) / len(misure)
sopra = 0
for m in misure:
    if m >= media:
        sopra += 1
print(f"{media:.2f}")
print(sopra)
```
```prova ingresso="12.1 11.8 12.4 12.5\n"
12.20
2
```
```prova nome="Valori tutti uguali: nessuno supera la media." ingresso="5 5 5\n"
5.00
0
```
```suggerimento
La media è la somma divisa per il numero di elementi, `len(misure)`.
```
```suggerimento
Calcola la media prima del ciclo che conta gli elementi.
```

## Esercizio: Il valore più grande {#massimo}
Scrivi un programma che trova il valore più grande di una lista senza usare `max`, `sorted` e `sort`, e stampa il valore e la sua posizione, contata da 0, sulla stessa riga. Se il valore compare più volte indica la prima posizione.

```inizio
valori = [int(x) for x in input().split()]
```
```soluzione
valori = [int(x) for x in input().split()]
migliore = 0
for i in range(1, len(valori)):
    if valori[i] > valori[migliore]:
        migliore = i
print(valori[migliore], migliore)
```
```sbagliata
valori = [int(x) for x in input().split()]
grande = 0
posizione = 0
for i in range(len(valori)):
    if valori[i] > grande:
        grande = valori[i]
        posizione = i
print(grande, posizione)
```
```prova ingresso="4 9 1 7 9\n"
9 1
```
```prova nome="Tutti i valori sono negativi." ingresso="-8 -3 -5\n"
-3 1
```
```prova nome="Un solo elemento." ingresso="6\n"
6 0
```
```regola vieta="\b(max|sorted)\s*\(|\.sort\b"
L’esercizio chiede di cercare il valore con un ciclo, senza max, sorted e sort.
```
```suggerimento
Tieni in una variabile la posizione del valore più grande incontrato fino a quel momento.
```
```suggerimento
Il punto di partenza è il primo elemento della lista: partire da 0 darebbe un risultato errato con numeri tutti negativi.
```
