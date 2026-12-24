---
titolo: Simulare un calcolatore
obiettivo: Cache, memoria virtuale, turni fra i programmi, compressione: le parti di un computer ricostruite in Python.
---

## Una memoria cache {#cache}
La stessa somma, percorsa in due ordini diversi, trova i dati pronti in un caso e quasi mai nell’altro.

```esempio
# Simula una piccola memoria cache e conta quante volte il dato cercato è già presente.
# Confronta due modi di leggere la stessa tabella: per righe e per colonne.

# La cache contiene 8 linee, ciascuna di 4 numeri consecutivi.
LINEE, PER_LINEA = 8, 4
# La tabella ha 16 righe e 16 colonne, disposte in memoria una riga dopo l’altra.
LATO = 16

# Riceve gli indirizzi richiesti, nell’ordine, e restituisce la percentuale trovata in cache.
def trovati(indirizzi):
    # Per ogni linea ricorda quale blocco di memoria contiene; None significa vuota.
    cache = [None] * LINEE
    # Quante volte il dato era già presente.
    successi = 0
    # Esamina le richieste nell’ordine.
    for indirizzo in indirizzi:
        # Quattro indirizzi vicini appartengono allo stesso blocco.
        blocco = indirizzo // PER_LINEA
        # Ogni blocco può stare in una sola linea, scelta con il resto della divisione.
        linea = blocco % LINEE
        # La linea contiene proprio il blocco cercato?
        if cache[linea] == blocco:
            # Il dato è già vicino al processore.
            successi += 1
        else:
            # Il dato arriva dalla memoria, insieme ai tre vicini, e sostituisce il blocco precedente.
            cache[linea] = blocco
    # Trasforma il conto in percentuale.
    return 100 * successi / len(indirizzi)

# L’indirizzo di una casella è riga × lato + colonna.
per_righe = [r * LATO + c for r in range(LATO) for c in range(LATO)]
# Gli stessi indirizzi, ma scendendo lungo le colonne.
per_colonne = [r * LATO + c for c in range(LATO) for r in range(LATO)]
# La somma sarebbe identica, il tempo no.
print(f"Per righe:   {trovati(per_righe):.0f}% già in cache")
# Lo stesso calcolo nell’altro ordine: ogni passo cade in un blocco diverso.
print(f"Per colonne: {trovati(per_colonne):.0f}% già in cache")
```
```uscita
Per righe:   75% già in cache
Per colonne: 0% già in cache
```

## La memoria virtuale {#pagine}
Ogni programma usa indirizzi propri; il sistema operativo li traduce, una pagina alla volta.

```esempio
# Simula la traduzione degli indirizzi con una memoria di sole tre pagine.
# Quando la memoria è piena, esce la pagina non usata da più tempo.

# OrderedDict è un dizionario di cui si può cambiare l’ordine: qui dalla meno alla più usata di recente.
from collections import OrderedDict

# Una pagina contiene 4096 byte; la memoria ha tre spazi, detti frame.
PAGINA, FRAME = 4096, 3
# A ogni pagina presente corrisponde il suo frame.
tabella = OrderedDict()
# Conta le pagine che non erano in memoria.
mancanze = 0

# Traduce un indirizzo del programma in un indirizzo della memoria vera.
def traduci(virtuale):
    # Permette di aggiornare il contatore esterno.
    global mancanze
    # divmod() dà insieme il numero della pagina e la posizione dentro la pagina.
    pagina, scarto = divmod(virtuale, PAGINA)
    # La pagina è già in memoria?
    if pagina in tabella:
        # Non serve altro lavoro.
        nota = "presente"
    else:
        # La pagina non c’è: il processore si ferma e chiama il sistema operativo.
        mancanze += 1
        # Ci sono meno di tre pagine: resta posto.
        if len(tabella) < FRAME:
            # C’è ancora un frame libero.
            frame, nota = len(tabella), "caricata"
        else:
            # Toglie la prima dell’ordine, cioè quella non usata da più tempo, e ne riusa il frame.
            uscita, frame = tabella.popitem(last=False)
            # Ricorda quale pagina è uscita.
            nota = f"caricata al posto della pagina {uscita}"
        # Registra in quale frame si trova la pagina.
        tabella[pagina] = frame
    # La pagina appena usata passa in fondo all’ordine.
    tabella.move_to_end(pagina)
    # La posizione dentro la pagina resta la stessa: cambia soltanto la parte alta dell’indirizzo.
    print(f"{virtuale:6} = pagina {pagina} + {scarto:4} -> {tabella[pagina] * PAGINA + scarto:6}  {nota}")

# Gli indirizzi chiesti da un programma.
for indirizzo in [100, 4200, 300, 8192, 12300, 4100, 120]:
    # Traduce ogni indirizzo e ne scrive il percorso.
    traduci(indirizzo)
# Il totale delle pagine mancanti.
print("Pagine mancanti:", mancanze)
```
```uscita
   100 = pagina 0 +  100 ->    100  caricata
  4200 = pagina 1 +  104 ->   4200  caricata
   300 = pagina 0 +  300 ->    300  presente
  8192 = pagina 2 +    0 ->   8192  caricata
 12300 = pagina 3 +   12 ->   4108  caricata al posto della pagina 1
  4100 = pagina 1 +    4 ->      4  caricata al posto della pagina 0
   120 = pagina 0 +  120 ->   8312  caricata al posto della pagina 2
Pagine mancanti: 6
```

## Turni fra i programmi {#turni}
Un solo processore e tre programmi: il sistema operativo li fa avanzare un po’ per volta.

```esempio
# Simula il sistema operativo che divide il processore fra tre programmi.
# Ogni programma riceve un tempo fisso, poi torna in fondo alla fila: il metodo si chiama round robin.

# deque è una fila da cui si toglie in fretta il primo elemento.
from collections import deque

# Il tempo massimo di un turno e il tempo che serve per passare da un programma all’altro.
TURNO, CAMBIO = 3, 1
# Il lavoro che resta a ogni programma, in millisecondi.
restano = {"browser": 7, "musica": 2, "calcolo": 5}
# La fila dei programmi pronti.
pronti = deque(restano)
# Il tempo trascorso, il disegno dei turni, i momenti in cui ogni programma finisce.
ora, storia, fine = 0, "", {}

# Continua finché qualcuno è pronto.
while pronti:
    # Prende il primo della fila.
    programma = pronti.popleft()
    # Lavora per un turno intero, o meno se finisce prima.
    durata = min(TURNO, restano[programma])
    # Disegna un segno per ogni millisecondo: l’iniziale del programma.
    storia += programma[0] * durata
    # Il tempo avanza.
    ora += durata
    # Il lavoro rimasto diminuisce.
    restano[programma] -= durata
    # Zero vale falso: si entra se resta del lavoro.
    if restano[programma]:
        # Non ha finito: torna in fondo.
        pronti.append(programma)
    else:
        # Ricorda quando ha finito.
        fine[programma] = ora
    # Il cambio di programma costa tempo, in cui nessuno avanza.
    if pronti:
        # Disegna il cambio con un punto.
        storia += "·" * CAMBIO
        # Anche il cambio consuma tempo.
        ora += CAMBIO

# Mostra i turni.
print(storia)
# Esamina i programmi nell’ordine in cui sono finiti.
for programma, quando in fine.items():
    # Scrive il momento della fine.
    print(f"{programma:8} finisce a {quando} ms")
# La parte di tempo spesa nei cambi.
print(f"Tempo speso nei cambi: {100 * storia.count('·') / ora:.0f}%")
```
```uscita
bbb·mm·ccc·bbb·cc·b
musica   finisce a 6 ms
calcolo  finisce a 17 ms
browser  finisce a 19 ms
Tempo speso nei cambi: 26%
```

## Un assemblatore {#assemblatore}
Dalle parole ai numeri: la traduzione che precede l’esecuzione di un programma in assembly.

```esempio
# Traduce un programma in assembly per un processore inventato, poi lo esegue.
# L’assemblatore legge il testo due volte: prima trova le etichette, poi scrive i numeri.

# Il codice numerico di ogni istruzione.
CODICI = {"carica": 1, "aggiungi": 2, "togli": 3, "salta_se_non_zero": 4, "scrivi": 5, "ferma": 0}

# Somma i numeri da 4 a 1: a è il totale, b il contatore.
sorgente = """
    carica a 0
    carica b 4
ciclo:
    aggiungi a b
    togli b 1
    salta_se_non_zero b ciclo
    scrivi a 0
    ferma 0 0
"""

# Prima lettura: ogni istruzione occupa tre numeri, un’etichetta non ne occupa.
etichette, istruzioni = {}, []
# Esamina il testo una riga alla volta.
for riga in sorgente.split("\n"):
    # Divide la riga in parole.
    parole = riga.split()
    # Salta le righe vuote.
    if not parole:
        # Passa alla riga seguente.
        continue
    # Una parola che finisce con i due punti è un’etichetta.
    if parole[0].endswith(":"):
        # L’etichetta è il nome della posizione in cui comincia l’istruzione seguente.
        etichette[parole[0][:-1]] = 3 * len(istruzioni)
    else:
        # Conserva l’istruzione per la seconda lettura.
        istruzioni.append(parole)

# Un operando diventa un numero: 100 per il registro a, 101 per b, la posizione per un’etichetta.
def numero(testo):
    # Prima controlla se è un numero, poi se è un registro, infine se è un’etichetta.
    return {"a": 100, "b": 101}.get(testo, etichette.get(testo)) if not testo.isdigit() else int(testo)

# Seconda lettura: scrive il codice macchina.
codice = [n for nome, x, y in istruzioni for n in (CODICI[nome], numero(x), numero(y))]
# Mostra le posizioni trovate.
print("Etichette:", etichette)
# Mostra il programma come lo vede il processore.
print("Codice macchina:", codice)

# Ora il processore: legge tre numeri, li interpreta, passa ai tre seguenti.
registri, contatore = {100: 0, 101: 0}, 0
# Continua fino all’istruzione che ferma la macchina.
while codice[contatore] != CODICI["ferma"]:
    # Prende i tre numeri dell’istruzione.
    operazione, x, y = codice[contatore:contatore + 3]
    # Si prepara a quella seguente.
    contatore += 3
    # Se y indica un registro ne prende il contenuto, altrimenti è già il valore.
    valore = registri.get(y, y)
    # Confronta il codice con quelli conosciuti.
    if operazione == CODICI["carica"]:
        # Mette il valore nel registro.
        registri[x] = valore
    # L’addizione.
    elif operazione == CODICI["aggiungi"]:
        # Aggiunge il valore al registro.
        registri[x] += valore
    # La sottrazione.
    elif operazione == CODICI["togli"]:
        # Toglie il valore dal registro.
        registri[x] -= valore
    # Il salto cambia il contatore: la prossima istruzione sarà quella dell’etichetta.
    elif operazione == CODICI["salta_se_non_zero"] and registri[x] != 0:
        # Mette nel contatore la posizione dell’etichetta.
        contatore = y
    # L’uscita sullo schermo.
    elif operazione == CODICI["scrivi"]:
        # Mostra il contenuto del registro.
        print("Il programma scrive", registri[x])
```
```uscita
Etichette: {'ciclo': 6}
Codice macchina: [1, 100, 0, 1, 101, 4, 2, 100, 101, 3, 101, 1, 4, 101, 6, 5, 100, 0, 0, 0, 0]
Il programma scrive 10
```

## Comprimere un testo {#huffman}
Codici corti per le lettere frequenti, lunghi per quelle rare: l’idea alla base dei file compressi.

```esempio
# Comprime un testo con il metodo di Huffman e verifica che si possa ricostruire senza perdite.

# heapq mantiene una coda da cui si estrae sempre l’elemento più piccolo.
import heapq
# Counter conta quante volte compare ogni elemento.
from collections import Counter

# Il testo da comprimere.
testo = "la mamma ama la marmellata"
# Conta quante volte compare ogni carattere.
frequenze = Counter(testo)
# Ogni elemento della coda: frequenza, numero d’ordine per i pareggi, codici dei caratteri riuniti.
coda = [(quante, i, {carattere: ""}) for i, (carattere, quante) in enumerate(frequenze.items())]
# heapify() dispone la lista in modo che il più piccolo stia sempre davanti.
heapq.heapify(coda)
# Il numero d’ordine per i prossimi gruppi.
ordine = len(coda)
# Unisce sempre i due gruppi meno frequenti finché ne resta uno solo.
while len(coda) > 1:
    # Estrae il gruppo meno frequente…
    prima, _, sinistra = heapq.heappop(coda)
    # … e il secondo.
    seconda, _, destra = heapq.heappop(coda)
    # A ogni unione i codici si allungano di una cifra: 0 per un gruppo, 1 per l’altro.
    uniti = {c: "0" + k for c, k in sinistra.items()} | {c: "1" + k for c, k in destra.items()}
    # Il nuovo gruppo ha per frequenza la somma delle due.
    heapq.heappush(coda, (prima + seconda, ordine, uniti))
    # Il prossimo gruppo avrà un numero diverso.
    ordine += 1
# Nell’ultimo gruppo rimasto ci sono tutti i codici.
codici = coda[0][2]

# I caratteri frequenti hanno codici più corti.
for carattere, quante in frequenze.most_common():
    # Scrive il carattere, quante volte compare e il suo codice.
    print(repr(carattere), quante, codici[carattere])

# Codifica il testo e confronta le dimensioni: senza compressione ogni carattere usa 8 bit.
bit = "".join(codici[c] for c in testo)
# Confronta i bit prima e dopo.
print(f"Da {8 * len(testo)} a {len(bit)} bit, più la tabella dei codici")

# Ricostruisce il testo: nessun codice è l’inizio di un altro, quindi non servono separatori.
al_contrario = {k: c for c, k in codici.items()}
# Il testo ricostruito e i bit letti ma non ancora riconosciuti.
ricostruito, pezzo = "", ""
# Legge un bit alla volta.
for b in bit:
    # Lo aggiunge al pezzo.
    pezzo += b
    # Appena il pezzo coincide con un codice, il carattere è riconosciuto.
    if pezzo in al_contrario:
        # Aggiunge il carattere riconosciuto.
        ricostruito += al_contrario[pezzo]
        # Ricomincia con un pezzo vuoto.
        pezzo = ""
# Il confronto finale dice True se niente è andato perso.
print("Uguale all’originale:", ricostruito == testo)
```
```uscita
'a' 9 11
'm' 6 01
'l' 4 101
' ' 4 00
'r' 1 10010
'e' 1 10011
't' 1 1000
Da 208 a 64 bit, più la tabella dei codici
Uguale all’originale: True
```

## Correggere un errore di trasmissione {#hamming}
Tre bit di controllo bastano per trovare quale di sette è arrivato sbagliato.

```esempio
# Il codice di Hamming: aggiunge tre bit a quattro bit di dati e permette di correggere un errore.
# Memorie e reti usano metodi di questa famiglia.

# Prepara i sette bit. Le posizioni vanno da 1 a 7: la 1, la 2 e la 4 sono di controllo.
def codifica(dati):
    # Mette i dati nelle posizioni 3, 5, 6 e 7; la posizione 0 resta inutilizzata.
    bit = [0, 0, 0, dati[0], 0, dati[1], dati[2], dati[3]]
    # Calcola i tre bit di controllo, uno alla volta.
    for controllo in (1, 2, 4):
        # Ogni controllo rende pari il numero di 1 nelle posizioni che gli spettano:
        # quelle il cui numero, scritto in binario, contiene la sua cifra. & confronta i bit.
        bit[controllo] = sum(bit[p] for p in range(1, 8) if p & controllo) % 2
    # Toglie la posizione 0, che non si usa.
    return bit[1:]

# Trova e corregge l’errore.
def correggi(ricevuti):
    # Aggiunge una posizione 0, così i numeri coincidono con quelli del metodo.
    bit = [0] + ricevuti
    # Rifà i tre controlli: la somma di quelli falliti è proprio la posizione sbagliata.
    posizione = sum(controllo for controllo in (1, 2, 4)
                    if sum(bit[p] for p in range(1, 8) if p & controllo) % 2)
    # Zero significa che tutto torna.
    if posizione:
        # Un bit sbagliato si corregge invertendolo.
        bit[posizione] = 1 - bit[posizione]
    # Restituisce la posizione dell’errore e i quattro bit di dati.
    return posizione, [bit[3], bit[5], bit[6], bit[7]]

# I quattro bit da spedire.
dati = [1, 0, 1, 1]
# Aggiunge i bit di controllo.
spediti = codifica(dati)
# Mostra i sette bit.
print("Dati", dati, "-> spediti", spediti)
# Simula un disturbo che cambia un bit alla volta, in ogni posizione.
for guasto in range(1, 8):
    # Ne fa una copia, per non rovinare l’originale.
    ricevuti = spediti.copy()
    # Inverte il bit guasto: 1 meno 0 fa 1, 1 meno 1 fa 0.
    ricevuti[guasto - 1] = 1 - ricevuti[guasto - 1]
    # Chiede la correzione.
    posizione, corretti = correggi(ricevuti)
    # Confronta i dati corretti con quelli di partenza.
    print("Ricevuti", ricevuti, "errore in posizione", posizione, "dati corretti:", corretti == dati)
```
```uscita
Dati [1, 0, 1, 1] -> spediti [0, 1, 1, 0, 0, 1, 1]
Ricevuti [1, 1, 1, 0, 0, 1, 1] errore in posizione 1 dati corretti: True
Ricevuti [0, 0, 1, 0, 0, 1, 1] errore in posizione 2 dati corretti: True
Ricevuti [0, 1, 0, 0, 0, 1, 1] errore in posizione 3 dati corretti: True
Ricevuti [0, 1, 1, 1, 0, 1, 1] errore in posizione 4 dati corretti: True
Ricevuti [0, 1, 1, 0, 1, 1, 1] errore in posizione 5 dati corretti: True
Ricevuti [0, 1, 1, 0, 0, 0, 1] errore in posizione 6 dati corretti: True
Ricevuti [0, 1, 1, 0, 0, 1, 0] errore in posizione 7 dati corretti: True
```
