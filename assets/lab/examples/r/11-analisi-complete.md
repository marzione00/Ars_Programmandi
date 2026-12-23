---
titolo: Analisi complete
obiettivo: Dal dato alla conclusione: leggere, controllare, riassumere, disegnare, rispondere.
---

## Quale misura distingue tre fiori {#fiori}
Un’analisi descrittiva completa: medie per gruppo, un indice per confrontare le misure, un grafico della migliore.

```esempio
# Domanda: quale misura distingue meglio tre specie di iris?
# iris è una tabella già presente in R: 150 fiori, quattro misure in centimetri e la specie.
# Il programma calcola le medie per specie, poi un indice di separazione, infine disegna la misura migliore.

# Le quattro colonne con le misure: tutte tranne la quinta, che è la specie.
misure <- iris[, 1:4]
# Per ogni colonna calcola la media di ciascuna specie: il risultato è una tabella.
medie <- sapply(misure, function(colonna) tapply(colonna, iris$Species, mean))
# La mostra con due decimali.
round(medie, 2)

# Una funzione che misura la separazione fra i gruppi.
separazione <- function(colonna) {
  # Quanto sono distanti fra loro le medie delle specie.
  fra <- var(tapply(colonna, iris$Species, mean))
  # Quanto variano i fiori dentro la stessa specie.
  dentro <- mean(tapply(colonna, iris$Species, var))
  # Il rapporto è alto quando i gruppi sono lontani e compatti.
  fra / dentro
}
# Applica la funzione alle quattro misure.
indice <- sapply(misure, separazione)
# Le mette in ordine, dalla più utile.
round(sort(indice, decreasing = TRUE), 1)

# Il nome della misura con l’indice più alto.
migliore <- names(which.max(indice))
# La conclusione, scritta a parole.
cat("La misura che distingue meglio le specie è", migliore, "\n")
# Una scatola per specie conferma il risultato: i gruppi quasi non si sovrappongono.
boxplot(iris[[migliore]] ~ iris$Species, col = c("goldenrod", "steelblue", "tomato"),
        xlab = "", ylab = paste(migliore, "(cm)"), main = "La misura che separa meglio")
```
```uscita
           Sepal.Length Sepal.Width Petal.Length Petal.Width
setosa             5.01        3.43         1.46        0.25
versicolor         5.94        2.77         4.26        1.33
virginica          6.59        2.97         5.55        2.03
Petal.Length  Petal.Width Sepal.Length  Sepal.Width 
        23.6         19.2          2.4          1.0 
La misura che distingue meglio le specie è Petal.Length 
```

## Un’estate di misure con dati mancanti {#aria}
Che cosa fare quando mancano dei valori: contarli, dichiararlo, calcolare con quelli che ci sono.

```esempio
# Domanda: in quale mese l’ozono nell’aria di New York è stato più alto?
# airquality è una tabella già presente in R, con misure giornaliere da maggio a settembre 1973.
# Alcuni giorni mancano: il programma lo controlla prima di calcolare le medie.

# Prende due colonne e le chiama con nomi italiani.
aria <- data.frame(ozono = airquality$Ozone, mese = airquality$Month)
# Trasforma il numero del mese in un nome, conservando l’ordine.
aria$mese <- factor(aria$mese, labels = c("maggio", "giugno", "luglio", "agosto", "settembre"))

# Quanti valori mancano in ogni mese.
mancanti <- tapply(is.na(aria$ozono), aria$mese, sum)
# Mostra il conto.
mancanti
# La media dei valori presenti; na.rm = TRUE esclude quelli che mancano.
medie <- tapply(aria$ozono, aria$mese, mean, na.rm = TRUE)
# Le scrive con un decimale.
round(medie, 1)

# Una media su pochi giorni è poco affidabile: segnala i mesi con troppi vuoti.
incerti <- names(mancanti)[mancanti > 10]
# which.max() trova la media più alta, names() ne dà il mese.
cat("Mese più alto:", names(which.max(medie)), "\n")
# Scrive i mesi segnalati.
cat("Da leggere con prudenza:", incerti, "\n")

# Disegna le medie; il colore grigio indica i mesi incerti.
barplot(medie, col = ifelse(names(medie) %in% incerti, "grey70", "darkorange"),
        ylab = "ozono (parti per miliardo)", main = "Ozono medio per mese")
```
```uscita
   maggio    giugno    luglio    agosto settembre 
        5        21         5         5         1 
   maggio    giugno    luglio    agosto settembre 
     23.6      29.4      59.1      60.0      31.4 
Mese più alto: agosto 
Da leggere con prudenza: giugno 
```

## Ripulire un questionario {#questionario}
I dati raccolti a mano contengono spazi, maiuscole diverse e valori impossibili.

```file nome="risposte.csv"
eta,mezzo,minuti
34,Bici,20
27, treno,55
,auto,30
41,AUTO,25
230,bici,15
19,Treno ,48
52,auto,quaranta
23,bici,12
```

```esempio
# Domanda: quanto tempo impiega chi viaggia in bici, in treno e in auto?
# Il file risposte.csv è stato compilato a mano: lo stesso mezzo è scritto in modi diversi,
# un’età è impossibile, un tempo è scritto in lettere. Il programma ripulisce e poi riassume.

# Legge il file. Le colonne con qualche testo restano testi.
dati <- read.csv("risposte.csv")
# Quante risposte sono arrivate.
cat("Risposte ricevute:", nrow(dati), "\n")

# trimws() toglie gli spazi intorno, tolower() scrive tutto in minuscolo.
dati$mezzo <- tolower(trimws(dati$mezzo))
# Un’età fuori da limiti ragionevoli è un errore: diventa NA, cioè mancante.
dati$eta[dati$eta < 14 | dati$eta > 110] <- NA
# Converte i minuti in numeri; ciò che non è un numero diventa NA. L’avviso è previsto, quindi viene spento.
dati$minuti <- suppressWarnings(as.numeric(dati$minuti))
# Controlla il risultato della pulizia.
dati

# Quanti valori mancano ora in ogni colonna.
colSums(is.na(dati))
# aggregate() calcola la media dei minuti per mezzo e lascia fuori le righe senza minuti.
tempi <- aggregate(minuti ~ mezzo, data = dati, FUN = mean)
# Mette per prime le medie più basse.
tempi[order(tempi$minuti), ]
```
```uscita
Risposte ricevute: 8 
  eta mezzo minuti
1  34  bici     20
2  27 treno     55
3  NA  auto     30
4  41  auto     25
5  NA  bici     15
6  19 treno     48
7  52  auto     NA
8  23  bici     12
   eta  mezzo minuti 
     2      0      1 
  mezzo   minuti
2  bici 15.66667
1  auto 27.50000
3 treno 51.50000
```

## Lo spazio di frenata {#frenata}
Due modelli a confronto: la retta e la curva suggerita dalla fisica.

```esempio
# Domanda: quanti metri servono per fermare un’automobile a 30 miglia all’ora?
# cars è una tabella già presente in R: velocità in miglia orarie e spazio di frenata in piedi, anni Venti.
# La fisica dice che lo spazio cresce con il quadrato della velocità: il programma lo verifica.

# Converte i piedi in metri: un piede misura 0.3048 metri.
frenata <- data.frame(velocita = cars$speed, metri = cars$dist * 0.3048)
# Il primo modello è una retta.
retta <- lm(metri ~ velocita, data = frenata)
# Il secondo usa il quadrato; I() dice che il segno ^ va inteso come potenza.
curva <- lm(metri ~ I(velocita^2), data = frenata)

# Quale parte delle differenze spiega ciascuno: più vicino a 1 è meglio.
spiegato <- c(retta = summary(retta)$r.squared, curva = summary(curva)$r.squared)
# Mostra i due valori con tre decimali: la curva fa un po’ meglio.
round(spiegato, 3)
# La velocità per cui si vuole la previsione.
nuova <- data.frame(velocita = 30)
# Le due previsioni differiscono molto, perché 30 è oltre le velocità osservate.
round(c(retta = unname(predict(retta, nuova)), curva = unname(predict(curva, nuova))), 1)

# Disegna i dati lasciando spazio fino a 30.
plot(frenata, pch = 19, col = "grey40", xlim = c(0, 30), ylim = c(0, 60),
     xlab = "velocità (miglia all’ora)", ylab = "spazio di frenata (m)", main = "Retta o curva?")
# Aggiunge la retta.
abline(retta, col = "steelblue", lwd = 2)
# Per la curva calcola molti punti vicini e li unisce.
v <- 0:30
# Disegna la curva.
lines(v, predict(curva, data.frame(velocita = v)), col = "tomato", lwd = 2)
# La legenda dice quale colore è quale modello.
legend("topleft", c("retta", "quadrato della velocità"), col = c("steelblue", "tomato"), lwd = 2)
```
```uscita
retta curva 
0.651 0.666 
retta curva 
 30.6  38.1 
```

## Le vendite di un anno {#vendite}
Un resoconto con totali, variazioni e quote, a partire da un file.

```file nome="vendite.csv"
trimestre,prodotto,euro
1,libri,12400
1,giochi,8300
1,musica,4100
2,libri,11800
2,giochi,9900
2,musica,3900
3,libri,9700
3,giochi,12100
3,musica,3500
4,libri,16900
4,giochi,18700
4,musica,4400
```

```esempio
# Prepara il resoconto annuale di un negozio: totali per trimestre, variazioni, quote dei prodotti.

# Legge il file: una riga per trimestre e prodotto.
vendite <- read.csv("vendite.csv")
# xtabs() ne fa una tabella incrociata: i trimestri nelle righe, i prodotti nelle colonne.
tabella <- xtabs(euro ~ trimestre + prodotto, data = vendite)
# La mostra.
tabella

# La somma di ogni riga è il totale del trimestre.
totali <- rowSums(tabella)
# diff() dà le differenze fra un trimestre e il precedente; divise per il precedente diventano percentuali.
variazioni <- diff(totali) / head(totali, -1) * 100
# sprintf() con %+.1f scrive il segno e un decimale; %% scrive il simbolo della percentuale.
cat(sprintf("Trimestre %d: %+.1f%%\n", 2:4, variazioni), sep = "")

# La somma di ogni colonna, divisa per il totale, è la quota di ogni prodotto.
quote <- colSums(tabella) / sum(tabella) * 100
# Mostra le quote in ordine, dalla più grande.
round(sort(quote, decreasing = TRUE), 1)
# Barre affiancate: un gruppo per trimestre, un colore per prodotto. t() scambia righe e colonne.
barplot(t(tabella) / 1000, beside = TRUE, col = c("goldenrod", "steelblue", "tomato"),
        legend.text = TRUE, args.legend = list(x = "topleft"),
        xlab = "trimestre", ylab = "migliaia di euro", main = "Vendite dell’anno")
```
```uscita
         prodotto
trimestre giochi libri musica
        1   8300 12400   4100
        2   9900 11800   3900
        3  12100  9700   3500
        4  18700 16900   4400
Trimestre 2: +3.2%
Trimestre 3: -1.2%
Trimestre 4: +58.1%
 libri giochi musica 
  43.9   42.4   13.7 
```

## Crescita e stagioni {#passeggeri}
Una serie nel tempo si divide in due parti: l’andamento di fondo e il ritmo che si ripete ogni anno.

```esempio
# Domanda: in quale mese si vola di più, tolto l’effetto della crescita di anno in anno?
# AirPassengers è una serie già presente in R: passeggeri mensili, in migliaia, dal 1949 al 1960.

# Dispone la serie in una tabella: una riga per anno, una colonna per mese.
voli <- matrix(AirPassengers, ncol = 12, byrow = TRUE)
# Dà un nome alle righe e alle colonne.
dimnames(voli) <- list(1949:1960, c("gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"))
# Il totale di ogni anno, in milioni: la crescita è evidente.
annuali <- rowSums(voli) / 1000
# Mostra i totali con un decimale.
round(annuali, 1)
# Di quante volte è cresciuto il traffico in undici anni.
cat("Crescita:", round(annuali["1960"] / annuali["1949"], 1), "volte\n")

# Divide ogni mese per la media del suo anno: 1 vuol dire un mese nella media.
stagione <- voli / rowMeans(voli)
# La media di ogni colonna è il profilo tipico dell’anno.
profilo <- colMeans(stagione)
# Mostra il profilo con due decimali.
round(profilo, 2)
# Il mese più intenso e quello più tranquillo.
cat("Più intenso:", names(which.max(profilo)), "- più tranquillo:", names(which.min(profilo)), "\n")

# Due grafici, uno sopra l’altro.
par(mfrow = c(2, 1), mar = c(4, 4, 2, 1))
# Sopra la serie intera.
plot(AirPassengers, xlab = "", ylab = "migliaia", main = "Passeggeri")
# Sotto il profilo; la linea tratteggiata segna la media.
barplot(profilo - 1, col = ifelse(profilo > 1, "darkorange", "steelblue"), ylab = "distanza dalla media", main = "Il ritmo dell’anno")
```
```uscita
1949 1950 1951 1952 1953 1954 1955 1956 1957 1958 1959 1960 
 1.5  1.7  2.0  2.4  2.7  2.9  3.4  3.9  4.4  4.6  5.1  5.7 
Crescita: 3.8 volte
 gen  feb  mar  apr  mag  giu  lug  ago  set  ott  nov  dic 
0.86 0.85 0.98 0.96 0.97 1.10 1.24 1.24 1.08 0.95 0.83 0.94 
Più intenso: ago - più tranquillo: nov 
```

## Chi si salvò sul Titanic {#titanic}
Le proporzioni cambiano secondo il gruppo che si guarda.

```esempio
# Domanda: la probabilità di salvarsi dipendeva dalla classe e dal sesso?
# Titanic è una tabella già presente in R: conta le persone per classe, sesso, età e sopravvivenza.

# Trasforma la tabella in un data frame, con una riga per ogni combinazione e il numero di persone in Freq.
persone <- as.data.frame(Titanic)
# Traduce le categorie che servono.
levels(persone$Class) <- c("prima", "seconda", "terza", "equipaggio")
# Lo stesso per il sesso.
levels(persone$Sex) <- c("uomini", "donne")
# Quante persone c’erano in tutto e quante si salvarono.
totale <- sum(persone$Freq)
# Fra queste, le persone con Survived uguale a Yes.
salvi <- sum(persone$Freq[persone$Survived == "Yes"])
# Scrive i due numeri.
cat("Persone a bordo:", totale, "- salvate:", salvi, "\n")

# Conta le persone per classe e sesso, prima tutte e poi soltanto quelle salvate.
tutte <- xtabs(Freq ~ Class + Sex, data = persone)
# subset sceglie le righe da contare.
salvate <- xtabs(Freq ~ Class + Sex, data = persone, subset = Survived == "Yes")
# Il rapporto fra le due tabelle è la percentuale di salvati in ogni gruppo.
percento <- round(100 * salvate / tutte)
# Mostra la tabella delle percentuali.
percento

# Il divario fra donne e uomini in ogni classe.
divario <- percento[, "donne"] - percento[, "uomini"]
# Scrive la classe in cui il divario è più grande.
cat("Divario maggiore:", names(which.max(divario)), "classe,", max(divario), "punti\n")
# Ogni gruppo di barre è una classe; ylim lascia in alto lo spazio per la legenda.
barplot(t(percento), beside = TRUE, col = c("steelblue", "goldenrod"), ylim = c(0, 120),
        legend.text = TRUE, args.legend = list(x = "top", horiz = TRUE), ylab = "salvati (%)", main = "Titanic: chi si salvò")
```
```uscita
Persone a bordo: 2201 - salvate: 711 
            Sex
Class        uomini donne
  prima          34    97
  seconda        14    88
  terza          17    46
  equipaggio     22    87
Divario maggiore: seconda classe, 74 punti
```

## Terremoti nel Pacifico {#terremoti}
Una mappa dei dati, con la posizione media di ogni fascia di profondità.

```esempio
# Domanda: i terremoti profondi avvengono negli stessi luoghi di quelli superficiali?
# quakes è una tabella già presente in R: 1000 terremoti vicino alle isole Figi,
# con posizione, profondità in chilometri (depth) e magnitudo (mag).

# Divide le profondità in tre fasce con un nome.
fascia <- cut(quakes$depth, breaks = c(0, 150, 450, 700), labels = c("superficiale", "media", "profonda"))
# Quanti terremoti in ogni fascia.
table(fascia)
# La posizione media di ogni fascia: long è la longitudine, lat la latitudine.
centri <- aggregate(quakes[, c("long", "lat")], by = list(fascia = fascia), FUN = mean)
# Arrotonda soltanto le colonne con i numeri.
centri[, 2:3] <- round(centri[, 2:3], 1)
# Mostra le posizioni medie.
centri

# La magnitudo cambia con la profondità? La correlazione risponde con un numero fra −1 e 1.
round(cor(quakes$depth, quakes$mag), 2)
# Un colore per fascia: la fascia, usata come posizione, vale 1, 2 o 3.
colori <- c("gold", "darkorange", "darkred")
# La mappa: ogni punto è un terremoto, più grande se più forte.
plot(quakes$long, quakes$lat, col = colori[fascia], pch = 19, cex = (quakes$mag - 3.5) / 2,
     xlab = "longitudine", ylab = "latitudine", main = "Terremoti per profondità")
# La legenda associa i colori alle fasce.
legend("bottomleft", levels(fascia), col = colori, pch = 19)
```
```uscita
fascia
superficiale        media     profonda 
         352          276          372 
        fascia  long   lat
1 superficiale 178.5 -20.7
2        media 179.3 -20.6
3     profonda 180.5 -20.7
[1] -0.23
```

## Automobili che si somigliano {#gruppi}
Raggruppare senza sapere in anticipo quanti e quali sono i gruppi.

```esempio
# Domanda: quali fra dieci automobili si somigliano di più per consumo, potenza e peso?
# Il programma misura le distanze fra le automobili e riunisce le più vicine, un passo alla volta.

# Dieci automobili da mtcars, tabella già presente in R, con tre caratteristiche.
auto <- mtcars[c(1, 3, 6, 8, 15, 18, 20, 24, 28, 31), c("mpg", "hp", "wt")]
# Mostra la tabella.
auto
# Le caratteristiche hanno unità diverse: scale() le rende confrontabili, con media 0 e deviazione 1.
confrontabili <- scale(auto)
# dist() calcola la distanza fra ogni coppia di automobili.
distanze <- dist(confrontabili)
# hclust() unisce le due più vicine, poi le successive, fino a un gruppo solo.
albero <- hclust(distanze)

# cutree() taglia l’albero in tre gruppi.
gruppo <- cutree(albero, k = 3)
# split() elenca i nomi di ogni gruppo.
split(rownames(auto), gruppo)
# La media di ogni gruppo ne descrive il carattere.
round(aggregate(auto, by = list(gruppo = gruppo), FUN = mean), 1)
# Il disegno dell’albero: due automobili sono simili quando si uniscono in basso.
plot(albero, xlab = "", sub = "", ylab = "distanza", main = "Automobili che si somigliano")
# Un riquadro intorno a ciascuno dei tre gruppi.
rect.hclust(albero, k = 3, border = "darkorange")
```
```uscita
                    mpg  hp    wt
Mazda RX4          21.0 110 2.620
Datsun 710         22.8  93 2.320
Valiant            18.1 105 3.460
Merc 240D          24.4  62 3.190
Cadillac Fleetwood 10.4 205 5.250
Fiat 128           32.4  66 2.200
Toyota Corolla     33.9  65 1.835
Camaro Z28         13.3 245 3.840
Lotus Europa       30.4 113 1.513
Maserati Bora      15.0 335 3.570
$`1`
[1] "Mazda RX4"  "Datsun 710" "Valiant"    "Merc 240D" 

$`2`
[1] "Cadillac Fleetwood" "Camaro Z28"         "Maserati Bora"     

$`3`
[1] "Fiat 128"       "Toyota Corolla" "Lotus Europa"  

  gruppo  mpg    hp  wt
1      1 21.6  92.5 2.9
2      2 12.9 261.7 4.2
3      3 32.2  81.3 1.8
```

## Un trattamento funziona? {#trattamento}
Un esperimento dall’inizio alla fine: i dati, i controlli, il test, la conclusione scritta.

```esempio
# Domanda: due fertilizzanti fanno crescere le piante più di quanto crescano senza?
# PlantGrowth è una tabella già presente in R: il peso di 30 piante divise in tre gruppi.

# Copia la tabella e dà ai gruppi un nome chiaro.
piante <- PlantGrowth
# levels() cambia i nomi dei gruppi, nello stesso ordine in cui sono scritti.
levels(piante$group) <- c("controllo", "fertilizzante A", "fertilizzante B")
# Per ogni gruppo: quante piante, peso medio, deviazione standard.
riassunto <- sapply(split(piante$weight, piante$group), function(p) c(piante = length(p), media = mean(p), dev = sd(p)))
# t() scambia righe e colonne, così ogni gruppo occupa una riga.
round(t(riassunto), 2)

# Prima condizione dell’analisi: i gruppi hanno una variabilità simile? Un valore p alto dice di sì.
variabilita <- bartlett.test(weight ~ group, data = piante)$p.value
# aov() chiede se almeno un gruppo è diverso dagli altri.
analisi <- aov(weight ~ group, data = piante)
# Seconda condizione: gli scarti hanno la forma di una campana?
forma <- shapiro.test(residuals(analisi))$p.value
# Scrive i due valori: sono entrambi alti, quindi l’analisi è lecita.
cat("Controlli:", round(variabilita, 2), "e", round(forma, 2), "\n")
# Il valore p della domanda principale si prende dalla tabella dell’analisi.
p <- summary(analisi)[[1]][["Pr(>F)"]][1]
# Sotto 0.05 si conclude che almeno un gruppo è diverso.
cat("Valore p:", round(p, 3), "\n")

# TukeyHSD() confronta i gruppi a due a due: diff è la differenza, p adj il valore p corretto.
confronti <- TukeyHSD(analisi)$group
# Mostra soltanto le due colonne che servono.
round(confronti[, c("diff", "p adj")], 3)
# Tiene soltanto i confronti dimostrati.
chiari <- rownames(confronti)[confronti[, "p adj"] < 0.05]
# Scrive i confronti rimasti.
cat("Differenze dimostrate:", chiari, "\n")
# grepl() cerca la parola controllo fra i confronti dimostrati: se manca, la risposta alla domanda è no.
if (!any(grepl("controllo", chiari))) cat("Nessuno dei due è dimostrato diverso dal controllo\n")
# Le scatole mostrano i dati da cui viene la conclusione.
boxplot(weight ~ group, data = piante, col = c("grey80", "tomato", "goldenrod"), xlab = "", ylab = "peso", main = "Crescita delle piante")
```
```uscita
                piante media  dev
controllo           10  5.03 0.58
fertilizzante A     10  4.66 0.79
fertilizzante B     10  5.53 0.44
Controlli: 0.24 e 0.44 
Valore p: 0.016 
                                  diff p adj
fertilizzante A-controllo       -0.371 0.391
fertilizzante B-controllo        0.494 0.198
fertilizzante B-fertilizzante A  0.865 0.012
Differenze dimostrate: fertilizzante B-fertilizzante A 
Nessuno dei due è dimostrato diverso dal controllo
```
