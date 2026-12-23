---
titolo: Prendere decisioni
obiettivo: Scegliere fra più casi con if, else e ifelse.
---
`if` esegue un blocco soltanto quando la condizione fra parentesi è vera. `else` indica che cosa fare negli altri casi. Le graffe racchiudono le istruzioni di ciascun blocco.

```esempio
# Decide se un voto è sufficiente e quanto manca.

# Il voto da esaminare.
voto <- 16
# La condizione è vera se il voto è almeno 18.
if (voto >= 18) {
  # Questa parte viene eseguita soltanto se la condizione è vera.
  cat("superato\n")
} else {
  # Questa soltanto se è falsa.
  cat("da ripetere\n")
  # Il secondo blocco si esegue se la condizione è falsa.
  cat("mancano", 18 - voto, "punti\n")
}
```
```uscita
da ripetere
mancano 2 punti
```

`else` va scritto sulla stessa riga della graffa che chiude il primo blocco. Su una riga propria R lo segnala come errore, perché considera già concluso l’`if`.

I confronti sono `==` uguale, `!=` diverso, `<`, `>`, `<=`, `>=`. Un solo `=` assegna un valore e non confronta.

## Più di due casi

```esempio
# Trasforma un punteggio in un giudizio provando le condizioni dalla più alta.

# Il punteggio.
punti <- 74
# La prima condizione vera decide, le altre non vengono guardate.
if (punti >= 90) {
  # Il giudizio più alto.
  giudizio <- "ottimo"
# «Altrimenti, se»: si controlla soltanto quando la prima condizione è falsa.
} else if (punti >= 70) {
  # Qui si arriva sapendo già che i punti sono meno di 90.
  giudizio <- "buono"
# Un altro controllo, se anche il secondo è falso.
} else if (punti >= 60) {
  # Il terzo giudizio.
  giudizio <- "sufficiente"
} else {
  # L’ultimo caso raccoglie tutti gli altri punteggi.
  giudizio <- "insufficiente"
}
# Scrive il giudizio scelto.
giudizio
```
```uscita
[1] "buono"
```

## Unire condizioni

`&&` significa «e», `||` significa «oppure», `!` rovescia una condizione.

```esempio
# Controlla se una data ha un mese e un giorno possibili.

# Il giorno e il mese da controllare.
giorno <- 31
# Un mese che non esiste.
mese <- 13
# Tutte e quattro le condizioni devono essere vere.
if (giorno >= 1 && giorno <= 31 && mese >= 1 && mese <= 12) {
  # Si scrive se la data è possibile.
  cat("possibile\n")
} else {
  # Si scrive negli altri casi: qui.
  cat("impossibile\n")
}
```
```uscita
impossibile
```

## Decidere per un intero vettore

`if` guarda un valore solo. Per un vettore c’è `ifelse`, che decide elemento per elemento e restituisce un vettore.

```esempio
# Assegna un’etichetta a ogni temperatura.

# Le temperature di cinque giorni.
gradi <- c(12, 31, 25, 8, 34)
# Dove la condizione è vera mette il primo testo, altrove il secondo.
ifelse(gradi > 30, "caldo", "normale")
# Con cut() gli intervalli possono essere più di due.
as.character(cut(gradi, breaks = c(-Inf, 10, 30, Inf), labels = c("freddo", "normale", "caldo")))
```
```uscita
[1] "normale" "caldo"   "normale" "normale" "caldo"  
[1] "normale" "caldo"   "normale" "freddo"  "caldo"  
```

Usare `if` con un vettore di più elementi produce l’errore `the condition has length > 1`.

## Esercizio: Il biglietto {#biglietto}
Il programma legge un’età e scrive il prezzo del biglietto: 0 fino a 5 anni compresi, 6 fino a 17 compresi, 12 da 18 a 64, 8 da 65 in su. Scrivi soltanto il numero, con `cat`.

```inizio
eta <- as.numeric(readline())
```
```soluzione
# Legge l’età.
eta <- as.numeric(readline())
# Prova i limiti dal più basso.
if (eta <= 5) {
  prezzo <- 0
} else if (eta <= 17) {
  prezzo <- 6
} else if (eta <= 64) {
  prezzo <- 12
} else {
  prezzo <- 8
}
cat(prezzo, "\n")
```
```sbagliata
eta <- as.numeric(readline())
if (eta < 5) {
  prezzo <- 0
} else if (eta < 17) {
  prezzo <- 6
} else if (eta < 64) {
  prezzo <- 12
} else {
  prezzo <- 8
}
cat(prezzo, "\n")
```
```prova ingresso="30\n"
12
```
```prova nome="Un confine: 5 anni compresi." ingresso="5\n"
0
```
```prova nome="Un confine: 17 anni compresi." ingresso="17\n"
6
```
```prova nome="Da 65 in su." ingresso="65\n"
8
```
```suggerimento
Scrivi le condizioni dal limite più basso: ognuna può contare sul fatto che le precedenti erano false.
```
```suggerimento
«Compresi» vuol dire che il confronto è `<=`.
```

## Esercizio: Pari e dispari {#pari}
Il programma legge una riga di numeri interi. Scrivi su una riga, per ognuno, `pari` oppure `dispari`, separati da spazi. Non serve un ciclo.

```inizio
n <- scan(text = readline(), quiet = TRUE)
```
```soluzione
# Legge i numeri.
n <- scan(text = readline(), quiet = TRUE)
# Il resto della divisione per 2 è zero nei numeri pari.
cat(ifelse(n %% 2 == 0, "pari", "dispari"), "\n")
```
```sbagliata
n <- scan(text = readline(), quiet = TRUE)
cat(ifelse(n %% 2 == 0, "dispari", "pari"), "\n")
```
```prova ingresso="4 7 10 3\n"
pari dispari pari dispari
```
```prova nome="Lo zero è pari." ingresso="0 -5\n"
pari dispari
```
```suggerimento
Il resto della divisione si scrive `%%`.
```
```suggerimento
`ifelse(condizione, "pari", "dispari")` decide per tutti gli elementi insieme.
```
