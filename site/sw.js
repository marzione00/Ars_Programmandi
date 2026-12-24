// Cache the fixed shell and the laboratories already used. The engine of R, packages and user files have their own lifecycles.
const scope = self.registration.scope;
const prefix = 'lab-r-shell-' + new URL(scope).pathname + ':';
const cacheName = prefix + '4.4.0';
// Keep aggiorna.html and its script outside the shell, including for future updates.
const paths = [
  './', 'index.html', 'crediti.html', 'assets/entry.js', 'assets/entry.mjs', 'assets/entry.css', 'assets/signature.css', 'assets/theme.js', 'assets/theme.css', 'assets/background.js', 'assets/symbols.svg', 'assets/fonts.css',
  'assets/fonts/chakra-petch-600.woff2', 'assets/fonts/chakra-petch-700.woff2', 'assets/fonts/ibm-plex-sans-400.woff2', 'assets/fonts/ibm-plex-sans-600.woff2',
  'assets/fonts/ibm-plex-mono-400.woff2', 'assets/fonts/ibm-plex-mono-500.woff2', 'assets/fonts/ibm-plex-mono-600.woff2',
  'assets/lab/theme.mjs', 'assets/lab/languages/index.mjs',
  'r.html', 'manifest.webmanifest', 'assets/app.mjs', 'assets/core.mjs', 'assets/editing.mjs',
  'assets/security.mjs', 'assets/storage.mjs', 'assets/zip.mjs', 'assets/advanced.mjs',
  'assets/workbench.css', 'assets/workspace.css', 'assets/workspace.mjs', 'assets/rmd.mjs', 'assets/notebook-csv.mjs', 'assets/r-worker.js', 'assets/recover.js', 'assets/guard.js', 'assets/mark.svg', 'assets/icon-192.png', 'assets/icon-512.png',
];
const shellURLs = new Set(paths.map(path => new URL(path, scope).href));
// The laboratories and their engines always come from the network, so that a page and its engine
// belong to the same release. A copy is kept for when the network is missing.
const laboratories = prefix + 'laboratori';
const LABORATORY = /^(?:lab\.html$|assets\/lab\/|vendor\/(?:clang|java|pyodide)\/)/;
let loadingShell;

// SHA-256 of every file that can be kept, written by tools/verify_release.py. The caches of the browser are
// shared by all the sites of the same origin: a copy is served only if it is still the file of this release.
const sums = {
  'assets/advanced.mjs': '1LvPSqYLFWhhV0VdxuYdMVDXJlppGfCctVEYFJa09lE=',
  'assets/app.mjs': 'spIWiMn5mgHBP99DY3TNEBgTH0BJaq7k0bw9E9cjeHA=',
  'assets/background.js': '+Lshoubrx52YXr0NUX2yGRfCClERhmqtFqBD6LdPiU4=',
  'assets/core.mjs': 'LOFfHQN0yqysi/cQ58IkhZBbh5A3uykabIpPd1mYaRI=',
  'assets/editing.mjs': 'NcskoYuKn5BKNK3+SYZE5OuPY9QUm0IGiPYx/7hd3z4=',
  'assets/entry.css': 'Nz067AQoyrWp8kQRntd28TKxIYlPq+RXlr6LTGNSZj8=',
  'assets/entry.js': 'Esu7Dd86oYmuXqkaQdWRdFq/cGyxU64HK+0Hr9BmxYA=',
  'assets/entry.mjs': 'BhMDxmMS80yQRpw5+dRt3q6zhhVff7o7zNo4UjbgroA=',
  'assets/fonts.css': 'SakeJZgbek7EeRWSKehV1VfqNQB7otV5fjoYtDZhcVs=',
  'assets/fonts/chakra-petch-600.woff2': 'pYiGlunrG0u77MjrOSK4Np9J1L3bciY+Azy9F/OZvnY=',
  'assets/fonts/chakra-petch-700.woff2': 'zlCV3ByyAKqpOeOAZ6BncBjRDp8m7DjNzxVXrFJPx3U=',
  'assets/fonts/ibm-plex-mono-400.woff2': 'CJSfco3FLVKOabFmfRXImlaGpO6aKW/5CYOYX5nDgPc=',
  'assets/fonts/ibm-plex-mono-500.woff2': 'AdKFRHQJyKWIaSFiQ5oDi4y9eHEwnuICZ7DS2RxujiI=',
  'assets/fonts/ibm-plex-mono-600.woff2': 'DR8LjQciIk4y6fKCYb3IbHkRW+c0RK5ezrc5dqG834M=',
  'assets/fonts/ibm-plex-sans-400.woff2': 'O2RpkdMAVak6TsxJlxPUNHlTp0qUfsq0NatyBwy9qw4=',
  'assets/fonts/ibm-plex-sans-600.woff2': 'iWCFHWkcBU7TjiWb3PGmGQ0Ve0ID7VuzLGMqhj+47C8=',
  'assets/guard.js': 'nH6tzAdqxamB7KmBJI/0o6t0U/W/MxAAE4Szd06QGIg=',
  'assets/icon-192.png': 's0W3Qs6DT3RiN/eIf33q5f5m5Ed5iqdbT+dwr9yRoyU=',
  'assets/icon-512.png': '8+yVtIgHQzIlbyylzyec+gpcwD1Tf81ZtB7es1m8REk=',
  'assets/lab/app.mjs': 'RJ1qume/4uoR+SUSGE4bKjU4WiaT6mauz6wtoA3pMsQ=',
  'assets/lab/archive.mjs': 'CVblxKVrp/e8Mjds0ip6OxPO/dPoSmEopvDKc2m48NQ=',
  'assets/lab/arm/assembler.mjs': '+gARwNq4d0El9YOdtafthBCxOJfJ3popxZtoXKuFfzs=',
  'assets/lab/arm/encoder.mjs': 'MkhNu823NV0F+jFnZaWQrOvEMj0LTdvactmheF0mnfg=',
  'assets/lab/arm/isa.mjs': 'LyO8vZ+uehLj8S9yHozhmDfDDWh1qqLXz9ultT9CZIE=',
  'assets/lab/arm/layout.mjs': 'ME9t0wcxr9YNR9LUhxjNumGmkMHwPSAvCj6iZ2+lkow=',
  'assets/lab/arm/machine.mjs': 'VJiQOW38sVXGBIZNcoTxWAKCvXCT30r9j9jYhq3EUQc=',
  'assets/lab/arm/processor.mjs': 'z2O2BXFusboW+W+D8yOxG36Mr34jDcQCcDnGbRwHYv8=',
  'assets/lab/arm/story.mjs': 'JhfxrfGBg1WQvywCQaMHU/zqW54FHZLhRoBGXtQ0oHM=',
  'assets/lab/arm/vector.mjs': '4npRyfRXhQCCC8IdW2Xo5mXS/M+PQCgm2oTEOv/2PWI=',
  'assets/lab/asm/computer.mjs': 'su50aSSrd15qCzp7Nfal/f6DfoJqyY6d9G2n85oDg0I=',
  'assets/lab/asm/library.mjs': '7VzGaWt3fPrJcea/XensgJquLZE1u2T89ert1qLPJPo=',
  'assets/lab/asm/lines.mjs': 'NXY5WpliCPLHq94DrzukfaRPd6x/khKJT/dAXdsaJVg=',
  'assets/lab/asm/source.mjs': 'FLkjACLeKNy5l09UQ3siKJiA9nYLO9qtQJXfrDEyMNc=',
  'assets/lab/asm/system.mjs': 'nfe0ow0Yf3OxWjSRUlZEaBR5rk+mijUS9T7sNaNLGas=',
  'assets/lab/asm/tale.mjs': 'uSTIw9p4bje+DSlglvq1nhzxKvXRfA1bOLIyiUwK/nI=',
  'assets/lab/asm/text.mjs': 'F+MeGqEPl8g94vevgS3aCn3shm7X9LxgBZqg+B12oSU=',
  'assets/lab/asm/values.mjs': 'iLgQE/0uyP9pjgoV31BKDulYXSwrFsfnH287SI655w8=',
  'assets/lab/checks.mjs': 'jrw+9lxQvcrvTY8nrZmNB+5o2MhyQZXLVOIBqHwHhcM=',
  'assets/lab/computer/board.mjs': 'zIQozkq5pTxBulR+NKpbAx6nf7LTh2JFhi9S+BeKI7U=',
  'assets/lab/computer/boot.mjs': 'kXjBaud+jlAUVQN6noYg4++pHeee+ceZsF8fw5ZyPwA=',
  'assets/lab/computer/chip.mjs': 'RU8MOlX8N7zV7pZW9wOZr7SAA2aL5IaBCTqKAJms9L4=',
  'assets/lab/computer/dram.mjs': '2Yf9kvbaMliTDLuQpQbZYTd8AVyYK0g8Z0eT1lHPpX8=',
  'assets/lab/computer/font.mjs': 'SIm73nsK1ArwP3lu9qihfV1gtW08HbnZ26RM7ce26TY=',
  'assets/lab/computer/insides.mjs': 'BuospN0HH1H1+/wieo5UBDK2uCiWA7YM74+hKB9W7qM=',
  'assets/lab/computer/journey.mjs': '0xmotTQ8HxY9u6/GqVXyZ6PSpI4BnGbQq40xMO10h18=',
  'assets/lab/computer/single.mjs': 'ufuaSG+3a9aIBp6ogxoSNRUZL6RP99CIxoq0LKc2WmE=',
  'assets/lab/computer/solids.mjs': 'M6kZniLEa+R1dgUNjOvdpi9DEnGJPQ8o4hKSCYXfGlM=',
  'assets/lab/computer/times.mjs': 'VAhIg1qix55bnxJt/Oy8sLf16dm4KIAWLezLq0WwDW0=',
  'assets/lab/computer/tower.mjs': 'jArCjNqzH5ToCJ3ynhb9ORZI8kjwKvxLpLA7dkoffJE=',
  'assets/lab/computer/views.mjs': 'PPeCHdsmqdXrwYfO6M7qdqstP8+cOCJVcqwdnkTDLS8=',
  'assets/lab/dom.mjs': 'VRrVRDgcQAweEuFWCQ51qgICflhC0ROet88yndg4/ng=',
  'assets/lab/draw.mjs': 'hmrUDqryGcMCS637Vaq9B01IKdReQ0nU2VjQsi2gJ/c=',
  'assets/lab/editor.mjs': 'vVLgEegDMHm9GhwEjbXCgjgq3c8yeXhYOXUR+1NoYnY=',
  'assets/lab/engines/assembly.mjs': 'STk97uhqbFj5IAySW0HM72AC/a0YCRPQcscHM28dIn4=',
  'assets/lab/engines/bytecode.R': '+fK/pFTaP63luDDyzODQcjzKfuaxWlrofECVXt9l/qc=',
  'assets/lab/engines/bytecode.py': 'wd/KsNl1f3VxU8JDsIUtSp/zRGj/bgpDbeOgfU9E18g=',
  'assets/lab/engines/cpp-code.mjs': 'cVpGTbxRAl4yciPls5INxZ8T6EMVQn3o/E0A38E6G20=',
  'assets/lab/engines/cpp-flags.mjs': 'GqibsYsRbXY0qU1nZpZsOU8t06Pxr3ZJHTTieVmq1Ko=',
  'assets/lab/engines/cpp-observe.mjs': 'VemJMoRxHKOlx4kjKQrzEvsHNvctjIFvdsOObIGTGVg=',
  'assets/lab/engines/cpp-state.mjs': 'jYW5kyj4yt1Bt7b7yh1KB0GUEGBqDuGHO/Hl5qptNpE=',
  'assets/lab/engines/cpp-trace.mjs': '7RNHTV+6S3/ahx5ohiqkx56OIOtHxPLtIv/ueHpFIp0=',
  'assets/lab/engines/cpp.worker.mjs': '8/3fB4oYld3UmkaO6TBH8puHVxyX8JUO1ezioO504O8=',
  'assets/lab/engines/gently.mjs': '7sF6wvc4e8TtIRxHERxDcvI0kBPZAea85FaJs9B/ECI=',
  'assets/lab/engines/java-classfile.mjs': '3lNY5infOLgfTl3xkdjjN9AsoXvw0Maw8ebiJ5Lh5QI=',
  'assets/lab/engines/java-code.mjs': '3HUQKqhWNCB84/c5Kf+2+mPxGKn16SqLGWjTXDcnWP8=',
  'assets/lab/engines/java-library.mjs': 'zeSzzBhKGnA27Bm6T1aC6UohTsKrWKeeiI9LX537ATI=',
  'assets/lab/engines/java-names.mjs': 'Nqtopchdth4w1RgEozG6XEmgH6U7VLNMNG6cPFzHQeE=',
  'assets/lab/engines/java-observe.mjs': 'IDKY0/cB56XmAP7bAuKVFeiLVB8yi8zJLQvPCSMyOXA=',
  'assets/lab/engines/java-runtime.mjs': 'PWlHxIEsAzgbG+QruCPJDzWCAOvRlwcRcgDTeT8t2ng=',
  'assets/lab/engines/java-support.mjs': 'shp1Uz/5wK3suwkm4GR14vT9U7QzN4zQRrtscWuNYBU=',
  'assets/lab/engines/java-trace.mjs': 'SUGl2LaERKfREOXtyNIQASOf53mqO2r+oFxWUqqYyXo=',
  'assets/lab/engines/java-tree.mjs': 'BIMT7MB6SxHzVTC/OsOVZILJh3d795g7jyH3PtXlRnQ=',
  'assets/lab/engines/java.worker.mjs': '0VDTy13sL3riJpPo3TQdkBUaQNIRMBTval6nVyz18OE=',
  'assets/lab/engines/lab.py': 'XnMleuXWQU1OXco6q4xxngCEn5KOs1e5hLHEVx3wV2M=',
  'assets/lab/engines/observe-memory.cpp': '6X9sWe6rRy8sYBBr7vflyvAp4uzp3eNCIzCnsVzfFcs=',
  'assets/lab/engines/observe.R': '0xSTaZcJRMkRXXfYAmXOlLHe8XpraaOdJTYyu7HEfro=',
  'assets/lab/engines/observe.h': '4xb8urNH6lYo3CclVESCMS3KW3vu34HWoNY/t0YQcq0=',
  'assets/lab/engines/observe.java': '/nk8rNx1J4QYlkFwFx+6ogZKXmZrgyV5JufFDnOAL5o=',
  'assets/lab/engines/observe.py': 'k71WkcdApRSXtifFZcMjH52cRaaUqMhQUpjJ9Fymtx0=',
  'assets/lab/engines/python.worker.mjs': '2VeTLQEtCpxorax61+iJIUvxK/8F8T96e1aebL+07kQ=',
  'assets/lab/engines/r.mjs': 'kwbXSYBmvILkKGRNJf158KCikn8ICORPskw76xeLy38=',
  'assets/lab/engines/session.R': '7u1EsxJJNpdit2i9cQK6N4K3/ikw1isL1IBGY9nAlNI=',
  'assets/lab/engines/steps.mjs': 'x2QZPRNWo3eUut4wHe3PUHCjLUtaubr0wlij67i766I=',
  'assets/lab/engines/trap.mjs': '/DYxY5vxJp/Fqv4PXVQsQpjba63sZHO5BGHM2WiXbfg=',
  'assets/lab/engines/wasi.mjs': 'NgOalRjdtY6gQ+/TWxJ/sTAR/rJSqLp8rJw8ej/a0q8=',
  'assets/lab/engines/worker-engine.mjs': '4QUoCm3rviC7BQQ5jRQLn23aPUgebo371MvAWF4I2UE=',
  'assets/lab/engines/worker-host.mjs': '29U8qTMl6iEdNB/HCF6bZHou/Vb0IXRx4hksMfjzIQE=',
  'assets/lab/examples/arm/01-aritmetica.md': 'Cng/fPKkNzvA62k00Dk+wl2eU7gBiotHh6mzIV9Js7w=',
  'assets/lab/examples/arm/02-memoria-e-testi.md': 'kQFmD4URXRPFslFyk+Zmwze9JWHnL/d9UozxJSg+Pww=',
  'assets/lab/examples/arm/03-decisioni-e-cicli.md': 'QZo+fNq68Hi/Af9BV23dxV1NOf9p/z+G2JVSRrB/vYg=',
  'assets/lab/examples/arm/04-funzioni.md': 'Qr+mVdvts1KYCyHgPuCdOKIkZbM/+JnWMDJQ7b5EvHI=',
  'assets/lab/examples/arm/05-bit.md': 'XqOnm7MBbvnpwig1zDWu5XK1ChVIOBUDo48F4YiIxlI=',
  'assets/lab/examples/arm/06-schermo-e-tastiera.md': 'yXZB8Z3lLPPDnqrOoYpgobx0kmOg+a7g0rAaEW5ek/o=',
  'assets/lab/examples/arm/07-algoritmi.md': 'V4EmWDS/DqqUyiCci6Z0IBtydpRsSCSTdlXU7mC/fVw=',
  'assets/lab/examples/arm/08-codice-sicuro.md': 'W2azociWqvns7+QBgyvqef1OU44jpEiU0jIoqZHBMP8=',
  'assets/lab/examples/arm/09-programmi-completi.md': 'jcaaeGrh9NtoVSani2fysOBuNBslg3KhbtB05BQxoKU=',
  'assets/lab/examples/arm/indice.json': 'JWZGjAm31NF71NP9eUaDJ16apukrbFx2QXbKsXmIADU=',
  'assets/lab/examples/assembly/01-aritmetica.md': 'GVcf6fa+YdpoUkr9DvrC1i/t4e0aBipJT6VnH30nwTk=',
  'assets/lab/examples/assembly/02-memoria-e-testi.md': 'bDYYWNUljFLeSxBBNcFJU15wOc90xvMcXgb2Phb+Jt8=',
  'assets/lab/examples/assembly/03-decisioni-e-cicli.md': 'nAyxgFqhBQoan3MewBhJiETksGaw6koD1NZlnW3g8vM=',
  'assets/lab/examples/assembly/04-funzioni.md': 'ZydKd0AIrqRXakO1yREhuFsz77Nm1qLsAdOEkSAfp3Y=',
  'assets/lab/examples/assembly/05-bit.md': 'E45WVwoLT7iRo8+2P/dX/HCzAwuhRrmlVv2DlI1ncSg=',
  'assets/lab/examples/assembly/06-schermo-e-tastiera.md': 'hlWfyWwS3PsRJsDwx/gBQDXjQYmdu/cLfOs+XWJwf6M=',
  'assets/lab/examples/assembly/07-algoritmi.md': 'tLg3r5DveGpZW/I6eaR0HYj6aB9Mq7k/O+NzsbDsMgc=',
  'assets/lab/examples/assembly/08-codice-sicuro.md': 'mYS1Hgf7KhmLfWk3VsPuDnyIgMe9dgOcwS7yrmUXKtc=',
  'assets/lab/examples/assembly/09-programmi-completi.md': 'laCrgS99w2ZOwbs2OxJ2SyNln7KB/JrmsYlZkO2/i+E=',
  'assets/lab/examples/assembly/indice.json': 'y9FmEbsVLnfbHXbDEyW6LjsUphHbUa6GiWX289+K6Gw=',
  'assets/lab/examples/cpp/01-calcoli.md': 'XxEbOMmjlyXJ9/4ZMYoLnHZe9l7ZpPUpXBjhw4wgk60=',
  'assets/lab/examples/cpp/02-decisioni-e-cicli.md': 'KxGPVLYqK2bjjFGKL8AOeYQuePZw0la5sOclDaHyMnc=',
  'assets/lab/examples/cpp/03-vettori-e-testi.md': '3oCESjzeISbpO0CmyHVgSyLhB2Jc1zxaQG8uWse6wfw=',
  'assets/lab/examples/cpp/04-funzioni.md': 'YJ3mKgOkzRAbXAbon3erJB6yHGYS5Silh45YK1RNcHw=',
  'assets/lab/examples/cpp/05-memoria.md': 'YDr2IIUy4C3+AjhgCwb5wKNwCRWGQDTevE0iR5SQr8Q=',
  'assets/lab/examples/cpp/06-classi.md': 'B0qyDtu7d7EU9N2phqWOl/r3DKh7aBMENxhkBySb71Q=',
  'assets/lab/examples/cpp/07-libreria.md': '08NrtHAoAXUoe+TOJCmy7Lvts1lz0zoxCoiJwmlfgT4=',
  'assets/lab/examples/cpp/08-algoritmi.md': 'MgzAXT3dqq2QzBisamiUx/lRtTcyylLYzJThhjJnYUY=',
  'assets/lab/examples/cpp/09-codice-sicuro.md': 'IGafgdO8eyEqSWotJe8XYAd2kLubOSegbe7ViCIrzHA=',
  'assets/lab/examples/cpp/10-calcolatore.md': '2Pku282+8q8ObTqF+90OVDGcEepGldbov2Tgw8qNEEM=',
  'assets/lab/examples/cpp/11-programmi-completi.md': 'r7WJXaMfhLdGRfz+dM0bL7HEilDfmiY1iVQhaXOaUUc=',
  'assets/lab/examples/cpp/12-dentro-le-strutture.md': 'SwzrnkeNlubxy6hzxCb+OcuZAK8nH8p7P9AmOnw/a50=',
  'assets/lab/examples/cpp/indice.json': 'AcH+RTajFi/GZHDR2aDFaUT/UWw5+i52Bv/dpjc5L0c=',
  'assets/lab/examples/java/01-calcoli.md': 'sJvTirKGnZWgf2Cl/hH33/Q3FF8bcoNcArjOurARO/U=',
  'assets/lab/examples/java/02-decisioni-e-cicli.md': 'i9D5vD2gnUYzBm3wDY8+iWtab0uqe38pnDZ+Lk24hmk=',
  'assets/lab/examples/java/03-array-e-testi.md': '/aPpKyjCScPXBxa/Vvt50DvwIsWhbM0+JR0TzauYD8k=',
  'assets/lab/examples/java/04-metodi.md': 'TYvXgJSBfLXnBnMYnmdEsacr7VaFO52oFQzRKcX+B9M=',
  'assets/lab/examples/java/05-classi.md': 'iVa2kroB0lDgDB2nOnw+wsVbpfHIcLqW9Zs8ePTeHKM=',
  'assets/lab/examples/java/06-raccolte.md': 'ABND1ZP+CS64qrue1OpZ5JG3eGZO7Pl7hOjI9sV1/Jk=',
  'assets/lab/examples/java/07-errori-e-file.md': 'o8HFtY/4Wwt/tQLzEdbCGijxkysEVbgAIzG1Tvo94eg=',
  'assets/lab/examples/java/08-lambda-e-stream.md': 'tFkvvA+kleqGH1yCko1jiMq7ibD3tOiNr628b/VKFLk=',
  'assets/lab/examples/java/09-algoritmi.md': 'ly9BUze4LZRYMayWL3tcn9sRgi9Tmx5E4NWlmXy3Gdc=',
  'assets/lab/examples/java/10-calcolatore-e-sicurezza.md': 'EDZ2WWISzG77s6ptx+Q0KqJStBvxCNKkyR0oqS8Wen8=',
  'assets/lab/examples/java/11-programmi-completi.md': 'WNv5V7m4l3j8ePwYoMN6SktEgNxM4pctkAvLa3EVbFM=',
  'assets/lab/examples/java/12-dentro-la-macchina.md': 'na4jkoukB4W/35n8hPRWUDtTw286ytB77uG6Kbe1o8k=',
  'assets/lab/examples/java/indice.json': 'O5WAwU71oul/6+8vmFn7RKEtsRwIPvBSv8No3UqGHeo=',
  'assets/lab/examples/python/01-numeri.md': 'lkouQawAxjXiDngcyrmAh0Uv7NetN31m0NPs12ATZ/g=',
  'assets/lab/examples/python/02-testi.md': 'Q3/2sMXsFabCcTCdIufmjHZTAi+p47c72jp3vrz8TgA=',
  'assets/lab/examples/python/03-decisioni-e-cicli.md': '1UJRuOplVAqmqdT9mYClfAgMnNFxWNXDDufGzqejca8=',
  'assets/lab/examples/python/04-liste-e-tuple.md': 'BNAop+fVLyw6IKj4LbQ8r/E3Rlm46AIJSA7rjDRm1QI=',
  'assets/lab/examples/python/05-dizionari-e-insiemi.md': 'urgVnIrSRj4JUV6q/fVHkS/kk9CAtXmrFdoz8ENNVDQ=',
  'assets/lab/examples/python/06-funzioni.md': 'PjHkBmnIs/k3GS+crsRxGxxZQr1buVsM6K9E4NFa9vI=',
  'assets/lab/examples/python/07-classi.md': 'JPUiUThlc8hjnftdN1DrT5xBzlb6eSaTfCU9g/5ZV2U=',
  'assets/lab/examples/python/08-file-ed-errori.md': 'xRIS+gAnCIQoMOEQfFyJig3vSNkx5N46ESYJHXWcfhg=',
  'assets/lab/examples/python/09-algoritmi.md': '5fCbYomIfEXgI/AEozWSz6EfLSxukd5ga7OHk+vnGd4=',
  'assets/lab/examples/python/10-libreria.md': '2UlE8i4+2oGgTCxY3q1uApT6u67YFNliSGBrE2bcHmE=',
  'assets/lab/examples/python/11-numpy.md': 'QRaFW2mX1GEqt3YJxAjZAi7Q75VTNnQfignOABGdpIU=',
  'assets/lab/examples/python/12-sicurezza.md': 'Ret/QmZ3lVvm+9C7+Otl6HlhactlCOa0AFUexds77mw=',
  'assets/lab/examples/python/13-calcolatore.md': '6cb79rSRJ2NFKfM7QOFmGiiTyLHK5FlbnKLgCY7w8Ws=',
  'assets/lab/examples/python/14-programmi-completi.md': 'R2WHHqXCB9YwrRjdiUkRX5YqUt751cEaQnC0p5GTLE8=',
  'assets/lab/examples/python/15-simulatori.md': 'Ub037tqqK1vsPms+1UCYW9Fl3uLJCpZ6XzRofwXuzNA=',
  'assets/lab/examples/python/16-dati-e-modelli.md': 'newXShQ7VHFIbB96C69lmXSbnDZn/Vg1HOE2vwkIAbU=',
  'assets/lab/examples/python/indice.json': 'ONq8pdVjhCkueT+sswZx7/vOLayIDqt3Xifr1SSr208=',
  'assets/lab/examples/r/01-vettori.md': 'Yc8szKU2lYDX28e8Dt1yIx4WlwLqCnCsObk0m43E2LM=',
  'assets/lab/examples/r/02-statistica.md': 'Z76Pp6tcEGOt2SvTG4ag2X8I2FnHFhSJhE+ypxbXL9A=',
  'assets/lab/examples/r/03-tabelle.md': 'Oeb3PdEX63KA0K6sOJJFsewSyk0iBv5gr84pJ/DLL3k=',
  'assets/lab/examples/r/04-funzioni.md': 'IHM2HgGK2lT5jktcJX5d8IjamQ6IKbxbNPnVOyY6nao=',
  'assets/lab/examples/r/05-grafici.md': 'vMsCegrugrxHdgaOLqnCiDU2xlmSGZ2hVOzPZZLxgbk=',
  'assets/lab/examples/r/06-modelli.md': 'CkVc51XpFUSQ4UfplTbbetFRIRtssYQUs0pQn4fOo/I=',
  'assets/lab/examples/r/07-testi-e-date.md': 'Y8zayLvSbURrcFppDdECHExIMkmsNRs4MuotJ6lXXhs=',
  'assets/lab/examples/r/08-matrici-e-liste.md': 'vLj6fPsLeUN18P1VoqfnQSJCW/GybrA3+wSlpmyAfTQ=',
  'assets/lab/examples/r/09-simulazioni.md': 'R0QLB/MZEn8/0IWGf+3DIJ6kTjpzlHEjoyuJMsZcMhg=',
  'assets/lab/examples/r/10-calcolatore-e-sicurezza.md': 'YbfOGZOqzUUWqh14OIy7EC1x6xtZsUUC3wXA06/t2/c=',
  'assets/lab/examples/r/11-analisi-complete.md': '8z9KxF9AiNN4ZDN0l1BSqeTgteblZZqd20+pxWuSCVc=',
  'assets/lab/examples/r/12-programmi-completi.md': 'DTLI54b2rufHEBbO4uwZ6Tct7OasJSe+XwsJ7jYADeI=',
  'assets/lab/examples/r/13-preparare-i-dati.md': 'VV0JKh61HsDAWMxlymv5S0o86Uc2MFHjVk9536L99wI=',
  'assets/lab/examples/r/14-modelli-e-previsioni.md': 'ElptTNyuOelaq3Z6KPYPCyNYfxeKsg1uqzWRm7hB+EQ=',
  'assets/lab/examples/r/indice.json': 'yvBpZ1t/Wqy2B6cUtbsgSVY+TCGXhej1zn5gW/p+hxQ=',
  'assets/lab/gallery.mjs': '0C2onhECCxEy2QSXd0AprZUP4GobGY9GR7NJow3C6dQ=',
  'assets/lab/highlight.mjs': 'lqIKRQV9mOIo0FsYnZxqzePAmm3AFMrSWEcfvVa9WDc=',
  'assets/lab/inspector.mjs': 'xlSh8Dk/tir0tcvgAAuY+nie7B3lGTqO7XNfQpoQfqA=',
  'assets/lab/lab.css': 'KbFKGXdNOu2sAn8oLfL+EPynaME2gNDyzDcCup+7cKc=',
  'assets/lab/languages/arm.mjs': 'mZMZpuUhj5/bXApl/51STbs/Z8J2J8t8rxRyk2OROaE=',
  'assets/lab/languages/assembly.mjs': 'wI09ro97BhNROkNFugwpRsz2KTiZhHACQ4+XKq91qdA=',
  'assets/lab/languages/cpp.mjs': 'tp4LFKAs+AhPwcEUPHPYMhoPshzQ0Lm1C2SwvCrT2I0=',
  'assets/lab/languages/index.mjs': 'ubZM2oWAh9Jl55pjKkMakSuI3rzx206pH+LirW0A8M4=',
  'assets/lab/languages/java.mjs': 'lJn8K8xKWhvApY4gi8YIA6BHogEJhi89bFI7TklI154=',
  'assets/lab/languages/python.mjs': 'nuvY44n7ad4bsNksL63HWD70FOZDs6y2qAgBfBV5zHA=',
  'assets/lab/languages/r.mjs': 'qompU6d/FKCC2hO/7olhn2dxmuCixdEh5/gr/x4ujb0=',
  'assets/lab/lens/bits.mjs': 'CB3gpAMKJOfrA8NMhBw479dwIfRZXnQD9b3lSmYqeuI=',
  'assets/lab/lens/cache.mjs': 'gNZRBxDpDt70dUt1NvwCjM1kwtZ6bJhfBTSiSoNgvWw=',
  'assets/lab/lens/calls.mjs': 'ROuaytey0I/ByM9tnYAGKyf/azhoUfxCJ/JzluLXS0Y=',
  'assets/lab/lens/code.mjs': 'ZpqfIaBRfhMCzLMSWDtY4MiOh2Q2YzhOJf23T6tAx7g=',
  'assets/lab/lens/files.mjs': 'OCW5XboMDh4XCpw38n5eXE6dGc/KeFOMe0TO+F3LBCg=',
  'assets/lab/lens/lens.mjs': 'MmNqcNl5S3kzFjztJ+WlaMc8gVaqqHMadAUUQ+i7gac=',
  'assets/lab/lens/levels.mjs': 'TuAuCH5a11Uid7H7IORqiyrdMvIJdVjYsK7HVIDiqNw=',
  'assets/lab/lens/menu.mjs': 'cd3Nes/C22NGNCQF1z5OzQ0zK601xRsHCdV8ruU4b3o=',
  'assets/lab/lens/road.mjs': 'PE1zbWhMCliG8GEknYDG6iQutbG4k6YpRp205WaqiCg=',
  'assets/lab/lens/sketch.mjs': 'C4X/i0X8zZdNw65hJOFZCZx/wY0qZcvqmyb4RnwQEmU=',
  'assets/lab/lens/system.mjs': '3ENfZBcibFBZBmdQYVGo0Y1JvAGjKMpqXIdamn87DX8=',
  'assets/lab/lens/why.mjs': 'mt4WH5bqcT2SQe37Kp4RTqOHY8wM48Pr4qGCJDXshjw=',
  'assets/lab/lens/work.mjs': 'NXfZAQE/FD4Ylsu6Cgw5U6/TQUi4PglbuziSRbdOf1o=',
  'assets/lab/lesson.mjs': '7qQemQ25HjyB65gsZV+ArjGa6HGBuE+zqH/Zl+Sr6KE=',
  'assets/lab/lessons/arm/01-registri.md': 'T58tuKfugvTvnKUQQbVp2qrpwnPmCAyyjcLVDrgI2OQ=',
  'assets/lab/lessons/arm/02-memoria.md': 's/0hq/3YuvvZhfm2B0UPwAHD4z7K1HLSvKJnBqHt8lc=',
  'assets/lab/lessons/arm/03-aritmetica.md': 'gUs+ES1goBDBMb+ek2zRb/m6zuzgiyNawP6/IxQwmgQ=',
  'assets/lab/lessons/arm/04-salti.md': 'xQRwOIfytFfTwBGJM15Ww6QLlWOR8juQrf7FOi/m92A=',
  'assets/lab/lessons/arm/05-cicli-e-array.md': 'LvVlnYhS57goAp34ZNEPUqmX+8/1zZMDkbEqMBtRyzc=',
  'assets/lab/lessons/arm/06-funzioni-e-stack.md': 'qWnemVWyCv8DaZRbdZdeU4DOJr1cHfkgnEnCImRL93U=',
  'assets/lab/lessons/arm/07-ingresso-e-uscita.md': '7v++F2GfBTjBdjbtyR4O26i69PFmJP+bAR6XgGJYQwU=',
  'assets/lab/lessons/arm/08-bit.md': '1mXv+B8MNWHDykw2KGwtKl3Csp5XnU/0GuI8VQF4G+8=',
  'assets/lab/lessons/arm/indice.json': '+mewB/eH6ATFP5KNt3uazaerVvvk2ICgLtFK3ghzb9Q=',
  'assets/lab/lessons/assembly/01-registri.md': 'JlrIvA0fPUsHJ8xiuRdm8sC3k8+Rrh8438sTaa9HSeA=',
  'assets/lab/lessons/assembly/02-memoria.md': 'tYOMDyh6k6VWvvidCkDDgADNXp4ufVOEgguhHgVePOo=',
  'assets/lab/lessons/assembly/03-aritmetica.md': 'vMjNK/0FjznWYqHfEWHEVugcfyEy2/2JlNVtH0CyDk8=',
  'assets/lab/lessons/assembly/04-salti.md': 'QJHc0oZKZLTvwwT8iOk6dOfIv2+3f2DaWtXXCVi0zLE=',
  'assets/lab/lessons/assembly/05-cicli-e-array.md': 'ckwTWMItzFH+VKr5jzfcjIOlqv5VkuK8euJeQrhZFt4=',
  'assets/lab/lessons/assembly/06-funzioni-e-stack.md': 'U/PpVco6cHq2Z0xi9Wvfej7wmQDmHS1rBdrkqkgATlo=',
  'assets/lab/lessons/assembly/07-ingresso-e-uscita.md': 'fFkXKBUp/qiAWcueFSIiriiZjZSFRxBVXywlOkM4TO0=',
  'assets/lab/lessons/assembly/08-bit.md': 'oAmsDfoSFi+g3gn0vCpL3DPP4q9xyOLyDcl7nXdoe+w=',
  'assets/lab/lessons/assembly/indice.json': 'SNU5ZUEm/kQqeK4O8pVW3ayYJLRzRF2S8JYeBMw/HRs=',
  'assets/lab/lessons/calcolatore/01-macchina.md': 'OT7+Nan1huh0TjDv+mKuRBKLoxsTb/uVf2M0IPH7UME=',
  'assets/lab/lessons/calcolatore/02-dal-testo-all-esecuzione.md': 'R4tUJqqxlCH79n0ubaioWd0+WPGppaV8C3fejfWy7NM=',
  'assets/lab/lessons/calcolatore/03-numeri-e-testi.md': '2cxNhk8kK3g+OdITz5lVxyZSPSL8NYKEowTUScRul0s=',
  'assets/lab/lessons/calcolatore/04-memoria.md': 'YzEQgp5uPvB4N5fHr56AsIAingOENYy/Yp6fGdbrEaU=',
  'assets/lab/lessons/calcolatore/05-livelli-della-memoria.md': 'mzjvL5Ev3gyME4t2dMru1q6W+0bPVKzlopAo5KKRv3w=',
  'assets/lab/lessons/calcolatore/06-sistema-operativo.md': 'yAqm21I5y+//LYgpLNZXw7r6KNvR8MNEK8ZGL9DMkNo=',
  'assets/lab/lessons/calcolatore/07-costo.md': 'XGP3w2I2sTai6cw+2DO+ML2R0mVQQ6FaRHkzDgcHiW4=',
  'assets/lab/lessons/calcolatore/08-porte-logiche.md': 'rj1dd5Hrr1x6136Qd7z4hdb3cTcDZ1wEJgF+o/vPmEI=',
  'assets/lab/lessons/calcolatore/09-molte-istruzioni-insieme.md': 'ESzJPhVzt3XA0qPz6AuMc3VI5csy5LPwslzI2kgLteI=',
  'assets/lab/lessons/calcolatore/10-processi-e-memoria-virtuale.md': 'QQvhwC14Q12sOwmmH4P//JdU212vBVm9/qpi80AiS0U=',
  'assets/lab/lessons/calcolatore/11-piu-lavori-insieme.md': '/PPr9lcR0xnWR574JgxamK/Q6JcMR4iw/t8qH4ntPP8=',
  'assets/lab/lessons/calcolatore/12-dischi-e-file.md': 'qxnleO5w5ezwggiUQxhwwWALSmRLuA5lnoxhxpeD6/A=',
  'assets/lab/lessons/calcolatore/13-dall-accensione-al-programma.md': 'HmdzUHTXtQFz1mtyOtkOOkEx3hGfyDVBwFSE9wU17wg=',
  'assets/lab/lessons/calcolatore/14-dal-sorgente-all-eseguibile.md': 'BecB3+oQkdTV1PkHJrWCk/Of87l27Tw/xj0pk0v9GfM=',
  'assets/lab/lessons/calcolatore/15-due-famiglie-di-processori.md': 'WxO/SuuCzWBrC5A6fqtRc65rhHuYLXx3QqvxbXJLrSY=',
  'assets/lab/lessons/calcolatore/16-un-messaggio-in-rete.md': 'dzAjpvYToJ2OwW2iaRqxBYfg/dZ88lnZzdfk+hoxAd4=',
  'assets/lab/lessons/calcolatore/17-la-scheda-madre.md': 'FukcdHIAZPzWRDCMgRL+UtyezbCgkNImnV1C75q4iPk=',
  'assets/lab/lessons/calcolatore/18-dentro-la-ram.md': 'PF2lkGdhhwTmrmMokJnQgjAAZ7bKpMtgYvtyh2x3qAs=',
  'assets/lab/lessons/calcolatore/19-dentro-un-disco.md': 'vdtCiyw1ljIeqYRFARraTisRE4dQzdFi3xRnTbfgAKU=',
  'assets/lab/lessons/calcolatore/20-dai-numeri-ai-punti.md': 'VjiwTl6HRIk60FtPiQW28hY5EDrcWzD/tgfFopOpHSo=',
  'assets/lab/lessons/calcolatore/21-corrente-e-calore.md': '+K3E2WN3uV5USPKK8OSKlE09oz1QFYPZOG/diY1Rgdo=',
  'assets/lab/lessons/calcolatore/indice.json': 'gEwjQYNRBhne5hg732A1enAn+1atf8poejZywMKHEF4=',
  'assets/lab/lessons/cpp/01-struttura.md': 'HCmMZx4PVN4OrUqGL2de1Dg2hLPI/VwObnbsv9ZNNTE=',
  'assets/lab/lessons/cpp/02-tipi-e-ingresso.md': 'dfcuU8im2VYgsdLgk3Lk8TZHruA2sHylVRq8z8OV4b0=',
  'assets/lab/lessons/cpp/03-decisioni.md': 'RTCU43zR/lCnG4TNFaQwzp2S2AvJjSN0gv0i/tOzeNg=',
  'assets/lab/lessons/cpp/04-cicli.md': '3dqL75ikYV9Y5uYmEWKF2K18qUUT7374YWQd/IGPpy4=',
  'assets/lab/lessons/cpp/05-vettori-e-stringhe.md': 'JgivwTYuUPXoIrrWbNjEhvtjshtL3O69LQVgpvyEU9Y=',
  'assets/lab/lessons/cpp/06-funzioni.md': 'vMrW7bB/ASdUF/qGuxjpsv9yrEMM3Tt1hQNOqO0u65Q=',
  'assets/lab/lessons/cpp/07-puntatori.md': 'j0K5cRaYZT58UD1eVOZzlV6MStbJDKClXA/2zxwhQaE=',
  'assets/lab/lessons/cpp/08-classi.md': 'faD+jV3X5Hhdj/QYoBgD2A3prxAPmtQ/vEPW2mCdnn0=',
  'assets/lab/lessons/cpp/09-libreria-standard.md': 'ICWpDyBMSbDxpPyTlPy5ojKoNEHMR527pRpysnaR/eI=',
  'assets/lab/lessons/cpp/indice.json': '1TVdcpYWtdttJPKrJuZfwgbUC5S736jP+//c8AEg36c=',
  'assets/lab/lessons/java/01-struttura.md': 'yed+n5y08hrMLbRu+7vnUfUSiAGHqXpQiVVstDLwsUk=',
  'assets/lab/lessons/java/02-tipi-e-ingresso.md': '+nC9MqrpNn9r5+Lh9wERurmJ0CUPN1MTCSgS4T5WLgs=',
  'assets/lab/lessons/java/03-decisioni.md': 'v6lIeqWjAEP7pfQbdbtUnBsllmvZvok7hql0/+gML+c=',
  'assets/lab/lessons/java/04-cicli.md': 'vYxb0lwKt2zmtc2X7q7piezBTqui0azKPooKltDtyFk=',
  'assets/lab/lessons/java/05-array-e-liste.md': '1/LkkcPm25hOU/gkaVfTugAN51Ey9EA/CfQ2IeL/ItA=',
  'assets/lab/lessons/java/06-metodi.md': '/YdcxxwllqTv8O3tk9RPLn0nOHRti4vAj8ae+HbkWVI=',
  'assets/lab/lessons/java/07-classi.md': 'dVJ/3p2svFvmyapKvobw6+5eMSm6LR1uQujVRHxIQ0o=',
  'assets/lab/lessons/java/08-interfacce.md': 'pVyXUYPHaVvawVrHjlULN4y4yb+x0mQ9pAyS5Q9yRlI=',
  'assets/lab/lessons/java/09-raccolte-ed-eccezioni.md': 'lMkWfb33n1g4BquZWR5TZZnPdpWp561idbfKthYW9a0=',
  'assets/lab/lessons/java/indice.json': '8OECMKBPPtcgkfU3AkiFBEe4cloq2wby1lZD1IYV6bI=',
  'assets/lab/lessons/python/01-primi-passi.md': 'DdtU3vZrpIz4UTU9MsPKhPSzg9ej7eN5w7ZxNI6ie0Q=',
  'assets/lab/lessons/python/02-variabili.md': 'vLhwCpRJDaYSpsLRIX6P+UzRLaWfP5r0DVSxL6EXN2U=',
  'assets/lab/lessons/python/03-decisioni.md': '20yYeVlhhw/VyiHRe1jsABsM38x4RahCUL0s7LaCCGk=',
  'assets/lab/lessons/python/04-cicli.md': 'qIsnOTErGPCvyCrihTs9zj+fR4A2NvM3pbt03df6fRM=',
  'assets/lab/lessons/python/05-liste.md': '13STDJDBaVv1z6iX4dXqlY+lTlD/Jhwijqqd8AfXa4g=',
  'assets/lab/lessons/python/06-funzioni.md': '7HvUltW+Aa+7/5FqwCpUk0mfnH+wX/eKk+cKviVYKRU=',
  'assets/lab/lessons/python/07-testi-e-dizionari.md': 'pxrNn6jZJeLiFS95gCerzlmlYmnrl5aXAX7gL1mGmXc=',
  'assets/lab/lessons/python/08-file-ed-errori.md': 'ZAzlH58lf+hUx5c5/wnn87TVHaJ19uNKev/Nu4v48n8=',
  'assets/lab/lessons/python/09-numpy.md': 'xSJDbjoTEPEY0AZJ3zEIg2vlBCNshEYOPEzNqKFVNC0=',
  'assets/lab/lessons/python/indice.json': 'ZhtdI9kaPx9s+bJwwYWJG15Tf+8B63CU8wYpv6utt+Q=',
  'assets/lab/lessons/r/01-primi-passi.md': 'EuMunyjuaNDjIurggtoqSaSBbw4dfxp2p4qMVG5XemI=',
  'assets/lab/lessons/r/02-nomi-e-valori.md': 'mMM/EPt/qLn01mbvCT0nUuar32wHx5MBJQ6FZn2dVSo=',
  'assets/lab/lessons/r/03-vettori.md': '+oxS94cIS3FhJVGnUlT8flJb6k4TBiARTSmwKIM+aOc=',
  'assets/lab/lessons/r/04-decisioni.md': 'WoBLEzHhbtHhbpcCfZE6XMj2kbGm3pX4AXGkDFiA4Wk=',
  'assets/lab/lessons/r/05-cicli.md': 'tlpZz/pUCyLEiVNtJbZXDHqNh246CqPZ2THrg9LtVW8=',
  'assets/lab/lessons/r/06-funzioni.md': 'HbaUTC1+KX7vLq4qivHf/WM60pz8WGM38/gOPU3VTaQ=',
  'assets/lab/lessons/r/07-tabelle.md': 'jszAYs6g02h+sTnHaTvRqVdpm4RuHa19DYAfHiVgCJ8=',
  'assets/lab/lessons/r/08-testi-e-liste.md': 'gcKRNggAc4J0Iu8L7wpG662xFxUDKPzb10Dn1jxP50I=',
  'assets/lab/lessons/r/09-file-e-dati-mancanti.md': '6mtEsK4+dAEzOLJpTZ3p51EJNG+jD/R1UU9po77Fu+E=',
  'assets/lab/lessons/r/10-grafici-e-modelli.md': 'gOu4mM1Wl7J3W6RlRyE1nzzV3BShAq3cx6EHvh6NBkU=',
  'assets/lab/lessons/r/indice.json': 'mGb0MKumPGbLbpOwO1nhmvQ93SSf7b7+Lndfwnej7D4=',
  'assets/lab/lessons/sicurezza/01-di-chi-ci-si-fida.md': 'bb+S6wL6HVehXvY/8Py071o+yjb9mJB3n788Josjh4k=',
  'assets/lab/lessons/sicurezza/02-oltre-il-confine.md': 's7qz0qQqAh1t6ZYITp9GjFxviVQ+qZXvBbqBiy5Im08=',
  'assets/lab/lessons/sicurezza/03-numeri-che-traboccano.md': '+DhDKNffJM0D4bPnm3ZogD8Zq/2/QI3Vo+WaG5m1ADQ=',
  'assets/lab/lessons/sicurezza/04-quando-un-dato-diventa-un-comando.md': 'a2jEj/TR02GbUv6z6wKRL03SaXw0yJPjPeQcyEDYeQo=',
  'assets/lab/lessons/sicurezza/05-password-e-impronte.md': '9/WjY4bhxZFYuvTR4fKv/erHxIVEEfeV8CH7uay4+vw=',
  'assets/lab/lessons/sicurezza/06-caso-e-cifratura.md': '6vQdikpoH/OmXlqGZUD6nNXfUkx8LDB9X4pd8kCd6XM=',
  'assets/lab/lessons/sicurezza/07-fra-il-controllo-e-l-uso.md': '6kR9bbRXnNCR8+VoEa0ZVkzYJUS5J+ZLcUnY+pOfGtM=',
  'assets/lab/lessons/sicurezza/08-quando-qualcosa-va-storto.md': 'ycTMjTd73L3857hHVgUVemDVTaMKKhja63JBUEMNh/U=',
  'assets/lab/lessons/sicurezza/indice.json': 'RGmC+05QFLlLWBXj7QLDzcaNrVAXaH7kkDSLKpo+9ak=',
  'assets/lab/notes.mjs': 'LQkqnK5f0C53j4cIHxdWDUG2Tz0KUEukfkbM3diGLkY=',
  'assets/lab/output.mjs': 'RwDicPVCC8CCtTYb+/T4jLjVRXnTnKmNr05D5CcS7+U=',
  'assets/lab/player.mjs': 'ypUHrt3+S4dK+OrM6xLszKvX9EDIs8otWHij4FMUqKU=',
  'assets/lab/project.mjs': 'Ajv2lgN+yEDR4Ukicub7vqK4cN6QgW9cvgFKQix6tHg=',
  'assets/lab/scene.mjs': '2rxJoywDq4T1nbb1zVicW9eU0kQzQqS2x4Py6B/zf8s=',
  'assets/lab/session.mjs': 'wr/eal4KrJVdCr7LgE3iYzfsRnRtyVS+RNkMhYgw/9U=',
  'assets/lab/store.mjs': '63pTfoP2sPIhPS/qniY9kZU9WAl9YjHrBN7XurWb15U=',
  'assets/lab/study.css': 'o2q6hQnhQXIWW+7dLzn+qZqebC3xNsxw5p8VEVXeZOc=',
  'assets/lab/study.mjs': 'pN7yFlDgZawSuPg6sgm0iEdgEhAAx7zYgwtpYP4Qn8E=',
  'assets/lab/theme.mjs': 'W3E1ngcERiqHv+dplrXz2+Ve+w4JgEkFHRPLtWfy6Hg=',
  'assets/lab/trace.css': 'jhxrlit++UDEx89D0vLkFCRLLgYlgcBFfwtApe5NCiI=',
  'assets/lab/trace/board.mjs': 'eanrmwqnlfLBWeW6O5Qe66Er/D1IllXzKKWaatU43s0=',
  'assets/lab/trace/r.mjs': 'CaU5fgCAIArtLtjw3Nr3f5gmrnNftDq3edRoy65QxwY=',
  'assets/lab/trace/recording.mjs': 'EljGkx5o4pSwQSbT5KCShxQHEaTgRywhAFthus96VTI=',
  'assets/lab/trace/replay.mjs': '7Fm/jA6HytkpjX300eVJB6RdpTdiNAF4FifwWrUCoE4=',
  'assets/lab/trace/tale.mjs': 'BjEmGNXeu4vQC5Art4kk3Q+eD+BlW4aY997RE5y1hIQ=',
  'assets/lab/trace/view.mjs': 'B897QbBWQK03M94vkSB6yW2p1JkJ34bsvRi5Pe68p0s=',
  'assets/lab/trace/voice.mjs': 'jktw7MC7JDra8291C2Hg4svYsgc0wIaVz2xSu6lTpEc=',
  'assets/lab/x86/assembler.mjs': 'C/L+e1EThLoN0ELkGH9FZ/Hh4m7wqTMbo9S2lRqfNvY=',
  'assets/lab/x86/att.mjs': 'sCIf8BmhnG6ek0x7NwpYWw0VBQ+KFFptV/mYLWcaF+w=',
  'assets/lab/x86/encoder.mjs': '+F2Tsnpo7P945MpNb0KOll5tD5B7pSVrAws+FA7u2RU=',
  'assets/lab/x86/isa.mjs': '2NhFxvz5qLBnuDFbt5eHNG9Q1de6ENvjhjiw8aj9cIo=',
  'assets/lab/x86/machine.mjs': '1jq2kmaulbp7hA0l+yBVd1TvBiKhLoAzp/eSkQsel/0=',
  'assets/lab/x86/processor.mjs': 'QThe1HJKZd7SHrWybLU5vIAhqphT1SobBHxeePvwKas=',
  'assets/lab/x86/story.mjs': 'FJcSXAlKRNYKtqEQp6u/ceXJAWsZEVP2QBY/vbXNQaw=',
  'assets/lab/x86/vector.mjs': 'YO8UsH9suyzngGlmjWqDsuhNKL2qCDlgK51p39EtAf8=',
  'assets/mark.svg': 'pjfA+kAgEhPXnGqXGc4VrWJcBdXrT3WBRwO+zV00MAg=',
  'assets/notebook-csv.mjs': 'qTaua+C4I7mFynOC35vpi1X0DcSsg9XDtgfK2Er+vYc=',
  'assets/r-worker.js': 'ZnzDkVRPMYTjwQGwnVbXC+ssTyLQoFokcQBLHkeFSEw=',
  'assets/recover.js': 's3uoFqtBLe7s5SQy/tErQETs3Y1XUa50MdvucaJpVgY=',
  'assets/rmd.mjs': '3onwXBBXz8SI3C++rJjBkBaSjHuq+bsseAYRi7HC0XY=',
  'assets/security.mjs': 'hDwOvxHDyyv2VD4mtqfWCxIekOPZNk8mTC2SNd1qVL0=',
  'assets/signature.css': 'oaZiuV4ErKn35mePEtuQmq7jDPyVGmllMVW+cIaZo7M=',
  'assets/storage.mjs': 'dbovmqHpB3bbozgXxRIe5c64iGGNFsFitYnemgJ9gCc=',
  'assets/symbols.svg': '0VuRHBmFFfteSnjLqMNukJzDuUgWEjrkMGDmya9l6pY=',
  'assets/theme.css': 'XAaK46W41ZKpwf6yk5g26OKBLZgyX09Ap9eMMQjbDyc=',
  'assets/theme.js': 'AlUjxr46zYcLyjoOYy9ssHQoNswhPvcWZWP/2m4i8kY=',
  'assets/workbench.css': 'sI/1TfxIix6i5AtVWwChBnFp4MX58eS6NnzGNLVEw5o=',
  'assets/workspace.css': 'HUPKNeCyEpOLKgo0/+ElrZ5HpdgAjyUn4dOnXZw5PJk=',
  'assets/workspace.mjs': '2uyfGaxOxFqKiRzW0ZhnDx3sLAuLPwVaDCvyAgforNo=',
  'assets/zip.mjs': '3u4HqcRVk5g7gqJuqec9LlNfaTGfsBbY5Omv9KSwAKM=',
  'crediti.html': 'yEyUoQr+VplVGf4pqkUHQUfw3GYUEzQ8pl8ZsNa4nnM=',
  'index.html': '8DSKJClcrbheGdT4uUQzh307c8uvl8TSKmF6tKuxyVY=',
  'lab.html': 'jAxbuNnFPkGE+yU6V7kabr3fqvqF3RjZvAxsmEsPtnU=',
  'manifest.webmanifest': 'XSXJ+yC8a36+y4MCYOAjErdvVY0PgfU+0miAymno1v8=',
  'r.html': '34brWujnXF2nfeZE1SSB7BiMheMUcCWiTw62/18r9BM=',
  'vendor/clang/bundle.js': 'Lp+m7QkHRs/W/H/Dh2ORDr0BTl1OleBPSYMIEUizoos=',
  'vendor/clang/lab-runtime.o.gz': 'SQHpo5jJp6ZBKNnpQ1CKAeEOsI9qea0QNk0KANiOQA0=',
  'vendor/clang/lab.h': '2B1X/GnUkWx/nluKMP+648nMgmTzG73XbGMtMxTauPk=',
  'vendor/clang/lab.pch.gz': 'a/0H+HYDdUOeOc+U8PAJxa7wNW9tbYQPFR+QDWCtotM=',
  'vendor/clang/libc++.a.gz': 'h4nhrJnWwD0XueR1nrEKYJIubFZrqJiGl0eqRFu1xNU=',
  'vendor/clang/libc++abi.a.gz': '4aIlndlJUDQ2Idb3gfn1HJHg9eWgDcKNHCo530BT+ws=',
  'vendor/clang/llvm-resources.tar.gz': 'cxJqFXCzAfgWcdHLJbfP7/erV/eWP/uKQRLp6igNmw8=',
  'vendor/clang/llvm.core.wasm.gz': '76ycUpDPgV+CaM8dx5qycZECnXTChSwg+L8VsMFfvVM=',
  'vendor/clang/llvm.core2.wasm.gz': 'FU8/OFe9KmRymAgyi2WCODS258v1o/LfLBTeREy/vy0=',
  'vendor/clang/llvm.core3.wasm.gz': 'qC72dS3bGsVuU622BHAwXCH50q9ckoZd50ZuRlfC23A=',
  'vendor/clang/llvm.core4.wasm.gz': '/tKhvJLcv08lAiyMj0a//bP7gJg9/i5Cy15vhkN6f7M=',
  'vendor/java/LICENSE': 'z8d0m5b2O9McPEK1xHG/dWgUBT6EfBDz6wA0F7xSPTA=',
  'vendor/java/compile-classlib-teavm.bin': 'IUjwPR/1VMgRTUNMuCbUxKutnYmN+C+RFdqmrBvhbbo=',
  'vendor/java/compiler.wasm': 'utK5hW4mPRhdCbs3faqF8loJWY2osoVBEePbU1jcPcg=',
  'vendor/java/compiler.wasm-deobfuscator.wasm': 'qqjAtv7DlNu/il+QCmaCTlVMcVfMnopALzekp98UTHM=',
  'vendor/java/lezer-java.mjs': 'IAaszfEz7MWhYbw58gWdU+DGd1a8ZqAfkdX8D1X87tA=',
  'vendor/java/runtime-classlib-teavm.bin': '9nel9qLp2qlKFDiYJzfnd4d3zyPsk+yjA+Saqd7kWhY=',
  'vendor/pyodide/numpy-2.6.0rc1-cp314-cp314-pyemscripten_2026_0_wasm32.whl': '5xbeinJM8Se4oKzPIA0TzB+YUCHfqZiUCF6mDBZ1Xag=',
  'vendor/pyodide/pyodide-lock.json': 'XcL8EZEIvBSMdFfchudnW1yH4cr9QgucNMHq73s2wBA=',
  'vendor/pyodide/pyodide.asm.mjs': 'IlFLi+aYDiigLIsdY4fOjf5mb8Tt+NVHz/Xc4p/02XI=',
  'vendor/pyodide/pyodide.asm.wasm': '4U1JzsqbSg4nTqkY86iY3i04gLblVzps/hoiZ+zHAyk=',
  'vendor/pyodide/pyodide.mjs': 'G7jMFPlAWqp81OAMEu3QqFOd6cwCZhjW7lqWY/Nn3HA=',
  'vendor/pyodide/python_stdlib.zip': 'K9M5ShRb+75bvJ2darkTaru5hsb+9sFCs6KWIieqXCg=',
};
const nameOf = address => decodeURIComponent(address.slice(scope.length)) || 'index.html';
async function genuine(address, response) {
  const expected = sums[nameOf(address)];
  if (!expected || !response) return false;
  const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
  return btoa(String.fromCharCode(...new Uint8Array(digest))) === expected;
}
// The copy of a file, if there is one and nobody has changed it.
async function copyOf(cache, address) {
  const stored = await cache?.match(address);
  if (!stored) return null;
  if (await genuine(address, stored)) return stored;
  await cache.delete(address);
  return null;
}

function populateShell(cache) {
  if (!loadingShell) {
    const fresh = [...shellURLs].map(url => new Request(url, {cache: 'reload'}));
    loadingShell = cache.addAll(fresh).finally(() => { loadingShell = undefined; });
  }
  return loadingShell;
}

self.addEventListener('install', event => {
  // Switch only after all assets are present. Do not navigate clients or restart R
  // in other tabs, which can still contain unsaved analyses.
  event.waitUntil(caches.open(cacheName).then(populateShell).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== cacheName && key !== laboratories).map(key => caches.delete(key))
  )).then(renewLaboratories));
});

// The laboratories already used stay available without network after a new release: only the files that have
// changed are downloaded again, one at a time.
async function renewLaboratories() {
  if (!await caches.has(laboratories)) return;
  const cache = await caches.open(laboratories);
  for (const {url} of await cache.keys()) {
    try {
      if (await copyOf(cache, url) || !sums[nameOf(url)]) continue;
      const answer = await fetch(url, {cache: 'reload'});
      if (answer.status === 200 && await genuine(url, answer)) await cache.put(url, answer);
    } catch { /* without network the file comes back at the next visit */ }
  }
}

// An earlier worker may still be active while the browser downloads this one.
// Only acknowledge the update page in this exact scope after activation.
self.addEventListener('message', event => {
  if (event.data !== 'lab-r:notebook-ready' || !event.source?.url) return;
  const page = new URL(event.source.url);
  page.search = page.hash = '';
  if (page.href === new URL('aggiorna.html', scope).href) {
    event.ports[0]?.postMessage(scope);
  }
});

// A page opened before this worker existed asks to keep its own files: the next ones pass from here.
async function keepLaboratory(urls) {
  const cache = await caches.open(laboratories);
  await self.clients.claim();
  await Promise.all(urls.filter(url => typeof url === 'string').slice(0, 200).map(async url => {
    const address = new URL(url);
    address.hash = '';
    if (address.pathname === new URL('lab.html', scope).pathname) address.search = '';
    if (!address.href.startsWith(scope) || await cache.match(address.href)) return;
    const answer = await fetch(address.href);
    if (answer.status === 200) await cache.put(address.href, answer);
  }));
}
self.addEventListener('message', event => {
  if (event.data?.type !== 'lab-r:keep' || !Array.isArray(event.data.urls) || !event.source?.url?.startsWith(new URL('lab.html', scope).href)) return;
  event.waitUntil(keepLaboratory(event.data.urls).catch(() => {}));
});

// The address in the shell: without the fragment and, for the page itself, without the query. A link
// such as Ars_Programmandi/#guida or Ars_Programmandi/?utm_source=... opens the same shell as Ars_Programmandi/, online and offline,
// so the page and its scripts always come from the same release.
function shellAddress(request) {
  const address = new URL(request.url);
  address.hash = '';
  if (request.mode === 'navigate') address.search = '';
  return address.href;
}

async function serveShell(request, address) {
  try {
    const cache = await caches.open(cacheName);
    const stored = await copyOf(cache, address);
    if (stored) return stored;
    // An explicit local purge or browser eviction may remove the cache of an active worker.
    await populateShell(cache);
    const restored = await copyOf(cache, address);
    if (restored) return restored;
  } catch {
    // Online access should still work when browser storage is unavailable.
  }
  return fetch(request);
}

async function serveLaboratory(request, address) {
  const cache = await caches.open(laboratories).catch(() => null);
  try {
    const answer = await fetch(request);
    if (cache && answer.status === 200) {
      const stored = await cache.match(address), mark = response => response?.headers.get('etag') ?? response?.headers.get('last-modified');
      // The engines weigh tens of megabytes: the copy is written again only when the file has changed.
      if (!stored || !mark(answer) || mark(stored) !== mark(answer)) await cache.put(address, answer.clone()).catch(() => {});
    }
    return answer;
  } catch (error) {
    const stored = await copyOf(cache, address);
    if (stored) return stored;
    throw error;
  }
}

// A laboratory also uses some modules of the shell: it receives them from the network like the others.
async function serve(event, address) {
  const inside = new URL(address).pathname.slice(new URL(scope).pathname.length);
  if (LABORATORY.test(inside) && !shellURLs.has(address)) return serveLaboratory(event.request, address);
  const client = event.request.mode === 'navigate' ? null : await self.clients.get(event.clientId).catch(() => null);
  if (client && new URL(client.url).pathname === new URL('lab.html', scope).pathname) return serveLaboratory(event.request, address);
  return serveShell(event.request, address);
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const address = request.method === 'GET' ? shellAddress(request) : '';
  if (shellURLs.has(address) || address.startsWith(scope) && LABORATORY.test(address.slice(scope.length))) {
    event.respondWith(serve(event, address));
  }
});
