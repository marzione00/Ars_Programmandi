---
titolo: Codice sicuro
obiettivo: Password, impronte, dati che arrivano da fuori: le scelte giuste in piccolo.
---

## Impronta di un testo {#hash}
Una funzione hash riduce qualunque testo a 256 bit, qui mostrati per metà. Una sola lettera diversa ne cambia circa uno su due, e dall’impronta non si torna al testo.

```esempio
import hashlib

for testo in ("contratto", "contratta"):
    print(hashlib.sha256(testo.encode()).hexdigest()[:32])
```
```uscita
a72c479e834af13a7ffb7765d2275b7e
29425188aed819ccf9c79acf55fc1bc7
```

## Conservare una password {#password}
Si conserva un’impronta lenta da calcolare e diversa per ogni utente grazie al sale: chi ruba l’archivio deve provare una password alla volta. La funzione è PBKDF2; in un programma vero la fornisce la libreria, con `hashlib.pbkdf2_hmac`.

```esempio
import hmac
import secrets

def impronta(password, sale, giri=5_000):
    blocco = u = hmac.digest(password.encode(), sale + b"\0\0\0\1", "sha256")
    for _ in range(giri - 1):
        u = hmac.digest(password.encode(), u, "sha256")
        blocco = bytes(a ^ b for a, b in zip(blocco, u))
    return blocco

def verifica(password, sale, conservata):
    return hmac.compare_digest(impronta(password, sale), conservata)

sale = secrets.token_bytes(16)
conservata = impronta("tre gatti in giardino", sale)
print(verifica("tre gatti in giardino", sale, conservata))
print(verifica("123456", sale, conservata))
```
```uscita
True
False
```

## Codici imprevedibili {#segreti}
`secrets` usa il generatore del sistema operativo. `random` è prevedibile: va bene per i giochi, mai per i codici di accesso.

```esempio
import secrets

codice = "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(10))
print(len(codice), codice.isalnum())
print(len(secrets.token_urlsafe(32)))
```
```uscita
10 True
43
```

## Controllare ciò che arriva {#validare}
Si descrive che cosa è ammesso e si rifiuta tutto il resto.

```esempio
import re

def nome_utente(testo):
    if not re.fullmatch(r"[a-z][a-z0-9_]{2,15}", testo):
        raise ValueError("nome non valido")
    return testo

for prova in ("ada_1815", "x", "ada'; --"):
    try:
        print(nome_utente(prova), "accettato")
    except ValueError as errore:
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
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE utenti (nome TEXT, saldo INTEGER)")
db.executemany("INSERT INTO utenti VALUES (?, ?)", [("ada", 10), ("alan", 20)])
testo = "nessuno' OR '1'='1"
incollata = db.execute("SELECT nome FROM utenti WHERE nome = '" + testo + "'").fetchall()
separata = db.execute("SELECT nome FROM utenti WHERE nome = ?", (testo,)).fetchall()
print("incollata:", incollata)
print("separata:", separata)
```
```uscita
incollata: [('ada',), ('alan',)]
separata: []
```

## Un percorso che esce dalla cartella {#percorsi}
Il nome scelto dall’utente può contenere `..`: dopo averlo risolto si controlla che stia ancora nella cartella permessa.

```esempio
from pathlib import Path

CARTELLA = Path("/dati/pubblici")

def percorso(nome):
    scelto = (CARTELLA / nome).resolve()
    if not scelto.is_relative_to(CARTELLA):
        raise PermissionError("fuori dalla cartella")
    return scelto

print(percorso("guida.txt"))
try:
    print(percorso("../../etc/passwd"))
except PermissionError as errore:
    print(errore)
```
```uscita
/dati/pubblici/guida.txt
fuori dalla cartella
```

## Un messaggio che non si può alterare {#hmac}
Il codice HMAC dipende dal messaggio e da una chiave segreta: chi cambia il messaggio non sa ricalcolarlo.

```esempio
import hashlib
import hmac

chiave = b"chiave condivisa di esempio"

def firma(messaggio):
    return hmac.new(chiave, messaggio.encode(), hashlib.sha256).hexdigest()

codice = firma("importo=100")
print(hmac.compare_digest(codice, firma("importo=100")))
print(hmac.compare_digest(codice, firma("importo=900")))
```
```uscita
True
False
```

## Leggere dati senza eseguirli {#literal}
`eval` esegue qualunque espressione. `ast.literal_eval` accetta soltanto valori: numeri, testi, liste, dizionari.

```esempio
import ast

print(ast.literal_eval("[1, 2, {'a': 3}]"))
try:
    ast.literal_eval("__import__('os').getcwd()")
except ValueError:
    print("rifiutato: contiene una chiamata")
```
```uscita
[1, 2, {'a': 3}]
rifiutato: contiene una chiamata
```
