# Compilatore Java

| File | Contenuto |
|---|---|
| `compiler.wasm` | javac di OpenJDK 25 e TeaVM 0.14.1, compilati per WebAssembly |
| `compiler.wasm-deobfuscator.wasm` | nomi e righe del programma nelle tracce delle eccezioni |
| `compile-classlib-teavm.bin`, `runtime-classlib-teavm.bin` | libreria di classi per la compilazione e per l’esecuzione |

I quattro file provengono, senza modifiche, dalla cartella `dist/teavm` del pacchetto npm [`@live-codes/java-wasm`](https://www.npmjs.com/package/@live-codes/java-wasm) 0.1.0. Il caricatore JavaScript del pacchetto costruisce codice da testo e la politica di sicurezza del laboratorio lo vieta: al suo posto si usa `assets/lab/engines/java-runtime.mjs`, che contiene in forma leggibile le funzioni richieste dal motore.

Licenze: Apache 2.0 per TeaVM ([LICENSE](LICENSE)); GNU GPL versione 2 con Classpath Exception per javac e per la libreria di classi di OpenJDK. I sorgenti corrispondenti sono indicati in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
