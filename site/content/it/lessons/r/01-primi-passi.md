---
titolo: Primi passi
obiettivo: Calcolare, scrivere risultati e leggere un messaggio di errore.
---
Un programma in R è uno **script**: un elenco di istruzioni che R legge ed esegue una alla volta, dalla prima all’ultima. Le righe che cominciano con `#` sono commenti: servono a chi legge, R le salta.

```esempio
# Fa quattro conti e ne scrive i risultati.

# La somma. R mostra da sé il risultato di un’espressione.
12 + 30
# L’asterisco moltiplica.
7 * 6
# La barra divide. Il separatore dei decimali è il punto.
85 / 2
# Il segno ^ eleva a potenza: 2 per sé stesso dieci volte.
2^10
```
```uscita
[1] 42
[1] 42
[1] 42.5
[1] 1024
```

Il numero `[1]` che precede ogni risultato è la posizione del primo valore scritto su quella riga. Con un valore solo è sempre 1; con molti aiuta a contare.

## Scrivere testi

I testi stanno fra virgolette. `print` scrive un oggetto così com’è, virgolette comprese; `cat` scrive soltanto il contenuto e va a capo dove trova `\n`.

```esempio
# Scrive lo stesso saluto in due modi e poi un risultato con la sua unità di misura.

# print() mostra anche le virgolette.
print("Buongiorno")
# cat() scrive il testo puro; "\n" manda a capo.
cat("Buongiorno\n")
# cat() mette uno spazio fra un pezzo e l’altro: testo, numero, testo.
cat("Area:", 12.5 * 8, "cm²\n")
```
```uscita
[1] "Buongiorno"
Buongiorno
Area: 100 cm²
```

## Le funzioni già pronte

Una funzione riceve dei valori fra parentesi, gli **argomenti**, e restituisce un risultato. R ne contiene migliaia.

```esempio
# Usa quattro funzioni già pronte.

# La radice quadrata.
sqrt(144)
# round() arrotonda; il secondo argomento dice quanti decimali tenere.
round(3.14159, 2)
# Gli argomenti si possono indicare per nome: così è chiaro che cosa significano.
round(3.14159, digits = 3)
# Il più grande fra più valori.
max(18, 25, 21)
```
```uscita
[1] 12
[1] 3.14
[1] 3.142
[1] 25
```

## Leggere un errore

Quando R non riesce a eseguire un’istruzione si ferma e scrive un messaggio. Le istruzioni precedenti sono già state eseguite, quelle successive no.

```esempio errore="object 'altezza' not found"
# Un programma con un errore: usa un nome che non esiste.

# Questa riga funziona.
cat("comincio\n")
# altezza non ha mai ricevuto un valore: R si ferma qui.
12 * altezza
# Questa riga non viene eseguita.
cat("finito\n")
```

Il messaggio `object 'altezza' not found` dice che R non trova l’oggetto chiamato così. Le cause più comuni sono un nome scritto male, una maiuscola al posto di una minuscola, un testo senza virgolette.

## Esercizio: Il prezzo con l’imposta {#imposta}
Un oggetto costa 80 euro senza imposta. Scrivi un programma che calcola il prezzo con l’imposta del 22 per cento e scrive su una riga `Prezzo finale: 97.6 euro`.

```inizio
# Scrivi qui il programma
```
```soluzione
# Calcola il prezzo con l’imposta e lo scrive con la sua unità.
cat("Prezzo finale:", 80 * 1.22, "euro\n")
```
```sbagliata
cat("Prezzo finale:", 80 * 0.22, "euro\n")
```
```sbagliata
print("Prezzo finale: 97.6 euro")
```
```prova
Prezzo finale: 97.6 euro
```
```regola richiede="\*|\+|/"
Fai fare il calcolo a R: il risultato va calcolato e non scritto a mano.
```
```suggerimento
Aggiungere il 22 per cento equivale a moltiplicare per 1.22.
```
```suggerimento
`cat` mette uno spazio fra i pezzi separati da virgole e non scrive le virgolette.
```

## Esercizio: L’ipotenusa {#ipotenusa}
I lati corti di un triangolo rettangolo misurano 5 e 12. Scrivi la lunghezza dell’ipotenusa, cioè la radice quadrata della somma dei quadrati.

```inizio
# Usa sqrt() e il segno ^
```
```soluzione
# Il teorema di Pitagora: radice della somma dei quadrati.
sqrt(5^2 + 12^2)
```
```sbagliata
sqrt(5 + 12)
```
```sbagliata
sqrt(5^2) + sqrt(12^2)
```
```prova uscita="[1] 13"
```
```suggerimento
Il quadrato di 5 si scrive `5^2`.
```
```suggerimento
La somma va tutta dentro le parentesi di `sqrt`.
```
