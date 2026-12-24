// The short scripts offered beside the editor.
import { it } from '../common/i18n.mjs';

export const EXAMPLES = {
  [it`Vettori, filtri e tabelle`]: it`# Da seguire con «Al rallentatore»
voti <- c(24, 30, 27, 19)
voti + 1
voti + c(0, 2)
alti <- voti[voti >= 24]
copia <- voti
copia[1] <- 18
media <- function(v) {
  sum(v) / length(v)
}
media(alti)
esami <- data.frame(nome = c("Ada", "Ugo", "Lia", "Teo"), voto = voti)
esami$promosso <- esami$voto >= 20
esami[esami$promosso, ]
`,
  [it`Statistica descrittiva`]: it`# Statistica descrittiva
set.seed(42)
x <- rnorm(100, mean = 20, sd = 4)
summary(x)
sd(x)
hist(x, col = "steelblue", main = "Distribuzione di x", xlab = "x")
`,
  [it`Regressione lineare`]: it`# Regressione lineare
modello <- lm(mpg ~ wt, data = mtcars)
summary(modello)
plot(mtcars$wt, mtcars$mpg, pch = 19, col = "steelblue")
abline(modello, col = "firebrick", lwd = 2)
`,
  [it`Importazione CSV`]: it`# Prima importa campione.csv dal tablet
dati <- read.csv("campione.csv")
head(dati)
summary(dati)
`,
  ggplot2: it`# Pacchetto aggiuntivo (richiede Internet)
install.packages("ggplot2")
library(ggplot2)
ggplot(mtcars, aes(wt, mpg)) +
  geom_point() + geom_smooth(method = "lm") + theme_minimal()
`,
  'Excel / readxl': it`# Prima importa il file campione.xlsx
install.packages("readxl")
library(readxl)
dati <- read_excel("campione.xlsx")
head(dati)
summary(dati)
`,
};
