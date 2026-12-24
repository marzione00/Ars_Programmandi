---
titolo: Funzioni
obiettivo: Dare un nome a un calcolo e riutilizzarlo.
---
Una funzione raccoglie alcune istruzioni sotto un nome. La definizione comincia con `def` ed elenca fra parentesi i parametri, cioè i dati che la funzione riceve; `return` consegna il risultato a chi l’ha chiamata.

```esempio
# Definisce una funzione che calcola l’area di un cerchio e la usa più volte.

# def crea la funzione; raggio è il valore che riceverà.
def area_cerchio(raggio):
    # Un testo fra tre virgolette, subito dopo def, spiega che cosa fa la funzione.
    """Area di un cerchio, dato il raggio."""
    # return consegna il risultato a chi ha chiamato la funzione.
    return 3.14159 * raggio ** 2

# Chiama la funzione con raggio 1 e ne scrive il risultato.
print(area_cerchio(1))
# Il risultato si può usare in un calcolo: qui l’area di una corona circolare.
print(round(area_cerchio(2) - area_cerchio(1), 2))
```
```uscita
3.14159
9.42
```

Scrivere la definizione non esegue nulla: le istruzioni vengono eseguite a ogni chiamata, ogni volta con i valori indicati. Il testo fra triple virgolette descrive la funzione.

## Restituire e stampare

`print` mostra un valore sullo schermo, `return` lo rende disponibile al resto del programma. Una funzione che stampa e non restituisce dà come risultato `None`, che non si può usare nei calcoli.

```esempio
# Mostra la differenza fra scrivere un risultato e restituirlo.

# Questa funzione scrive soltanto.
def doppio_stampato(n):
    # Il doppio compare sullo schermo ma non torna a chi ha chiamato.
    print(2 * n)

# Questa funzione restituisce.
def doppio(n):
    # Il doppio torna a chi ha chiamato, che può usarlo.
    return 2 * n

# Scrive 8, ma x riceve None, cioè nessun valore.
x = doppio_stampato(4)
# Non scrive nulla: y riceve 8.
y = doppio(4)
# Con y si può calcolare, con x no.
print(x, y + 1)
```
```uscita
8
None 9
```

## Variabili locali

Le variabili create dentro una funzione esistono soltanto durante la chiamata. Il programma principale non le vede e ogni chiamata ne crea di nuove: due funzioni possono usare lo stesso nome senza disturbarsi.

## Valori predefiniti

Un parametro può avere un valore da usare quando la chiamata non lo indica. Gli argomenti si possono anche passare per nome.

```esempio
# Una funzione con un parametro facoltativo.

# Se l’esponente non viene indicato vale 2.
def potenza(base, esponente=2):
    # Il prodotto parte da 1.
    risultato = 1
    # Ripete tante volte quanto vale l’esponente; il trattino basso è un nome per un valore che non serve.
    for _ in range(esponente):
        # Moltiplica il risultato per la base.
        risultato *= base
    # Restituisce il risultato.
    return risultato

# Senza esponente calcola il quadrato.
print(potenza(5))
# Con due valori calcola 2 alla decima.
print(potenza(2, 10))
# Con i nomi l’ordine non conta.
print(potenza(esponente=3, base=10))
```
```uscita
25
1024
1000
```

## Esercizio: Fattoriale {#fattoriale}
Scrivi la funzione `fattoriale(n)` che restituisce il prodotto dei numeri interi da 1 a `n`. Per convenzione il fattoriale di 0 è 1. La verifica chiama la funzione con valori diversi, quindi il programma non deve leggere né stampare nulla.

```inizio
def fattoriale(n):
    """Prodotto dei numeri da 1 a n."""
    
```
```soluzione
def fattoriale(n):
    """Prodotto dei numeri da 1 a n."""
    risultato = 1
    for i in range(2, n + 1):
        risultato *= i
    return risultato
```
```sbagliata
def fattoriale(n):
    risultato = 1
    for i in range(1, n):
        risultato *= i
    return risultato
```
```sbagliata
def fattoriale(n):
    risultato = 1
    for i in range(2, n + 1):
        risultato *= i
    print(risultato)
```
```verifica nome="fattoriale(5)" uscita="120"
from @MODULO@ import fattoriale
print(fattoriale(5))
```
```verifica nome="fattoriale(0) e fattoriale(1)" uscita="1 1"
from @MODULO@ import fattoriale
print(fattoriale(0), fattoriale(1))
```
```verifica nome="fattoriale(20)" uscita="2432902008176640000"
from @MODULO@ import fattoriale
print(fattoriale(20))
```
```regola vieta="\bmath\b"
Scrivi il calcolo con un ciclo, senza il modulo math.
```
```suggerimento
Prepara una variabile che vale 1 e moltiplicala per ogni numero fino a `n` compreso.
```
```suggerimento
Alla fine serve `return`, fuori dal ciclo.
```

## Esercizio: Numeri primi {#primo}
Scrivi la funzione `primo(n)` che restituisce `True` se `n` è un numero primo e `False` negli altri casi. Un numero primo è maggiore di 1 e ha come divisori soltanto 1 e se stesso.

```inizio
def primo(n):
    """Vero se n è un numero primo."""
    
```
```soluzione
def primo(n):
    """Vero se n è un numero primo."""
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True
```
```sbagliata
def primo(n):
    for d in range(2, n):
        if n % d == 0:
            return False
        return True
```
```sbagliata
def primo(n):
    for d in range(2, n):
        if n % d == 0:
            return False
    return True
```
```sbagliata
def primo(n):
    if n < 2:
        return False
    for d in (2, 3, 5, 7):
        if n % d == 0 and n != d:
            return False
    return True
```
```verifica nome="I numeri primi fino a 30" uscita="[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]"
from @MODULO@ import primo
print([n for n in range(2, 31) if primo(n)])
```
```verifica nome="0 e 1 non sono primi" uscita="False False"
from @MODULO@ import primo
print(primo(0), primo(1))
```
```verifica nome="Il quadrato di un primo: 49, 121, 169" uscita="False False False"
from @MODULO@ import primo
print(primo(49), primo(121), primo(169))
```
```verifica nome="Numeri più grandi: 97, 7919, 7917" uscita="True True False"
from @MODULO@ import primo
print(primo(97), primo(7919), primo(7917))
```
```verifica nome="Un numero negativo" uscita="False"
from @MODULO@ import primo
print(primo(-7))
```
```suggerimento
Cerca un divisore fra 2 e `n - 1`: se ne trovi uno puoi restituire subito `False`.
```
```suggerimento
`return True` va scritto dopo la fine del ciclo, quando tutti i divisori sono stati provati.
```
