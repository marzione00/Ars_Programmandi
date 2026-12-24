---
titolo: Calcolatore e codice sicuro
obiettivo: Bit, precisione, copie, tempi e controllo dei dati ricevuti.
---

## Decimali e confronti {#decimali}
`==` fra numeri con la virgola inganna; `all.equal` ammette una piccola tolleranza.

```esempio
# Mostra perché due calcoli che sulla carta sono uguali per il calcolatore possono essere diversi.
# I numeri con la virgola sono conservati in base 2, e 0.1 in base 2 non ha una scrittura finita.

# Confronta 0.1 + 0.2 con 0.3: la risposta è falso, per una differenza piccolissima.
0.1 + 0.2 == 0.3
# all.equal() accetta una piccola differenza: è il confronto giusto per i decimali.
isTRUE(all.equal(0.1 + 0.2, 0.3))
# Chiede venti cifre: si vede il numero che il calcolatore conserva davvero al posto di 0.1.
print(0.1, digits = 20)
```
```uscita
[1] FALSE
[1] TRUE
[1] 0.10000000000000000555
```

## Interi e traboccamento {#interi}
Un intero ha 32 bit: oltre il massimo il risultato diventa `NA` e R avvisa.

```esempio
# Mostra che cosa succede quando un numero intero diventa troppo grande.

# È il più grande intero che R può conservare in 32 bit.
.Machine$integer.max
# Aggiungere 1 scritto senza L produce un numero con la virgola, che può essere più grande.
.Machine$integer.max + 1
# La L indica un intero: la somma di due interi è un intero.
class(5L + 1L)
# Un intero più un numero con la virgola dà un numero con la virgola, detto numeric.
class(5L + 1)
```
```uscita
[1] 2147483647
[1] 2147483648
[1] "integer"
[1] "numeric"
```

## Operazioni sui bit {#bit}
Ogni operazione confronta le cifre binarie nella stessa posizione.

```esempio
# Confronta due numeri bit per bit. In base 2, 12 si scrive 1100 e 10 si scrive 1010.

# AND: tiene i bit che valgono 1 in entrambi, 1000, cioè 8.
bitwAnd(12L, 10L)
# OR: tiene i bit che valgono 1 in almeno uno, 1110, cioè 14.
bitwOr(12L, 10L)
# XOR: tiene i bit diversi fra i due, 0110, cioè 6.
bitwXor(12L, 10L)
# intToBits() dà i bit di 12; prende i primi otto e li rovescia per leggerli come si scrivono.
rev(as.integer(intToBits(12))[1:8])
```
```uscita
[1] 8
[1] 14
[1] 6
[1] 0 0 0 0 1 1 0 0
```

## Basi di numerazione {#basi}
Dalla base 16 o 2 alla base 10, e ritorno.

```esempio
# Converte lo stesso numero, 2026, fra base 16, base 2 e base 10.

# strtoi() legge il testo come numero in base 16, che usa anche le lettere da A a F.
strtoi("7EA", base = 16)
# Legge un altro testo in base 2, fatta di zeri e uno.
strtoi("11111101010", base = 2)
# as.hexmode() fa la strada inversa: scrive 2026 in base 16.
format(as.hexmode(2026))
```
```uscita
[1] 2026
[1] 2026
[1] "7ea"
```

## La copia avviene quando serve {#copia}
Due nomi indicano lo stesso vettore finché uno dei due non lo modifica.

```esempio vista="perche"
# Mostra che cosa succede quando si assegna un vettore a un secondo nome e poi lo si modifica.

# Crea un vettore e lo chiama a.
a <- c(1, 2, 3)
# Dà allo stesso vettore un secondo nome, b: per ora non copia nulla.
b <- a
# Cambia il primo elemento di b: adesso R fa una copia e modifica quella.
b[1] <- 99
# a contiene ancora i valori di partenza.
a
# b contiene il valore cambiato.
b
```
```uscita
[1] 1 2 3
[1] 99  2  3
```

## Vettori contro cicli {#vettori}
Le due forme danno lo stesso risultato; quella vettoriale esegue il ciclo in codice già tradotto.

```esempio
# Calcola la somma dei quadrati in due modi e confronta i tempi.

# Prepara duecentomila numeri.
x <- as.numeric(1:200000)
# Una funzione che somma un elemento alla volta con un ciclo.
con_ciclo <- function(v) { s <- 0; for (e in v) s <- s + e^2; s }
# Controlla che i due modi diano lo stesso risultato.
con_ciclo(x) == sum(x^2)
# Misura il tempo di venti esecuzioni con il ciclo; elapsed è il tempo trascorso.
tempo_ciclo <- system.time(for (k in 1:20) con_ciclo(x))["elapsed"]
# Misura il tempo di venti esecuzioni con il calcolo su tutto il vettore.
tempo_vettore <- system.time(for (k in 1:20) sum(x^2))["elapsed"]
# Risponde vero se il ciclo ha impiegato di più.
unname(tempo_ciclo > tempo_vettore)
```
```uscita
[1] TRUE
[1] TRUE
```

## Leggere un numero scritto da altri {#validare}
Si accetta soltanto ciò che ha la forma prevista; `eval(parse(...))` eseguirebbe qualunque comando.

```esempio
# Trasforma in numero un testo scritto da qualcun altro, accettando soltanto ciò che ha la forma di un numero.

# Crea la funzione, che riceve un testo.
in_numero <- function(testo) {
  # Controlla la forma: un segno facoltativo, fino a nove cifre, una parte decimale facoltativa. Se manca, restituisce NA.
  if (!grepl("^-?[0-9]{1,9}([.,][0-9]{1,6})?$", testo)) return(NA_real_)
  # Sostituisce la virgola con il punto e converte.
  as.numeric(sub(",", ".", testo))
}
# Prova tre testi: due numeri e un comando. Il comando viene rifiutato, senza essere eseguito.
sapply(c("12,5", "-3", "unlink('dati')"), in_numero)
```
```uscita
          12,5             -3 unlink('dati') 
          12.5           -3.0             NA 
```

## Formule nelle celle {#csv-formule}
Un foglio di calcolo esegue una cella che comincia con `=`. Prima di scrivere un CSV destinato ad altri si antepone un apostrofo.

```esempio
# Prepara dei commenti per un file CSV in modo che un foglio di calcolo non li prenda per formule.

# Se il testo comincia con =, +, @ o −, mette davanti un apostrofo; altrimenti lo lascia com’è.
rendi_innocuo <- function(x) ifelse(grepl("^[=+@-]", x), paste0("'", x), x)
# Crea tre commenti: due cominciano con un segno pericoloso.
commenti <- c("ottimo", "=1+1", "-5 giorni")
# Mostra i commenti resi innocui.
rendi_innocuo(commenti)
```
```uscita
[1] "ottimo"     "'=1+1"      "'-5 giorni"
```

## Dati anonimi {#anonimi}
Togliere il nome non basta: una combinazione rara di età e comune può indicare una persona sola.

```esempio
# Controlla se una tabella senza nomi permette comunque di riconoscere qualcuno.

# Crea la tabella con età e comune di quattro persone.
persone <- data.frame(eta = c(34, 34, 71, 34), comune = c("Milano", "Milano", "Ollolai", "Milano"))
# Unisce età e comune in un testo e conta quante persone hanno la stessa combinazione.
gruppi <- table(paste(persone$eta, persone$comune))
# Mostra i conteggi.
gruppi
# Elenca le combinazioni che compaiono una volta sola: indicano una persona precisa.
names(gruppi)[gruppi < 2]
```
```uscita

 34 Milano 71 Ollolai 
         3          1 
[1] "71 Ollolai"
```
