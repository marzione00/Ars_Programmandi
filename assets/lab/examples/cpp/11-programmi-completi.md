---
titolo: Programmi completi
obiettivo: Programmi più lunghi, dal problema al risultato, con funzioni, classi e raccolte.
---

## Il numero segreto {#segreto}
Il computer indovina il numero pensato da chi gioca, e gli bastano pochissime domande.

```esempio
// Chi gioca pensa un numero da 1 a 100; il programma lo indovina dimezzando ogni volta l’intervallo.
// Alle domande si risponde: + se il numero è più grande, - se è più piccolo, = se è quello.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il numero sta fra basso e alto, estremi compresi.
    int basso = 1, alto = 100, domande = 0;
    // Continua finché resta almeno una possibilità.
    while (basso <= alto) {
        // Propone il numero a metà: qualunque risposta elimina metà dei casi.
        int prova = (basso + alto) / 2;
        // Conta la domanda.
        ++domande;
        // Scrive la proposta e aspetta un segno.
        std::cout << "È " << prova << "? ";
        // char contiene un solo carattere.
        char risposta;
        // Se non c’è più niente da leggere il programma finisce.
        if (!(std::cin >> risposta)) return 0;
        // Va a capo dopo la risposta.
        std::cout << '\n';
        // Controlla se la risposta è il segno di uguale.
        if (risposta == '=') {
            // Indovinato: scrive il conto ed esce.
            std::cout << "Trovato con " << domande << " domande\n";
            // Esce da main: il programma finisce.
            return 0;
        }
        // Più grande: scarta la metà bassa. Più piccolo: scarta la metà alta.
        if (risposta == '+') basso = prova + 1;
        // Ogni altra risposta vale come «più piccolo».
        else alto = prova - 1;
    }
    // Nessun numero soddisfa tutte le risposte: una era sbagliata.
    std::cout << "Le risposte si contraddicono\n";
}
```
```ingresso
+
-
+
+
=
```
```uscita
È 50? 
È 75? 
È 62? 
È 68? 
È 71? 
Trovato con 5 domande
```

## Un numero di sessantacinque cifre {#grande}
int e long long hanno un limite: per superarlo si conserva una cifra per casella, come a mano.

```esempio
// Calcola il fattoriale di 50, troppo grande per qualunque tipo intero del linguaggio.
// Il numero è conservato come elenco di cifre e moltiplicato come si fa in colonna.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Moltiplica un numero lunghissimo per uno piccolo. Il segno & fa lavorare la funzione sull’originale.
void moltiplica(std::vector<int>& cifre, int fattore) {
    // Il riporto, come nella moltiplicazione in colonna.
    int riporto = 0;
    // Le cifre sono in ordine rovesciato: la prima è quella delle unità.
    for (int& cifra : cifre) {
        // Il prodotto parziale più ciò che arriva dalla cifra precedente.
        int prodotto = cifra * fattore + riporto;
        // Resta la cifra delle unità, il resto passa avanti.
        cifra = prodotto % 10;
        // Le altre cifre del prodotto.
        riporto = prodotto / 10;
    }
    // Il riporto finale può avere più cifre: ciascuna allunga il numero.
    while (riporto > 0) {
        // L’ultima cifra del riporto diventa una nuova cifra del numero.
        cifre.push_back(riporto % 10);
        // Toglie la cifra appena usata.
        riporto /= 10;
    }
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Il numero di partenza è 1, una cifra sola.
    std::vector<int> cifre{1};
    // Moltiplica per 2, per 3, e così via fino a 50.
    for (int n = 2; n <= 50; ++n) {
        // Moltiplica il numero per n.
        moltiplica(cifre, n);
        // Mostra quanto cresce, ogni dieci passi.
        if (n % 10 == 0) std::cout << n << "! ha " << cifre.size() << " cifre\n";
    }
    // Scrive il numero dalla cifra più importante: rbegin() e rend() percorrono l’elenco al contrario.
    std::cout << "50! = ";
    // L’asterisco prende la cifra indicata da c.
    for (auto c = cifre.rbegin(); c != cifre.rend(); ++c) std::cout << *c;
    // Va a capo.
    std::cout << '\n';
}
```
```uscita
10! ha 7 cifre
20! ha 19 cifre
30! ha 33 cifre
40! ha 48 cifre
50! ha 65 cifre
50! = 30414093201713378043612608166064768844377641568960512000000000000
```

## Una calcolatrice a pila {#polacca}
In 3 4 + 2 * le parentesi non servono: ogni operazione usa gli ultimi due risultati.

```esempio
// Calcola espressioni in notazione postfissa, in cui il segno segue i numeri: 3 4 + vale 7.
// È il modo in cui lavorano molte macchine virtuali.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge i flussi che leggono e scrivono dentro un testo.
#include <sstream>
// Aggiunge i tipi di errore già pronti.
#include <stdexcept>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Restituisce il valore di un’espressione, oppure lancia un errore.
double calcola(const std::string& testo) {
    // La pila dei valori in attesa.
    std::vector<double> pila;
    // Prende l’ultimo valore dalla pila. [&] permette di usare pila dentro la funzione.
    auto preleva = [&] {
        // Una pila vuota significa che manca un numero.
        if (pila.empty()) throw std::runtime_error("manca un numero");
        // back() è l’ultimo valore.
        double valore = pila.back();
        // Lo toglie dalla pila.
        pila.pop_back();
        // Lo consegna.
        return valore;
    };
    // Legge il testo una parola alla volta.
    std::istringstream parole(testo);
    // Il ciclo finisce quando non ci sono più parole.
    for (std::string parola; parole >> parola;) {
        // Un segno è lungo un carattere ed è uno dei quattro previsti.
        if (parola.size() == 1 && std::string("+-*/").find(parola) != std::string::npos) {
            // Il secondo operando è quello arrivato per ultimo.
            double b = preleva(), a = preleva();
            // Sceglie l’operazione e mette il risultato sulla pila.
            switch (parola[0]) {
                // La somma; break esce dallo switch.
                case '+': pila.push_back(a + b); break;
                // La differenza: a è arrivato prima.
                case '-': pila.push_back(a - b); break;
                // Il prodotto.
                case '*': pila.push_back(a * b); break;
                // Dividere per zero non ha un risultato: lo segnala.
                default: if (b == 0) throw std::runtime_error("divisione per zero"); pila.push_back(a / b);
            }
        } else {
            // Tutto il resto deve essere un numero: stod() lo converte e dice quanti caratteri ha letto.
            std::size_t letti = 0;
            // Il valore convertito.
            double valore = 0;
            // Se il testo non comincia con un numero, stod() lancia un errore: lo cambia in uno più chiaro.
            try { valore = std::stod(parola, &letti); } catch (const std::exception&) { letti = 0; }
            // Se avanzano dei caratteri, la parola non era un numero.
            if (letti != parola.size()) throw std::runtime_error("non capisco " + parola);
            // Mette il numero sulla pila.
            pila.push_back(valore);
        }
    }
    // Alla fine deve restare un solo valore: il risultato.
    double risultato = preleva();
    // Se restano altri valori, mancava qualche segno.
    if (!pila.empty()) throw std::runtime_error("numeri in più");
    // Consegna il risultato.
    return risultato;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Prova cinque espressioni, tre delle quali sbagliate.
    for (std::string testo : {"3 4 + 2 *", "10 2 8 * + 3 -", "5 +", "1 0 /", "2 due +"}) {
        // Scrive l’espressione.
        std::cout << testo << "  ->  ";
        // catch riceve l’errore e ne scrive il messaggio; il ciclo continua.
        try { std::cout << calcola(testo) << '\n'; }
        // what() è il messaggio contenuto nell’errore.
        catch (const std::runtime_error& errore) { std::cout << "errore: " << errore.what() << '\n'; }
    }
}
```
```uscita
3 4 + 2 *  ->  14
10 2 8 * + 3 -  ->  23
5 +  ->  errore: manca un numero
1 0 /  ->  errore: divisione per zero
2 due +  ->  errore: non capisco due
```

## Risolvere un sistema di equazioni {#gauss}
Tre equazioni, tre incognite: il metodo di Gauss le riduce una alla volta.

```esempio
// Risolve un sistema di tre equazioni con tre incognite.
//   2x +  y -  z =  8
//  -3x -  y + 2z = -11
//  -2x +  y + 2z = -3

// Aggiunge le funzioni matematiche, come la radice quadrata.
#include <cmath>
// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge pair e gli strumenti per spostare i valori.
#include <utility>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Una riga per equazione: i coefficienti di x, y, z e il termine noto.
    std::vector<std::vector<double>> m{{2, 1, -1, 8}, {-3, -1, 2, -11}, {-2, 1, 2, -3}};
    // Quante sono le equazioni.
    const int n = 3;
    // Elimina un’incognita per volta dalle righe sottostanti.
    for (int c = 0; c < n; ++c) {
        // Sceglie la riga con il coefficiente più grande: dividere per numeri piccoli ingrandisce gli errori.
        int scelta = c;
        // Esamina le righe sottostanti.
        for (int r = c + 1; r < n; ++r)
            // abs() toglie il segno: conta la grandezza.
            if (std::abs(m[r][c]) > std::abs(m[scelta][c])) scelta = r;
        // Scambia le due righe.
        std::swap(m[c], m[scelta]);
        // Se il coefficiente è quasi zero non c’è un’unica soluzione.
        if (std::abs(m[c][c]) < 1e-12) { std::cout << "Nessuna soluzione unica\n"; return 0; }
        // Sottrae la riga scelta dalle altre, nella misura che annulla l’incognita.
        for (int r = c + 1; r < n; ++r) {
            // Per quanto va moltiplicata la riga prima di sottrarla.
            double fattore = m[r][c] / m[c][c];
            // Sottrae tutta la riga, termine noto compreso.
            for (int k = c; k <= n; ++k) m[r][k] -= fattore * m[c][k];
        }
    }
    // Ora l’ultima riga ha una sola incognita: si risale dal basso.
    std::vector<double> soluzione(n);
    // Dall’ultima riga alla prima.
    for (int r = n - 1; r >= 0; --r) {
        // Parte dal termine noto e toglie ciò che dipende dalle incognite già trovate.
        double valore = m[r][n];
        // Toglie il contributo di ogni incognita già nota.
        for (int k = r + 1; k < n; ++k) valore -= m[r][k] * soluzione[k];
        // Divide per il coefficiente rimasto.
        soluzione[r] = valore / m[r][r];
    }
    // I calcoli con la virgola lasciano piccoli residui: round() mostra il valore arrotondato a sei decimali.
    for (int i = 0; i < n; ++i)
        // "xyz"[i] prende la lettera in posizione i.
        std::cout << "xyz"[i] << " = " << std::round(soluzione[i] * 1e6) / 1e6 << '\n';
}
```
```uscita
x = 2
y = 3
z = -1
```

## La vita su una griglia {#vita}
Ogni casella guarda le sue otto vicine: da due regole nasce una figura che cammina.

```esempio
// Il gioco della vita di Conway: una casella viva resta viva con due o tre vicine vive,
// una casella vuota si accende con esattamente tre.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Un nome più corto per il tipo della griglia: un testo per riga.
using Griglia = std::vector<std::string>;

// Conta le vicine accese di una casella.
int vicine(const Griglia& g, int r, int c) {
    // Il conto parte da zero.
    int quante = 0;
    // Le righe e le colonne distano al massimo 1.
    for (int i = r - 1; i <= r + 1; ++i)
        // Per ogni riga, tre colonne.
        for (int j = c - 1; j <= c + 1; ++j)
            // Esclude la casella stessa e ciò che sta fuori dalla griglia.
            if ((i != r || j != c) && i >= 0 && j >= 0 && i < (int)g.size() && j < (int)g[0].size() && g[i][j] == '#')
                // Ha trovato una vicina accesa.
                ++quante;
    // Restituisce il conto.
    return quante;
}

// Calcola la generazione seguente in una griglia nuova, perché le regole guardano quella vecchia.
Griglia avanza(const Griglia& g) {
    // Una copia della griglia.
    Griglia nuova = g;
    // Percorre le righe…
    for (int r = 0; r < (int)g.size(); ++r)
        // … e le caselle di ogni riga.
        for (int c = 0; c < (int)g[r].size(); ++c) {
            // Quante vicine accese ha questa casella.
            int v = vicine(g, r, c);
            // Le due regole in una sola espressione.
            nuova[r][c] = v == 3 || (v == 2 && g[r][c] == '#') ? '#' : '.';
        }
    // Restituisce la nuova griglia.
    return nuova;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // L’aliante: cinque caselle accese in alto a sinistra.
    Griglia g{".#......", "..#.....", "###.....", "........", "........", "........"};
    // Mostra cinque generazioni.
    for (int t = 0; t <= 4; ++t) {
        // Scrive il titolo.
        std::cout << "Generazione " << t << '\n';
        // Scrive la griglia, una riga alla volta.
        for (const auto& riga : g) std::cout << riga << '\n';
        // Passa alla generazione seguente.
        g = avanza(g);
    }
    // Dopo quattro generazioni la figura è uguale, spostata di una casella in diagonale.
}
```
```uscita
Generazione 0
.#......
..#.....
###.....
........
........
........
Generazione 1
........
#.#.....
.##.....
.#......
........
........
Generazione 2
........
..#.....
#.#.....
.##.....
........
........
Generazione 3
........
.#......
..##....
.##.....
........
........
Generazione 4
........
..#.....
...#....
.###....
........
........
```

## La strada più breve {#strada}
Una mappa come grafo e una coda che dà sempre la città più vicina.

```esempio
// Trova il percorso più breve fra due città con il metodo di Dijkstra.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge map, che associa a ogni chiave un valore.
#include <map>
// Aggiunge le code.
#include <queue>
// Aggiunge string, il tipo dei testi.
#include <string>
// Aggiunge vector, un elenco che può crescere.
#include <vector>

// Una strada verso una città, con i suoi chilometri.
struct Strada { std::string verso; int km; };

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Per ogni città l’elenco delle strade che ne partono.
    std::map<std::string, std::vector<Strada>> mappa;
    // Aggiunge una strada nei due sensi.
    auto collega = [&](const std::string& a, const std::string& b, int km) {
        // Da a si può andare a b…
        mappa[a].push_back({b, km});
        // … e da b si può tornare ad a.
        mappa[b].push_back({a, km});
    };
    // Le distanze sono approssimate.
    collega("Milano", "Torino", 143); collega("Milano", "Bologna", 216);
    // Le strade di Genova.
    collega("Torino", "Genova", 170); collega("Genova", "Firenze", 230);
    // Le strade di Firenze.
    collega("Bologna", "Firenze", 105); collega("Firenze", "Roma", 275);

    // Da dove si parte e dove si vuole arrivare.
    const std::string partenza = "Torino", arrivo = "Roma";
    // La distanza migliore trovata finora e la città da cui si arriva.
    std::map<std::string, int> distanza{{partenza, 0}};
    // Servirà a ricostruire il percorso.
    std::map<std::string, std::string> viene_da;
    // La coda contiene coppie chilometri e città; greater mette davanti la più piccola.
    using Voce = std::pair<int, std::string>;
    // I tre tipi fra parentesi angolari: che cosa contiene, dove lo conserva, come lo ordina.
    std::priority_queue<Voce, std::vector<Voce>, std::greater<>> coda;
    // La prima voce: zero chilometri fino alla partenza.
    coda.push({0, partenza});
    // Continua finché c’è una città da esaminare.
    while (!coda.empty()) {
        // Prende la città raggiungibile con meno chilometri.
        auto [km, citta] = coda.top();
        // La toglie dalla coda.
        coda.pop();
        // Una voce superata da una migliore si salta.
        if (km > distanza[citta]) continue;
        // All’arrivo la distanza è definitiva.
        if (citta == arrivo) break;
        // Prova tutte le strade che partono da qui.
        for (const auto& strada : mappa[citta]) {
            // I chilometri totali passando di qui.
            int nuova = km + strada.km;
            // Aggiorna se la città è nuova o se passando di qui si fa meno strada.
            if (!distanza.contains(strada.verso) || nuova < distanza[strada.verso]) {
                // Conserva la distanza migliore.
                distanza[strada.verso] = nuova;
                // Ricorda da dove si arriva.
                viene_da[strada.verso] = citta;
                // La città andrà esaminata.
                coda.push({nuova, strada.verso});
            }
        }
    }
    // Ricostruisce il percorso dall’arrivo alla partenza, aggiungendo ogni tappa davanti.
    std::string percorso = arrivo;
    // Parte dall’arrivo e si ferma alla partenza.
    for (std::string qui = arrivo; qui != partenza;) {
        // Passa alla città precedente.
        qui = viene_da[qui];
        // La scrive davanti alle altre.
        percorso = qui + " - " + percorso;
    }
    // Scrive percorso e distanza.
    std::cout << percorso << '\n' << distanza[arrivo] << " km\n";
}
```
```uscita
Torino - Genova - Firenze - Roma
675 km
```

## Il distributore automatico {#distributore}
Una macchina a stati: la stessa azione ha effetti diversi secondo il momento.

```esempio
// Simula un distributore di bevande che può trovarsi in due stati: in attesa oppure con del credito.
// Descrivere un apparecchio con i suoi stati evita comportamenti imprevisti.

// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge map, che associa a ogni chiave un valore.
#include <map>
// Aggiunge string, il tipo dei testi.
#include <string>

// I due stati possibili; enum class dà un nome a ciascuno.
enum class Stato { attesa, credito };

// La classe riunisce i dati del distributore e ciò che sa fare.
class Distributore {
    // Lo stato e il credito, in centesimi: chi usa la classe non li può toccare.
    Stato stato = Stato::attesa;
    // Il denaro inserito e non ancora speso.
    int credito = 0;
    // Per ogni bevanda il prezzo e i pezzi rimasti.
    struct Voce { int prezzo; int pezzi; };
    // Il contenuto iniziale del distributore.
    std::map<std::string, Voce> bevande{{"acqua", {60, 2}}, {"caffè", {90, 1}}};

public:
    // Una moneta aumenta il credito e cambia lo stato.
    void moneta(int centesimi) {
        // Aggiunge la moneta.
        credito += centesimi;
        // Ora c’è del credito.
        stato = Stato::credito;
        // Lo mostra.
        std::cout << "Credito " << credito << '\n';
    }
    // Una scelta ha effetto soltanto se c’è del credito.
    void scegli(const std::string& nome) {
        // return conclude subito la funzione.
        if (stato == Stato::attesa) { std::cout << "Inserire una moneta\n"; return; }
        // find() cerca la bevanda; end() significa che non esiste.
        auto trovata = bevande.find(nome);
        // La bevanda non esiste: lo dice e conclude.
        if (trovata == bevande.end()) { std::cout << nome << ": non disponibile\n"; return; }
        // Un riferimento alla voce, per poterla modificare.
        Voce& voce = trovata->second;
        // La bevanda è finita.
        if (voce.pezzi == 0) { std::cout << nome << ": esaurita\n"; return; }
        // Il credito non basta: dice quanto manca.
        if (credito < voce.prezzo) { std::cout << "Mancano " << voce.prezzo - credito << '\n'; return; }
        // Tutto a posto: consegna, scala il prezzo e dà il resto.
        --voce.pezzi;
        // Il credito diminuisce del prezzo.
        credito -= voce.prezzo;
        // Consegna la bevanda.
        std::cout << "Ecco: " << nome << '\n';
        // Restituisce ciò che avanza.
        resto();
    }
    // Restituisce il credito e torna in attesa.
    void resto() {
        // Scrive il resto soltanto se c’è.
        if (credito > 0) std::cout << "Resto " << credito << '\n';
        // Il credito torna a zero.
        credito = 0;
        // Torna in attesa di una moneta.
        stato = Stato::attesa;
    }
};

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Crea il distributore.
    Distributore d;
    // Senza credito la scelta non ha effetto.
    d.scegli("caffè");
    // Il credito non basta, poi basta.
    d.moneta(50);
    // Cinquanta centesimi non bastano per un caffè.
    d.scegli("caffè");
    // Aggiunge un’altra moneta.
    d.moneta(50);
    // Ora il credito basta.
    d.scegli("caffè");
    // Il caffè è finito: il credito resta e si può scegliere altro.
    d.moneta(100);
    // Il caffè non c’è più.
    d.scegli("caffè");
    // L’acqua sì.
    d.scegli("acqua");
}
```
```uscita
Inserire una moneta
Credito 50
Mancano 40
Credito 100
Ecco: caffè
Resto 10
Credito 100
caffè: esaurita
Ecco: acqua
Resto 40
```

## Le parole di un testo {#indice}
Un indice come quello in fondo ai libri: per ogni parola, le righe in cui compare.

```file nome="testo.txt"
Il processore legge le istruzioni dalla memoria.
La memoria contiene i dati e le istruzioni.
Il processore scrive i risultati nella memoria.
```

```esempio
// Legge un testo da un file e prepara l’indice delle parole lunghe almeno cinque lettere.

// Aggiunge le funzioni che riconoscono lettere e cifre.
#include <cctype>
// Aggiunge la lettura e la scrittura dei file.
#include <fstream>
// Aggiunge gli strumenti per scrivere sullo schermo e leggere dalla tastiera.
#include <iostream>
// Aggiunge map, che associa a ogni chiave un valore.
#include <map>
// Aggiunge set, un insieme ordinato senza doppioni.
#include <set>
// Aggiunge i flussi che leggono e scrivono dentro un testo.
#include <sstream>
// Aggiunge string, il tipo dei testi.
#include <string>

// Tiene soltanto le lettere e le rende minuscole.
std::string pulisci(const std::string& parola) {
    // La parola ripulita, all’inizio vuota.
    std::string pulita;
    // unsigned char è il tipo che queste funzioni richiedono per lavorare senza sorprese.
    for (unsigned char c : parola)
        // Aggiunge la lettera, resa minuscola.
        if (std::isalpha(c)) pulita += (char)std::tolower(c);
    // Restituisce il risultato.
    return pulita;
}

// Il programma comincia da qui: main è la prima funzione eseguita.
int main() {
    // Apre il file per leggerlo.
    std::ifstream file("testo.txt");
    // Un file che non si apre va segnalato subito; 1 dice al sistema che qualcosa non ha funzionato.
    if (!file) { std::cerr << "testo.txt non si apre\n"; return 1; }
    // map tiene le parole in ordine alfabetico, set tiene i numeri di riga senza ripetizioni.
    std::map<std::string, std::set<int>> indice;
    // Il numero della riga.
    int numero = 0;
    // Legge una riga alla volta e la conta.
    for (std::string riga; std::getline(file, riga);) {
        // Una riga in più.
        ++numero;
        // Divide la riga in parole.
        std::istringstream parole(riga);
        // Prende una parola alla volta.
        for (std::string parola; parole >> parola;) {
            // La ripulisce.
            parola = pulisci(parola);
            // Le parole brevi sono quasi sempre articoli e preposizioni.
            if (parola.size() >= 5) indice[parola].insert(numero);
        }
    }
    // Ogni voce dell’indice è una coppia: la parola e le sue righe.
    for (const auto& [parola, righe] : indice) {
        // Scrive la parola.
        std::cout << parola << ':';
        // Scrive i numeri delle righe.
        for (int r : righe) std::cout << ' ' << r;
        // Va a capo.
        std::cout << '\n';
    }
}
```
```uscita
contiene: 2
dalla: 1
istruzioni: 1 2
legge: 1
memoria: 1 2 3
nella: 3
processore: 1 3
risultati: 3
scrive: 3
```
