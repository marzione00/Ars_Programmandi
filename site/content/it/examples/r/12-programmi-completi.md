---
titolo: Programmi completi
obiettivo: Script più lunghi, dal problema al risultato: conti, giochi, simulazioni.
---

## Il piano di un mutuo {#mutuo}
Quanto si paga ogni mese, quanta parte è interesse, quanto resta da restituire.

```esempio
# Calcola il piano di un mutuo a rata costante e mostra come cambiano interessi e capitale nel tempo.
# Ogni rata paga prima gli interessi sul debito rimasto; il resto riduce il debito.

# I tre dati del problema: somma ricevuta, tasso annuo in percentuale, durata in anni.
somma <- 120000
# Il tasso annuo, in percentuale.
tasso <- 3.6
# La durata.
anni <- 20
# Il tasso di un mese e il numero delle rate.
mensile <- tasso / 100 / 12
# In un anno ci sono dodici rate.
rate <- anni * 12
# La formula della rata costante.
rata <- somma * mensile / (1 - (1 + mensile)^-rate)
# Scrive la rata arrotondata ai centesimi.
cat("Rata mensile:", round(rata, 2), "euro\n")

# Prepara due vettori vuoti, un posto per ogni mese.
interessi <- numeric(rate)
# Il secondo vettore conterrà il debito rimasto alla fine di ogni mese.
debito <- numeric(rate)
# All’inizio si deve restituire l’intera somma.
resta <- somma
# Ripete il calcolo per ogni mese.
for (mese in 1:rate) {
  # Gli interessi di questo mese si calcolano sul debito rimasto.
  interessi[mese] <- resta * mensile
  # Il resto della rata riduce il debito.
  resta <- resta - (rata - interessi[mese])
  # Ricorda il debito alla fine del mese.
  debito[mese] <- resta
}
# Il costo del prestito è la somma di tutti gli interessi.
cat("Interessi pagati in tutto:", round(sum(interessi)), "euro\n")
# which() trova i mesi in cui il debito è sceso sotto la metà; min() prende il primo.
meta <- min(which(debito < somma / 2))
# Divide i mesi per dodici e scrive gli anni.
cat("Metà del debito restituita dopo", round(meta / 12, 1), "anni\n")

# Una riga ogni cinque anni.
scelti <- seq(60, rate, by = 60)
# Compone la tabella; cumsum() dà gli interessi pagati fino a quel momento.
data.frame(anno = scelti / 12, debito = round(debito[scelti]), interessi = round(cumsum(interessi)[scelti]))
# La curva scende piano all’inizio, quando la rata è fatta soprattutto di interessi.
plot(1:rate / 12, debito / 1000, type = "l", lwd = 2, col = "tomato", xlab = "anni", ylab = "debito (migliaia di euro)", main = "Quanto resta da restituire")
```
```uscita
Rata mensile: 702.13 euro
Interessi pagati in tutto: 48512 euro
Metà del debito restituita dopo 11.8 anni
  anno debito interessi
1    5  97545     19673
2   10  70669     34925
3   15  38501     44886
4   20      0     48512
```

## Uno scontrino {#scontrino}
Funzioni piccole, ciascuna con un compito, che insieme producono un documento.

```esempio
# Prepara uno scontrino a partire da un elenco di prodotti, con sconti e resto.

# I prodotti acquistati: nome, prezzo di uno, quantità, sconto in percentuale.
acquisti <- data.frame(
  nome = c("Pane integrale", "Olio extravergine", "Mele", "Caffè"),
  prezzo = c(3.20, 9.90, 2.40, 4.75),
  quantita = c(1, 2, 1.5, 3),
  sconto = c(0, 20, 0, 10)
)

# Scrive un importo sempre con due decimali e la virgola.
euro <- function(x) format(round(x, 2), nsmall = 2, decimal.mark = ",")
# Scrive una riga larga 34 caratteri: il testo a sinistra, l’importo a destra.
riga <- function(testo, importo) cat(formatC(testo, width = -24), formatC(euro(importo), width = 9), "\n")
# Scrive una linea di trattini.
linea <- function() cat(strrep("-", 34), "\n", sep = "")

# Il prezzo di ogni riga prima e dopo lo sconto.
acquisti$pieno <- acquisti$prezzo * acquisti$quantita
# Toglie la percentuale di sconto.
acquisti$netto <- acquisti$pieno * (1 - acquisti$sconto / 100)

# L’intestazione.
cat("      BOTTEGA DEL CORSO\n")
# Una linea sotto l’intestazione.
linea()
# seq_len() dà i numeri delle righe: il ciclo ne prende una alla volta.
for (i in seq_len(nrow(acquisti))) {
  # Una riga della tabella, che si usa come una piccola scheda.
  voce <- acquisti[i, ]
  # Scrive il prodotto con il prezzo pieno.
  riga(voce$nome, voce$pieno)
  # Se la quantità è diversa da 1 spiega il conto.
  if (voce$quantita != 1) cat("   ", format(voce$quantita, decimal.mark = ","), "x", euro(voce$prezzo), "\n")
  # Se c’è uno sconto lo scrive come numero negativo.
  if (voce$sconto > 0) riga(paste0("   sconto ", voce$sconto, "%"), voce$netto - voce$pieno)
}
# Una linea prima dei totali.
linea()
# Il totale, il denaro ricevuto e il resto.
totale <- sum(acquisti$netto)
# Scrive il totale.
riga("TOTALE", totale)
# Il denaro consegnato.
riga("Contanti", 50)
# Il denaro da restituire.
riga("Resto", 50 - totale)
```
```uscita
      BOTTEGA DEL CORSO
----------------------------------
Pane integrale                3,20 
Olio extravergine            19,80 
    2 x 9,90 
   sconto 20%                -3,96 
Mele                          3,60 
    1,5 x 2,40 
Caffè                        14,25 
    3 x 4,75 
   sconto 10%                -1,42 
----------------------------------
TOTALE                       35,47 
Contanti                     50,00 
Resto                        14,53 
```

## Il gioco dell’impiccato {#impiccato}
Un gioco che legge le lettere dalla tastiera, controlla i tentativi e riconosce la fine.

```esempio
# Il gioco dell’impiccato: chi gioca propone una lettera alla volta e può sbagliarne al massimo sei.

# La parola da indovinare, divisa in lettere.
segreta <- strsplit("statistica", "")[[1]]
# Le lettere già proposte e il conto degli errori.
provate <- character()
# Nessun errore, per ora.
errori <- 0

# Mostra le lettere trovate e un trattino al posto delle altre.
mostra <- function() cat(ifelse(segreta %in% provate, segreta, "_"), "\n")

# Continua finché manca qualche lettera e restano dei tentativi.
while (!all(segreta %in% provate) && errori < 6) {
  # Mostra la parola com’è adesso.
  mostra()
  # Legge una lettera, toglie gli spazi e la scrive in minuscolo.
  lettera <- tolower(trimws(readline("Lettera? ")))
  # Accetta soltanto una lettera singola; next fa ripetere la domanda.
  if (!grepl("^[a-z]$", lettera)) { cat("\nScrivi una lettera sola\n"); next }
  # Una lettera ripetuta non costa niente.
  if (lettera %in% provate) { cat("\nGià provata\n"); next }
  # Aggiunge la lettera a quelle proposte.
  provate <- c(provate, lettera)
  # Dice com’è andata e, se serve, conta un errore.
  if (lettera %in% segreta) {
    # sum() conta in quanti posti compare la lettera.
    cat("\nTrovata. Posti riempiti:", sum(segreta == lettera), "\n")
  } else {
    # Aggiunge un errore.
    errori <- errori + 1
    # Lo comunica.
    cat("\nNon c’è. Errori:", errori, "su 6\n")
  }
}
# Il ciclo è finito: per una vittoria o per troppi errori?
mostra()
# Scrive il risultato della partita.
if (errori < 6) cat("Indovinata con", length(provate), "lettere\n") else cat("Era", paste(segreta, collapse = ""), "\n")
```
```ingresso
a
e
s
st
t
i
c
```
```uscita
_ _ _ _ _ _ _ _ _ _ 
Lettera? 
Trovata. Posti riempiti: 2 
_ _ a _ _ _ _ _ _ a 
Lettera? 
Non c’è. Errori: 1 su 6
_ _ a _ _ _ _ _ _ a 
Lettera? 
Trovata. Posti riempiti: 2 
s _ a _ _ s _ _ _ a 
Lettera? 
Scrivi una lettera sola
s _ a _ _ s _ _ _ a 
Lettera? 
Trovata. Posti riempiti: 3 
s t a t _ s t _ _ a 
Lettera? 
Trovata. Posti riempiti: 2 
s t a t i s t i _ a 
Lettera? 
Trovata. Posti riempiti: 1 
s t a t i s t i c a 
Indovinata con 6 lettere
```

## Il cifrario di Vigenère {#vigenere}
Ogni lettera si sposta di una quantità diversa, decisa da una parola chiave.

```esempio
# Cifra e decifra un messaggio con il metodo di Vigenère.
# Ogni lettera del testo avanza nell’alfabeto di tanti posti quanti ne indica la lettera della chiave che le sta sotto.
# È un metodo storico: oggi si scopre facilmente.

# verso vale 1 per cifrare e -1 per decifrare.
vigenere <- function(testo, chiave, verso = 1) {
  # Tiene soltanto le lettere e le scrive in maiuscolo.
  lettere <- strsplit(toupper(gsub("[^A-Za-z]", "", testo)), "")[[1]]
  # LETTERS è l’alfabeto, già presente in R; match() dà la posizione di ogni lettera, da 1 a 26.
  posti <- match(lettere, LETTERS) - 1
  # Lo stesso per la chiave: A sposta di 0, B di 1, e così via.
  passi <- match(strsplit(toupper(chiave), "")[[1]], LETTERS) - 1
  # rep_len() ripete la chiave fino alla lunghezza del testo.
  passi <- rep_len(passi, length(posti))
  # Somma o sottrae; il resto della divisione per 26 fa ricominciare dalla A dopo la Z.
  nuovi <- (posti + verso * passi) %% 26
  # Dai posti torna alle lettere e le unisce.
  paste(LETTERS[nuovi + 1], collapse = "")
}

# Il testo da cifrare.
messaggio <- "Ci vediamo alla stazione"
# Cifra.
segreto <- vigenere(messaggio, "LIMONE")
# Mostra il testo cifrato.
segreto
# Con la chiave giusta il testo ritorna, senza spazi.
vigenere(segreto, "LIMONE", verso = -1)
# Con una chiave sbagliata resta illeggibile.
vigenere(segreto, "ARANCIA", verso = -1)
# La stessa lettera diventa ogni volta diversa: è il punto forte del metodo.
strsplit(vigenere("aaaaaa", "LIMONE"), "")[[1]]
```
```uscita
[1] "NQHSQMLUAOYPLAFOMMZVQ"
[1] "CIVEDIAMOALLASTAZIONE"
[1] "NZHFOELUJOLNDAFXMZXNQ"
[1] "L" "I" "M" "O" "N" "E"
```

## Il gioco della vita {#vita}
Regole semplici, caselle che nascono e muoiono: la matrice intera si aggiorna senza cicli sulle caselle.

```esempio
# Il gioco della vita di Conway su una griglia di 12 per 12.
# Una casella viva resta viva con due o tre vicine vive; una vuota nasce con esattamente tre.

# Una griglia di zeri: tutte le caselle sono vuote.
n <- 12
# La matrice ha n righe e n colonne.
griglia <- matrix(0, n, n)
# Accende cinque caselle che formano un aliante, una figura che cammina in diagonale.
griglia[cbind(c(1, 2, 3, 3, 3), c(2, 3, 1, 2, 3))] <- 1

# Sposta la griglia di alcune righe e colonne; ciò che esce da un lato rientra dall’altro.
sposta <- function(m, r, k) m[(seq_len(n) - 1 - r) %% n + 1, (seq_len(n) - 1 - k) %% n + 1]
# Calcola la generazione seguente.
avanza <- function(m) {
  # Il conto delle vicine parte da zero in tutte le caselle.
  vicine <- matrix(0, n, n)
  # Somma le otto copie spostate di un passo in ogni direzione: ogni casella conta così le sue vicine.
  for (r in -1:1) for (k in -1:1) if (r != 0 || k != 0) vicine <- vicine + sposta(m, r, k)
  # Applica le due regole a tutta la griglia insieme; il segno + trasforma vero e falso in 1 e 0.
  +(vicine == 3 | (m == 1 & vicine == 2))
}

# Quattro riquadri per vedere quattro momenti; mar toglie quasi tutto il margine.
par(mfrow = c(2, 2), mar = c(1, 1, 2, 1))
# Ventiquattro passi, più la situazione iniziale.
for (generazione in 0:24) {
  # Disegna una generazione ogni otto. t() e l’ordine rovesciato mettono la prima riga in alto.
  if (generazione %% 8 == 0)
    # image() colora le caselle secondo il loro valore.
    image(t(griglia[n:1, ]), col = c("grey15", "goldenrod"), axes = FALSE, asp = 1, main = paste("Generazione", generazione))
  # Passa alla generazione seguente.
  griglia <- avanza(griglia)
}
# L’aliante si è spostato ma è sempre fatto di cinque caselle.
cat("Caselle vive:", sum(griglia), "\n")
# Le posizioni delle caselle accese.
which(griglia == 1, arr.ind = TRUE)
```
```uscita
Caselle vive: 5 
     row col
[1,]   8   7
[2,]   9   8
[3,]  10   8
[4,]   8   9
[5,]   9   9
```

## La coda allo sportello {#sportello}
Una simulazione risponde a una domanda pratica: conviene aprire un secondo sportello?

```esempio
# Simula una mattina in un ufficio: le persone arrivano a caso e aspettano il primo sportello libero.
# Confronta l’attesa con uno, due e tre sportelli.

# Fissa i numeri casuali, così il risultato si ripete uguale.
set.seed(12)
# Fra un arrivo e l’altro passano in media 4 minuti; cumsum() trasforma gli intervalli in orari.
arrivi <- cumsum(rexp(60, rate = 1 / 4))
# Ogni pratica dura in media 7 minuti.
durate <- rexp(60, rate = 1 / 7)

# Calcola quanto aspetta ogni persona con un certo numero di sportelli.
attese <- function(sportelli) {
  # L’ora in cui ogni sportello si libera: all’inizio sono tutti liberi.
  libero <- numeric(sportelli)
  # Un posto per l’attesa di ogni persona.
  aspetta <- numeric(length(arrivi))
  # Le persone vengono servite nell’ordine di arrivo.
  for (persona in seq_along(arrivi)) {
    # Sceglie lo sportello che si libera prima.
    s <- which.min(libero)
    # Il servizio comincia quando ci sono sia la persona sia lo sportello.
    inizio <- max(arrivi[persona], libero[s])
    # L’attesa è la differenza fra inizio del servizio e arrivo.
    aspetta[persona] <- inizio - arrivi[persona]
    # Lo sportello resta occupato fino alla fine della pratica.
    libero[s] <- inizio + durate[persona]
  }
  # L’ultima riga di una funzione è il valore che restituisce.
  aspetta
}

# Ripete la stessa mattina con uno, due e tre sportelli.
risultati <- lapply(1:3, attese)
# Riassume: attesa media, attesa più lunga, persone che aspettano più di 10 minuti.
tabella <- t(sapply(risultati, function(a) c(media = mean(a), massima = max(a), oltre_10 = sum(a > 10))))
# Dà un nome a ogni riga.
rownames(tabella) <- paste(1:3, "sportelli")
# Mostra la tabella con un decimale.
round(tabella, 1)
# Il secondo sportello cambia tutto, il terzo aggiunge poco.
boxplot(risultati, names = 1:3, col = "steelblue", xlab = "sportelli aperti", ylab = "minuti di attesa", main = "Conviene aprire un altro sportello?")
```
```uscita
            media massima oltre_10
1 sportelli  64.8   153.3       59
2 sportelli   3.8    18.2       10
3 sportelli   0.2     3.5        0
```

## La strada più breve {#strada}
Una mappa di città, le distanze fra le vicine, il percorso migliore fra due lontane.

```esempio
# Trova la strada più breve fra due città con il metodo di Dijkstra.
# L’idea: partire dalla città di partenza e allargarsi, scegliendo ogni volta la più vicina non ancora visitata.

# Ogni riga è una strada: due città e i chilometri che le separano.
strade <- data.frame(
  da = c("Milano", "Milano", "Torino", "Genova", "Bologna", "Bologna", "Firenze"),
  a = c("Torino", "Bologna", "Genova", "Firenze", "Firenze", "Ancona", "Roma"),
  km = c(143, 216, 170, 230, 105, 210, 275)
)
# Le strade si percorrono in entrambi i sensi: aggiunge le stesse righe al contrario.
strade <- rbind(strade, data.frame(da = strade$a, a = strade$da, km = strade$km))

# La funzione riceve le due città.
percorso <- function(partenza, arrivo) {
  # L’elenco delle città, senza ripetizioni.
  citta <- unique(strade$da)
  # Le distanze sono infinite finché non si trova una strada; quella della partenza è zero.
  distanza <- setNames(rep(Inf, length(citta)), citta)
  # Dalla partenza alla partenza non c’è strada da fare.
  distanza[partenza] <- 0
  # Per ogni città ricorda da quale si arriva.
  viene_da <- character()
  # All’inizio si devono visitare tutte.
  da_visitare <- citta
  # Continua finché ne restano.
  while (length(da_visitare) > 0) {
    # La più vicina fra quelle ancora da visitare.
    qui <- da_visitare[which.min(distanza[da_visitare])]
    # All’arrivo la distanza è definitiva: break esce dal ciclo.
    if (qui == arrivo) break
    # Toglie la città da quelle da visitare.
    da_visitare <- setdiff(da_visitare, qui)
    # Prova tutte le strade che partono da qui.
    for (i in which(strade$da == qui)) {
      # La distanza passando di qui.
      nuova <- distanza[qui] + strade$km[i]
      # Se passando di qui si arriva prima, aggiorna distanza e provenienza.
      if (nuova < distanza[strade$a[i]]) {
        # Conserva la distanza migliore…
        distanza[strade$a[i]] <- nuova
        # … e la città da cui si arriva.
        viene_da[strade$a[i]] <- qui
      }
    }
  }
  # Ricostruisce il percorso all’indietro, dall’arrivo alla partenza.
  tappe <- arrivo
  # Aggiunge davanti la città da cui si è arrivati, finché non compare la partenza.
  while (tappe[1] != partenza) tappe <- c(viene_da[[tappe[1]]], tappe)
  # Restituisce tappe e chilometri in una lista; unname() toglie il nome dal numero.
  list(tappe = tappe, km = unname(distanza[arrivo]))
}

# Da Torino a Roma si può passare da Genova o da Milano.
viaggio <- percorso("Torino", "Roma")
# paste() unisce le tappe con una freccia.
cat(paste(viaggio$tappe, collapse = " → "), "\n")
# Scrive la lunghezza.
cat("Chilometri:", viaggio$km, "\n")
# Le distanze da Milano a tutte le altre città.
sapply(setdiff(unique(strade$da), "Milano"), function(c) percorso("Milano", c)$km)
```
```uscita
Torino → Genova → Firenze → Roma 
Chilometri: 675 
 Torino  Genova Bologna Firenze  Ancona    Roma 
    143     313     216     321     426     596 
```

## Un registro dei voti {#registro}
Un oggetto che conserva i dati e le operazioni permesse, con controlli su ciò che riceve.

```esempio
# Costruisce un registro dei voti che si può interrogare e che rifiuta i valori impossibili.
# I dati stanno dentro la funzione che crea il registro: da fuori si raggiungono soltanto con le operazioni previste.

# Questa funzione crea un registro nuovo a ogni chiamata.
nuovo_registro <- function() {
  # La tabella dei voti, all’inizio vuota.
  voti <- data.frame()

  # Aggiunge un voto dopo averlo controllato.
  aggiungi <- function(nome, materia, voto) {
    # Un voto fuori dalla scala viene rifiutato con un messaggio.
    if (voto < 1 || voto > 10) stop("voto non valido: ", voto)
    # <<- modifica la tabella del registro; <- ne creerebbe una nuova, persa alla fine della funzione.
    voti <<- rbind(voti, data.frame(nome = nome, materia = materia, voto = voto))
  }
  # La media di uno studente in ogni materia.
  pagella <- function(chi) {
    # Sceglie le righe dello studente.
    suoi <- voti[voti$nome == chi, ]
    # Calcola la media per materia.
    round(tapply(suoi$voto, suoi$materia, mean), 1)
  }
  # Gli studenti con una media sotto il sei.
  da_aiutare <- function() {
    # aggregate() calcola la media per ogni coppia di studente e materia.
    medie <- aggregate(voto ~ nome + materia, data = voti, FUN = mean)
    # Tiene quelle insufficienti.
    medie[medie$voto < 6, ]
  }
  # Quanti voti contiene.
  quanti <- function() nrow(voti)

  # Restituisce le quattro operazioni in una lista: si useranno con il segno $.
  list(aggiungi = aggiungi, pagella = pagella, da_aiutare = da_aiutare, quanti = quanti)
}

# Crea un registro vuoto e lo riempie.
registro <- nuovo_registro()
# Il primo voto di Ada.
registro$aggiungi("Ada", "fisica", 9)
# Un voto in un’altra materia.
registro$aggiungi("Ada", "storia", 7)
# Un secondo voto in fisica: conterà nella media.
registro$aggiungi("Ada", "fisica", 8)
# I voti di Alan.
registro$aggiungi("Alan", "fisica", 6)
# Un’insufficienza in storia.
registro$aggiungi("Alan", "storia", 5)
# Un secondo voto in storia, che non basta a recuperare.
registro$aggiungi("Alan", "storia", 6)
# Un errore di battitura viene fermato; tryCatch() permette di proseguire.
tryCatch(registro$aggiungi("Alan", "fisica", 66), error = function(e) cat("Rifiutato:", conditionMessage(e), "\n"))
# Interroga il registro.
registro$pagella("Ada")
# Cerca le insufficienze.
registro$da_aiutare()
# Il voto sbagliato non è entrato: le righe sono sei.
registro$quanti()
```
```uscita
Rifiutato: voto non valido: 66 
fisica storia 
   8.5    7.0 
  nome materia voto
4 Alan  storia  5.5
[1] 6
```

## Un analizzatore di parole {#parole}
Un testo diventa una tabella di frequenze: è il primo passo di ogni analisi dei testi.

```file nome="testo.txt"
La statistica raccoglie i dati e li riassume. I dati da soli non parlano:
la statistica pone la domanda, i dati danno una risposta, e la risposta
porta con sé un margine di errore. Chi legge i dati senza la domanda
rischia di trovare la risposta che cercava.
```

```esempio
# Domanda: di che cosa parla un testo? Il programma conta le parole e scarta quelle che non dicono nulla.

# readLines() legge il file una riga alla volta; paste() unisce le righe in un testo solo.
testo <- paste(readLines("testo.txt"), collapse = " ")
# Divide dove trova uno o più caratteri che non sono lettere. L’espressione [^[:alpha:]]+ significa proprio questo.
parole <- strsplit(tolower(testo), "[^[:alpha:]]+")[[1]]
# length() conta le parole, unique() toglie le ripetizioni.
cat("Parole:", length(parole), "- diverse:", length(unique(parole)), "\n")

# Articoli, preposizioni e simili compaiono in ogni testo: non aiutano a capire l’argomento.
vuote <- c("la", "i", "e", "li", "da", "non", "una", "con", "un", "di", "che", "chi", "sé", "il")
# %in% dice quali parole sono nell’elenco; il punto esclamativo rovescia la risposta.
utili <- parole[!parole %in% vuote]
# table() conta, sort() mette in ordine, head() tiene le prime quattro.
frequenze <- sort(table(utili), decreasing = TRUE)
# Mostra le prime quattro.
head(frequenze, 4)

# La lunghezza media delle parole utili.
cat("Lettere per parola:", round(mean(nchar(utili)), 1), "\n")
# In quali frasi compare la parola più frequente? Le frasi finiscono con un punto.
frasi <- trimws(strsplit(testo, ".", fixed = TRUE)[[1]])
# Il nome della parola più frequente.
prima <- names(frequenze)[1]
# grepl() dice in quali frasi compare, which() ne dà il numero.
cat("Frasi con la parola", prima, ":", which(grepl(prima, frasi)), "\n")
# Un grafico a barre orizzontali: las = 1 scrive i nomi in orizzontale, mar allarga il margine a sinistra.
par(mar = c(4, 7, 2, 1))
# rev() rovescia l’ordine, perché il grafico parte dal basso.
barplot(rev(head(frequenze, 4)), horiz = TRUE, las = 1, col = "goldenrod", main = "Le parole più usate")
```
```uscita
Parole: 48 - diverse: 31 
utili
      dati   risposta    domanda statistica 
         4          3          2          2 
Lettere per parola: 6.4 
Frasi con la parola dati : 1 2 3 
```

## Quanto è affidabile un sondaggio {#sondaggio}
Simulare molte volte la stessa rilevazione mostra che cosa significa un margine di errore.

```esempio
# Domanda: se il 52% dei cittadini è favorevole, che cosa può dire un sondaggio su 500 persone?
# Il programma ripete lo stesso sondaggio duemila volte e guarda quanto cambiano i risultati.

# Fissa i numeri casuali, così il risultato si ripete uguale.
set.seed(3)
# La percentuale vera, che nella realtà nessuno conosce.
vera <- 52
# Le persone intervistate in ogni sondaggio.
persone <- 500
# rbinom() simula: duemila sondaggi, in ciascuno 500 persone, ognuna favorevole con probabilità 0.52.
favorevoli <- rbinom(2000, size = persone, prob = vera / 100)
# Trasforma i conteggi in percentuali.
risultati <- favorevoli / persone * 100
# I sondaggi, in media, indovinano.
cat("Media dei sondaggi:", round(mean(risultati), 1), "\n")
# Il 95% dei risultati cade fra questi due valori.
round(quantile(risultati, c(0.025, 0.975)), 1)

# Quanti sondaggi danno la maggioranza alla parte sbagliata.
cat("Sondaggi che sbagliano la maggioranza:", round(mean(risultati < 50) * 100), "su 100\n")
# La formula dei manuali per il margine di errore dà lo stesso ordine di grandezza.
margine <- 1.96 * sqrt(vera * (100 - vera) / persone)
# Scrive il margine.
cat("Margine calcolato: più o meno", round(margine, 1), "punti\n")
# Per dimezzare il margine servono quattro volte le persone.
sapply(c(500, 1000, 2000, 8000), function(n) round(1.96 * sqrt(vera * (100 - vera) / n), 1))

# La distribuzione dei risultati, con una linea su 50 e una sulla percentuale vera.
hist(risultati, breaks = 30, col = "grey85", border = "white", xlab = "favorevoli (%)", ylab = "sondaggi", main = "Lo stesso sondaggio, duemila volte")
# Aggiunge due linee verticali, una tratteggiata e una continua.
abline(v = c(50, vera), col = c("tomato", "steelblue"), lwd = 2, lty = c(2, 1))
```
```uscita
Media dei sondaggi: 52 
 2.5% 97.5% 
 47.6  56.6 
Sondaggi che sbagliano la maggioranza: 17 su 100
Margine calcolato: più o meno 4.4 punti
[1] 4.4 3.1 2.2 1.1
```
