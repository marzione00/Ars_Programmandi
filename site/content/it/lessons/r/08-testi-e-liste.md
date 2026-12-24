---
titolo: Testi, liste e categorie
obiettivo: Dividere e contare parole, riunire dati di tipo diverso, dare un ordine alle categorie.
---
Le funzioni per i testi agiscono, come le altre, su interi vettori.

```esempio
# Esamina e trasforma tre nomi in una volta sola.

# Tre nomi in un vettore di testi.
nomi <- c("Ada", "Alan", "Grace")
# Quante lettere ha ciascuno.
nchar(nomi)
# Tutto in maiuscolo.
toupper(nomi)
# substr() prende una parte: dal carattere 1 al carattere 1.
substr(nomi, 1, 1)
# paste0() attacca i pezzi: ogni nome riceve la stessa coda.
paste0(tolower(nomi), "@example.org")
# Con collapse il vettore diventa un testo solo.
paste(nomi, collapse = " e ")
```
```uscita
[1] 3 4 5
[1] "ADA"   "ALAN"  "GRACE"
[1] "A" "A" "G"
[1] "ada@example.org"   "alan@example.org"  "grace@example.org"
[1] "Ada e Alan e Grace"
```

## Dividere e contare

```esempio
# Conta le parole di una frase.

# La frase da esaminare.
frase <- "Il gatto dorme, il cane no: il gatto è pigro."
# gsub() sostituisce: qui toglie i segni di punteggiatura mettendo al loro posto niente.
pulita <- gsub("[[:punct:]]", "", tolower(frase))
# strsplit() divide dove trova uno spazio. Restituisce una lista: [[1]] ne prende il primo elemento.
parole <- strsplit(pulita, " ")[[1]]
# Quante parole ci sono.
length(parole)
# Quante volte compare ciascuna, dalla più frequente.
sort(table(parole), decreasing = TRUE)
```
```uscita
[1] 10
parole
   il gatto  cane dorme    no pigro     è 
    3     2     1     1     1     1     1 
```

## Liste

Un vettore contiene valori dello stesso tipo. Una **lista** può contenere qualunque cosa, anche altri vettori e tabelle, ciascuna con il proprio nome.

```esempio
# Riunisce in una lista ciò che si sa di un esperimento.

# Una lista può contenere elementi di tipo e lunghezza diversi, ciascuno con un nome.
prova <- list(titolo = "Pendolo", misure = c(1.42, 1.44, 1.41), valida = TRUE)
# Il segno $ prende un elemento per nome.
prova$titolo
# L’elemento misure è un vettore: si può usare in un calcolo.
mean(prova$misure)
# Assegnare a un nome nuovo aggiunge un elemento.
prova$errore <- sd(prova$misure)
# names() elenca ciò che la lista contiene.
names(prova)
```
```uscita
[1] "Pendolo"
[1] 1.423333
[1] "titolo" "misure" "valida" "errore"
```

Molte funzioni statistiche restituiscono una lista: il risultato di `t.test`, per esempio, contiene il valore p, l’intervallo di confidenza e altro, e ogni parte si prende con `$`.

## Categorie

Un **fattore** conserva un insieme chiuso di categorie, con l’ordine scelto da chi analizza i dati.

```esempio
# Conta delle risposte rispettando il loro ordine naturale.

# Le risposte così come sono arrivate.
risposte <- c("medio", "alto", "basso", "alto", "medio", "alto")
# Senza un ordine, table() usa quello alfabetico.
table(risposte)
# levels stabilisce le categorie e il loro ordine.
livello <- factor(risposte, levels = c("basso", "medio", "alto"))
# Conta le risposte per livello, nell’ordine scelto.
table(livello)
```
```uscita
risposte
 alto basso medio 
    3     1     2 
livello
basso medio  alto 
    1     2     3 
```

## Esercizio: Le iniziali {#iniziali}
Il programma legge un nome completo, scritto tutto in minuscolo, e scrive le iniziali maiuscole attaccate. Per `rita levi montalcini` scrive `RLM`.

```inizio
nome <- readline()
```
```soluzione
# Legge il nome.
nome <- readline()
# Lo divide in parole.
parole <- strsplit(nome, " ")[[1]]
# Prima lettera di ciascuna, in maiuscolo, tutte unite.
cat(paste(toupper(substr(parole, 1, 1)), collapse = ""), "\n")
```
```sbagliata
nome <- readline()
cat(toupper(substr(nome, 1, 1)), "\n")
```
```sbagliata
nome <- readline()
parole <- strsplit(nome, " ")[[1]]
cat(toupper(substr(parole, 1, 1)), "\n")
```
```prova ingresso="rita levi montalcini\n"
RLM
```
```prova nome="Due parole." ingresso="ada lovelace\n"
AL
```
```suggerimento
`substr` lavora su tutte le parole insieme.
```
```suggerimento
`paste(..., collapse = "")` unisce gli elementi di un vettore senza spazi.
```

## Esercizio: La parola più lunga {#lunga}
Il programma legge una frase senza punteggiatura e scrive la parola più lunga; se ce n’è più d’una, la prima.

```inizio
parole <- strsplit(readline(), " ")[[1]]
```
```soluzione
# Divide la frase in parole.
parole <- strsplit(readline(), " ")[[1]]
# which.max() dà la posizione del primo valore più alto.
cat(parole[which.max(nchar(parole))], "\n")
```
```sbagliata
parole <- strsplit(readline(), " ")[[1]]
cat(max(parole), "\n")
```
```prova ingresso="la biblioteca apre alle nove\n"
biblioteca
```
```prova nome="Due parole della stessa lunghezza: vale la prima." ingresso="mare sole luna\n"
mare
```
```suggerimento
`nchar(parole)` dà la lunghezza di ogni parola.
```
```suggerimento
`max` su dei testi segue l’ordine alfabetico: cerca il massimo delle lunghezze.
```
