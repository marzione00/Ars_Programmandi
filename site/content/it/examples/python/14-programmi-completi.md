---
titolo: Programmi completi
obiettivo: Programmi più lunghi, dal problema al risultato: conti, giochi, archivi.
---

## Dividere le spese di una vacanza {#spese}
Chi ha pagato troppo riceve, chi ha pagato poco versa: quali scambi bastano?

```esempio
# Quattro amici hanno pagato somme diverse durante una vacanza.
# Il programma calcola quanto spetta a ciascuno e trova pochi passaggi di denaro che pareggiano i conti.

# Ogni riga dice chi ha pagato, che cosa e quanto. Le somme sono in centesimi, così i conti sono esatti.
pagamenti = [
    ("Ada", "treni", 18400),
    ("Alan", "albergo", 42000),
    ("Grace", "cene", 15600),
    ("Ada", "museo", 4800),
]
# Tutti i partecipanti, anche chi non ha pagato nulla.
amici = ["Ada", "Alan", "Grace", "Linus"]

# Somma tutti gli importi: il trattino basso indica le parti che qui non servono.
totale = sum(importo for _, _, importo in pagamenti)
# La quota di ciascuno.
quota = totale // len(amici)
# Scrive in euro, con due decimali.
print(f"Spesa totale {totale / 100:.2f} euro, a testa {quota / 100:.2f}")

# Il saldo parte da meno la quota: tutti devono la propria parte.
saldo = {nome: -quota for nome in amici}
# Ogni pagamento già fatto aumenta il saldo di chi lo ha fatto.
for nome, _, importo in pagamenti:
    # Aggiunge l’importo al saldo di chi ha pagato.
    saldo[nome] += importo
# Un saldo positivo indica quanto si riceve, uno negativo quanto si versa.
for nome, valore in saldo.items():
    # +8.2f scrive sempre il segno, su otto caratteri e con due decimali.
    print(f"  {nome:6} {valore / 100:+8.2f}")

# Continua finché qualcuno deve ancora versare.
while min(saldo.values()) < 0:
    # Chi deve di più versa a chi deve ricevere di più.
    debitore = min(saldo, key=saldo.get)
    # Chi deve ricevere la somma più alta.
    creditore = max(saldo, key=saldo.get)
    # Passa la somma più piccola fra il debito e il credito.
    somma = min(-saldo[debitore], saldo[creditore])
    # Aggiorna i due saldi: almeno uno arriva a zero.
    saldo[debitore] += somma
    # Chi riceve avanza di meno.
    saldo[creditore] -= somma
    # Scrive lo scambio da fare.
    print(f"{debitore} versa {somma / 100:.2f} a {creditore}")
```
```uscita
Spesa totale 808.00 euro, a testa 202.00
  Ada      +30.00
  Alan    +218.00
  Grace    -46.00
  Linus   -202.00
Linus versa 202.00 a Alan
Grace versa 30.00 a Ada
Grace versa 16.00 a Alan
```

## Il gioco del tris contro il computer {#tris}
Il computer esamina tutte le partite possibili e sceglie una mossa che non perde mai.

```esempio
# Una partita di tris: X è la persona, O è il computer.
# Il computer prova ogni mossa fino alla fine della partita e tiene la migliore: il metodo si chiama minimax.

# Le otto linee vincenti: tre righe, tre colonne, due diagonali. Le caselle sono numerate da 0 a 8.
LINEE = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]

# Dice chi ha vinto, oppure None se nessuno ha ancora una linea.
def vincitore(griglia):
    # Esamina una linea alla volta: a, b, c sono le sue caselle.
    for a, b, c in LINEE:
        # Tre segni uguali e non vuoti formano una linea.
        if griglia[a] != " " and griglia[a] == griglia[b] == griglia[c]:
            # Restituisce il segno vincente.
            return griglia[a]
    # Nessuna linea completa.
    return None

# Il valore di una posizione per il computer: 1 se vince, −1 se perde, 0 se pareggia.
def valore(griglia, turno):
    # Una partita già decisa ha un valore noto.
    chi = vincitore(griglia)
    # None vale falso: si entra soltanto se c’è un vincitore.
    if chi:
        # Vale 1 se ha vinto il computer, −1 se ha vinto la persona.
        return 1 if chi == "O" else -1
    # Senza caselle libere è un pareggio.
    if " " not in griglia:
        # Un pareggio vale zero.
        return 0
    # Prova ogni casella libera e raccoglie i valori ottenuti.
    esiti = [valore(griglia[:i] + turno + griglia[i + 1:], "X" if turno == "O" else "O")
             for i in range(9) if griglia[i] == " "]
    # Il computer sceglie il massimo; suppone che la persona scelga il minimo.
    return max(esiti) if turno == "O" else min(esiti)

# Disegna la griglia, tre caselle per riga.
def disegna(griglia):
    # Una riga vuota separa un disegno dal precedente.
    print()
    # Le righe cominciano alle posizioni 0, 3 e 6.
    for riga in range(0, 9, 3):
        # join() unisce tre caselle con una barra in mezzo.
        print(" | ".join(griglia[riga:riga + 3]))

# La griglia è un testo di nove spazi; tocca alla persona.
griglia, turno = " " * 9, "X"
# Si gioca finché nessuno vince e restano caselle libere.
while not vincitore(griglia) and " " in griglia:
    # Tocca alla persona.
    if turno == "X":
        # Legge il numero della casella, da 1 a 9.
        casella = int(input("Casella (1-9): ")) - 1
        # Una casella fuori dalla griglia o occupata non vale: continue torna all’inizio del ciclo.
        if casella not in range(9) or griglia[casella] != " ":
            # Spiega perché la mossa non è accettata.
            print("Casella non valida")
            # Ritorna al controllo del while, con lo stesso turno.
            continue
    else:
        # Fra le caselle libere sceglie quella con il valore più alto.
        libere = [i for i in range(9) if griglia[i] == " "]
        # max() prova ogni casella libera e tiene quella che porta al valore più alto.
        casella = max(libere, key=lambda i: valore(griglia[:i] + "O" + griglia[i + 1:], "X"))
        # Le caselle si mostrano da 1 a 9.
        print("Il computer sceglie", casella + 1)
    # Scrive il segno nella casella e passa il turno.
    griglia = griglia[:casella] + turno + griglia[casella + 1:]
    # Dopo O tocca a X, e viceversa.
    turno = "O" if turno == "X" else "X"
    # Mostra la griglia aggiornata.
    disegna(griglia)
# or sceglie il secondo testo quando non c’è un vincitore.
print("Vince:", vincitore(griglia) or "nessuno")
```
```ingresso
1
1
9
8
3
4
```
```uscita
Casella (1-9): 
X |   |  
  |   |  
  |   |  
Il computer sceglie 5

X |   |  
  | O |  
  |   |  
Casella (1-9): Casella non valida
Casella (1-9): 
X |   |  
  | O |  
  |   | X
Il computer sceglie 2

X | O |  
  | O |  
  |   | X
Casella (1-9): 
X | O |  
  | O |  
  | X | X
Il computer sceglie 7

X | O |  
  | O |  
O | X | X
Casella (1-9): 
X | O | X
  | O |  
O | X | X
Il computer sceglie 6

X | O | X
  | O | O
O | X | X
Casella (1-9): 
X | O | X
X | O | O
O | X | X
Vince: nessuno
```

## Un piccolo magazzino {#magazzino}
Dati in un file, controlli sulle operazioni, un elenco di ciò che va riordinato.

```file nome="scorte.csv"
articolo,quantita,minimo,prezzo
vite,240,100,0.05
dado,80,100,0.03
staffa,12,20,1.80
mensola,9,5,14.90
```

```esempio
# Gestisce le scorte di un magazzino: le legge da un file, registra i movimenti, prepara l’ordine.

# csv legge le tabelle scritte come testo; dataclass costruisce classi fatte soprattutto di dati.
import csv
# Prende dalla libreria soltanto dataclass.
from dataclasses import dataclass

# Il decoratore crea da solo il modo di costruire un Articolo con questi quattro valori.
@dataclass
# Il nome della classe.
class Articolo:
    # Il nome e il tipo di ogni valore.
    nome: str
    # I pezzi presenti.
    quantita: int
    # La quantità sotto cui bisogna riordinare.
    minimo: int
    # Il prezzo di un pezzo.
    prezzo: float

    # Toglie dei pezzi, ma soltanto se ci sono.
    def preleva(self, pezzi):
        # Una richiesta impossibile diventa un errore, che chi chiama dovrà gestire.
        if pezzi > self.quantita:
            # raise interrompe la funzione e segnala l’errore con un messaggio.
            raise ValueError(f"{self.nome}: chiesti {pezzi}, presenti {self.quantita}")
        # Aggiorna la quantità.
        self.quantita -= pezzi

# Apre il file; with lo chiude alla fine, anche in caso di errore.
with open("scorte.csv", encoding="utf-8") as file:
    # DictReader dà un dizionario per riga; int e float trasformano i testi in numeri.
    magazzino = {r["articolo"]: Articolo(r["articolo"], int(r["quantita"]), int(r["minimo"]), float(r["prezzo"]))
                 # Ripete la costruzione per ogni riga del file.
                 for r in csv.DictReader(file)}

# I prelievi della giornata.
for nome, pezzi in [("vite", 180), ("staffa", 15), ("mensola", 2)]:
    # Prova a prelevare; se non è possibile scrive il motivo e continua con il prossimo.
    try:
        # Chiama la funzione dell’articolo con quel nome.
        magazzino[nome].preleva(pezzi)
        # Si arriva qui soltanto se il prelievo è riuscito.
        print(f"Prelevati {pezzi} pezzi di {nome}")
    # Raccoglie l’errore segnalato da preleva.
    except ValueError as errore:
        # Scrive il messaggio contenuto nell’errore.
        print("Rifiutato:", errore)

# Tiene gli articoli scesi sotto il minimo.
da_ordinare = [a for a in magazzino.values() if a.quantita < a.minimo]
# \n manda a capo prima del testo.
print("\nDa ordinare:")
# Per ciascuno chiede quanto basta a tornare al doppio del minimo.
for a in da_ordinare:
    # Il doppio del minimo, meno ciò che c’è già.
    pezzi = 2 * a.minimo - a.quantita
    # I due punti nelle graffe scelgono la larghezza e i decimali.
    print(f"  {a.nome:8}{pezzi:5} pezzi{pezzi * a.prezzo:9.2f} euro")
# La spesa complessiva dell’ordine.
print(f"Totale {sum((2 * a.minimo - a.quantita) * a.prezzo for a in da_ordinare):.2f} euro")
```
```uscita
Prelevati 180 pezzi di vite
Rifiutato: staffa: chiesti 15, presenti 12
Prelevati 2 pezzi di mensola

Da ordinare:
  vite      140 pezzi     7.00 euro
  dado      120 pezzi     3.60 euro
  staffa     28 pezzi    50.40 euro
Totale 61.00 euro
```

## Risolvere un sudoku {#sudoku}
Provare, controllare, tornare indietro: la ricerca con ripensamento.

```esempio
# Risolve un sudoku. Nella prima casella vuota prova un numero ammesso, poi risolve il resto;
# se più avanti si blocca, torna indietro e prova il numero seguente.

# Ogni testo è una riga; il punto indica una casella vuota.
schema = """
53..7....
6..195...
.98....6.
8...6...3
4..8.3..1
7...2...6
.6....28.
...419..5
....8..79
""".split()
# Trasforma ogni riga in una lista di numeri: 0 significa vuoto.
griglia = [[0 if c == "." else int(c) for c in riga] for riga in schema]

# I numeri che si possono scrivere in una casella.
def ammessi(r, c):
    # L’angolo in alto a sinistra del riquadro di tre per tre.
    r0, c0 = r - r % 3, c - c % 3
    # Raccoglie ciò che è già presente nella riga, nella colonna e nel riquadro.
    presenti = set(griglia[r]) | {griglia[i][c] for i in range(9)}
    # Aggiunge i numeri del riquadro.
    presenti |= {griglia[i][j] for i in range(r0, r0 + 3) for j in range(c0, c0 + 3)}
    # I numeri da 1 a 9 che mancano.
    return [n for n in range(1, 10) if n not in presenti]

# Conta quante volte viene scritto un numero.
prove = 0

# Restituisce True quando lo schema è completo.
def risolvi():
    # global permette di modificare il contatore creato fuori dalla funzione.
    global prove
    # Cerca la prima casella vuota.
    for r in range(9):
        # In ogni riga esamina le nove colonne.
        for c in range(9):
            # Zero significa casella vuota.
            if griglia[r][c] == 0:
                # Prova uno per uno i numeri ammessi.
                for n in ammessi(r, c):
                    # Scrive il numero di prova.
                    griglia[r][c] = n
                    # Lo conta.
                    prove += 1
                    # Se il resto si risolve, il numero era giusto.
                    if risolvi():
                        # Avvisa chi ha chiamato che la soluzione è completa.
                        return True
                # Nessun numero va bene: svuota la casella e avvisa chi ha chiamato.
                griglia[r][c] = 0
                # Il numero scritto in precedenza era sbagliato: si torna indietro.
                return False
    # Non ci sono caselle vuote: finito.
    return True

# Avvia la ricerca.
risolvi()
# Scrive le righe della soluzione.
for riga in griglia:
    # L’asterisco passa a print gli elementi uno per uno, separati da spazi.
    print(*riga)
# Scrive quante prove sono servite.
print("Numeri scritti durante la ricerca:", prove)
```
```uscita
5 3 4 6 7 8 9 1 2
6 7 2 1 9 5 3 4 8
1 9 8 3 4 2 5 6 7
8 5 9 7 6 1 4 2 3
4 2 6 8 5 3 7 9 1
7 1 3 9 2 4 8 5 6
9 6 1 5 3 7 2 8 4
2 8 7 4 1 9 6 3 5
3 4 5 2 8 6 1 7 9
Numeri scritti durante la ricerca: 4208
```

## Un calcolatore di espressioni {#espressioni}
Come fa un programma a capire che 2 + 3 * 4 vale 14? In due passi: dividere il testo, poi seguirne la struttura.

```esempio
# Calcola espressioni aritmetiche scritte come testo, rispettando parentesi e precedenze.
# È il lavoro che ogni linguaggio svolge quando legge un programma.

# re cerca parti di testo che seguono uno schema.
import re

# Primo passo: divide il testo in numeri e segni.
def dividi(testo):
    # Un numero con eventuali decimali, oppure uno dei segni ammessi.
    return re.findall(r"\d+(?:\.\d+)?|[-+*/()]", testo)

# Secondo passo: ogni funzione legge una parte dell’espressione e ne restituisce il valore.
def calcola(testo):
    # I pezzi ancora da leggere.
    pezzi = dividi(testo)

    # Il pezzo seguente, senza toglierlo; None se sono finiti.
    def prossimo():
        # pezzi vale falso quando la lista è vuota.
        return pezzi[0] if pezzi else None

    # Una somma è fatta di prodotti separati da + e −.
    def somma():
        # Il primo prodotto.
        valore = prodotto()
        # Finché trova + o − legge un altro prodotto e lo unisce.
        while prossimo() in ("+", "-"):
            # pop(0) toglie e restituisce il primo pezzo.
            segno = pezzi.pop(0)
            # Aggiunge o toglie, secondo il segno.
            valore = valore + prodotto() if segno == "+" else valore - prodotto()
        # Il valore dell’intera somma.
        return valore

    # Un prodotto è fatto di valori separati da * e /: viene letto prima, quindi ha la precedenza.
    def prodotto():
        # Il primo elemento.
        valore = elemento()
        # Finché trova * o / legge un altro elemento.
        while prossimo() in ("*", "/"):
            # Toglie il segno dalla lista.
            segno = pezzi.pop(0)
            # Moltiplica o divide.
            valore = valore * elemento() if segno == "*" else valore / elemento()
        # Il valore dell’intero prodotto.
        return valore

    # Un elemento è un numero, un segno meno seguito da un elemento, o un’espressione fra parentesi.
    def elemento():
        # Se i pezzi sono finiti, all’espressione manca qualcosa.
        if not pezzi:
            # Segnala l’errore.
            raise ValueError("espressione incompleta")
        # Prende il pezzo seguente.
        pezzo = pezzi.pop(0)
        # Un meno davanti a un valore ne cambia il segno.
        if pezzo == "-":
            # Legge l’elemento e lo restituisce cambiato di segno.
            return -elemento()
        # Dentro la parentesi ricomincia dalla somma.
        if pezzo == "(":
            # Calcola ciò che sta fra le parentesi.
            valore = somma()
            # La parentesi va chiusa.
            if not pezzi or pezzi.pop(0) != ")":
                # Segnala la parentesi mancante.
                raise ValueError("manca una parentesi")
            # Il valore fra parentesi si usa come un numero.
            return valore
        # Tutto il resto deve essere un numero: float segnala un errore se non lo è.
        return float(pezzo)

    # Legge l’intera espressione.
    risultato = somma()
    # Se avanza qualcosa, il testo non era un’espressione corretta.
    if pezzi:
        # Segnala il primo pezzo rimasto.
        raise ValueError(f"segno inatteso: {pezzi[0]}")
    # Tutto è stato letto: restituisce il risultato.
    return risultato

# Prova alcune espressioni, l’ultima sbagliata.
for testo in ["2 + 3 * 4", "(2 + 3) * 4", "-7 / (1 + 1)", "10 - 2 - 3", "2 * (3 + 1"]:
    try:
        # Scrive l’espressione e il suo valore.
        print(testo, "=", calcola(testo))
    # Raccoglie gli errori segnalati durante la lettura.
    except ValueError as errore:
        # Scrive che cosa non va.
        print(testo, "->", errore)
```
```uscita
2 + 3 * 4 = 14.0
(2 + 3) * 4 = 20.0
-7 / (1 + 1) = -3.5
10 - 2 - 3 = 5.0
2 * (3 + 1 -> manca una parentesi
```

## La fila al supermercato {#fila}
Una fila unica o una fila per cassa? Una simulazione dà la risposta con i numeri.

```esempio
# Confronta due modi di organizzare tre casse: una fila unica oppure una fila per ogni cassa.
# Le stesse persone arrivano negli stessi momenti: cambia soltanto la regola.

# random produce numeri casuali, statistics calcola medie e simili.
import random
# Il secondo modulo, per le medie.
import statistics

# Con lo stesso seme i numeri casuali sono sempre gli stessi.
random.seed(4)
# Il numero delle casse aperte.
casse = 3
# Prepara cento persone: il minuto di arrivo e i minuti che servono alla cassa.
persone, ora = [], 0
# Ripete cento volte; il trattino basso è un nome per un valore che non serve.
for _ in range(100):
    # Fra un arrivo e l’altro passa in media un minuto.
    ora += random.expovariate(1)
    # Alla cassa servono in media due minuti e mezzo.
    persone.append((ora, random.expovariate(1 / 2.5)))

# Simula la giornata. scegli decide a quale cassa va una persona.
def simula(scegli):
    # Il minuto in cui ogni cassa sarà libera.
    libera = [0] * casse
    # Qui si raccolgono i minuti di attesa.
    attese = []
    # Esamina le persone nell’ordine di arrivo.
    for arrivo, durata in persone:
        # Applica la regola ricevuta.
        cassa = scegli(libera)
        # Si comincia quando ci sono sia la persona sia la cassa.
        inizio = max(arrivo, libera[cassa])
        # L’attesa è il tempo fra l’arrivo e l’inizio.
        attese.append(inizio - arrivo)
        # La cassa resta occupata fino alla fine.
        libera[cassa] = inizio + durata
    # Restituisce tutte le attese.
    return attese

# Fila unica: si va alla prima cassa che si libera.
unica = simula(lambda libera: libera.index(min(libera)))
# File separate: si sceglie una cassa a caso e si resta lì.
separate = simula(lambda libera: random.randrange(casse))
# Riassume i due risultati.
for nome, attese in [("fila unica", unica), ("file separate", separate)]:
    # :5.1f scrive un numero su cinque caratteri con un decimale.
    print(f"{nome:14} media {statistics.mean(attese):5.1f}  massima {max(attese):5.1f}  "
          f"oltre 5 minuti {sum(a > 5 for a in attese):3}")
```
```uscita
fila unica     media   0.6  massima   4.7  oltre 5 minuti   0
file separate  media   2.4  massima  15.1  oltre 5 minuti  17
```

## Che cosa racconta un registro {#registro-web}
Le righe scritte da un sito, lette da un programma: chi insiste troppo si riconosce dai numeri.

```file nome="accessi.log"
10:01:12 192.0.2.10 GET /home 200
10:01:15 198.51.100.7 POST /accesso 401
10:01:16 198.51.100.7 POST /accesso 401
10:01:18 192.0.2.10 GET /corsi 200
10:01:19 198.51.100.7 POST /accesso 401
10:01:21 203.0.113.5 GET /home 200
10:01:22 198.51.100.7 POST /accesso 401
riga illeggibile
10:01:40 203.0.113.5 POST /accesso 401
10:01:52 203.0.113.5 POST /accesso 200
10:02:03 192.0.2.10 GET /vecchia 404
```

```esempio
# Legge il registro degli accessi di un sito e segnala gli indirizzi che sbagliano password troppe volte.
# È uno dei controlli con cui un amministratore riconosce chi prova a indovinare le credenziali.

# Counter conta, defaultdict crea da solo il valore iniziale di una chiave nuova, re riconosce uno schema.
import re
# Le due raccolte che servono per contare e raggruppare.
from collections import Counter, defaultdict

# Lo schema di una riga: ora, indirizzo, metodo, pagina, codice. Ogni parte fra parentesi ha un nome.
SCHEMA = re.compile(r"(?P<ora>[\d:]{8}) (?P<ip>[\d.]+) (?P<metodo>[A-Z]+) (?P<pagina>\S+) (?P<codice>\d{3})")

# I codici di risposta, gli accessi falliti per indirizzo e le righe non riconosciute.
codici, falliti, scartate = Counter(), defaultdict(list), 0
# Apre il file; with lo chiuderà.
with open("accessi.log", encoding="utf-8") as registro:
    # Il file si percorre una riga alla volta, quindi può essere molto lungo.
    for riga in registro:
        # fullmatch() richiede che l’intera riga rispetti lo schema; strip() toglie l’a capo.
        trovata = SCHEMA.fullmatch(riga.strip())
        # Una riga rovinata si conta e si salta: un dato in arrivo non è mai garantito.
        if not trovata:
            # Aggiunge uno alle righe scartate.
            scartate += 1
            # Passa alla riga seguente.
            continue
        # Conta il codice di risposta.
        codici[trovata["codice"]] += 1
        # 401 significa: credenziali rifiutate.
        if trovata["pagina"] == "/accesso" and trovata["codice"] == "401":
            # Conserva l’ora del tentativo sotto il suo indirizzo.
            falliti[trovata["ip"]].append(trovata["ora"])

# Il quadro generale.
print("Risposte:", dict(codici), "- righe scartate:", scartate)
# Decide la soglia oltre la quale un indirizzo merita attenzione.
SOGLIA = 3
# Esamina un indirizzo alla volta.
for ip, orari in falliti.items():
    # Un solo errore può essere una distrazione; molti in pochi secondi no.
    giudizio = "da controllare" if len(orari) >= SOGLIA else "nella norma"
    # Scrive il resoconto; [0] è il primo orario, [-1] l’ultimo.
    print(f"{ip}  accessi falliti: {len(orari)}, dalle {orari[0]} alle {orari[-1]}, {giudizio}")
```
```uscita
Risposte: {'200': 4, '401': 5, '404': 1} - righe scartate: 1
198.51.100.7  accessi falliti: 4, dalle 10:01:15 alle 10:01:22, da controllare
203.0.113.5  accessi falliti: 1, dalle 10:01:40 alle 10:01:40, nella norma
```

## Un’agenda che si interroga a parole {#agenda}
Un programma con dei comandi: legge, capisce, esegue, e non si ferma davanti a un errore.

```esempio
# Un’agenda con quattro comandi: aggiungi, elenco, fatto, fine.
# Mostra come si costruisce un programma che dialoga: un ciclo, un comando, una funzione per comando.

# date rappresenta un giorno del calendario.
from datetime import date

# Ogni impegno è un dizionario; la lista li contiene tutti.
impegni = []

# Aggiunge un impegno: la prima parola è la data, il resto è il testo.
def aggiungi(resto):
    # partition() divide al primo spazio in tre parti: prima, spazio, dopo.
    giorno, _, testo = resto.partition(" ")
    # fromisoformat() accetta soltanto date vere, scritte come 2027-01-15.
    impegni.append({"giorno": date.fromisoformat(giorno), "testo": testo, "fatto": False})
    # Tiene l’elenco in ordine di data.
    impegni.sort(key=lambda i: i["giorno"])
    # Conferma.
    print("Aggiunto")

# Mostra gli impegni con il loro numero, a partire da 1.
def elenco(_):
    # Un titolo per l’elenco.
    print("Impegni:")
    # enumerate() conta partendo da 1.
    for numero, i in enumerate(impegni, 1):
        # Una casella piena per ciò che è già fatto.
        print(f"{numero}. [{'x' if i['fatto'] else ' '}] {i['giorno']:%d/%m} {i['testo']}")

# Segna come fatto l’impegno con quel numero.
def fatto(resto):
    # Trasforma il testo in numero; se non lo è, int() segnala un errore.
    numero = int(resto)
    # In Python la posizione −1 è l’ultima: senza questo controllo lo zero segnerebbe l’impegno sbagliato.
    if numero < 1:
        # Segnala un numero che non esiste.
        raise IndexError
    # Le liste partono da 0, l’elenco mostrato da 1: per questo si toglie uno.
    impegni[numero - 1]["fatto"] = True
    # Conferma.
    print("Segnato")

# Un dizionario collega ogni parola alla funzione che la esegue.
comandi = {"aggiungi": aggiungi, "elenco": elenco, "fatto": fatto}
# Un ciclo senza fine: ne uscirà il comando fine.
while True:
    # Divide ciò che è stato scritto in comando e resto.
    comando, _, resto = input("> ").strip().partition(" ")
    # Il comando che chiude il programma.
    if comando == "fine":
        # Esce dal ciclo.
        break
    # Un comando inesistente, una data impossibile o un numero sbagliato producono un messaggio, non una chiusura.
    try:
        # Cerca la funzione nel dizionario e la chiama con il resto della riga.
        comandi[comando](resto)
    # KeyError: nel dizionario non c’è un comando con quel nome.
    except KeyError:
        # Ricorda quali comandi esistono.
        print("Comandi:", ", ".join(comandi), "o fine")
    # ValueError: data o numero scritti male. IndexError: numero che non c’è nell’elenco.
    except (ValueError, IndexError):
        # Ripete ciò che non è stato capito.
        print("Non ho capito:", resto)
# Alla fine conta ciò che resta.
print("Ancora da fare:", sum(not i["fatto"] for i in impegni))
```
```ingresso
aggiungi 2027-02-10 consegna relazione
aggiungi 2027-01-15 esame di fisica
aggiungi 2027-02-30 giorno che non esiste
stampa
elenco
fatto 1
fatto 9
elenco
fine
```
```uscita
> Aggiunto
> Aggiunto
> Non ho capito: 2027-02-30 giorno che non esiste
> Comandi: aggiungi, elenco, fatto o fine
> Impegni:
1. [ ] 15/01 esame di fisica
2. [ ] 10/02 consegna relazione
> Segnato
> Non ho capito: 9
> Impegni:
1. [x] 15/01 esame di fisica
2. [ ] 10/02 consegna relazione
> Ancora da fare: 1
```

## Un labirinto generato e risolto {#labirinto}
Due algoritmi che lavorano insieme: uno scava i corridoi, l’altro trova l’uscita.

```esempio
# Costruisce un labirinto casuale e trova la strada dall’ingresso all’uscita.

# deque è una coda veloce da entrambe le parti.
import random
# Prende deque dal modulo collections.
from collections import deque

# Con lo stesso seme si ottiene sempre lo stesso labirinto.
random.seed(11)
# Misure dispari, così fra due corridoi resta sempre un muro.
RIGHE, COLONNE = 11, 31
# Si parte da un blocco pieno: # è un muro.
pianta = [["#"] * COLONNE for _ in range(RIGHE)]

# Scava partendo da una cella: la pila ricorda la strada fatta.
pila = [(1, 1)]
# Scava la prima cella.
pianta[1][1] = " "
# Continua finché c’è una cella da cui ripartire.
while pila:
    # La cella in cima alla pila.
    r, c = pila[-1]
    # Le celle a due passi di distanza che sono ancora piene.
    vicine = [(r + a, c + b) for a, b in ((-2, 0), (2, 0), (0, -2), (0, 2))
              if 0 < r + a < RIGHE and 0 < c + b < COLONNE and pianta[r + a][c + b] == "#"]
    # C’è almeno una direzione in cui scavare.
    if vicine:
        # Ne sceglie una a caso, apre il muro in mezzo e vi si sposta.
        r2, c2 = random.choice(vicine)
        # Apre insieme il muro di mezzo e la cella nuova.
        pianta[(r + r2) // 2][(c + c2) // 2] = pianta[r2][c2] = " "
        # Vi si sposta mettendola in cima alla pila.
        pila.append((r2, c2))
    else:
        # Vicolo cieco: torna alla cella precedente.
        pila.pop()

# Ora cerca la strada: esplora prima le celle vicine, poi quelle più lontane.
partenza, arrivo = (1, 1), (RIGHE - 2, COLONNE - 2)
# Per ogni cella raggiunta ricorda da dove si è arrivati.
viene_da, coda = {partenza: None}, deque([partenza])
# Continua finché ci sono celle da esplorare.
while coda:
    # Prende la cella che aspetta da più tempo.
    r, c = coda.popleft()
    # Prova le quattro direzioni.
    for cella in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
        # Aggiunge soltanto corridoi mai visti.
        if pianta[cella[0]][cella[1]] == " " and cella not in viene_da:
            # Ricorda da dove si è arrivati.
            viene_da[cella] = (r, c)
            # La esplorerà più tardi.
            coda.append(cella)

# Risale dall’arrivo alla partenza e segna la strada con dei punti.
cella, passi = arrivo, 0
# La partenza non viene da nessuna cella: con None il ciclo finisce.
while cella:
    # Segna la cella con un punto.
    pianta[cella[0]][cella[1]] = "."
    # Passa alla cella precedente e conta un passo.
    cella, passi = viene_da[cella], passi + 1
# Disegna il risultato.
for riga in pianta:
    # Unisce i caratteri di una riga e li scrive.
    print("".join(riga))
# Scrive la lunghezza della strada.
print("Celle percorse:", passi)
```
```uscita
###############################
#.......#  .....#.............#
#######.# #.###.#.###########.#
#     #.# #...#.#.#...#     #.#
##### #.### #.#.#.#.#.### # #.#
#   # #...# #.#.#...#...# # #.#
# # # ###.###.#.# #####.# ###.#
# #     #.....#.# #...#.# #...#
# #############.###.#.#.# #.###
#              .....#...#  ...#
###############################
Celle percorse: 93
```

## Un linguaggio inventato {#linguaggio}
Un interprete legge le istruzioni una alla volta e le esegue: è ciò che fa Python con il tuo programma.

```esempio
# Un interprete per un linguaggio minuscolo, con cinque istruzioni.
# Mostra che cosa fa un interprete: legge una riga, capisce l’istruzione, aggiorna la memoria, passa alla riga dopo.

# Il programma da eseguire, scritto nel linguaggio inventato: calcola il fattoriale di 5.
programma = """
metti n 5
metti f 1
moltiplica f n
somma n -1
salta_se n 2
scrivi f
""".strip().splitlines()

# La memoria: a ogni nome corrisponde un numero.
memoria = {}
# Il numero della riga da eseguire, come il contatore di programma di un processore.
riga = 0
# Conta le istruzioni svolte.
eseguite = 0

# Un operando può essere un numero oppure il nome di una variabile.
def valore(testo):
    # lstrip toglie il segno meno prima di controllare se restano soltanto cifre.
    return int(testo) if testo.lstrip("-").isdigit() else memoria[testo]

# Ripete finché ci sono righe.
while riga < len(programma):
    # Divide la riga in parole: la prima è l’istruzione, le altre gli operandi.
    istruzione, *operandi = programma[riga].split()
    # Passa subito alla riga seguente; un salto potrà cambiare questo numero.
    riga += 1
    # Conta questa istruzione.
    eseguite += 1
    # match confronta l’istruzione con i casi previsti.
    match istruzione:
        # Dà un valore a un nome.
        case "metti":
            # Il primo operando è il nome, il secondo il valore.
            memoria[operandi[0]] = valore(operandi[1])
        # Aggiunge un valore.
        case "somma":
            # += aggiunge al valore che c’è.
            memoria[operandi[0]] += valore(operandi[1])
        # Moltiplica per un valore.
        case "moltiplica":
            # *= moltiplica il valore che c’è.
            memoria[operandi[0]] *= valore(operandi[1])
        # Torna alla riga indicata se il valore è maggiore di zero: così nasce un ciclo.
        case "salta_se":
            # Controlla la condizione.
            if valore(operandi[0]) > 0:
                # Cambia la prossima riga da eseguire.
                riga = int(operandi[1])
        # Mostra un valore.
        case "scrivi":
            # Mostra il valore richiesto.
            print("Il programma scrive", valore(operandi[0]))
        # Qualunque altra parola è un errore.
        case _:
            # Ferma l’interprete e dice in quale riga si trova l’errore.
            raise SyntaxError(f"riga {riga}: istruzione sconosciuta {istruzione}")

# Per il ciclo, le istruzioni eseguite sono più delle righe scritte.
print("Righe del programma:", len(programma), "- istruzioni eseguite:", eseguite)
# Il contenuto della memoria alla fine.
print("Memoria finale:", memoria)
```
```uscita
Il programma scrive 120
Righe del programma: 6 - istruzioni eseguite: 18
Memoria finale: {'n': 0, 'f': 120}
```
