# Scrivere le lezioni

Ogni lezione è un file Markdown nella cartella del linguaggio. Per aggiungerne una basta creare il file, inserirlo in `indice.json` e controllarlo con `python3 tools/check.py --browser`: la verifica esegue ogni esempio, confronta l’uscita con quella scritta nel testo, prova la soluzione di ogni esercizio e controlla che le risposte sbagliate vengano respinte.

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

Un esempio con `vista=nome` si apre anche al rallentatore, con la vista indicata: `perche`, `istruzioni`, `bit`, `cache`, `sistema` o `lavoro`.

## Le lezioni comuni

La cartella `calcolatore` contiene il percorso «Come funziona un calcolatore», uguale per tutti i laboratori, R compreso. Un file solo serve ai cinque linguaggi: ciò che riguarda soltanto alcuni di essi sta fra una riga `:::python cpp` e una riga `:::`. Il testo fuori da queste parti compare sempre.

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

Nella verifica `@PROGRAMMA@` indica il file dello studente e `@MODULO@` il suo nome senza estensione. In C++ il file dello studente è già incluso e la sua `main` riceve un altro nome, quindi il blocco contiene soltanto gli `#include` che gli servono e una nuova `main`. In Java il blocco contiene la classe pubblica `Verifica`.

Nell’assembly una prova può chiamare una funzione e controllare i registri: `prova chiama=quadrato rdi=5 atteso-rax=25`.
