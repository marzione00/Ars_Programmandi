# Compilatore C++

| File | Origine |
|---|---|
| `bundle.js`, `llvm.core*.wasm.gz`, `llvm-resources.tar.gz` | pacchetto npm [`@yowasp/clang`](https://www.npmjs.com/package/@yowasp/clang) 22.0.0-git20695-13. I moduli WebAssembly sono quelli pubblicati, compressi con gzip. `bundle.js` è quello pubblicato con una modifica, applicata da `tools/cpp/build.mjs`: `WriteStream.write` raddoppia la memoria del file quando serve, invece di ricopiarlo a ogni scrittura; la compilazione dei programmi che usano `<print>` passa da circa un minuto a pochi secondi. Dall’archivio delle risorse sono tolte le intestazioni per altri processori e per altri linguaggi. |
| `libc++.a.gz`, `libc++abi.a.gz` | libreria standard di LLVM ricompilata con le eccezioni dai sorgenti di [YoWASP/llvm-project](https://github.com/YoWASP/llvm-project), commit `97196c8eeb1d495fa43bb8af2fb26af5ef5b89fb`: il pacchetto npm la contiene senza eccezioni. |
| `lab-runtime.o.gz`, `lab.pch.gz`, `lab.h` | codice del laboratorio in `tools/cpp/`: messaggi dei controlli durante l’esecuzione, scrittura dell’uscita in attesa, `clock()` e `system()`, intestazioni precompilate. |

Per ricostruire la cartella:

```sh
node tools/cpp/build.mjs <pacchetto @yowasp/clang> <sorgenti LLVM> <cartella di lavoro>
```

La cartella dei sorgenti contiene `libcxx`, `libcxxabi`, `libunwind` e `libc` del commit indicato.

Licenze: LLVM, Clang, LLD e le librerie C++ sono distribuiti con licenza Apache 2.0 con eccezioni LLVM ([testo](../notices/LLVM-LICENSE.txt)); gli script di YoWASP con licenza Apache 2.0 ([testo](../notices/YoWASP-clang-LICENSE.txt)), mentre il pacchetto npm dichiara ISC; la libreria C con le licenze di wasi-libc e musl ([testi](../notices/wasi-libc-LICENSE.txt)).
