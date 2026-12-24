# 4.2.0 · Stato delle verifiche

Verifica del 23 dicembre 2026.

## Che cosa cambia

L’esecuzione al rallentatore esce dal processore e mostra tutto il calcolatore, per qualunque programma e in ogni linguaggio.

- **Scheda madre.** Il disegno si accende a ogni passaggio secondo ciò che il programma fa: quali blocchi escono dalle cache, quale chiamata di sistema raggiunge il disco, la grafica o la tastiera, quanto dura il viaggio. Nell’assembly ogni tratto comincia con la fase a cui appartiene. Su uno schermo piccolo l’inquadratura segue il dato.
- **Due calcolatori.** Quello da tavolo accompagna R, Python, C++, Java e assembly x86. I programmi in assembly ARM hanno un calcolatore su una sola scheda, con nuclei e grafica nello stesso chip.
- **Dentro i componenti.** Nucleo, RAM, disco, schermo, tastiera, alimentazione: ogni vista prende dal passaggio ciò che attraversa quel componente. La RAM ricava canale, banco, riga e colonna dall’indirizzo e ricorda le righe aperte.
- **Tempi e accensione.** Una torre per ogni durata, con un piano ogni volta che il tempo si moltiplica per dieci; sette tappe dal pulsante al programma.
- **Viste in ordine.** Sedici viste in sei livelli, dal testo alla macchina: Programma, Processore, Memoria, Sistema, Dispositivi, Calcolatore. Un quadratino segnala i livelli in cui il passaggio fa succedere qualcosa. La scheda che le contiene si chiama **Passo passo** in tutti i laboratori; prima era Variabili, Memoria o Processore.
- **Animazioni.** Più lente e più regolari, in tutti i laboratori. Una scena dura quanto serve per leggere la sua frase; una vista con più movimenti rallenta il passaggio. Ciò che si muove sta su un piano separato dal disegno, così il telefono ridisegna soltanto quello; oggetti, righe e frecce compaiono, si spostano e svaniscono gradualmente; il testo occupa sempre lo stesso spazio e ciò che sta sotto non salta.
- **Lezioni.** Cinque nuove in «Come funziona un calcolatore»: scheda madre, RAM, disco, schermo, corrente e calore. Le lezioni del percorso sono ventuno.

Il calcolatore disegnato è un modello: tempi tipici, cache in miniatura, indirizzi presi in ordine. La pagina lo dice, e dice che il browser non può leggere i componenti di chi guarda.

## Verifiche automatiche

| Verifica | Esito e perimetro |
|---|---|
| JavaScript | 263 test Node superati. I nuovi controllano il percorso di ogni passaggio, che ogni tratto usi parti e strade disegnate in entrambi i calcolatori, la scomposizione degli indirizzi, le righe aperte, la scala dei tempi, i caratteri a punti. |
| Confronto con l’esecuzione ordinaria | `tests/execution.py`: Python 284 programmi e 19.079 passaggi; C++ 223 programmi e 21.034; Java 216 programmi e 20.088; R 223 programmi e 7.120; assembly x86 149 programmi e 18.133; assembly ARM 150 programmi e 15.617. Stesso esito e stesso testo con e senza osservazione. A ogni passaggio esaminato si aprono le viste consuete e la scheda madre; le altre otto parti del calcolatore a turno. |
| Visita alle nuove viste | Nei due assembly: scheda madre, tocco su un componente, RAM, schermo, tempi, accensione, livelli che restano fermi; su un telefono l’inquadratura che segue il dato e la vista intera. |
| Lezioni ed esempi | `tests/lessons.py`: 815 programmi eseguiti in Python, C++, Java e nei due assembly, 82 soluzioni e 192 risposte da respingere. Gli esempi di R sono in `tests/execution.py`. |
| Programmi scritti da altri | Quattrocento programmi pubblici, cento per ciascuno fra Python, R, C++ e Java (`tests/corpus.py`): 258 si eseguono e 256 vengono seguiti con tutte le viste. Gli altri due sono un programma che misura tempi e uno fatto soltanto di commenti e testi. Ripetuta su metà dei programmi dopo l’ultima modifica alle animazioni, la prova dà lo stesso esito. |
| Fluidità | Su un processore rallentato quattro volte, con uno schermo da telefono: disegno dell’assembly da 20 a 59 immagini al secondo, vista Cache da 20 a 59, disegno di Python da 28 a 59; la scheda madre da 9 a 58 rispetto alla sua prima versione. Misura eseguita fuori dal repository. |
| Accessibilità | axe-core su tutte le sedici viste, in Python e in assembly ARM, da computer e da telefono, nei due temi: nessuna violazione. Prova eseguita fuori dal repository. |
| Chromium, motori reali | Le quindici suite di `python3 tools/check.py --browser` superate. Dopo gli ultimi due ritocchi alla scheda madre sono state ripetute le visite ai due assembly e a Python e, dopo il primo, tutti i programmi in assembly. |
| Integrità | SHA-256 di tutti i file e SRI delle risorse locali rigenerati e verificati. I file di `vendor/` sono invariati. |

## Limiti noti

- **Modello.** In R, Python e Java gli indirizzi non sono visibili: quelli della RAM vengono dal modello usato nella vista Cache. Disco, schermo e tastiera mostrano il percorso tipico: il laboratorio non sa se un file sia già in memoria, e lo dice.
- **Un passaggio, tre dispositivi.** Se una riga chiede più servizi, la scheda madre mostra gli ultimi tre; la vista **Sistema operativo** li elenca tutti.
- Restano gli altri limiti descritti nella [4.1.0](REPORT-4.1.0.md).

## Non verificati

- Telefoni e tablet reali, Safari di Apple, Firefox, lettori di schermo.

Il protocollo per le prove manuali è in [COLLAUDO.md](COLLAUDO.md). Risultati storici: [4.1.0](REPORT-4.1.0.md), [4.0.0](REPORT-4.0.0.md), [3.8.1](REPORT-3.8.1.md), [3.8.0](REPORT-3.8.0.md), [3.7.0](REPORT-3.7.0.md), [3.6.0](REPORT-3.6.0.md), [3.5.0](REPORT-3.5.0.md), [3.4.0](REPORT-3.4.0.md), [3.3.0](REPORT-3.3.0.md), [3.2.0](REPORT-3.2.0.md), [3.1.0](REPORT-3.1.0.md), [3.0.0](REPORT-3.0.0.md), [2.3.3](REPORT-2.3.3.md), [2.3.0](REPORT-2.3.0.md), [2.2.0](REPORT-2.2.0.md), [2.1.0](REPORT-2.1.0.md), [2.0.2](REPORT-2.0.2.md), [2.0.1](REPORT-2.0.1.md).
