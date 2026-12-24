# Scrivere le lezioni

Ogni lezione è un file Markdown nella cartella del linguaggio. Per aggiungerne una basta creare il file, inserirlo in `indice.json` e controllarlo con `python3 tools/check.py --browser`: la verifica esegue ogni esempio, confronta l’uscita con quella scritta nel testo, prova la soluzione di ogni esercizio e controlla che le risposte sbagliate vengano respinte.

## In due lingue

Ogni lezione e ogni raccolta di esempi ha una copia in inglese con lo stesso nome di file, in `site/content/en/lessons/` e `site/content/en/examples/`. Le due copie hanno gli stessi blocchi nello stesso ordine; i nomi dei blocchi e degli attributi restano in italiano. Nella copia inglese si traducono testo, commenti, nomi del programma, stringhe e uscita. I nomi degli esercizi, come `{#fattoriale}`, non cambiano: il laboratorio li usa per ricordare le risposte già date.

`tests/unit/i18n.test.mjs` confronta la struttura delle due copie e cerca testo italiano rimasto in quella inglese; la verifica nel browser esegue i programmi di entrambe.

## Intestazione

```
---
titolo: Prendere decisioni
obiettivo: Scegliere fra più casi con if, elif ed else.
---
```

## Testo

Sono ammessi titoli, grassetto, corsivo, elenchi, tabelle, citazioni, codice e formule fra `$`. Collegamenti, immagini e HTML restano testo.

I blocchi delimitati da tre accenti gravi hanno un nome che ne indica il ruolo:

| Blocco | Effetto |
|---|---|
| `esempio` | programma completo, con il pulsante che lo apre nell’editor |
| `esempio errore="testo"` | programma che deve interrompersi con un messaggio che contiene il testo indicato |
| `esempio avviso` | programma corretto per il quale il compilatore dà un avviso |
| `ingresso` | valori da scrivere durante l’esempio che precede |
| `uscita` | testo che l’esempio deve produrre |
| `registri` | in assembly, valori dei registri alla fine dell’esempio, uno per riga: `rax = 12` |
| `file nome=dati.txt` | file accanto agli esempi |
| senza nome | codice soltanto da leggere |

Un esempio con `vista=nome` si apre anche al rallentatore, con la vista indicata: `perche` o `lavoro` per il programma, `istruzioni`, `bit` o `nucleo` per il processore, `cache` o `ram` per la memoria, `sistema` per il sistema operativo, `disco`, `schermo` o `tastiera` per i dispositivi, `scheda`, `corrente`, `tempi` o `accensione` per il calcolatore.

## Le lezioni comuni

Le cartelle `calcolatore` («Come funziona un calcolatore») e `sicurezza` («Codice sicuro») contengono i percorsi uguali per tutti i laboratori, R compreso. Un file solo serve ai sei linguaggi: ciò che riguarda soltanto alcuni di essi sta fra una riga `:::python cpp` e una riga `:::`. Il testo fuori da queste parti compare sempre.

```
:::python r
Quando si esegue uno script il processo è l’interprete.
:::
```

Ogni lezione comune contiene almeno un esempio per ciascun linguaggio; il controllo automatico lo verifica.

## Esercizi

Un esercizio comincia con `## Esercizio: Titolo {#nome}`. Il nome contiene lettere minuscole, cifre e trattini bassi. Dopo il testo seguono i blocchi:

| Blocco | Effetto |
|---|---|
| `inizio` | codice da cui parte lo studente |
| `soluzione` | programma corretto, mostrato su richiesta |
| `sbagliata` | programma che la verifica deve respingere; serve soltanto al controllo |
| `prova ingresso="3\n"` | esegue il programma; il contenuto del blocco è l’uscita attesa |
| `verifica uscita="..."` | esegue il contenuto del blocco, un secondo programma che usa quello dello studente |
| `suggerimento` | aiuto mostrato su richiesta, uno alla volta |
| `regola vieta="\bsum\("` | respinge il programma se il codice contiene l’espressione; il contenuto è il messaggio |
| `regola richiede="\bwhile\b"` | respinge il programma se l’espressione manca |

Nella verifica `@PROGRAMMA@` indica il file dello studente e `@MODULO@` il suo nome senza estensione. In C++ il file dello studente è già incluso e la sua `main` riceve un altro nome, quindi il blocco contiene soltanto gli `#include` che gli servono e una nuova `main`. In Java il blocco contiene la classe pubblica `Verifica`, che nella copia inglese si chiama `Check`.

Nell’assembly una prova può chiamare una funzione e controllare i registri: `prova chiama=quadrato rdi=5 atteso-rax=25` per x86, `prova chiama=quadrato x0=5 atteso-x0=25` per ARM.

Le lezioni di «Codice sicuro» mostrano l’errore, il suo effetto nel laboratorio e la correzione. Non contengono programmi utilizzabili per attaccare un sistema.

# Aggiungere esempi

Le raccolte stanno in `site/content/it/examples/`, una cartella per linguaggio e un file per tema, con la stessa intestazione delle lezioni. Il disegno accanto al tema è la voce `simbolo` di `indice.json`. Ogni esempio ha un titolo con un nome, una frase, il programma e ciò che produce:

````
## Somma dei primi cento numeri {#somma-cento}

Il ciclo aggiunge un numero alla volta.

```esempio
print(sum(range(1, 101)))
```
```uscita
5050
```
````

Ogni programma comincia con un commento che dice che cosa fa, seguito da una riga vuota; poi ogni istruzione ha sopra di sé un commento che la spiega a chi non conosce il linguaggio. Restano senza commento le righe che chiudono soltanto un blocco e quelle che proseguono l’istruzione precedente. `tests/unit/notes.test.mjs` lo controlla, anche in tutte le lezioni. Nella pagina i commenti diventano testo accanto al codice; nell’editor si adattano alla larghezza dello schermo.

Valgono gli stessi blocchi delle lezioni (`ingresso`, `registri`, `file nome=…`, `esempio errore="…"`). Dopo ogni modifica `node tools/example_index.mjs` riscrive gli indici usati dalla ricerca e conserva i disegni scelti; il controllo automatico esegue ogni esempio e ne confronta l’uscita.
