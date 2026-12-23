---
titolo: Modelli e verifiche
obiettivo: Regressione, test, intervalli di confidenza e simulazioni.
---

## Regressione lineare {#regressione}
I coefficienti sono l’intercetta e la variazione del consumo per ogni migliaio di libbre in più.

```esempio
modello <- lm(mpg ~ wt, data = mtcars)
coef(modello)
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
modello <- lm(mpg ~ wt, data = mtcars)
round(predict(modello, data.frame(wt = 3), interval = "prediction"), 1)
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
modello <- lm(mpg ~ wt + hp, data = mtcars)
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
prova <- t.test(extra ~ group, data = sleep)
round(prova$p.value, 4)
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
prova <- with(sleep, t.test(extra[group == 1], extra[group == 2], paired = TRUE))
round(prova$p.value, 4)
```
```uscita
[1] 0.0028
```

## Tabelle e chi quadrato {#chi}
La verifica confronta i conteggi osservati con quelli attesi se le due variabili fossero indipendenti.

```esempio
tabella <- matrix(c(30, 10, 20, 40), nrow = 2,
                  dimnames = list(c("metodo A", "metodo B"), c("superato", "non superato")))
tabella
prova <- chisq.test(tabella)
prova$expected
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
analisi <- aov(weight ~ group, data = PlantGrowth)
summary(analisi)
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
modello <- glm(am ~ wt, data = mtcars, family = binomial)
pesi <- data.frame(wt = c(2, 3, 4))
round(predict(modello, pesi, type = "response"), 3)
```
```uscita
    1     2     3 
0.982 0.492 0.017 
```

## Bootstrap {#bootstrap}
Ricampionando i dati con ripetizione si stima l’incertezza della mediana, per cui non c’è una formula semplice.

```esempio
set.seed(1)
tempi <- c(12.1, 11.8, 12.4, 13.0, 11.9, 12.6, 15.2, 12.2)
mediane <- replicate(5000, median(sample(tempi, replace = TRUE)))
median(tempi)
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
ricerca <- power.t.test(delta = 0.5, sd = 1, power = 0.8, sig.level = 0.05)
ceiling(ricerca$n)
```
```uscita
[1] 64
```

## Componenti principali {#pca}
Quattro misure dei fiori riassunte in due nuove variabili; la quota di varianza dice quanto si conserva.

```esempio
componenti <- prcomp(iris[, 1:4], scale. = TRUE)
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
set.seed(1)
gruppi <- kmeans(iris[, 3:4], centers = 3, nstart = 20)
sort(gruppi$size)
max(table(gruppi$cluster, iris$Species)[, "setosa"])
```
```uscita
[1] 48 50 52
[1] 50
```
