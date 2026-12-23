---
titolo: Modelli e previsioni
obiettivo: Costruire un modello, controllarlo su dati che non ha visto, usarlo con prudenza.
---

## Prevedere e verificare {#verifica}
Un modello si giudica sui dati che non ha mai visto.

```esempio
# Quale modello prevede meglio il consumo di un’automobile: quello con una sola misura o quello che le usa tutte?
# Ogni modello viene costruito su ventidue automobili e messo alla prova sulle dieci che non ha visto.

# L’errore tipico: la radice della media degli scarti al quadrato, in miglia per gallone.
errore <- function(modello, dati) sqrt(mean((dati$mpg - predict(modello, dati))^2))
# I tre modelli da confrontare.
formule <- list(
  peso = mpg ~ wt,
  peso_potenza = mpg ~ wt + hp,
  tutto = mpg ~ .
)

# Divide le automobili a caso e calcola gli errori dei tre modelli.
una_prova <- function() {
  # Estrae ventidue righe su trentadue.
  scelte <- sample(nrow(mtcars), 22)
  # Le automobili per costruire il modello.
  note <- mtcars[scelte, ]
  # Il segno meno prende tutte le altre.
  nuove <- mtcars[-scelte, ]
  # Ripete per ogni formula. Nell’ultima il punto significa «tutte le altre colonne».
  sapply(formule, function(f) {
    # Costruisce il modello.
    modello <- lm(f, data = note)
    # Misura i due errori.
    c(auto_note = errore(modello, note), auto_nuove = errore(modello, nuove))
  })
}

# Fissa le divisioni casuali, così si possono ripetere.
set.seed(8)
# Una sola divisione può essere fortunata: ne fa duecento. Il risultato è una pila di duecento tabelle.
prove <- replicate(200, una_prova())
# La media di ogni casella lungo la pila.
medie <- apply(prove, c(1, 2), mean)
# Il modello con tutte le misure sbaglia meno degli altri sulle automobili note e di più su quelle nuove: ha imparato anche i dettagli casuali.
round(medie, 2)
# Le barre rosse sono quelle che contano.
barplot(medie, beside = TRUE, col = c("grey80", "tomato"), legend.text = TRUE,
        args.legend = list(x = "topleft"), ylab = "errore (miglia per gallone)",
        main = "Sbagliare su ciò che non si è visto")
```
```uscita
           peso peso_potenza tutto
auto_note  2.83         2.35  1.81
auto_nuove 3.30         2.87  4.12
```

## La probabilità di un guasto {#guasto}
Quando la risposta è sì o no si usa la regressione logistica, che prevede una probabilità.

```esempio
# Stima la probabilità che almeno una guarnizione di un razzo si danneggi, data la temperatura.
# I dati riguardano 23 lanci dello Space Shuttle precedenti all’incidente del Challenger del 1986.

# La temperatura al momento di ogni lancio, in gradi Fahrenheit.
gradi <- c(66, 70, 69, 68, 67, 72, 73, 70, 57, 63, 70, 78, 67, 53, 67, 75, 70, 81, 76, 79, 75, 76, 58)
# 1 se almeno una guarnizione mostrò un danno.
guasto <- c(0, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1)
# Converte in gradi Celsius.
celsius <- (gradi - 32) * 5 / 9

# binomial indica una risposta con due soli valori.
modello <- glm(guasto ~ celsius, family = binomial)
# Il segno negativo dice che con il caldo i guasti diminuiscono.
round(coef(summary(modello)), 3)
# type = "response" chiede direttamente la probabilità.
probabilita <- function(t) predict(modello, data.frame(celsius = t), type = "response")
# A 25 e a 15 gradi, e a −1, la temperatura prevista per il giorno dell’incidente.
round(unname(probabilita(c(25, 15, -1))), 2)
# Il lancio più freddo già fatto: −1 è molto più in basso, quindi la previsione va oltre i dati e resta incerta.
min(celsius)

# I lanci: in alto quelli con un guasto.
plot(celsius, guasto, pch = 19, col = "grey40", xlim = c(-2, 28), xlab = "temperatura (°C)",
     ylab = "guasto", main = "Guasti e temperatura")
# Molte temperature vicine, per disegnare una curva.
t <- seq(-2, 28, by = 0.5)
# La probabilità stimata a ogni temperatura.
lines(t, probabilita(t), col = "tomato", lwd = 2)
```
```uscita
            Estimate Std. Error z value Pr(>|z|)
(Intercept)    7.614      3.933   1.936    0.053
celsius       -0.418      0.195  -2.145    0.032
[1] 0.06 0.79 1.00
[1] 11.66667
```

## Riassumere molte misure {#componenti}
Quattro misure per fiore diventano due soltanto, quasi senza perdere informazione.

```esempio
# Applica l’analisi delle componenti principali ai fiori di iris.
# Il metodo cerca nuove misure, combinazioni di quelle vecchie, che raccolgono la maggior parte delle differenze.

# Le quattro misure; scale. = TRUE le porta alla stessa scala.
analisi <- prcomp(iris[, 1:4], scale. = TRUE)
# La parte di variazione raccolta da ogni componente.
spiegata <- analisi$sdev^2 / sum(analisi$sdev^2)
# In percentuale: le prime due superano il 95%.
round(100 * spiegata, 1)
# Quanto pesa ogni misura nelle prime due componenti.
round(analisi$rotation[, 1:2], 2)

# La posizione di ogni fiore nelle nuove misure.
punti <- analisi$x[, 1:2]
# Un colore per specie.
colori <- c("goldenrod", "steelblue", "tomato")
# La specie, usata come numero, sceglie il colore.
plot(punti, col = colori[iris$Species], pch = 19, xlab = "prima componente",
     ylab = "seconda componente", main = "Quattro misure in un solo piano")
# La legenda.
legend("topright", levels(iris$Species), col = colori, pch = 19)
# La prima componente basta quasi da sola a separare le specie.
round(tapply(punti[, 1], iris$Species, mean), 1)
```
```uscita
[1] 73.0 22.9  3.7  0.5
               PC1   PC2
Sepal.Length  0.52 -0.38
Sepal.Width  -0.27 -0.92
Petal.Length  0.58 -0.02
Petal.Width   0.56 -0.07
    setosa versicolor  virginica 
      -2.2        0.5        1.7 
```

## Quanto è sicura una media {#bootstrap}
Il metodo bootstrap: ricampionare i propri dati per misurare l’incertezza.

```esempio
# Stima l’incertezza della mediana di un piccolo campione, per la quale non c’è una formula semplice.
# L’idea: estrarre molte volte dai propri dati, con ripetizione, e guardare quanto cambia il risultato.

# I minuti di attesa di quindici persone.
attese <- c(3, 5, 2, 14, 6, 4, 9, 3, 22, 5, 7, 4, 11, 6, 3)
# La mediana del campione.
median(attese)

# Fissa i numeri casuali.
set.seed(10)
# replicate() ripete un’espressione; replace = TRUE permette di estrarre più volte la stessa persona.
mediane <- replicate(5000, median(sample(attese, replace = TRUE)))
# I limiti che racchiudono il 95% dei risultati.
intervallo <- quantile(mediane, c(0.025, 0.975))
# L’incertezza è grande, perché le persone sono poche.
intervallo

# Lo stesso procedimento per la media.
medie <- replicate(5000, mean(sample(attese, replace = TRUE)))
# Per la media esiste una formula: i due valori quasi coincidono, e questo dà fiducia nel metodo.
round(c(bootstrap = sd(medie), formula = sd(attese) / sqrt(length(attese))), 2)
# Quante volte è uscita ogni mediana.
barplot(table(mediane) / 5000, col = "steelblue", xlab = "mediana del campione estratto",
        ylab = "frequenza", main = "Cinquemila ricampionamenti")
```
```uscita
[1] 5
 2.5% 97.5% 
    3     9 
bootstrap   formula 
     1.33      1.37 
```

## Dal passato al futuro {#serie}
Prevedere i mesi seguenti di una serie, tenendo da parte gli ultimi per controllare.

```esempio
# Prevede la concentrazione di anidride carbonica misurata a Mauna Loa e confronta la previsione con i dati veri.
# co2 è una serie già presente in R: valori mensili in parti per milione, dal 1959 al 1997.

# window() ritaglia una serie: qui fino al dicembre 1995.
noti <- window(co2, end = c(1995, 12))
# I due anni seguenti restano nascosti al modello.
futuri <- window(co2, start = c(1996, 1))

# Un metodo che segue insieme il livello, la crescita e la stagione, dando più peso ai mesi recenti.
modello <- HoltWinters(noti)
# Tre numeri fra 0 e 1: quanto in fretta si aggiorna ciascuna delle tre parti.
round(c(modello$alpha, modello$beta, modello$gamma), 2)
# Prevede ventiquattro mesi.
previsti <- predict(modello, n.ahead = 24)

# La differenza fra vero e previsto.
scarti <- as.vector(futuri - previsti)
# L’errore è di pochi decimi su oltre 360.
round(c(errore_medio = mean(abs(scarti)), errore_massimo = max(abs(scarti))), 2)

# Disegna gli ultimi anni della serie vera.
plot(window(co2, start = 1990), xlab = "", ylab = "CO2 (ppm)", main = "Previsione di due anni",
     col = "grey50", lwd = 2)
# Vi sovrappone la previsione.
lines(previsti, col = "tomato", lwd = 2)
# La linea separa i dati noti da quelli previsti.
abline(v = 1996, lty = 2)
# La legenda.
legend("topleft", c("misure", "previsione"), col = c("grey50", "tomato"), lwd = 2)
```
```uscita
alpha  beta gamma 
 0.52  0.01  0.49 
  errore_medio errore_massimo 
          0.26           0.67 
```

## Due abitudini sono legate? {#indipendenza}
Una tabella di conteggi e la domanda: si tratta di un legame vero o del caso?

```esempio
# Colore dei capelli e colore degli occhi sono legati? HairEyeColor è una tabella già presente in R con 592 studenti.

# Somma uomini e donne: restano capelli nelle righe e occhi nelle colonne.
conteggi <- margin.table(HairEyeColor, c(1, 2))
# Traduce i nomi.
dimnames(conteggi) <- list(capelli = c("neri", "castani", "rossi", "biondi"), occhi = c("marroni", "azzurri", "nocciola", "verdi"))
# I dati osservati.
conteggi

# Il test confronta i conteggi con quelli che si avrebbero senza alcun legame.
prova <- chisq.test(conteggi)
# I conteggi attesi se i due colori fossero indipendenti.
round(prova$expected)
# TRUE: una differenza così grande è quasi impossibile per caso.
prova$p.value < 0.001
# Dove sta il legame: valori oltre 2 indicano molte più persone del previsto, sotto −2 molte meno.
round(prova$residuals, 1)
# Il grafico colora proprio le caselle che si allontanano dal previsto.
mosaicplot(conteggi, shade = TRUE, main = "Capelli e occhi", las = 1)
```
```uscita
         occhi
capelli   marroni azzurri nocciola verdi
  neri         68      20       15     5
  castani     119      84       54    29
  rossi        26      17       14    14
  biondi        7      94       10    16
         occhi
capelli   marroni azzurri nocciola verdi
  neri         40      39       17    12
  castani     106     104       45    31
  rossi        26      26       11     8
  biondi       47      46       20    14
[1] TRUE
         occhi
capelli   marroni azzurri nocciola verdi
  neri        4.4    -3.1     -0.5  -2.0
  castani     1.2    -1.9      1.4  -0.3
  rossi      -0.1    -1.7      0.9   2.3
  biondi     -5.9     7.0     -2.2   0.6
```

## Il terreno fra i punti misurati {#terreno}
Con poche misure sparse si può stimare tutto il resto: la media pesata con la distanza.

```esempio
# Stima l’altezza di un vulcano da pochi rilievi sparsi e controlla quanto ci si avvicina.
# volcano è una matrice già presente in R: l’altezza in metri di un vulcano di Auckland, su una griglia di 10 metri.

# Fissa i punti scelti a caso.
set.seed(2)
# Tutte le posizioni della griglia, una per riga.
griglia <- expand.grid(x = seq_len(nrow(volcano)), y = seq_len(ncol(volcano)))
# L’altezza vera di ogni posizione.
griglia$vera <- as.vector(volcano)
# Ottanta punti misurati su oltre cinquemila.
rilievi <- griglia[sample(nrow(griglia), 80), ]

# Stima un punto: ogni rilievo conta di più se è vicino. Il peso è 1 diviso la distanza al quadrato.
stima <- function(x, y) {
  # Le distanze al quadrato da tutti i rilievi.
  distanza2 <- (rilievi$x - x)^2 + (rilievi$y - y)^2
  # Se il punto è stato misurato non serve stimarlo.
  if (min(distanza2) == 0) return(rilievi$vera[which.min(distanza2)])
  # La media pesata.
  sum(rilievi$vera / distanza2) / sum(1 / distanza2)
}
# mapply() applica la funzione a ogni coppia di coordinate.
griglia$stimata <- mapply(stima, griglia$x, griglia$y)

# Lo scarto in ogni punto.
errore <- griglia$stimata - griglia$vera
# Il secondo numero è l’errore di chi risponde sempre con la media: la stima lo dimezza.
round(c(errore_tipico = sqrt(mean(errore^2)), senza_mappa = sd(griglia$vera)), 1)

# Due mappe affiancate.
par(mfrow = c(1, 2), mar = c(3, 3, 2, 1))
# Venti colori, dal verde delle pianure al bianco delle cime.
tinte <- terrain.colors(20)
# Il terreno vero.
image(volcano, col = tinte, axes = FALSE, main = "Vero")
# Quello ricostruito.
image(matrix(griglia$stimata, nrow(volcano)), col = tinte, axes = FALSE, main = "Stimato da 80 punti")
# I punti misurati; le coordinate vanno riportate fra 0 e 1.
points((rilievi$x - 1) / (nrow(volcano) - 1), (rilievi$y - 1) / (ncol(volcano) - 1), pch = 20, cex = 0.6)
```
```uscita
errore_tipico   senza_mappa 
         12.8          25.8 
```

## Il tempo di domani {#markov}
Una catena di Markov: lo stato di domani dipende soltanto da quello di oggi.

```esempio
# Descrive il tempo con tre stati e le probabilità di passare dall’uno all’altro, poi simula e calcola.

# I tre stati possibili.
stati <- c("sole", "nuvole", "pioggia")
# Ogni riga dice che cosa può accadere domani, dato il tempo di oggi. La somma di ogni riga è 1.
P <- matrix(c(0.7, 0.2, 0.1,
              0.3, 0.4, 0.3,
              0.2, 0.4, 0.4), nrow = 3, byrow = TRUE, dimnames = list(oggi = stati, domani = stati))
# Mostra la matrice.
P

# Le probabilità di domani se oggi c’è il sole.
P["sole", ]
# Il prodotto della matrice con sé stessa dà quelle di dopodomani.
(P %*% P)["sole", ]
# Per un futuro lontano…
lontano <- P
# … si moltiplica molte volte.
for (i in 1:50) lontano <- lontano %*% P
# Le righe sono diventate uguali: dopo tanti giorni il tempo di oggi non conta più.
round(lontano, 3)

# Fissa i numeri casuali.
set.seed(6)
# Dieci anni da riempire.
giorni <- character(3650)
# Il primo giorno.
giorni[1] <- "sole"
# Ogni giorno viene estratto con le probabilità della riga giusta.
for (g in 2:3650) giorni[g] <- sample(stati, 1, prob = P[giorni[g - 1], ])
# Le frequenze simulate si avvicinano a quelle calcolate.
round(table(giorni)[stati] / 3650, 3)
# rle() trova le serie di giorni uguali di seguito.
durate <- rle(giorni)
# La serie più lunga di giorni di sole.
max(durate$lengths[durate$values == "sole"])
```
```uscita
         domani
oggi      sole nuvole pioggia
  sole     0.7    0.2     0.1
  nuvole   0.3    0.4     0.3
  pioggia  0.2    0.4     0.4
   sole  nuvole pioggia 
    0.7     0.2     0.1 
   sole  nuvole pioggia 
   0.57    0.26    0.17 
         domani
oggi       sole nuvole pioggia
  sole    0.462  0.308   0.231
  nuvole  0.462  0.308   0.231
  pioggia 0.462  0.308   0.231
giorni
   sole  nuvole pioggia 
  0.473   0.309   0.218 
[1] 27
```

## Una popolazione che cresce {#crescita}
Dalla regola di ogni passo alla curva: come si risolve un’equazione differenziale con il computer.

```esempio
# Simula la crescita di una popolazione che dispone di risorse limitate, un piccolo intervallo di tempo per volta.

# La crescita annua quando lo spazio è abbondante.
tasso <- 0.8
# Il numero di individui che l’ambiente può sostenere.
massimo <- 500
# L’intervallo di tempo, un decimo di anno.
passo <- 0.1
# I momenti da calcolare.
tempi <- seq(0, 15, by = passo)
# Il posto per i risultati.
n <- numeric(length(tempi))
# Si comincia con dieci individui.
n[1] <- 10

# Ogni valore si ricava dal precedente.
for (i in 2:length(tempi)) {
  # La crescita rallenta quando ci si avvicina al massimo.
  velocita <- tasso * n[i - 1] * (1 - n[i - 1] / massimo)
  # Velocità per tempo: è il metodo di Eulero.
  n[i] <- n[i - 1] + velocita * passo
}
# Per questa equazione si conosce anche la soluzione esatta.
esatta <- massimo / (1 + (massimo / 10 - 1) * exp(-tasso * tempi))
# L’errore più grande del metodo, in individui: diminuisce con un passo più piccolo.
round(max(abs(n - esatta)), 1)

# Il primo momento in cui si supera la metà del massimo.
meta <- tempi[which(n >= massimo / 2)[1]]
# In anni.
meta
# La curva a forma di S.
plot(tempi, n, type = "l", lwd = 2, col = "steelblue", xlab = "anni", ylab = "individui",
     main = "Crescita con risorse limitate")
# La soluzione esatta, tratteggiata.
lines(tempi, esatta, lty = 2, col = "tomato")
# Il punto in cui la crescita è più veloce.
points(meta, massimo / 2, pch = 19)
```
```uscita
[1] 12.7
[1] 5
```
