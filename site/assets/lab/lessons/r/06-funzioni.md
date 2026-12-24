---
titolo: Funzioni
obiettivo: Dare un nome a un calcolo e riutilizzarlo, da solo o su molti dati.
---
Quando lo stesso calcolo serve più volte conviene farne una funzione. `function` elenca fra parentesi i dati che riceve; le graffe racchiudono le istruzioni; l’ultimo valore calcolato è il risultato.

```esempio
# Crea una funzione che calcola il prezzo dopo uno sconto e la usa due volte.

# La funzione si chiama scontato e riceve due valori.
scontato <- function(prezzo, percento) {
  # Questo è l’ultimo valore calcolato, quindi è il risultato.
  prezzo * (1 - percento / 100)
}
# Una chiamata con un prezzo solo.
scontato(80, 25)
# La stessa funzione accetta un intero vettore di prezzi.
scontato(c(80, 120, 45), 10)
```
```uscita
[1] 60
[1]  72.0 108.0  40.5
```

Definire una funzione non la esegue: il suo codice lavora soltanto quando qualcuno la chiama.

## Valori predefiniti

Un argomento scritto con `=` ha un valore già pronto, che la chiamata può omettere oppure cambiare indicandolo per nome.

```esempio
# Calcola quanto rende una somma in alcuni anni, con un tasso predefinito.

# Se la chiamata non dice altro, il tasso vale 3 e gli anni 1.
rendimento <- function(capitale, tasso = 3, anni = 1) {
  # Ogni anno il capitale si moltiplica per 1 più il tasso.
  finale <- capitale * (1 + tasso / 100)^anni
  # Arrotonda ai centesimi: è il valore restituito.
  round(finale, 2)
}
# Usa entrambi i valori predefiniti.
rendimento(1000)
# Cambia soltanto gli anni, per nome.
rendimento(1000, anni = 10)
```
```uscita
[1] 1030
[1] 1343.92
```

I nomi creati dentro la funzione, come `finale`, spariscono quando termina. Non modificano nomi uguali che si trovano fuori.

## Uscire prima e rifiutare un dato

`return` restituisce subito un valore. `stop` ferma la funzione con un messaggio: conviene usarlo quando il dato ricevuto non ha senso.

```esempio
# Calcola una velocità media e rifiuta i tempi impossibili.

# La funzione riceve chilometri e ore.
velocita <- function(km, ore) {
  # Senza spostamento la risposta è pronta: esce subito.
  if (km == 0) return(0)
  # Un tempo nullo o negativo è un errore di chi chiama.
  if (ore <= 0) stop("il tempo deve essere positivo")
  # L’ultima riga è il valore restituito.
  km / ore
}
# Una chiamata corretta.
velocita(150, 2.5)
# tryCatch() raccoglie l’errore e ne scrive il messaggio, così il programma prosegue.
tryCatch(velocita(10, 0), error = function(e) cat("Rifiutato:", conditionMessage(e), "\n"))
```
```uscita
[1] 60
Rifiutato: il tempo deve essere positivo 
```

## Applicare una funzione a tanti elementi

`sapply` chiama una funzione su ogni elemento di un vettore e riunisce i risultati. Serve quando la funzione lavora su un valore alla volta.

```esempio
# Conta i divisori di alcuni numeri.

# n %% (1:n) dà tutti i resti insieme; quelli uguali a zero indicano i divisori.
divisori <- function(n) sum(n %% (1:n) == 0)
# La applica a ogni numero da 1 a 12.
quanti <- sapply(1:12, divisori)
# Fuori dalla funzione il nome vale ancora come prima.
quanti
# Un numero primo ha esattamente due divisori.
which(quanti == 2)
```
```uscita
 [1] 1 2 2 3 2 4 2 4 3 4 2 6
[1]  2  3  5  7 11
```

## Esercizio: L’escursione {#escursione}
Completa la funzione `escursione`: riceve un vettore di temperature e restituisce la differenza fra la più alta e la più bassa.

```inizio
escursione <- function(gradi) {
  
}
```
```soluzione
# Restituisce la differenza fra il valore più alto e il più basso.
escursione <- function(gradi) {
  max(gradi) - min(gradi)
}
```
```sbagliata
escursione <- function(gradi) {
  cat(max(gradi) - min(gradi), "\n")
}
```
```sbagliata
escursione <- function(gradi) {
  gradi[length(gradi)] - gradi[1]
}
```
```verifica nome="Tre temperature." uscita="restituisce 16\n"
source("programma.R")
risultato <- escursione(c(12, 25, 9))
cat("restituisce", risultato, "\n")
```
```verifica nome="Valori negativi." uscita="restituisce 13\n"
source("programma.R")
risultato <- escursione(c(-8, 5, 0))
cat("restituisce", risultato, "\n")
```
```suggerimento
`max` e `min` trovano gli estremi di un vettore.
```
```suggerimento
La funzione deve restituire il numero: basta che sia l’ultimo valore calcolato, senza `cat`.
```

## Esercizio: Il codice di controllo {#controllo}
Scrivi una funzione `valido` che riceve un numero intero e restituisce `TRUE` se la somma delle sue cifre è divisibile per 10, altrimenti `FALSE`. Le cifre si ottengono con `as.numeric(strsplit(as.character(n), "")[[1]])`.

```inizio
valido <- function(n) {
  cifre <- as.numeric(strsplit(as.character(n), "")[[1]])
  
}
```
```soluzione
# Divide il numero in cifre, le somma e guarda il resto della divisione per 10.
valido <- function(n) {
  cifre <- as.numeric(strsplit(as.character(n), "")[[1]])
  sum(cifre) %% 10 == 0
}
```
```sbagliata
valido <- function(n) {
  cifre <- as.numeric(strsplit(as.character(n), "")[[1]])
  sum(cifre) == 10
}
```
```verifica nome="7 + 3 = 10." uscita="TRUE\n"
source("programma.R")
cat(valido(73), "\n")
```
```verifica nome="9 + 9 + 2 = 20." uscita="TRUE\n"
source("programma.R")
cat(valido(992), "\n")
```
```verifica nome="1 + 2 + 3 = 6." uscita="FALSE\n"
source("programma.R")
cat(valido(123), "\n")
```
```suggerimento
`sum(cifre) %% 10` è il resto della divisione per 10.
```
```suggerimento
Un confronto è già `TRUE` o `FALSE`: non serve `if`.
```
