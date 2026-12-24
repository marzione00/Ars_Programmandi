---
titolo: Puntatori e memoria
obiettivo: Indirizzi, oggetti nello heap, proprietà e liste collegate.
---

## Indirizzo e contenuto {#indirizzo}
`&` dà l’indirizzo, `*` raggiunge ciò che si trova a quell’indirizzo.

```esempio
// Modifica una variabile passando dal suo indirizzo in memoria.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Una variabile che contiene 42.
    int prezzo = 42;
    // int* è un puntatore, cioè una variabile che contiene un indirizzo. &prezzo è l’indirizzo di prezzo.
    int* p = &prezzo;
    // *p è la variabile che sta a quell’indirizzo: qui riceve 50.
    *p = 50;
    // prezzo è cambiato; il confronto conferma che p indica proprio lui.
    std::cout << prezzo << " " << (p == &prezzo ? "stesso indirizzo" : "indirizzi diversi") << "\n";
}
```
```uscita
50 stesso indirizzo
```

## Scambiare due variabili {#scambio}
La funzione riceve gli indirizzi e modifica le variabili originali.

```esempio
// Scambia il contenuto di due variabili dando alla funzione i loro indirizzi.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// La funzione riceve due indirizzi.
void scambia(int* a, int* b) {
    // Mette da parte il valore che sta al primo indirizzo.
    int appoggio = *a;
    // Copia lì il secondo valore.
    *a = *b;
    // Mette il valore conservato al secondo indirizzo.
    *b = appoggio;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Le due variabili da scambiare.
    int x = 3, y = 8;
    // Il segno & passa gli indirizzi.
    scambia(&x, &y);
    // Ora i valori sono scambiati.
    std::cout << x << " " << y << "\n";
}
```
```uscita
8 3
```

## Percorrere un array {#aritmetica}
Sommare 1 a un puntatore significa avanzare di un elemento, qualunque sia la sua dimensione.

```esempio
// Percorre un array con un puntatore che avanza di un elemento alla volta.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un array di quattro interi, uno accanto all’altro in memoria.
    int v[] = {10, 20, 30, 40};
    // p parte dal primo elemento; ++p passa al successivo; v + 4 è il punto subito dopo l’ultimo. p - v è la posizione.
    for (const int* p = v; p != v + 4; ++p) std::cout << *p << "@" << (p - v) << " ";
    // Va a capo.
    std::cout << "\n";
}
```
```uscita
10@0 20@1 30@2 40@3 
```

## Un oggetto nello heap {#unique}
`unique_ptr` libera l’oggetto da sé quando esce di scena: nessun `delete` da ricordare.

```esempio
// Mostra che un oggetto creato nello heap viene distrutto da solo quando il suo proprietario sparisce.
// Lo heap è la zona di memoria per gli oggetti che non appartengono a una sola funzione.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge pair e gli strumenti per spostare i valori.
#include <utility>

// Descrive un sensore.
struct Sensore {
    // Ha un nome.
    std::string nome;
    // Il costruttore viene eseguito quando nasce: conserva il nome e lo annuncia.
    Sensore(std::string n) : nome(std::move(n)) { std::cout << "acceso " << nome << "\n"; }
    // Il distruttore, con la tilde, viene eseguito quando l’oggetto sparisce.
    ~Sensore() { std::cout << "spento " << nome << "\n"; }
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Una graffa da sola apre un blocco: ciò che nasce qui dentro sparisce alla chiusura.
    {
        // make_unique crea il sensore nello heap e ne dà un puntatore, unico proprietario.
        auto s = std::make_unique<Sensore>("temperatura");
        // La freccia raggiunge un dato dell’oggetto indicato.
        std::cout << "lettura da " << s->nome << "\n";
    }
    // Il blocco è finito: il sensore è già stato distrutto.
    std::cout << "fine\n";
}
```
```uscita
acceso temperatura
lettura da temperatura
spento temperatura
fine
```

## Un oggetto con più proprietari {#shared}
`shared_ptr` conta i proprietari; l’oggetto sparisce con l’ultimo.

```esempio
// Un documento con più proprietari: resta in memoria finché ne esiste almeno uno.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // make_shared crea il testo e un puntatore che conta i proprietari.
    auto documento = std::make_shared<std::string>("verbale");
    // use_count() dice quanti sono: uno.
    std::cout << documento.use_count() << " ";
    // Apre un blocco.
    {
        // Copiare il puntatore aggiunge un proprietario, senza copiare il testo.
        auto copia = documento;
        // Modifica il testo comune passando dalla copia.
        *copia += " firmato";
        // Ora i proprietari sono due.
        std::cout << documento.use_count() << " ";
    }
    // Chiuso il blocco la copia è sparita: ne resta uno, e il testo è quello modificato.
    std::cout << documento.use_count() << " " << *documento << "\n";
}
```
```uscita
1 2 1 verbale firmato
```

## Spostare invece di copiare {#move}
`std::move` cede il contenuto: il nuovo vettore prende il blocco già pronto e quello vecchio resta vuoto.

```esempio
// Passa un elenco di mille numeri a un’altra variabile senza copiarli.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>
// Aggiunge pair e gli strumenti per spostare i valori.
#include <utility>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Un vector di mille elementi, tutti uguali a 7.
    std::vector<int> origine(1000, 7);
    // Ricorda dove si trovano i suoi dati.
    const int* blocco = origine.data();
    // move() cede i dati alla nuova variabile.
    std::vector<int> destinazione = std::move(origine);
    // I dati sono rimasti nello stesso posto; l’origine ora è vuota e la destinazione ne ha mille.
    std::cout << std::boolalpha << (destinazione.data() == blocco) << " " << origine.size() << " " << destinazione.size() << "\n";
}
```
```uscita
true 0 1000
```

## Lista collegata {#lista}
Ogni nodo possiede il seguente: distruggendo il primo si libera tutta la catena.

```esempio
// Costruisce una lista collegata: ogni nodo contiene un valore e possiede il nodo che segue.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>
// Aggiunge i puntatori che liberano la memoria da soli.
#include <memory>
// Aggiunge pair e gli strumenti per spostare i valori.
#include <utility>

// Descrive un nodo.
struct Nodo {
    // Il valore che contiene.
    int valore;
    // Il puntatore al nodo successivo, di cui è proprietario.
    std::unique_ptr<Nodo> prossimo;
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // testa indica il primo nodo; per ora non c’è.
    std::unique_ptr<Nodo> testa;
    // Aggiunge ogni nodo davanti: il nuovo riceve la vecchia testa come successivo.
    for (int n : {3, 2, 1}) testa = std::make_unique<Nodo>(n, std::move(testa));
    // Parte dalla testa e segue i collegamenti; nullptr significa «nessun nodo».
    for (const Nodo* p = testa.get(); p != nullptr; p = p->prossimo.get()) std::cout << p->valore << " → ";
    // Arrivato in fondo lo dice.
    std::cout << "fine\n";
}
```
```uscita
1 → 2 → 3 → fine
```

## Albero di ricerca {#albero}
I valori più piccoli vanno a sinistra, gli altri a destra: la visita li restituisce in ordine.

```esempio
// Costruisce un albero in cui i valori più piccoli stanno a sinistra e gli altri a destra: visitandolo escono in ordine.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge funzioni pronte come sort, find e max.
#include <algorithm>
// Aggiunge i puntatori che liberano la memoria da soli.
#include <memory>

// Descrive un nodo dell’albero.
struct Nodo {
    // Il valore.
    int valore;
    // I due rami, vuoti finché non servono.
    std::unique_ptr<Nodo> sinistra, destra;
};
// Riceve il puntatore stesso, non una copia, così può riempirlo.
void inserisci(std::unique_ptr<Nodo>& nodo, int valore) {
    // Se il posto è vuoto crea lì il nodo.
    if (!nodo) nodo = std::make_unique<Nodo>(valore);
    // Altrimenti sceglie il ramo secondo il valore e riprova da quel punto.
    else inserisci(valore < nodo->valore ? nodo->sinistra : nodo->destra, valore);
}
// Visita l’albero a partire da un nodo.
void visita(const Nodo* nodo) {
    // Un ramo vuoto: torna indietro.
    if (!nodo) return;
    // Prima il ramo sinistro, con i valori più piccoli.
    visita(nodo->sinistra.get());
    // Poi il valore di questo nodo.
    std::cout << nodo->valore << " ";
    // Infine il ramo destro.
    visita(nodo->destra.get());
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // L’albero parte vuoto.
    std::unique_ptr<Nodo> radice;
    // Inserisce sei numeri in ordine sparso.
    for (int n : {50, 30, 70, 20, 40, 60}) inserisci(radice, n);
    // Li scrive: escono in ordine crescente.
    visita(radice.get());
    // Va a capo.
    std::cout << "\n";
}
```
```uscita
20 30 40 50 60 70 
```

## Stack e heap {#stack-heap}
La variabile locale sta nel riquadro della funzione, l’oggetto creato con `new` nello heap finché qualcuno lo libera.

```esempio vista="perche"
// Confronta una variabile locale, che sparisce da sola, e una creata nello heap, che va liberata.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Una variabile locale: sta nello stack, la memoria della funzione in corso.
    int locale = 1;
    // new crea un intero nello heap e ne dà l’indirizzo.
    int* lontano = new int(2);
    // Somma i due valori; l’asterisco legge quello lontano.
    std::cout << locale + *lontano << "\n";
    // delete restituisce la memoria: dimenticarlo la lascerebbe occupata.
    delete lontano;
    // Azzera il puntatore, che altrimenti indicherebbe memoria non più sua.
    lontano = nullptr;
    // Controlla che sia azzerato.
    std::cout << (lontano == nullptr ? "puntatore azzerato" : "") << "\n";
}
```
```uscita
3
puntatore azzerato
```
