---
titolo: Primi passi
obiettivo: Stampare testi e risultati, leggere un messaggio di errore.
---
Un programma Python è un testo che l’interprete legge dall’alto verso il basso, un’istruzione per riga. L’istruzione più semplice è `print`, che scrive nel riquadro dell’uscita ciò che trova fra le parentesi.

```esempio
# Il primo programma: scrive un saluto e il risultato di una somma.

# print() scrive sullo schermo; un testo va fra virgolette.
print("Benvenuti nel laboratorio")
# Senza virgolette è un calcolo: Python scrive il risultato.
print(7 + 5)
```
```uscita
Benvenuti nel laboratorio
12
```

Le virgolette distinguono un testo da un calcolo: `"7 + 5"` è una sequenza di caratteri, `7 + 5` è un’operazione di cui si stampa il risultato. Più valori separati da virgole vengono scritti sulla stessa riga, con uno spazio in mezzo.

```esempio
# Scrive tre calcoli, ciascuno accanto a una spiegazione.

# La virgola separa le cose da scrivere e mette uno spazio in mezzo.
print("7 + 5 =", 7 + 5)
# La barra divide; il risultato può avere decimali.
print("Un quarto:", 1 / 4)
# Due asterischi elevano a potenza.
print("Due alla decima:", 2 ** 10)
```
```uscita
7 + 5 = 12
Un quarto: 0.25
Due alla decima: 1024
```

## Operazioni

| Simbolo | Significato | Esempio | Risultato |
|---|---|---|---|
| `+` `-` `*` | somma, sottrazione, prodotto | `3 * 4` | `12` |
| `/` | divisione, sempre con la virgola | `7 / 2` | `3.5` |
| `//` | divisione intera | `7 // 2` | `3` |
| `%` | resto della divisione | `7 % 2` | `1` |
| `**` | elevamento a potenza | `7 ** 2` | `49` |

Le precedenze sono quelle dell’algebra e le parentesi tonde le modificano.

## Commenti

Tutto ciò che segue il carattere `#` viene ignorato dall’interprete e serve a chi legge il programma.

```esempio
# Calcola un’area. Il segno # apre un commento: Python lo ignora, serve a chi legge.

# Area di un triangolo di base 6 e altezza 4
print(6 * 4 / 2)
```
```uscita
12.0
```

## Quando qualcosa non va

Gli errori fanno parte del lavoro. Python si ferma, indica la riga e scrive il tipo di errore. Togli una parentesi dal primo esempio, esegui il programma e leggi il messaggio: sotto l’uscita il laboratorio ne spiega il significato.

## Esercizio: Il primo messaggio {#messaggio}
Scrivi un programma che stampa due righe: la prima contiene il testo `Risultato:`, la seconda il prodotto di 123 e 45, calcolato da Python.

```inizio
# Scrivi qui le due istruzioni
```
```soluzione
print("Risultato:")
print(123 * 45)
```
```sbagliata
print("Risultato:", 123 * 45)
```
```sbagliata
print("Risultato:")
print("123 * 45")
```
```sbagliata
print("Risultato:")
print("5535")
```
```prova
Risultato:
5535
```
```regola vieta="5535" ovunque=si
Il prodotto deve essere calcolato dal programma: scrivi l’operazione, non il risultato già pronto.
```
```suggerimento
Servono due istruzioni `print`, una per ogni riga.
```
```suggerimento
Nella seconda istruzione l’operazione va scritta senza virgolette.
```

## Esercizio: Ore e minuti {#minuti}
Un film dura 137 minuti. Stampa quante ore intere e quanti minuti rimanenti corrispondono a questa durata, su una sola riga e in questo formato: `2 ore e 17 minuti`. Usa la divisione intera e il resto.

```inizio
# 137 minuti in ore e minuti
print()
```
```soluzione
print(137 // 60, "ore e", 137 % 60, "minuti")
```
```sbagliata
print(137 / 60, "ore e", 137 % 60, "minuti")
```
```sbagliata
ore = 137 // 60
resto = 137 % 60
print("2 ore e 17 minuti")
```
```prova
2 ore e 17 minuti
```
```regola vieta="\b17\b" ovunque=si
I minuti devono essere calcolati dal programma: scrivi l’operazione, non il risultato già pronto.
```
```regola richiede="//"
Per ottenere le ore intere serve la divisione intera, che si scrive con due barre.
```
```regola richiede="%"
I minuti rimanenti sono il resto della divisione per 60, che si calcola con l’operatore %.
```
```suggerimento
`137 // 60` dà il numero di ore, `137 % 60` i minuti che avanzano.
```
