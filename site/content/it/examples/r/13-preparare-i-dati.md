---
titolo: Preparare i dati
obiettivo: Unire tabelle, cambiare forma, gestire date e testi: il lavoro che precede ogni analisi.
---

## Unire due tabelle {#unire}
I dati di un’indagine stanno quasi sempre in file diversi, collegati da un codice.

```file nome="stazioni.csv"
codice,luogo,quota
A1,Bormio,1225
B2,Sondrio,307
C3,Livigno,1816
```

```file nome="misure.csv"
stazione,mese,pioggia
A1,1,45
A1,7,98
B2,1,52
B2,7,121
D4,1,60
```

```esempio
# Unisce due tabelle: l’elenco delle stazioni meteorologiche e le loro misure.
# Controlla anche le righe che non trovano corrispondenza, perché spesso rivelano un errore.

# Una riga per stazione, con luogo e quota.
stazioni <- read.csv("stazioni.csv")
# Una riga per misura, con il codice della stazione.
misure <- read.csv("misure.csv")
# by.x e by.y dicono quali colonne contengono il codice nelle due tabelle.
unite <- merge(misure, stazioni, by.x = "stazione", by.y = "codice")
# Mostra il risultato: a ogni misura si aggiungono luogo e quota.
unite

# I codici delle misure che non esistono fra le stazioni: D4 va controllato.
setdiff(misure$stazione, stazioni$codice)
# Le stazioni senza misure.
setdiff(stazioni$codice, misure$stazione)
# all.y = TRUE tiene tutte le stazioni: dove manca la misura compare NA.
complete <- merge(misure, stazioni, by.x = "stazione", by.y = "codice", all.y = TRUE)
# Mostra quelle rimaste senza valore.
complete[is.na(complete$pioggia), c("luogo", "pioggia")]
# Con la tabella unita si risponde a domande nuove, come la pioggia totale per luogo.
aggregate(pioggia ~ luogo, data = unite, FUN = sum)
```
```uscita
  stazione mese pioggia   luogo quota
1       A1    1      45  Bormio  1225
2       A1    7      98  Bormio  1225
3       B2    1      52 Sondrio   307
4       B2    7     121 Sondrio   307
[1] "D4"
[1] "C3"
    luogo pioggia
5 Livigno      NA
    luogo pioggia
1  Bormio     143
2 Sondrio     173
```

## Da larga a lunga {#forma}
La stessa tabella può avere una colonna per anno oppure una riga per anno: i grafici e i modelli vogliono la seconda.

```esempio
# Trasforma una tabella con una colonna per anno in una con una riga per ogni misura, e viceversa.

# Il numero di iscritti a tre corsi: ogni anno occupa una colonna.
larga <- data.frame(
  corso = c("fisica", "storia", "musica"),
  a2023 = c(48, 60, 22),
  a2024 = c(55, 58, 25),
  a2025 = c(63, 51, 31)
)
# È la forma comoda da leggere.
larga
# I nomi delle colonne da mettere in fila.
anni <- c("a2023", "a2024", "a2025")
# Costruisce la forma lunga: tre colonne soltanto.
lunga <- data.frame(
  corso = rep(larga$corso, times = length(anni)),
  anno = rep(2023:2025, each = nrow(larga)),
  iscritti = unlist(larga[anni], use.names = FALSE)
)
# Le prime quattro righe: ora ogni riga è una misura.
head(lunga, 4)

# Con la forma lunga i totali per anno richiedono una riga.
tapply(lunga$iscritti, lunga$anno, sum)
# xtabs() ritorna alla forma larga.
xtabs(iscritti ~ corso + anno, data = lunga)
# Un grafico con una linea per corso: tapply prepara una matrice con gli anni nelle righe.
valori <- tapply(lunga$iscritti, list(lunga$anno, lunga$corso), sum)
# Un colore per corso.
colori <- c("goldenrod", "steelblue", "tomato")
# matplot() disegna una linea per colonna; xaxt = "n" toglie l’asse dei tempi, ylim lascia spazio alla legenda.
matplot(2023:2025, valori, type = "b", pch = 19, lty = 1, col = colori, xaxt = "n", ylim = c(15, 85),
        xlab = "", ylab = "iscritti", main = "Iscritti ai corsi")
# Lo ridisegna con i soli anni interi.
axis(1, at = 2023:2025)
# La legenda.
legend("topleft", colnames(valori), col = colori, pch = 19)
```
```uscita
   corso a2023 a2024 a2025
1 fisica    48    55    63
2 storia    60    58    51
3 musica    22    25    31
   corso anno iscritti
1 fisica 2023       48
2 storia 2023       60
3 musica 2023       22
4 fisica 2024       55
2023 2024 2025 
 130  138  145 
        anno
corso    2023 2024 2025
  fisica   48   55   63
  musica   22   25   31
  storia   60   58   51
```

## Lavorare con le date {#date}
Scadenze, giorni della settimana, durate: R conta i giorni al posto nostro.

```esempio
# Prepara il calendario delle verifiche di un corso e conta i giorni di lezione disponibili.

# as.Date() trasforma un testo in una data vera.
inizio <- as.Date("2027-02-15")
# L’ultimo giorno di lezione.
fine <- as.Date("2027-05-28")
# La differenza fra due date è una durata in giorni.
fine - inizio
# La divisione intera per 7 dà le settimane complete.
as.integer(fine - inizio) %/% 7

# Una data ogni quattro settimane; [-1] toglie la prima, che è l’inizio del corso.
verifiche <- seq(inizio, fine, by = "4 weeks")[-1]
# I nomi dei giorni in italiano, a partire dalla domenica.
giorni <- c("domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato")
# wday vale 0 per la domenica e 6 per il sabato.
numero <- as.POSIXlt(verifiche)$wday
# format() scrive la data all’italiana; + 1 perché i vettori partono da 1.
data.frame(data = format(verifiche, "%d/%m/%Y"), giorno = giorni[numero + 1])

# Una festa in mezzo al corso.
pasqua <- as.Date("2027-03-28")
# Le verifiche a meno di due settimane dalla festa.
vicine <- verifiche[abs(verifiche - pasqua) < 14]
# Le mostra.
format(vicine, "%d/%m")
# Tutti i giorni del periodo.
lezioni <- seq(inizio, fine, by = "day")
# Toglie sabati e domeniche.
feriali <- lezioni[!as.POSIXlt(lezioni)$wday %in% c(0, 6)]
# Quanti giorni di lezione possibili.
length(feriali)
# Quanti in ogni mese.
table(format(feriali, "%m"))
```
```uscita
Time difference of 102 days
[1] 14
        data giorno
1 15/03/2027 lunedì
2 12/04/2027 lunedì
3 10/05/2027 lunedì
[1] "15/03"
[1] 75

02 03 04 05 
10 23 22 20 
```

## Voti da riordinare {#voti}
Da un elenco di prove a una pagella: punteggi diversi, assenze, una media pesata.

```file nome="prove.csv"
studente,prova,punti
Ada,scritto,28
Ada,orale,30
Ada,progetto,27
Alan,scritto,19
Alan,progetto,25
Grace,scritto,30
Grace,orale,29
Grace,progetto,30
Linus,scritto,16
Linus,orale,18
Linus,progetto,24
```

```esempio
# Calcola il voto finale di un corso: scritto 50%, orale 30%, progetto 20%.
# Chi non ha sostenuto una prova non riceve un voto, invece di riceverne uno sbagliato.

# Una riga per prova sostenuta.
prove <- read.csv("prove.csv")
# tapply() con due criteri mette gli studenti nelle righe e le prove nelle colonne.
pagella <- tapply(prove$punti, list(prove$studente, prove$prova), sum)
# L’orale di Alan manca: la casella contiene NA.
pagella

# I pesi hanno gli stessi nomi delle colonne.
pesi <- c(orale = 0.3, progetto = 0.2, scritto = 0.5)
# Controlla due cose: stesso ordine delle colonne, somma uguale a 1. Se non è vero il programma si ferma.
stopifnot(all(names(pesi) == colnames(pagella)), abs(sum(pesi) - 1) < 1e-9)
# Il prodotto fra matrice e vettore moltiplica ogni punteggio per il suo peso e somma.
finale <- as.vector(pagella %*% pesi)
# Due ifelse uno dentro l’altro distinguono tre casi.
esito <- ifelse(is.na(finale), "incompleto", ifelse(finale >= 18, "superato", "non superato"))
# Riunisce tutto in una tabella.
risultato <- data.frame(studente = rownames(pagella), voto = round(finale), esito = esito)
# La mostra dal voto più alto; il segno meno rovescia l’ordine, e chi non ha voto va in fondo.
risultato[order(-risultato$voto), ]
# Quanti studenti per ogni esito.
table(risultato$esito)
```
```uscita
      orale progetto scritto
Ada      30       27      28
Alan     NA       25      19
Grace    29       30      30
Linus    18       24      16
  studente voto      esito
3    Grace   30   superato
1      Ada   28   superato
4    Linus   18   superato
2     Alan   NA incompleto

incompleto   superato 
         1          3 
```

## Valori strani {#anomali}
Un valore lontano dagli altri può essere un errore o la scoperta più interessante: prima si trova, poi si decide.

```esempio
# Cerca i valori anomali in una serie di pesate, con la regola usata dai grafici a scatola.

# Fissa i numeri casuali.
set.seed(5)
# Trenta pesate di confezioni da 250 grammi.
pesi <- round(rnorm(30, mean = 250, sd = 3), 1)
# Aggiunge due valori strani: una virgola fuori posto e una confezione troppo piena.
pesi[c(7, 19)] <- c(25.1, 268.4)

# I due valori fra cui sta la metà centrale dei dati.
quartili <- quantile(pesi, c(0.25, 0.75))
# La distanza fra i due.
ampiezza <- diff(quartili)
# Oltre una volta e mezza questa distanza un valore è sospetto.
limiti <- quartili + c(-1.5, 1.5) * ampiezza
# Mostra i due limiti.
round(unname(limiti), 1)
# Le posizioni dei valori fuori dai limiti; | significa «oppure».
strani <- which(pesi < limiti[1] | pesi > limiti[2])
# Li elenca, perché qualcuno li controlli.
data.frame(posizione = strani, valore = pesi[strani])

# La media si lascia trascinare da un solo valore, la mediana quasi per niente.
round(c(media = mean(pesi), mediana = median(pesi)), 1)
# Senza i valori strani la media torna vicina alla mediana.
round(mean(pesi[-strani]), 1)
# Disegna i dati senza il solo valore certamente sbagliato: l’altro resta visibile.
boxplot(pesi[-7], horizontal = TRUE, col = "grey85", xlab = "grammi", main = "Pesate,
        tolto l’errore di battitura")
```
```uscita
[1] 240.1 260.4
  posizione valore
1         7   25.1
2        19  268.4
  media mediana 
  243.2   249.3 
[1] 250.1
```

## Classi di età {#classi}
Trasformare un numero in una categoria per confrontare gruppi.

```esempio
# Divide le persone in classi di età e confronta le abitudini di lettura.

# Fissa i numeri casuali.
set.seed(21)
# Duecento età fra 15 e 80 anni.
eta <- sample(15:80, 200, replace = TRUE)
# I libri letti in un anno: qui sono simulati, con una media che cresce con l’età.
libri <- rpois(200, lambda = ifelse(eta < 30, 4, ifelse(eta < 60, 6, 9)))

# cut() assegna ogni età a un intervallo; right = FALSE include l’estremo sinistro.
classe <- cut(eta, breaks = c(15, 30, 45, 60, 81), right = FALSE, labels = c("15-29", "30-44", "45-59", "60-80"))
# Quante persone in ogni classe.
table(classe)
# La media dei libri per classe.
round(tapply(libri, classe, mean), 1)

# Anche i libri diventano categorie; Inf è l’infinito.
lettori <- cut(libri, breaks = c(-1, 0, 5, Inf), labels = c("nessuno", "fino a 5", "più di 5"))
# Conta le persone per ogni coppia di categorie.
incrocio <- table(classe, lettori)
# prop.table() trasforma i conteggi in quote; margin = 1 le calcola riga per riga.
round(100 * prop.table(incrocio, margin = 1))
# L’area di ogni rettangolo è proporzionale al numero di persone.
mosaicplot(incrocio, color = c("grey90", "goldenrod", "steelblue"),
           main = "Letture per classe di età", xlab = "età", ylab = "libri in un anno")
```
```uscita
classe
15-29 30-44 45-59 60-80 
   45    37    44    74 
15-29 30-44 45-59 60-80 
  4.2   6.1   5.8   9.3 
       lettori
classe  nessuno fino a 5 più di 5
  15-29       0       78       22
  30-44       0       41       59
  45-59       0       52       48
  60-80       0       11       89
```

## Un resoconto pronto da consegnare {#resoconto}
Il programma scrive da solo un testo con i numeri dentro e lo salva in un file.

```esempio
# Scrive un breve resoconto sui consumi delle automobili di mtcars e lo salva in un file di testo.
# Se i dati cambiano, basta eseguire di nuovo il programma: i numeri nel testo si aggiornano.

# Converte le miglia per gallone in chilometri per litro.
km_litro <- mtcars$mpg * 1.609 / 3.785
# Il numero dei cilindri, 4, 6 oppure 8.
cilindri <- mtcars$cyl
# La media per numero di cilindri.
medie <- tapply(km_litro, cilindri, mean)
# Il nome dell’automobile che consuma meno.
migliore <- rownames(mtcars)[which.max(km_litro)]
# Confronta i due gruppi estremi.
prova <- t.test(km_litro[cilindri == 4], km_litro[cilindri == 8])

# Ogni elemento del vettore è una riga del resoconto.
righe <- c(
  "CONSUMI DI 32 AUTOMOBILI",
  "",
  sprintf("In media un litro basta per %.1f km.", mean(km_litro)),
  sprintf("Con %s cilindri: %.1f km al litro.", names(medie), medie),
  sprintf("L’automobile che consuma meno è %s, con %.1f km al litro.", migliore, max(km_litro)),
  sprintf("La differenza fra 4 e 8 cilindri è di %.1f km al litro (%s).", medie["4"] - medie["8"],
          if (prova$p.value < 0.001) "p < 0.001" else sprintf("p = %.3f", prova$p.value))
)
# Salva le righe in un file, che compare nel pannello File.
writeLines(righe, "resoconto.txt")
# Rilegge il file e lo mostra.
cat(readLines("resoconto.txt"), sep = "\n")
```
```uscita
CONSUMI DI 32 AUTOMOBILI

In media un litro basta per 8.5 km.
Con 4 cilindri: 11.3 km al litro.
Con 6 cilindri: 8.4 km al litro.
Con 8 cilindri: 6.4 km al litro.
L’automobile che consuma meno è Toyota Corolla, con 14.4 km al litro.
La differenza fra 4 e 8 cilindri è di 4.9 km al litro (p < 0.001).
```
