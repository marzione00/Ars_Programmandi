# Compilatore Java

| File | Contenuto |
|---|---|
| `compiler.wasm` | javac di OpenJDK 25 e TeaVM 0.14.1, compilati per WebAssembly |
| `compiler.wasm-deobfuscator.wasm` | nomi e righe del programma nelle tracce delle eccezioni |
| `compile-classlib-teavm.bin`, `runtime-classlib-teavm.bin` | libreria di classi per la compilazione e per l’esecuzione |
| `lezer-java.mjs` | analizzatore sintattico di Java, per seguire i programmi un passaggio alla volta |

I primi quattro file provengono, senza modifiche, dalla cartella `dist/teavm` del pacchetto npm [`@live-codes/java-wasm`](https://www.npmjs.com/package/@live-codes/java-wasm) 0.1.0. Il caricatore JavaScript del pacchetto costruisce codice da testo e la politica di sicurezza del laboratorio lo vieta: al suo posto si usa `assets/lab/engines/java-runtime.mjs`, che contiene in forma leggibile le funzioni richieste dal motore.

`lezer-java.mjs` unisce in un solo file i pacchetti npm `@lezer/java` 1.2.4, `@lezer/lr` 1.4.14 e `@lezer/common` 1.5.7. Si ottiene con esbuild da `export {parser} from '@lezer/java';`, con le opzioni `--bundle --format=esm --minify --target=es2022` e sostituendo `@lezer/highlight`, che serve soltanto a colorare il testo, con due funzioni vuote.

Licenze: MIT per Lezer; Apache 2.0 per TeaVM ([LICENSE](LICENSE)); GNU GPL versione 2 con Classpath Exception per javac e per la libreria di classi di OpenJDK. I sorgenti corrispondenti sono indicati in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
