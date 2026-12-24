---
titolo: Funzioni
obiettivo: Dare un nome a un calcolo, riusarlo, passarlo ad altre funzioni.
---

## Parametri e valori predefiniti {#predefiniti}
Un parametro con un valore predefinito si può omettere o indicare per nome.

```esempio
# Calcola il prezzo finale di un oggetto. Sconto e imposta hanno un valore già pronto, che la chiamata può cambiare.

# def crea la funzione. sconto=0 e iva=22 sono i valori usati quando la chiamata non ne indica altri.
def prezzo_finale(prezzo, sconto=0, iva=22):
    # Toglie lo sconto, scritto in percentuale.
    netto = prezzo * (1 - sconto / 100)
    # Aggiunge l’imposta, arrotonda a due decimali e restituisce il risultato.
    return round(netto * (1 + iva / 100), 2)

# Indica soltanto il prezzo.
print(prezzo_finale(100))
# Indica lo sconto per nome.
print(prezzo_finale(100, sconto=20))
# Indica tutti e tre i valori, nell’ordine della definizione.
print(prezzo_finale(100, 20, 10))
```
```uscita
122.0
97.6
88.0
```

## Più risultati {#piu-risultati}
Una funzione può restituire una tupla, che chi chiama divide in più variabili.

```esempio
# Restituisce insieme il valore più piccolo e il più grande di una lista.

# La funzione riceve una lista di valori.
def estremi(valori):
    # Con una virgola si restituiscono due risultati in una volta.
    return min(valori), max(valori)

# I due risultati finiscono in due variabili, nello stesso ordine.
minimo, massimo = estremi([18, 25, 21, 30])
# Li scrive.
print("da", minimo, "a", massimo)
```
```uscita
da 18 a 30
```

## Numero variabile di argomenti {#variabili}
`*` raccoglie gli argomenti in una tupla, `**` quelli con un nome in un dizionario.

```esempio
# Una funzione che accetta quanti autori e quanti dettagli si vogliono.

# *autori raccoglie gli argomenti in più, **dettagli raccoglie quelli scritti con un nome.
def scheda(titolo, *autori, **dettagli):
    # join() unisce gli autori mettendo « e » fra uno e l’altro.
    print(titolo, "di", " e ".join(autori))
    # dettagli è un dizionario: lo percorre una voce alla volta.
    for nome, valore in dettagli.items():
        # Scrive il nome e il valore del dettaglio.
        print("  ", nome, "=", valore)

# Chiama la funzione con due autori e due dettagli.
scheda("Algoritmi", "Ada", "Alan", anno=2026, pagine=320)
```
```uscita
Algoritmi di Ada e Alan
   anno = 2026
   pagine = 320
```

## Funzioni come valori {#valori}
Una funzione si può mettere in un dizionario e chiamare più tardi.

```esempio
# Una piccola calcolatrice: ogni segno è associato alla funzione che esegue il calcolo.

# In Python una funzione è un valore come gli altri: qui sta in un dizionario.
operazioni = {
    # lambda crea una funzione breve senza nome: riceve a e b e dà la somma.
    "+": lambda a, b: a + b,
    # Il segno meno è associato alla sottrazione.
    "-": lambda a, b: a - b,
    # L’asterisco è associato alla moltiplicazione.
    "*": lambda a, b: a * b,
}
# Prende un segno alla volta.
for segno in "+-*":
    # Cerca la funzione di quel segno e la chiama con 8 e 3.
    print(f"8 {segno} 3 =", operazioni[segno](8, 3))
```
```uscita
8 + 3 = 11
8 - 3 = 5
8 * 3 = 24
```

## Fattoriale ricorsivo {#fattoriale}
La funzione chiama sé stessa su un numero più piccolo, fino al caso che sa già risolvere.

```esempio
# Calcola il fattoriale, il prodotto dei numeri da 1 a n, con una funzione che chiama sé stessa.

# La funzione riceve n.
def fattoriale(n):
    # Quando n vale 1 o meno la catena si ferma.
    if n <= 1:
        # In quel caso il risultato è 1.
        return 1
    # Altrimenti moltiplica n per il fattoriale del numero precedente.
    return n * fattoriale(n - 1)

# Costruisce la lista dei fattoriali da 0 a 7.
print([fattoriale(n) for n in range(8)])
```
```uscita
[1, 1, 2, 6, 24, 120, 720, 5040]
```

## Torre di Hanoi {#hanoi}
Per spostare n dischi se ne spostano n−1, poi il più grande, poi di nuovo gli n−1.

```esempio
# Risolve il gioco della torre di Hanoi: spostare una pila di dischi da un piolo a un altro, uno alla volta, senza mai mettere un disco su uno più piccolo.

# Riceve il numero di dischi, il piolo di partenza, quello di arrivo e quello di appoggio.
def hanoi(n, da, verso, appoggio):
    # Con zero dischi il lavoro è finito.
    if n == 0:
        # Nessuna mossa.
        return 0
    # Sposta tutti i dischi tranne il più grande sul piolo di appoggio, chiamando sé stessa.
    mosse = hanoi(n - 1, da, appoggio, verso)
    # Sposta il disco più grande.
    print(f"disco {n}: {da} → {verso}")
    # Riporta gli altri dischi sopra di lui e restituisce il totale delle mosse.
    return mosse + 1 + hanoi(n - 1, appoggio, verso, da)

# Risolve il gioco con tre dischi e scrive quante mosse sono servite.
print(hanoi(3, "A", "C", "B"), "mosse")
```
```uscita
disco 1: A → C
disco 2: A → B
disco 1: C → B
disco 3: A → C
disco 1: B → A
disco 2: B → C
disco 1: A → C
7 mosse
```

## Funzioni che ricordano {#chiusura}
La funzione interna conserva la variabile di quella che l’ha creata: ogni contatore ha la propria.

```esempio
# Costruisce contatori indipendenti: ciascuno ricorda il proprio numero.

# Ogni chiamata a questa funzione prepara un contatore nuovo.
def contatore():
    # Il numero da ricordare parte da zero.
    n = 0
    # Una funzione definita dentro un’altra ne vede le variabili.
    def avanti():
        # nonlocal dice che n è quello della funzione esterna e che si vuole modificarlo.
        nonlocal n
        # Aumenta il numero.
        n += 1
        # Restituisce il nuovo valore.
        return n
    # Restituisce la funzione interna, senza chiamarla.
    return avanti

# Il primo contatore.
a = contatore()
# Il secondo contatore, con il suo n.
b = contatore()
# Il primo arriva a 3; il secondo comincia da 1.
print(a(), a(), a(), b())
```
```uscita
1 2 3 1
```

## Generatori {#generatori}
`yield` consegna un valore e sospende la funzione, che riprende da lì alla richiesta seguente.

```esempio
# Produce i numeri di Fibonacci uno alla volta, senza fine, e si ferma quando superano 100.

# Una funzione che contiene yield è un generatore: consegna un valore e si sospende.
def fibonacci():
    # I primi due numeri della serie.
    a, b = 0, 1
    # Ripete senza fine.
    while True:
        # yield consegna il numero e aspetta che ne venga chiesto un altro.
        yield a
        # Prepara la coppia successiva: il secondo numero e la somma dei due.
        a, b = b, a + b

# Chiede un numero alla volta.
for numero in fibonacci():
    # Controlla se è troppo grande.
    if numero > 100:
        # Esce dal ciclo: il generatore smette di lavorare.
        break
    # Scrive il numero seguito da uno spazio.
    print(numero, end=" ")
# Alla fine va a capo.
print()
```
```uscita
0 1 1 2 3 5 8 13 21 34 55 89 
```

## Decoratore {#decoratore}
Un decoratore riceve una funzione e ne restituisce una nuova, che qui annuncia ogni chiamata.

```esempio
# Aggiunge a una funzione la scrittura del suo risultato senza cambiarne il codice.

# wraps conserva il nome della funzione originale.
from functools import wraps

# Un decoratore riceve una funzione e ne restituisce una nuova.
def annuncia(funzione):
    # Copia il nome dalla vecchia alla nuova.
    @wraps(funzione)
    # La nuova funzione accetta qualunque numero di argomenti.
    def nuova(*argomenti):
        # Chiama la funzione originale.
        risultato = funzione(*argomenti)
        # Scrive nome, argomenti e risultato.
        print(f"{funzione.__name__}{argomenti} = {risultato}")
        # Restituisce il risultato, come faceva l’originale.
        return risultato
    # Consegna la funzione nuova.
    return nuova

# La riga con @ applica il decoratore alla funzione che segue.
@annuncia
# Una funzione semplice, con due numeri.
def somma(a, b):
    # Restituisce la somma.
    return a + b

# Chiamandola, la scrittura avviene da sé.
somma(2, 3)
# Lo stesso con altri numeri.
somma(10, -4)
```
```uscita
somma(2, 3) = 5
somma(10, -4) = 6
```

## Il valore predefinito condiviso {#tranello}
Una lista come valore predefinito nasce una volta sola e conserva gli elementi fra una chiamata e l’altra. La forma corretta parte da `None`.

```esempio
# Mostra un errore frequente: una lista usata come valore predefinito viene creata una volta sola.

# La lista vuota nasce quando la funzione viene definita, e resta sempre quella.
def sbagliata(voce, elenco=[]):
    # Aggiunge la voce a quella lista.
    elenco.append(voce)
    # La restituisce.
    return elenco

# La versione corretta usa None, cioè «nessun valore».
def corretta(voce, elenco=None):
    # Se la lista manca, ne crea una nuova a ogni chiamata.
    elenco = [] if elenco is None else elenco
    # Aggiunge la voce.
    elenco.append(voce)
    # La restituisce.
    return elenco

# La seconda chiamata trova ancora la voce della prima, e le due risposte sono la stessa lista.
print(sbagliata("a"), sbagliata("b"))
# Qui ogni chiamata ha la propria lista.
print(corretta("a"), corretta("b"))
```
```uscita
['a', 'b'] ['a', 'b']
['a'] ['b']
```

## Dichiarare i tipi {#tipi}
Le annotazioni non cambiano l’esecuzione: servono a chi legge e agli strumenti che controllano il codice.

```esempio
# Calcola una media e dichiara di che tipo sono i dati che riceve e il risultato.

# Riceve una lista di numeri; dopo la freccia, il risultato è un numero oppure None.
def media(valori: list[float]) -> float | None:
    # Il testo fra tre virgolette descrive la funzione: serve a chi la leggerà.
    """Media aritmetica, oppure None se non ci sono valori."""
    # Somma e divide se la lista contiene qualcosa, altrimenti dà None.
    return sum(valori) / len(valori) if valori else None

# La media di tre misure.
print(media([12.1, 11.8, 12.4]))
# Una lista vuota: la risposta è None.
print(media([]))
# __doc__ contiene la descrizione scritta nella funzione.
print(media.__doc__)
```
```uscita
12.1
None
Media aritmetica, oppure None se non ci sono valori.
```

## map, filter, reduce {#map}
Tre operazioni generali: trasformare ogni elemento, sceglierne alcuni, ridurli a uno solo.

```esempio
# Trasforma, filtra e riassume una lista passando a ciascun lavoro una piccola funzione.

# reduce sta nel modulo functools.
from functools import reduce

# La lista di partenza.
numeri = [3, 8, 5, 12, 7]
# map() applica la funzione a ogni elemento: qui il quadrato.
print(list(map(lambda n: n * n, numeri)))
# filter() tiene gli elementi per cui la funzione dà vero: il resto della divisione per 2 è 1 nei dispari.
print(list(filter(lambda n: n % 2, numeri)))
# reduce() combina gli elementi a due a due: qui li moltiplica tutti.
print(reduce(lambda a, b: a * b, numeri))
```
```uscita
[9, 64, 25, 144, 49]
[3, 5, 7]
10080
```
