---
titolo: Funzioni e controllo
obiettivo: Scrivere funzioni, scegliere, ripetere, gestire gli errori.
---

## Una funzione propria {#funzione}
L’ultimo valore calcolato è il risultato.

```esempio
# Crea una funzione che calcola l’indice di massa corporea: il peso in chili diviso l’altezza in metri al quadrato.

# function() crea la funzione; fra parentesi ci sono i nomi dei dati che riceve.
imc <- function(peso, altezza) {
  # Fa il calcolo e lo arrotonda a un decimale. Il segno ^ indica la potenza. L’ultimo valore è il risultato.
  round(peso / altezza^2, 1)
}
# Chiama la funzione con un peso e un’altezza.
imc(70, 1.75)
# La stessa funzione accetta interi vettori: calcola l’indice di due persone insieme.
imc(c(60, 82), c(1.62, 1.8))
```
```uscita
[1] 22.9
[1] 22.9 25.3
```

## Argomenti con un valore predefinito {#predefiniti}
Gli argomenti si possono indicare per nome, in qualunque ordine.

```esempio
# Calcola il prezzo finale di un oggetto. Sconto e imposta hanno un valore già pronto, che si può cambiare.

# sconto = 0 e iva = 22 sono i valori usati quando la chiamata non ne indica altri.
prezzo_finale <- function(prezzo, sconto = 0, iva = 22) {
  # Toglie lo sconto e aggiunge l’imposta, entrambi scritti in percentuale.
  prezzo * (1 - sconto / 100) * (1 + iva / 100)
}
# Indica soltanto il prezzo: lo sconto resta 0 e l’imposta 22.
prezzo_finale(100)
# Indica gli altri due per nome: così l’ordine non conta.
prezzo_finale(100, iva = 10, sconto = 20)
```
```uscita
[1] 122
[1] 88
```

## Decidere {#decidere}
`if` guarda una condizione sola, `ifelse` agisce su un vettore intero.

```esempio
# Decide se un voto è sufficiente, prima per un voto solo e poi per tre.

# Assegna a voto il valore 17.
voto <- 17
# if guarda la condizione: se è vera dà il primo testo, altrimenti quello dopo else.
if (voto >= 18) "superato" else "da ripetere"
# Crea un vettore con tre voti.
voti <- c(28, 17, 30)
# ifelse() decide per ogni elemento del vettore e dà tre risposte.
ifelse(voti >= 18, "superato", "da ripetere")
```
```uscita
[1] "da ripetere"
[1] "superato"    "da ripetere" "superato"   
```

## Ciclo for {#for}
Il risultato va in un vettore già pronto: aggiungere un elemento per volta costringerebbe R a copiarlo a ogni giro.

```esempio
# Calcola i primi dodici numeri di Fibonacci: ognuno è la somma dei due precedenti.

# numeric(12) prepara un vettore di dodici zeri, da riempire.
fib <- numeric(12)
# I primi due numeri valgono 1.
fib[1:2] <- 1
# Ripete la riga fra graffe con i che vale 3, poi 4, e così via fino a 12.
for (i in 3:12) {
  # Mette in posizione i la somma dei due numeri che la precedono.
  fib[i] <- fib[i - 1] + fib[i - 2]
}
# Mostra il vettore completo.
fib
```
```uscita
 [1]   1   1   2   3   5   8  13  21  34  55  89 144
```

## Ciclo while {#while}
Il numero dei giri dipende dal calcolo.

```esempio
# Conta in quanti anni una somma raddoppia se cresce del 4 per cento all’anno.

# Il capitale iniziale è 1000.
capitale <- 1000
# Il conto degli anni parte da zero.
anni <- 0
# Ripete le righe fra graffe finché il capitale resta sotto 2000.
while (capitale < 2000) {
  # Aumenta il capitale del 4 per cento: moltiplicare per 1.04 equivale ad aggiungere quella parte.
  capitale <- capitale * 1.04
  # Conta un anno in più.
  anni <- anni + 1
}
# cat() scrive testi e numeri uno dopo l’altro; "\n" manda a capo.
cat("Dopo", anni, "anni:", round(capitale, 2), "euro\n")
```
```uscita
Dopo 18 anni: 2025.82 euro
```

## La famiglia apply {#apply}
`sapply` semplifica il risultato, `lapply` restituisce una lista, `apply` lavora per righe o per colonne.

```esempio
# Applica una funzione a tanti elementi senza scrivere un ciclo.

# sapply() calcola la radice quadrata, sqrt, di ogni numero e dà un vettore.
sapply(c(4, 9, 16), sqrt)
# lapply() somma ogni elemento di una lista e dà una lista, con gli stessi nomi.
lapply(list(a = 1:3, b = 4:6), sum)
# matrix() dispone i numeri da 1 a 6 in due righe; apply(…, 1, sum) somma ogni riga. Con 2 sommerebbe le colonne.
apply(matrix(1:6, nrow = 2), 1, sum)
```
```uscita
[1] 2 3 4
$a
[1] 6

$b
[1] 15

[1]  9 12
```

## Scegliere fra molti casi {#switch}
`switch` confronta un testo con i nomi degli argomenti; l’ultimo senza nome vale per tutti gli altri.

```esempio
# Calcola l’area di una figura scelta per nome.

# La funzione riceve il nome della figura e due misure; se manca la seconda, b vale quanto a.
area <- function(figura, a, b = a) {
  # switch() confronta il nome con quelli elencati e usa la formula corrispondente.
  switch(figura,
    # Per il cerchio: pi greco per il raggio al quadrato.
    cerchio = pi * a^2,
    # Per il rettangolo: base per altezza.
    rettangolo = a * b,
    # Per il triangolo: base per altezza diviso due.
    triangolo = a * b / 2,
    # L’ultima voce non ha nome: vale per tutti gli altri casi, e stop() ferma la funzione con un messaggio.
    stop("figura sconosciuta: ", figura)
  )
}
# Chiede l’area di un rettangolo di lati 3 e 4.
area("rettangolo", 3, 4)
# Chiede l’area di un cerchio di raggio 1.
area("cerchio", 1)
```
```uscita
[1] 12
[1] 3.141593
```

## Gestire un errore {#trycatch}
`tryCatch` sostituisce l’errore con un valore scelto da noi.

```esempio
# Calcola un logaritmo senza fermarsi quando il dato non è adatto.

# Crea una funzione che riceve x.
logaritmo <- function(x) {
  # tryCatch() prova a eseguire la prima espressione e dice che cosa fare se qualcosa va storto.
  tryCatch(
    # È il calcolo da provare: il logaritmo di x.
    log(x),
    # In caso di errore scrive il messaggio e restituisce NA, cioè nessun valore.
    error = function(e) { cat("Errore:", conditionMessage(e), "\n"); NA },
    # In caso di avviso fa lo stesso. Il logaritmo di un numero negativo produce un avviso.
    warning = function(w) { cat("Avviso:", conditionMessage(w), "\n"); NA }
  )
}
# Un numero positivo: il calcolo riesce.
logaritmo(10)
# Un numero negativo: scatta l’avviso.
logaritmo(-1)
# Un testo: scatta l’errore, e il programma prosegue comunque.
logaritmo("dieci")
```
```uscita
[1] 2.302585
Avviso: NaNs produced 
[1] NA
Errore: non-numeric argument to mathematical function 
[1] NA
```

## Controllare gli argomenti {#controllare}
`stopifnot` ferma la funzione prima che un dato sbagliato produca un risultato credibile.

```esempio
# Calcola una media pesata, per esempio dei voti secondo i crediti, e rifiuta i dati sbagliati.

# La funzione riceve i valori e i loro pesi.
media_pesata <- function(x, pesi) {
  # stopifnot() ferma tutto se una condizione è falsa: x deve contenere numeri, i pesi devono essere altrettanti e mai negativi.
  stopifnot(is.numeric(x), length(x) == length(pesi), all(pesi >= 0))
  # Moltiplica ogni valore per il suo peso, somma e divide per la somma dei pesi.
  sum(x * pesi) / sum(pesi)
}
# Una chiamata corretta: tre voti e tre pesi.
media_pesata(c(28, 30, 24), c(6, 9, 12))
# Una chiamata sbagliata, con due voti e un peso. try() impedisce all’errore di fermare il programma.
try(media_pesata(c(28, 30), 1), silent = TRUE)
# Il programma arriva fin qui e lo dice.
cat("la seconda chiamata è stata rifiutata\n")
```
```uscita
[1] 26.88889
la seconda chiamata è stata rifiutata
```

## Ricorsione {#ricorsione}
La funzione chiama sé stessa con un numero più piccolo.

```esempio
# Calcola il fattoriale, cioè il prodotto di tutti i numeri da 1 a n, con una funzione che chiama sé stessa.

# Crea la funzione, che riceve il numero n.
fattoriale <- function(n) {
  # Quando n vale 1 o meno il risultato è 1: è il caso in cui la catena si ferma.
  if (n <= 1) return(1)
  # Altrimenti moltiplica n per il fattoriale del numero precedente, che calcola richiamando sé stessa.
  n * fattoriale(n - 1)
}
# Applica la funzione ai numeri da 0 a 7.
sapply(0:7, fattoriale)
# Confronta il risultato con factorial(), la funzione già presente in R.
fattoriale(5) == factorial(5)
```
```uscita
[1]    1    1    2    6   24  120  720 5040
[1] TRUE
```

## Funzioni che creano funzioni {#chiusura}
La funzione restituita ricorda l’esponente con cui è nata.

```esempio
# Crea una funzione che ne costruisce altre: una per i quadrati, una per i cubi.

# potenza riceve un esponente.
potenza <- function(esponente) {
  # Restituisce una nuova funzione, che eleva x a quell’esponente e lo ricorda.
  function(x) x^esponente
}
# Costruisce la funzione che eleva alla seconda.
quadrato <- potenza(2)
# Costruisce la funzione che eleva alla terza.
cubo <- potenza(3)
# Usa la prima sui numeri da 1 a 5.
quadrato(1:5)
# Usa la seconda sugli stessi numeri.
cubo(1:5)
```
```uscita
[1]  1  4  9 16 25
[1]   1   8  27  64 125
```

## La pipe {#pipe}
`|>` passa il risultato di sinistra alla funzione di destra: i passaggi si leggono nell’ordine in cui avvengono.

```esempio
# Calcola il consumo medio delle automobili a quattro cilindri secondo il numero di marce.
# Il segno |> passa ciò che sta a sinistra alla funzione che segue: i passaggi si leggono dall’alto in basso.

# Parte dalla tabella mtcars, già presente in R.
mtcars |>
  # Tiene le automobili con quattro cilindri. Due segni di uguale fanno un confronto.
  subset(cyl == 4) |>
  # with() permette di scrivere i nomi delle colonne da soli; tapply() calcola la media di mpg per ogni valore di gear.
  with(tapply(mpg, gear, mean)) |>
  # Arrotonda i risultati a una cifra decimale.
  round(1)
```
```uscita
   3    4    5 
21.5 26.9 28.2 
```
