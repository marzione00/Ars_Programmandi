---
titolo: Prendere decisioni
obiettivo: Scegliere fra più casi con if, elif ed else.
---
L’istruzione `if` esegue un gruppo di righe soltanto se una condizione è vera. Il gruppo, detto blocco, si riconosce dal rientro: quattro spazi rispetto alla riga che lo apre, la quale termina con i due punti.

```esempio
# Legge un voto e dice se l’esame è superato.

# Legge il voto e lo trasforma in numero.
voto = int(input("Voto: "))
# Controlla la condizione: maggiore o uguale a 18.
if voto >= 18:
    # Le righe rientrate si eseguono soltanto se la condizione è vera.
    print("Esame superato")
    # Anche questa fa parte dello stesso blocco.
    print("Crediti acquisiti")
else:
    # Il blocco di else si esegue quando la condizione è falsa.
    print("Esame da ripetere")
# Questa riga non è rientrata: si esegue in ogni caso.
print("Fine")
```
```ingresso
17
```
```uscita
Voto: Esame da ripetere
Fine
```

L’ultima istruzione non ha rientro, quindi appartiene al programma principale e viene eseguita in ogni caso.

## Confronti

| Scrittura | Significato |
|---|---|
| `a == b` | uguali |
| `a != b` | diversi |
| `a < b`, `a <= b` | minore, minore o uguale |
| `a > b`, `a >= b` | maggiore, maggiore o uguale |

Il segno `=` da solo assegna un valore; il confronto richiede `==`.

## Più di due casi

Con `elif` si aggiungono altre condizioni. Python le esamina nell’ordine in cui sono scritte e si ferma alla prima vera: per questo nel secondo caso non serve ripetere che la temperatura è almeno zero.

```esempio
# Descrive una temperatura con una parola, scegliendo fra quattro casi.

# La temperatura da descrivere.
temperatura = 12
# Il primo caso: sotto zero.
if temperatura < 0:
    # Si scrive soltanto se il primo caso è vero.
    print("gelo")
# elif significa «altrimenti, se»: si controlla quando i casi precedenti sono falsi.
elif temperatura < 15:
    # Il secondo caso.
    print("freddo")
# Il terzo controllo.
elif temperatura < 25:
    # Il terzo caso.
    print("mite")
else:
    # Nessuna delle condizioni era vera.
    print("caldo")
```
```uscita
freddo
```

## Combinare condizioni

`and` è vero quando lo sono entrambe le condizioni, `or` quando ne è vera almeno una, `not` inverte il valore.

```esempio
# Combina più condizioni con and, or e not.

# L’età della persona.
eta = 20
# True e False sono i due valori logici: vero e falso.
studente = True
# and richiede che entrambe le condizioni siano vere.
if eta < 26 and studente:
    # Accade se la persona ha meno di 26 anni ed è studente.
    print("tariffa ridotta")
# or si accontenta di una condizione vera.
if eta < 6 or eta > 75:
    # Accade per i bambini e per gli anziani: qui no.
    print("ingresso gratuito")
# not rovescia il valore: da vero a falso.
print(not studente)
```
```uscita
tariffa ridotta
False
```

## Esercizio: Segno di un numero {#segno}
Leggi un numero intero e stampa `positivo`, `negativo` oppure `zero`.

```inizio
n = int(input())
if n > 0:
    print("positivo")
```
```soluzione
n = int(input())
if n > 0:
    print("positivo")
elif n < 0:
    print("negativo")
else:
    print("zero")
```
```sbagliata
n = int(input())
if n > 0:
    print("positivo")
else:
    print("negativo")
```
```prova nome="Un numero maggiore di zero." ingresso="7\n"
positivo
```
```prova nome="Un numero minore di zero." ingresso="-3\n"
negativo
```
```prova nome="Il caso dello zero." ingresso="0\n"
zero
```
```suggerimento
I casi sono tre: servono `if`, `elif` ed `else`.
```

## Esercizio: Anno bisestile {#bisestile}
Leggi un anno e stampa `bisestile` oppure `comune`. Un anno è bisestile se è divisibile per 4, con un’eccezione: gli anni divisibili per 100 lo sono soltanto se divisibili anche per 400.

```inizio
anno = int(input())
```
```soluzione
anno = int(input())
if anno % 400 == 0 or (anno % 4 == 0 and anno % 100 != 0):
    print("bisestile")
else:
    print("comune")
```
```sbagliata
anno = int(input())
if anno % 4 == 0:
    print("bisestile")
else:
    print("comune")
```
```sbagliata
anno = int(input())
if anno % 4 == 0 and anno % 100 != 0:
    print("bisestile")
else:
    print("comune")
```
```prova ingresso="2024\n"
bisestile
```
```prova ingresso="2023\n"
comune
```
```prova nome="Un anno divisibile per 100 e non per 400." ingresso="1900\n"
comune
```
```prova nome="Un anno divisibile per 400." ingresso="2000\n"
bisestile
```
```suggerimento
`anno % 4 == 0` è vero quando l’anno è divisibile per 4.
```
```suggerimento
Comincia dal caso degli anni divisibili per 400, poi tratta quelli divisibili per 100, infine quelli divisibili per 4.
```
