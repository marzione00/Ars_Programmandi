---
titolo: Modelli e verifiche
obiettivo: Regressione, test, intervalli di confidenza e simulazioni.
---

## Regressione lineare {#regressione}
I coefficienti sono l’intercetta e la variazione del consumo per ogni migliaio di libbre in più.

```esempio
# Trova la retta che lega il consumo al peso delle automobili e dice quanto li descrive bene.

# lm() calcola la retta dei minimi quadrati, quella che sbaglia di meno nell’insieme.
modello <- lm(mpg ~ wt, data = mtcars)
# coef() mostra i due numeri della retta: l’intercetta e la pendenza.
coef(modello)
# R quadro dice quale parte delle differenze di consumo è spiegata dal peso: 1 sarebbe tutto.
round(summary(modello)$r.squared, 3)
```
```uscita
(Intercept)          wt 
  37.285126   -5.344472 
[1] 0.753
```

## Previsione con un intervallo {#previsione}
L’intervallo di previsione tiene conto anche della variabilità fra una singola automobile e l’altra.

```esempio
# Prevede il consumo di un’automobile che pesa 3000 libbre, con due intervalli diversi.

# Calcola la retta del consumo secondo il peso.
modello <- lm(mpg ~ wt, data = mtcars)
# predict() dà la previsione, fit, e i limiti entro cui dovrebbe stare una singola automobile.
round(predict(modello, data.frame(wt = 3), interval = "prediction"), 1)
# Con confidence i limiti riguardano la media di tutte le automobili di quel peso: sono più stretti.
round(predict(modello, data.frame(wt = 3), interval = "confidence"), 1)
```
```uscita
   fit  lwr  upr
1 21.3 14.9 27.6
   fit  lwr  upr
1 21.3 20.1 22.4
```

## Più variabili {#multipla}
Ogni coefficiente descrive l’effetto di una variabile a parità delle altre.

```esempio
# Spiega il consumo con due informazioni insieme: il peso e i cavalli.

# Nella formula il segno + aggiunge una seconda variabile, hp.
modello <- lm(mpg ~ wt + hp, data = mtcars)
# Mostra i coefficienti: Estimate è l’effetto stimato, Std. Error la sua incertezza, l’ultima colonna il valore p.
round(summary(modello)$coefficients, 4)
```
```uscita
            Estimate Std. Error t value Pr(>|t|)
(Intercept)  37.2273     1.5988 23.2847   0.0000
wt           -3.8778     0.6327 -6.1287   0.0000
hp           -0.0318     0.0090 -3.5187   0.0015
```

## Confronto fra due medie {#t-test}
Il test di Welch non richiede che i due gruppi abbiano la stessa variabilità.

```esempio
# Confronta due farmaci: quante ore di sonno in più danno in media, e se la differenza può essere un caso.
# sleep è una tabella già presente in R.

# t.test() confronta le medie dei due gruppi della colonna group.
prova <- t.test(extra ~ group, data = sleep)
# Prende il valore p: la probabilità di una differenza così grande se i farmaci fossero uguali.
round(prova$p.value, 4)
# Prende l’intervallo di confidenza della differenza. Contiene lo zero: la differenza non è dimostrata.
round(prova$conf.int, 2)
```
```uscita
[1] 0.0794
[1] -3.37  0.21
attr(,"conf.level")
[1] 0.95
```

## Dati appaiati {#appaiati}
Le stesse dieci persone hanno provato entrambi i farmaci: si analizzano le differenze.

```esempio
# Ripete il confronto fra i due farmaci tenendo conto che li hanno provati le stesse persone.

# with() permette di scrivere i nomi delle colonne da soli; paired = TRUE confronta ogni persona con sé stessa.
prova <- with(sleep, t.test(extra[group == 1], extra[group == 2], paired = TRUE))
# Il valore p ora è molto più piccolo: le differenze fra una persona e l’altra non disturbano più.
round(prova$p.value, 4)
```
```uscita
[1] 0.0028
```

## Tabelle e chi quadrato {#chi}
La verifica confronta i conteggi osservati con quelli attesi se le due variabili fossero indipendenti.

```esempio
# Verifica se due metodi di studio portano a risultati diversi, contando promossi e bocciati.

# Crea la tabella dei conteggi: 30 e 10 nella prima colonna, 20 e 40 nella seconda.
tabella <- matrix(c(30, 10, 20, 40), nrow = 2,
                  # dimnames dà un nome alle righe e alle colonne.
                  dimnames = list(c("metodo A", "metodo B"), c("superato", "non superato")))
# Mostra la tabella.
tabella
# chisq.test() confronta i conteggi con quelli che si avrebbero se il metodo non contasse.
prova <- chisq.test(tabella)
# Mostra quei conteggi attesi.
prova$expected
# Mostra il valore p con tre cifre: è molto piccolo, quindi il metodo conta.
signif(prova$p.value, 3)
```
```uscita
         superato non superato
metodo A       30           20
metodo B       10           40
         superato non superato
metodo A       20           30
metodo B       20           30
[1] 0.000105
```

## Analisi della varianza {#anova}
Confronta più gruppi in una sola verifica; `TukeyHSD` indica quali coppie differiscono.

```esempio
# Confronta il peso di tre gruppi di piante, uno di controllo e due trattati.
# PlantGrowth è una tabella già presente in R.

# aov() fa l’analisi della varianza: chiede se almeno un gruppo ha una media diversa.
analisi <- aov(weight ~ group, data = PlantGrowth)
# La tabella mostra la risposta: Pr(>F) è il valore p.
summary(analisi)
# TukeyHSD() confronta i gruppi a due a due: diff è la differenza, lwr e upr i limiti, p adj il valore p corretto.
round(TukeyHSD(analisi)$group, 3)
```
```uscita
            Df Sum Sq Mean Sq F value Pr(>F)  
group        2  3.766  1.8832   4.846 0.0159 *
Residuals   27 10.492  0.3886                 
---
Signif. codes:  0 ‘***’ 0.001 ‘**’ 0.01 ‘*’ 0.05 ‘.’ 0.1 ‘ ’ 1
            diff    lwr   upr p adj
trt1-ctrl -0.371 -1.062 0.320 0.391
trt2-ctrl  0.494 -0.197 1.185 0.198
trt2-trt1  0.865  0.174 1.556 0.012
```

## Regressione logistica {#logistica}
La risposta è sì o no: il modello stima una probabilità.

```esempio
# Stima la probabilità che un’automobile abbia il cambio manuale conoscendo il suo peso.
# La colonna am vale 1 per il cambio manuale e 0 per quello automatico.

# glm() con family = binomial adatta una curva che resta fra 0 e 1.
modello <- glm(am ~ wt, data = mtcars, family = binomial)
# Prepara tre pesi da provare, in migliaia di libbre.
pesi <- data.frame(wt = c(2, 3, 4))
# predict() con type = "response" dà le probabilità: più l’automobile pesa, meno è probabile il cambio manuale.
round(predict(modello, pesi, type = "response"), 3)
```
```uscita
    1     2     3 
0.982 0.492 0.017 
```

## Bootstrap {#bootstrap}
Ricampionando i dati con ripetizione si stima l’incertezza della mediana, per cui non c’è una formula semplice.

```esempio
# Misura l’incertezza di una mediana ricalcolandola su migliaia di campioni estratti dagli stessi dati.

# Fissa i numeri casuali, così il risultato si ripete uguale.
set.seed(1)
# Crea il vettore dei tempi misurati.
tempi <- c(12.1, 11.8, 12.4, 13.0, 11.9, 12.6, 15.2, 12.2)
# sample() con replace = TRUE estrae otto valori rimettendo ogni volta quello estratto; replicate ripete 5000 volte.
mediane <- replicate(5000, median(sample(tempi, replace = TRUE)))
# Mostra la mediana dei dati veri.
median(tempi)
# Mostra i limiti che contengono il 95 per cento delle mediane ottenute.
quantile(mediane, c(0.025, 0.975))
```
```uscita
[1] 12.3
 2.5% 97.5% 
11.95 13.00 
```

## Potenza di un test {#potenza}
Quante persone per gruppo servono per accorgersi di una differenza di mezza deviazione standard quattro volte su cinque.

```esempio
# Calcola quante persone servono in un esperimento per accorgersi di una differenza.

# delta è la differenza cercata, sd la variabilità, power la probabilità di scoprirla, sig.level il rischio di un falso allarme.
ricerca <- power.t.test(delta = 0.5, sd = 1, power = 0.8, sig.level = 0.05)
# ceiling() arrotonda all’intero superiore: è il numero di persone per ciascun gruppo.
ceiling(ricerca$n)
```
```uscita
[1] 64
```

## Componenti principali {#pca}
Quattro misure dei fiori riassunte in due nuove variabili; la quota di varianza dice quanto si conserva.

```esempio
# Riassume quattro misure dei fiori in poche nuove variabili, chiamate componenti.

# prcomp() calcola le componenti; scale. = TRUE dà a tutte le misure lo stesso peso.
componenti <- prcomp(iris[, 1:4], scale. = TRUE)
# Mostra quanta parte delle differenze conserva ogni componente, da sola e sommata alle precedenti.
round(summary(componenti)$importance[2:3, ], 3)
```
```uscita
                        PC1   PC2   PC3   PC4
Proportion of Variance 0.73 0.229 0.037 0.005
Cumulative Proportion  0.73 0.958 0.995 1.000
```

## Raggruppare senza etichette {#kmeans}
`kmeans` divide i fiori in tre gruppi senza conoscere le specie; la tabella mostra quanto coincidono.

```esempio
# Divide 150 fiori in tre gruppi guardando soltanto le misure dei petali, senza conoscere la specie.

# Fissa i numeri casuali, perché i gruppi partono da posizioni scelte a caso.
set.seed(1)
# kmeans() cerca tre gruppi; nstart = 20 prova venti partenze e tiene la migliore.
gruppi <- kmeans(iris[, 3:4], centers = 3, nstart = 20)
# Mostra quanti fiori ci sono in ogni gruppo.
sort(gruppi$size)
# Conta quanti fiori di specie setosa sono finiti nello stesso gruppo: tutti e 50.
max(table(gruppi$cluster, iris$Species)[, "setosa"])
```
```uscita
[1] 48 50 52
[1] 50
```
