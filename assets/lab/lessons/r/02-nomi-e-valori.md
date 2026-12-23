---
titolo: Nomi e valori
obiettivo: Conservare un valore con un nome, riconoscere il suo tipo, leggerlo dalla tastiera.
---
Per usare un valore più volte gli si dà un nome con la freccia `<-`, che si legge «riceve». Da quel momento il nome vale quanto il valore.

```esempio
# Calcola quanto si spende per un viaggio conservando ogni dato con un nome.

# distanza riceve 340: i chilometri del viaggio.
distanza <- 340
# I chilometri percorsi con un litro.
consumo <- 17
# Il prezzo di un litro.
prezzo <- 1.75
# Il calcolo usa i nomi; il risultato riceve a sua volta un nome.
spesa <- distanza / consumo * prezzo
# Scrivendo soltanto il nome, R ne mostra il valore.
spesa
```
```uscita
[1] 35
```

L’assegnazione non scrive niente sullo schermo. Un nome può contenere lettere, cifre, punti e trattini bassi, e non può cominciare con una cifra. R distingue maiuscole e minuscole: `spesa` e `Spesa` sono due nomi diversi.

## Cambiare un valore

Un nome può ricevere un nuovo valore, anche calcolato da quello di prima. R calcola prima ciò che sta a destra della freccia, poi assegna.

```esempio
# Segue il saldo di un conto dopo due movimenti.

# Il saldo di partenza.
saldo <- 100
# A destra usa il valore vecchio, a sinistra mette quello nuovo.
saldo <- saldo + 50
# Lo stesso per una spesa.
saldo <- saldo - 30
# Mostra il valore finale.
saldo
```
```uscita
[1] 120
```

## I tipi

Ogni valore ha un tipo, e il tipo decide che cosa si può fare. `class` lo mostra.

```esempio
# Mostra i tre tipi più usati.

# I numeri sono di tipo numeric.
class(12.5)
# I testi, fra virgolette, sono di tipo character.
class("12.5")
# Vero e falso, TRUE e FALSE, sono di tipo logical.
class(12.5 > 10)
# as.numeric() trasforma in numero un testo che lo permette.
as.numeric("12.5") * 2
```
```uscita
[1] "numeric"
[1] "character"
[1] "logical"
[1] 25
```

`"12.5"` fra virgolette è un testo: sommarlo a un numero produce un errore. La conversione si chiede in modo esplicito.

## Leggere dalla tastiera

`readline` scrive una domanda, aspetta una risposta e la restituisce come testo.

```esempio
# Chiede un nome e un’età e risponde.

# readline() restituisce ciò che è stato scritto, come testo.
nome <- readline("Come ti chiami? ")
# L’età serve per un calcolo: as.numeric() la trasforma in numero.
eta <- as.numeric(readline("Quanti anni hai? "))
# Scrive il nome e il risultato del calcolo.
cat("\n", nome, ", fra dieci anni ne avrai ", eta + 10, "\n", sep = "")
```
```ingresso
Ada
36
```
```uscita
Come ti chiami? Quanti anni hai? 
Ada, fra dieci anni ne avrai 46
```

Con `sep = ""` i pezzi si attaccano senza spazi in mezzo. Quando provi l’esempio, i due valori sono già nella scheda Ingresso: se li togli, il laboratorio li chiede mentre il programma lavora.

## Esercizio: Minuti e secondi {#durata}
Il programma legge un numero di secondi. Completa il programma: scrivi su una riga quanti minuti interi contiene e quanti secondi restano, separati da uno spazio. La divisione intera si scrive `%/%`, il resto `%%`.

```inizio
secondi <- as.numeric(readline())
```
```soluzione
# Legge la durata in secondi.
secondi <- as.numeric(readline())
# La parte intera della divisione per 60 e il suo resto.
cat(secondi %/% 60, secondi %% 60, "\n")
```
```sbagliata
secondi <- as.numeric(readline())
cat(secondi / 60, secondi %% 60, "\n")
```
```prova ingresso="135\n"
2 15
```
```prova nome="Meno di un minuto." ingresso="45\n"
0 45
```
```prova nome="Un numero esatto di minuti." ingresso="180\n"
3 0
```
```suggerimento
`135 %/% 60` vale 2.
```
```suggerimento
`cat` scrive i due valori con uno spazio in mezzo.
```

## Esercizio: Da Celsius a Fahrenheit {#gradi}
Il programma legge una temperatura in gradi Celsius e scrive il valore in gradi Fahrenheit, con la formula F = C × 9 / 5 + 32. Usa `cat`.

```inizio
celsius <- readline()
```
```soluzione
# readline() dà un testo: per i conti serve un numero.
celsius <- as.numeric(readline())
cat(celsius * 9 / 5 + 32, "\n")
```
```sbagliata
celsius <- as.numeric(readline())
cat((celsius + 32) * 9 / 5, "\n")
```
```prova ingresso="100\n"
212
```
```prova nome="Lo zero." ingresso="0\n"
32
```
```prova nome="Una temperatura negativa con decimali." ingresso="-12.5\n"
9.5
```
```suggerimento
Se compare `non-numeric argument to binary operator`, il valore letto è ancora un testo.
```
```suggerimento
Racchiudi `readline()` dentro `as.numeric(...)`.
```
