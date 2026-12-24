---
titolo: Decisioni e cicli
obiettivo: Scegliere una strada, ripetere un lavoro, fermarsi al momento giusto.
---

## Pari o dispari {#pari}
Il resto della divisione per due è zero per i numeri pari.

```esempio
# Dice se alcuni numeri sono pari o dispari.

# Ripete le righe rientrate con n che prende uno alla volta i quattro valori.
for n in (4, 7, 0, -3):
    # if guarda la condizione: il resto della divisione per 2 è zero?
    if n % 2 == 0:
        # Se è vera scrive che il numero è pari.
        print(n, "è pari")
    else:
        # Altrimenti, dopo else, scrive che è dispari.
        print(n, "è dispari")
```
```uscita
4 è pari
7 è dispari
0 è pari
-3 è dispari
```

## Dal voto al giudizio {#giudizio}
Le condizioni si leggono dall’alto: vale la prima che risulta vera.

```esempio
# Trasforma un voto in un giudizio a parole.

# La funzione riceve il voto.
def giudizio(voto):
    # La prima condizione: 9 o più.
    if voto >= 9:
        # return restituisce il giudizio e chiude la funzione.
        return "ottimo"
    # elif si guarda soltanto se la condizione precedente era falsa: qui il voto è almeno 7.
    elif voto >= 7:
        # Restituisce buono.
        return "buono"
    # Terza condizione: almeno 6.
    elif voto >= 6:
        # Restituisce sufficiente.
        return "sufficiente"
    # Se nessuna condizione era vera, il programma arriva qui.
    return "da recuperare"

# Prova quattro voti.
for voto in (10, 7.5, 6, 4):
    # Scrive il voto e il giudizio che la funzione restituisce.
    print(voto, giudizio(voto))
```
```uscita
10 ottimo
7.5 buono
6 sufficiente
4 da recuperare
```

## Anno bisestile {#bisestile}
Bisestile ogni quattro anni, ma i secoli lo sono soltanto se divisibili per 400.

```esempio
# Trova quali anni sono bisestili: quelli divisibili per 4, tranne i secoli che non sono divisibili per 400.

# La funzione riceve un anno.
def bisestile(anno):
    # Risponde vero se la regola è rispettata. and vuole entrambe le condizioni, or ne vuole almeno una.
    return anno % 4 == 0 and (anno % 100 != 0 or anno % 400 == 0)

# Costruisce la lista degli anni per cui la funzione risponde vero.
print([anno for anno in (1900, 2000, 2024, 2025, 2026) if bisestile(anno)])
```
```uscita
[2000, 2024]
```

## Tavola pitagorica {#tavola}
Un ciclo dentro l’altro: quello interno completa una riga per ogni giro di quello esterno.

```esempio
# Scrive la tavola pitagorica dei numeri da 1 a 5.

# Il ciclo esterno sceglie la riga, da 1 a 5.
for riga in range(1, 6):
    # Per ogni riga, il ciclo interno passa le colonne, da 1 a 5.
    for colonna in range(1, 6):
        # Scrive il prodotto su quattro posti; end="" evita di andare a capo.
        print(f"{riga * colonna:4}", end="")
    # Finita la riga, print() senza niente va a capo.
    print()
```
```uscita
   1   2   3   4   5
   2   4   6   8  10
   3   6   9  12  15
   4   8  12  16  20
   5  10  15  20  25
```

## Conto alla rovescia {#rovescia}
Il terzo valore di `range` è il passo, che può essere negativo.

```esempio
# Conta da 5 a 1 e poi dà il via.

# range(5, 0, -1) parte da 5 e scende di uno alla volta; lo 0 è escluso.
for secondi in range(5, 0, -1):
    # Scrive il numero seguito da uno spazio, senza andare a capo.
    print(secondi, end=" ")
# Finito il ciclo, scrive l’ultima parola.
print("via!")
```
```uscita
5 4 3 2 1 via!
```

## Quanti anni per raddoppiare {#raddoppio}
Con `while` il numero di giri dipende dal calcolo e si conosce soltanto alla fine.

```esempio
# Conta in quanti anni una somma raddoppia se cresce del 4 per cento all’anno.

# Il capitale iniziale.
capitale = 1000
# Il conto degli anni parte da zero.
anni = 0
# while ripete le righe rientrate finché la condizione è vera, cioè finché il capitale è sotto 2000.
while capitale < 2000:
    # *= moltiplica la variabile e ne conserva il risultato: aumenta il capitale del 4 per cento.
    capitale *= 1.04
    # += aggiunge: conta un anno in più.
    anni += 1
# Scrive il risultato, con due decimali.
print(f"Dopo {anni} anni il capitale è {capitale:.2f} euro")
```
```uscita
Dopo 18 anni il capitale è 2025.82 euro
```

## FizzBuzz {#fizzbuzz}
I multipli di entrambi vanno controllati per primi, altrimenti la condizione più generale li intercetta.

```esempio
# Scrive i numeri da 1 a 15, ma al posto dei multipli di 3 dice Fizz, dei multipli di 5 Buzz, di entrambi FizzBuzz.

# Passa i numeri da 1 a 15.
for n in range(1, 16):
    # Prima il caso più particolare: divisibile per 15, cioè per 3 e per 5.
    if n % 15 == 0:
        # Scrive la parola doppia.
        print("FizzBuzz")
    # Altrimenti, se è divisibile per 3.
    elif n % 3 == 0:
        # Scrive Fizz.
        print("Fizz")
    # Altrimenti, se è divisibile per 5.
    elif n % 5 == 0:
        # Scrive Buzz.
        print("Buzz")
    else:
        # In tutti gli altri casi scrive il numero.
        print(n)
```
```uscita
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
```

## Indovinare un numero {#indovina}
Il programma legge i tentativi e si ferma quando il numero è quello giusto.

```esempio
# Un gioco: chi usa il programma scrive numeri finché non indovina quello segreto.

# Il numero da indovinare.
segreto = 42
# Il conto dei tentativi parte da zero.
tentativi = 0
# while True ripete senza fine: si uscirà con break.
while True:
    # input() legge ciò che viene scritto sulla tastiera, int() lo trasforma in un numero intero.
    n = int(input())
    # Conta un tentativo in più.
    tentativi += 1
    # Controlla se il numero è quello giusto.
    if n == segreto:
        # Scrive in quanti tentativi è stato trovato.
        print(f"Trovato in {tentativi} tentativi")
        # break esce dal ciclo.
        break
    # Se il numero è sbagliato, dice se è troppo grande o troppo piccolo.
    print(n, "è troppo", "grande" if n > segreto else "piccolo")
```
```ingresso
50
25
42
```
```uscita
50 è troppo grande
25 è troppo piccolo
Trovato in 3 tentativi
```

## Saltare e fermarsi {#salta}
`continue` passa al giro seguente, `break` esce dal ciclo.

```esempio
# Legge una fila di misure: salta quelle negative e si ferma alla prima uguale a zero.

# Passa le misure una alla volta.
for misura in [12, -1, 15, 0, 9, 100]:
    # Una misura negativa è un errore dello strumento.
    if misura < 0:
        # continue salta al giro successivo senza eseguire le righe che seguono.
        continue
    # Lo zero segnala la fine dei dati.
    if misura == 0:
        # Lo dice.
        print("fine dei dati")
        # break chiude il ciclo: le misure dopo lo zero non vengono guardate.
        break
    # Scrive le misure valide.
    print("misura", misura)
```
```uscita
misura 12
misura 15
fine dei dati
```

## Un ciclo che non trova {#ciclo-else}
Il ramo `else` di un ciclo viene eseguito soltanto se nessun `break` lo ha interrotto.

```esempio
# Cerca il primo divisore di un numero; se non ne trova, il numero è primo.

# La funzione riceve il numero.
def primo_divisore(n):
    # Prova i divisori da 2 fino alla radice quadrata: oltre non serve.
    for d in range(2, int(n ** 0.5) + 1):
        # Se la divisione non ha resto, d è un divisore.
        if n % d == 0:
            # Lo scrive.
            print(n, "è divisibile per", d)
            # Esce dal ciclo.
            break
    else:
        # Questo else appartiene al for: viene eseguito soltanto se il ciclo è finito senza break.
        print(n, "è primo")

# Prova due numeri.
for n in (91, 97):
    # Chiama la funzione con ciascuno.
    primo_divisore(n)
```
```uscita
91 è divisibile per 7
97 è primo
```

## Triangolo di asterischi {#triangolo}
Il numero di spazi diminuisce mentre quello degli asterischi aumenta.

```esempio
# Disegna un triangolo di asterischi alto cinque righe.

# Il numero di righe.
altezza = 5
# Passa le righe da 1 a 5.
for riga in range(1, altezza + 1):
    # Un testo moltiplicato per un numero si ripete: prima gli spazi, sempre meno, poi gli asterischi, sempre di più.
    print(" " * (altezza - riga) + "*" * (2 * riga - 1))
```
```uscita
    *
   ***
  *****
 *******
*********
```

## Congettura di Collatz {#collatz}
Un pari si dimezza, un dispari si triplica e si aumenta di uno. Nessuno ha ancora dimostrato che si arrivi sempre a 1.

```esempio
# Segue la regola di Collatz: se un numero è pari lo dimezza, se è dispari lo triplica e aggiunge 1, finché arriva a 1.

# Il numero di partenza.
n = 27
# Il conto dei passi.
passi = 0
# Ricorda il valore più alto incontrato.
massimo = n
# != significa «diverso da»: continua finché n non è 1.
while n != 1:
    # Applica la regola secondo che il numero sia pari o dispari.
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    # Tiene il più grande fra il massimo di prima e il nuovo valore.
    massimo = max(massimo, n)
    # Conta un passo in più.
    passi += 1
# Scrive quanti passi sono serviti e il valore più alto.
print(passi, "passi, valore più alto", massimo)
```
```uscita
111 passi, valore più alto 9232
```

## Scegliere con match {#match}
`match` confronta un valore con più forme e ne estrae le parti.

```esempio
# Interpreta semplici comandi confrontandoli con alcuni modelli.

# La funzione riceve il comando come testo.
def descrivi(comando):
    # split() divide il comando in parole; match confronta la lista ottenuta con i casi che seguono.
    match comando.split():
        # Due parole di cui la prima è avanti: la seconda prende il nome passi.
        case ["avanti", passi]:
            # Restituisce la descrizione.
            return f"avanza di {passi}"
        # Due parole: gira, poi destra oppure sinistra, che prende il nome verso.
        case ["gira", ("destra" | "sinistra") as verso]:
            # Restituisce la descrizione.
            return f"si volta a {verso}"
        # Nessuna parola.
        case []:
            # Lo dice.
            return "nessun comando"
        # Il segno _ accetta qualunque altra cosa.
        case _:
            # Restituisce una risposta generica.
            return "non capisco"

# Prova quattro comandi.
for comando in ("avanti 10", "gira sinistra", "salta", ""):
    # Scrive la descrizione di ciascuno.
    print(descrivi(comando))
```
```uscita
avanza di 10
si volta a sinistra
non capisco
nessun comando
```
