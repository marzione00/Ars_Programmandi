---
titolo: Codice sicuro
obiettivo: Password, impronte, dati che arrivano da fuori: le scelte giuste in piccolo.
---

## Impronta di un testo {#hash}
Una funzione hash riduce qualunque testo a 256 bit, qui mostrati per metà. Una sola lettera diversa ne cambia circa uno su due, e dall’impronta non si torna al testo.

```esempio
# Calcola l’impronta di due testi quasi uguali: basta una lettera perché cambi del tutto.

# Carica il modulo che calcola le impronte.
import hashlib

# Prende i due testi, uno alla volta.
for testo in ("contratto", "contratta"):
    # encode() dà i byte del testo, sha256() l’impronta, hexdigest() la scrive in base 16. Ne mostra 32 cifre.
    print(hashlib.sha256(testo.encode()).hexdigest()[:32])
```
```uscita
a72c479e834af13a7ffb7765d2275b7e
29425188aed819ccf9c79acf55fc1bc7
```

## Conservare una password {#password}
Si conserva un’impronta lenta da calcolare e diversa per ogni utente grazie al sale: chi ruba l’archivio deve provare una password alla volta. La funzione è PBKDF2; in un programma vero la fornisce la libreria, con `hashlib.pbkdf2_hmac`.

```esempio
# Conserva una password in modo che chi ruba l’archivio non possa leggerla.
# Al posto della password si salva un’impronta ottenuta con migliaia di passaggi, lenti da ripetere per chi prova a indovinare.

# hmac calcola impronte con una chiave.
import hmac
# secrets dà valori imprevedibili.
import secrets

# Riceve la password, un valore casuale detto sale e il numero di giri.
def impronta(password, sale, giri=5_000):
    # Il primo passaggio usa la password e il sale.
    blocco = u = hmac.digest(password.encode(), sale + b"\0\0\0\1", "sha256")
    # Ripete per tutti gli altri giri.
    for _ in range(giri - 1):
        # Ogni passaggio parte dal risultato del precedente.
        u = hmac.digest(password.encode(), u, "sha256")
        # ^ combina i byte dei due risultati.
        blocco = bytes(a ^ b for a, b in zip(blocco, u))
    # Restituisce l’impronta finale.
    return blocco

# Controlla una password scritta da chi vuole entrare.
def verifica(password, sale, conservata):
    # Rifà il calcolo e confronta le impronte impiegando sempre lo stesso tempo.
    return hmac.compare_digest(impronta(password, sale), conservata)

# Un sale nuovo per ogni persona: due password uguali avranno impronte diverse.
sale = secrets.token_bytes(16)
# Conserva l’impronta.
conservata = impronta("tre gatti in giardino", sale)
# La password giusta viene accettata.
print(verifica("tre gatti in giardino", sale, conservata))
# Una sbagliata viene rifiutata.
print(verifica("123456", sale, conservata))
```
```uscita
True
False
```

## Codici imprevedibili {#segreti}
`secrets` usa il generatore del sistema operativo. `random` è prevedibile: va bene per i giochi, mai per i codici di accesso.

```esempio
# Genera un codice che nessuno può prevedere.

# secrets è adatto ai segreti; random no, perché i suoi numeri si possono ricostruire.
import secrets

# Sceglie dieci caratteri da un elenco senza quelli che si confondono, come O e 0.
codice = "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(10))
# Controlla la lunghezza e che ci siano soltanto lettere e cifre.
print(len(codice), codice.isalnum())
# token_urlsafe() dà un codice adatto a un indirizzo web; qui ne mostra la lunghezza.
print(len(secrets.token_urlsafe(32)))
```
```uscita
10 True
43
```

## Controllare ciò che arriva {#validare}
Si descrive che cosa è ammesso e si rifiuta tutto il resto.

```esempio
# Accetta un nome utente soltanto se ha la forma prevista.

# Carica il modulo delle espressioni regolari.
import re

# La funzione riceve il testo da controllare.
def nome_utente(testo):
    # Deve cominciare con una lettera minuscola e avere da 3 a 16 caratteri fra lettere, cifre e trattino basso.
    if not re.fullmatch(r"[a-z][a-z0-9_]{2,15}", testo):
        # Altrimenti segnala un errore.
        raise ValueError("nome non valido")
    # Se va bene restituisce il nome.
    return testo

# Prova tre nomi: il secondo è troppo corto, il terzo contiene un comando per un database.
for prova in ("ada_1815", "x", "ada'; --"):
    try:
        # Prova ad accettarlo.
        print(nome_utente(prova), "accettato")
    # Raccoglie l’errore.
    except ValueError as errore:
        # Scrive il nome rifiutato e il motivo.
        print(repr(prova), errore)
```
```uscita
ada_1815 accettato
'x' nome non valido
"ada'; --" nome non valido
```

## Richieste a un database {#parametri}
Incollando il testo dell’utente nella richiesta, un apostrofo cambia il significato della richiesta. Con il segnaposto resta un dato.

```esempio
# Mostra come un testo malevolo può cambiare una richiesta a un database, e come impedirlo.

# Carica il modulo per i database.
import sqlite3

# Crea un database nella memoria.
db = sqlite3.connect(":memory:")
# Crea la tabella degli utenti.
db.execute("CREATE TABLE utenti (nome TEXT, saldo INTEGER)")
# Inserisce due utenti.
db.executemany("INSERT INTO utenti VALUES (?, ?)", [("ada", 10), ("alan", 20)])
# Il testo scritto da chi attacca: contiene un pezzo di comando.
testo = "nessuno' OR '1'='1"
# Incollandolo nella richiesta, il pezzo diventa parte del comando e la condizione è sempre vera.
incollata = db.execute("SELECT nome FROM utenti WHERE nome = '" + testo + "'").fetchall()
# Con ? il testo resta un dato: il database cerca un utente che si chiama proprio così.
separata = db.execute("SELECT nome FROM utenti WHERE nome = ?", (testo,)).fetchall()
# La prima richiesta rivela tutti gli utenti.
print("incollata:", incollata)
# La seconda non trova nessuno, com’è giusto.
print("separata:", separata)
```
```uscita
incollata: [('ada',), ('alan',)]
separata: []
```

## Un percorso che esce dalla cartella {#percorsi}
Il nome scelto dall’utente può contenere `..`: dopo averlo risolto si controlla che stia ancora nella cartella permessa.

```esempio
# Impedisce a chi chiede un file di uscire dalla cartella pubblica usando i due punti che risalgono.

# Path lavora con i percorsi dei file.
from pathlib import Path

# L’unica cartella permessa.
CARTELLA = Path("/dati/pubblici")

# La funzione riceve il nome richiesto.
def percorso(nome):
    # resolve() calcola dove porta davvero il percorso, dopo aver risolto i «..».
    scelto = (CARTELLA / nome).resolve()
    # Controlla che sia ancora dentro la cartella.
    if not scelto.is_relative_to(CARTELLA):
        # Altrimenti segnala un errore.
        raise PermissionError("fuori dalla cartella")
    # Restituisce il percorso controllato.
    return scelto

# Una richiesta normale.
print(percorso("guida.txt"))
try:
    # Una richiesta che prova a risalire.
    print(percorso("../../etc/passwd"))
# Raccoglie l’errore.
except PermissionError as errore:
    # Scrive il motivo.
    print(errore)
```
```uscita
/dati/pubblici/guida.txt
fuori dalla cartella
```

## Un messaggio che non si può alterare {#hmac}
Il codice HMAC dipende dal messaggio e da una chiave segreta: chi cambia il messaggio non sa ricalcolarlo.

```esempio
# Aggiunge a un messaggio una firma che si può calcolare soltanto conoscendo la chiave: ogni modifica si scopre.

# hashlib contiene il metodo SHA-256.
import hashlib
# hmac unisce il metodo e la chiave.
import hmac

# La chiave, nota a chi scrive e a chi riceve. La b davanti indica dei byte.
chiave = b"chiave condivisa di esempio"

# La funzione riceve il messaggio.
def firma(messaggio):
    # Restituisce la firma, scritta in base 16.
    return hmac.new(chiave, messaggio.encode(), hashlib.sha256).hexdigest()

# Firma un messaggio con un importo di 100.
codice = firma("importo=100")
# Il messaggio originale corrisponde alla firma.
print(hmac.compare_digest(codice, firma("importo=100")))
# Il messaggio modificato no.
print(hmac.compare_digest(codice, firma("importo=900")))
```
```uscita
True
False
```

## Leggere dati senza eseguirli {#literal}
`eval` esegue qualunque espressione. `ast.literal_eval` accetta soltanto valori: numeri, testi, liste, dizionari.

```esempio
# Legge dei dati scritti come testo senza eseguire ciò che contengono.

# Carica il modulo che analizza il testo di un programma.
import ast

# literal_eval() accetta soltanto valori: numeri, testi, liste, dizionari.
print(ast.literal_eval("[1, 2, {'a': 3}]"))
try:
    # Un testo che chiama una funzione viene rifiutato; eval() l’avrebbe eseguita.
    ast.literal_eval("__import__('os').getcwd()")
# Raccoglie l’errore.
except ValueError:
    # Dice il motivo.
    print("rifiutato: contiene una chiamata")
```
```uscita
[1, 2, {'a': 3}]
rifiutato: contiene una chiamata
```
