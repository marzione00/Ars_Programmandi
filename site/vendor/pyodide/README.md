# Motore Python

| File | Origine |
|---|---|
| `pyodide.mjs`, `pyodide.asm.mjs`, `pyodide.asm.wasm`, `python_stdlib.zip`, `pyodide-lock.json` | pacchetto npm [`pyodide`](https://www.npmjs.com/package/pyodide) 314.0.8, con Python 3.14.2, senza modifiche |
| `numpy-2.6.0rc1-…-pyemscripten_2026_0_wasm32.whl` | [PyPI](https://pypi.org/project/numpy/2.6.0rc1/), SHA-256 `e716de8a724cf127b8a0accf200d13cc1f985021dfa99894085ea60c16755da8` |

Gli altri pacchetti si scaricano, dopo la conferma dell’utente, da `https://cdn.jsdelivr.net/pyodide/v314.0.8/full/`. Pyodide confronta ciascun file con l’impronta SHA-256 riportata in `pyodide-lock.json`.

Licenze: Mozilla Public License 2.0 per [Pyodide](https://github.com/pyodide/pyodide/tree/314.0.8) ([testo](../notices/Pyodide-LICENSE.txt)); Python Software Foundation License per Python e la sua libreria ([testo](../notices/CPython-LICENSE.txt)); BSD a tre clausole per NumPy, con i testi dei componenti nella cartella `licenses` del file `.whl`.
