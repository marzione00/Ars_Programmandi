// Cache only the fixed shell. R, packages and user files have their own lifecycles.
const scope = self.registration.scope;
const prefix = 'lab-r-shell-' + new URL(scope).pathname + ':';
const cacheName = prefix + '4.2.0';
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
// The laboratories of the other languages always come from the network, so that a page and its engine
// belong to the same release. A copy is kept for when the network is missing.
const laboratories = prefix + 'laboratori';
const LABORATORY = /^(?:lab\.html$|assets\/lab\/|vendor\/(?:clang|java|pyodide)\/)/;
let loadingShell;

// SHA-256 of every file that can be kept, written by tools/verify_release.py. The caches of the browser are
// shared by all the sites of the same origin: a copy is served only if it is still the file of this release.
const sums = {
  'assets/advanced.mjs': '1LvPSqYLFWhhV0VdxuYdMVDXJlppGfCctVEYFJa09lE=',
  'assets/app.mjs': '1Ny8lTHnY7qayB+ASG+OQZKAGdL+0nmFv0vZN+QIYHs=',
  'assets/background.js': '+Lshoubrx52YXr0NUX2yGRfCClERhmqtFqBD6LdPiU4=',
  'assets/core.mjs': 'LOFfHQN0yqysi/cQ58IkhZBbh5A3uykabIpPd1mYaRI=',
  'assets/editing.mjs': 'NcskoYuKn5BKNK3+SYZE5OuPY9QUm0IGiPYx/7hd3z4=',
  'assets/entry.css': 'Nz067AQoyrWp8kQRntd28TKxIYlPq+RXlr6LTGNSZj8=',
  'assets/entry.js': 'Esu7Dd86oYmuXqkaQdWRdFq/cGyxU64HK+0Hr9BmxYA=',
  'assets/entry.mjs': 'MBMpYxKlpTmt3ccipmvf7HsUzLXM5AIocq/IJWIHksQ=',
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
  'assets/lab/app.mjs': 'UEsu69SiOXxXjc+mgAPvXbE/N08fTSe+lRWJMhelUJM=',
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
  'assets/lab/editor.mjs': 'V3DZz2oyXf2/M5R/0MztBTTgBLWI8s6SWDEc+06HTrY=',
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
  'assets/lab/engines/observe.R': 'PqXl6wUUYpM/xdQ74uEEClEJs6wk8gpPz1YsOEauDuk=',
  'assets/lab/engines/observe.h': '4xb8urNH6lYo3CclVESCMS3KW3vu34HWoNY/t0YQcq0=',
  'assets/lab/engines/observe.java': '/nk8rNx1J4QYlkFwFx+6ogZKXmZrgyV5JufFDnOAL5o=',
  'assets/lab/engines/observe.py': 'k71WkcdApRSXtifFZcMjH52cRaaUqMhQUpjJ9Fymtx0=',
  'assets/lab/engines/python.worker.mjs': '2VeTLQEtCpxorax61+iJIUvxK/8F8T96e1aebL+07kQ=',
  'assets/lab/engines/steps.mjs': 'x2QZPRNWo3eUut4wHe3PUHCjLUtaubr0wlij67i766I=',
  'assets/lab/engines/trap.mjs': '/DYxY5vxJp/Fqv4PXVQsQpjba63sZHO5BGHM2WiXbfg=',
  'assets/lab/engines/wasi.mjs': 'NgOalRjdtY6gQ+/TWxJ/sTAR/rJSqLp8rJw8ej/a0q8=',
  'assets/lab/engines/worker-engine.mjs': '4QUoCm3rviC7BQQ5jRQLn23aPUgebo371MvAWF4I2UE=',
  'assets/lab/engines/worker-host.mjs': '29U8qTMl6iEdNB/HCF6bZHou/Vb0IXRx4hksMfjzIQE=',
  'assets/lab/examples/arm/01-aritmetica.md': 'SLjMiUQGo629TQ6jHA54tSCJ45OM32zNqtmvj9/D9cE=',
  'assets/lab/examples/arm/02-memoria-e-testi.md': 'cjKfrvB7brxt3C0epCNSkcLuRMvu4maTB6BIJD56mOU=',
  'assets/lab/examples/arm/03-decisioni-e-cicli.md': 'bezTkJgQPfWn7VSnXPz2JFqZk7NXJqQ8Q0iVaWwuNrE=',
  'assets/lab/examples/arm/04-funzioni.md': 'kjabfHtY5BvY4AnmqghqPuqrrFbdByFNTBPpAFAj67Y=',
  'assets/lab/examples/arm/05-bit.md': 'F9zGdbb9MvUnj575Q//FT3JMpucO0ri7fTRyDkll7Xo=',
  'assets/lab/examples/arm/06-schermo-e-tastiera.md': 'r2UIjZWvCOc73ogoZ9KFw3VSGnQxGvgiPWtLO3XKqZc=',
  'assets/lab/examples/arm/07-algoritmi.md': '4AzXQuTTgQ8vbgPwGLV6g4NhMhpw/+qaKvjmw9iEVF8=',
  'assets/lab/examples/arm/08-codice-sicuro.md': 'qmaU/CN9Zw3ijc3A81JuHN3ZITE9xsbZxSG2rJmY5ho=',
  'assets/lab/examples/arm/indice.json': 'KMe7p3HlhhoddKjzoM4N7/famZc23DPJtIoUU9roVQs=',
  'assets/lab/examples/assembly/01-aritmetica.md': 'xt1R7OmHaYW5Xw7cpL0MPS2SFirpsydbw3+y06PcL8E=',
  'assets/lab/examples/assembly/02-memoria-e-testi.md': 'T6AHJCC9FP0p6t2CJmKS0jgOFqtuJ8j0f2QRmqsN8wg=',
  'assets/lab/examples/assembly/03-decisioni-e-cicli.md': '/TDDc/fJnBN34rfxgxSx4vKsFY3hc5/nFzPBsw+38+k=',
  'assets/lab/examples/assembly/04-funzioni.md': '6A2kbWn5YIXUL3WKNR6TAeEoDbM3ZhdUmGCV2e15Fx8=',
  'assets/lab/examples/assembly/05-bit.md': 'CvhjpWwAMqTmjJVa5zy1bO8B61t8jIrkRdJkFa0Ib/w=',
  'assets/lab/examples/assembly/06-schermo-e-tastiera.md': 'o1wS2K69bNsMA1/MC2S4wQmRaReo6fuahshBTg+EQGI=',
  'assets/lab/examples/assembly/07-algoritmi.md': 'FO/NU7ng3oyp55yKciD1A2uzg7wkXRByLlkfmCmG+jw=',
  'assets/lab/examples/assembly/08-codice-sicuro.md': 'H52/a0GoimyUmNwTiA92hkJLATQN9XUHeeb7Bbk60Fw=',
  'assets/lab/examples/assembly/indice.json': 'J2lcMZ6O9lqnSjAwAoYhF59wDOxZW/kM54hLBWyI4Fg=',
  'assets/lab/examples/cpp/01-calcoli.md': 'jcAUt1Zfuh67ZZJ0Dtsquhjx4dPQ5/sggdka55XsRJE=',
  'assets/lab/examples/cpp/02-decisioni-e-cicli.md': 'WxXCK9W+jGYBDAJ3VTz5gYJ2nOzVpMQLZr/GTmb8gl8=',
  'assets/lab/examples/cpp/03-vettori-e-testi.md': 'jNbtB6dGEull99CRDYNJlcXeF+K+M4xejJDYinF4Eos=',
  'assets/lab/examples/cpp/04-funzioni.md': 'VU4JSDNl9s8rAEv4YSxRFCU8Ry57hk5io4gBkbnSwY0=',
  'assets/lab/examples/cpp/05-memoria.md': 'EeQrBv5DD0VFqT6+nC1IElFE36b/U4eDjEjUuvbEkLY=',
  'assets/lab/examples/cpp/06-classi.md': 'frB4NPyrTUMwCnCpfBGC8PBd4ZSW6sUWiG+b1CDacRY=',
  'assets/lab/examples/cpp/07-libreria.md': 'TGe1Wd8l5ZCnfLTwuNIWO1EyCM6fDlOH7YM4Zidtc+g=',
  'assets/lab/examples/cpp/08-algoritmi.md': 'Mu2Ck+N+4zUjOjhAUE0nuffJVOHDlvLb3vOcTbilxKk=',
  'assets/lab/examples/cpp/09-codice-sicuro.md': 'prZxmu5Nul+EWcQ6oLkY9lB2+20nzQTKIqj0it9OA+g=',
  'assets/lab/examples/cpp/10-calcolatore.md': 'ny5m7KW84iBwSv87u87v7sLiS10U9FIsOs9MgzcHmoo=',
  'assets/lab/examples/cpp/indice.json': '3HIIIERYdJ+GjOln2UxwJMjzhS+UvX+N242tgArnpus=',
  'assets/lab/examples/java/01-calcoli.md': 'ydpsNoJbGfOcKBdEOYFlrPi3P4TwVs7kS3o8PGcHUW0=',
  'assets/lab/examples/java/02-decisioni-e-cicli.md': '7mDnyWahhO/1vS/97woyzVHDLZN2e99OehSEsKUxchA=',
  'assets/lab/examples/java/03-array-e-testi.md': '4Y+z+z4YMMbPKvELtmTdQ7AavLD7hxVGuXJ16DV5kNw=',
  'assets/lab/examples/java/04-metodi.md': 'AvCWZzhw7VMXXQskVpY4B9T3TPdkJLiG7XQw6RCVVF4=',
  'assets/lab/examples/java/05-classi.md': '1wYyeRKXrpnbDZlQze454Rkadyk0lUWAFICzG6G8pyw=',
  'assets/lab/examples/java/06-raccolte.md': 'l4ylq7RsQlkCXU3tAeh8erQYp7NAN5ZFRdhYDtWlKiE=',
  'assets/lab/examples/java/07-errori-e-file.md': 'XVUWcLpNk0kJtlTNQvD5+ehLCA+QjQzYuH/xxPF7nXU=',
  'assets/lab/examples/java/08-lambda-e-stream.md': 'L+oF/yBVO2hbEZKifidBAIbkk+o+A8IttF6B5GZCNZk=',
  'assets/lab/examples/java/09-algoritmi.md': 't1VhP4XysQ7TTsJ54OtfjUdByaQHfMIaW2nGgMfdx8Y=',
  'assets/lab/examples/java/10-calcolatore-e-sicurezza.md': 'zGYdQ9ek5WG4/ZOHpSJA/ECmviJ7ipdoMr3kPZDWFHk=',
  'assets/lab/examples/java/indice.json': 'adMTKei2xTKM+6E2GWFtJ5WJYppaqNdoUpTnVHZ+GFY=',
  'assets/lab/examples/python/01-numeri.md': 'TpqiEnr8EtY/Zo/xakiM41XZBzCU+FuCf8duGMPpH2M=',
  'assets/lab/examples/python/02-testi.md': 'Sm4CRUISVe+S/D+K7D4wA7texV6k+SO5sa6Oowbb8LI=',
  'assets/lab/examples/python/03-decisioni-e-cicli.md': 'X3yBHubPna8fN5R78Aj31iNlmHC/2CzSdCPUMkwmpMw=',
  'assets/lab/examples/python/04-liste-e-tuple.md': 'xW2Wvm+hXco/AJUd+zeOpJ1gEe6/dBas77j6xN4dl7U=',
  'assets/lab/examples/python/05-dizionari-e-insiemi.md': 'Wjb65eMeyPNKZykEn1iQsnpvDa5t/jHFZ3zeMtpuXWc=',
  'assets/lab/examples/python/06-funzioni.md': 'e+TfVTCDRp3hi3Hc2durULqRw8QFMuDV2XjxKmbbuww=',
  'assets/lab/examples/python/07-classi.md': 'ZJkN2poe129tcqaHdbz4UWb59yPads0FKxlr5jrEIjE=',
  'assets/lab/examples/python/08-file-ed-errori.md': '47je9Y+iD1RT/aXP3b7zR427fxloSNPYp/L6Z9G0aIs=',
  'assets/lab/examples/python/09-algoritmi.md': 'mNIG553tqm6leuf7SWDiFzfzZlkvxH091TYVTERt2S4=',
  'assets/lab/examples/python/10-libreria.md': '+CnSjU+Ulmi+lv6jffDi4vcr/9RLR7e/eGnZRRqOoy0=',
  'assets/lab/examples/python/11-numpy.md': 'yCZW2xeHygur5XYb+TgBdV+jFe4juyq4xKY5TMfRd2E=',
  'assets/lab/examples/python/12-sicurezza.md': 'iTy1yzsRMxOpAYHF1wsf7v0e55781/mSGM+fwv1YA7c=',
  'assets/lab/examples/python/13-calcolatore.md': 'xQyyZpo4ayi1fz+7E/5JrhNt9badesNRbCLBMAO8l0Q=',
  'assets/lab/examples/python/indice.json': 'gPdACbUR7IMsx/mJRrJ0BjYychV8ERD59oe6/n3mcfw=',
  'assets/lab/examples/r/01-vettori.md': 'eLDd/CouXFgfWdhBDXiasU44lS0aiiQ+Yo6vR2qfh4U=',
  'assets/lab/examples/r/02-statistica.md': 'rguscfMIt7E7GD/ORwjXdlBD5dnq2hbjTzxI7pZzMqw=',
  'assets/lab/examples/r/03-tabelle.md': '7IJF2ZaQTeaDz0G6leyApW9i0ZJkcBrpeJAZ9jOtIFs=',
  'assets/lab/examples/r/04-funzioni.md': 'HRG14Q1+pb4LfGJgbXW0dxXsTFqEiAxItqnjVR1cK9c=',
  'assets/lab/examples/r/05-grafici.md': 'K0U0DLFl1BbBhi76xxpQKKmyThBN5DDjdbj4rp1GK+Y=',
  'assets/lab/examples/r/06-modelli.md': 'XS6WYBVG3WfH4QsV81K9cTRpKNswbbs7iK1uVSVXmcc=',
  'assets/lab/examples/r/07-testi-e-date.md': 'gie7uy4sS2ZIeh8C0VGcTfJCk+FS95G4zfQrWjJJkoQ=',
  'assets/lab/examples/r/08-matrici-e-liste.md': '/ENMuPY/VX36aUslG/8WLstd0tOCdURjJ/+D/lJ+Vkg=',
  'assets/lab/examples/r/09-simulazioni.md': 'k0EJQMnYQ1oK2XkKChNZzoS56IhhiFTj42ABzJ46r7s=',
  'assets/lab/examples/r/10-calcolatore-e-sicurezza.md': 'FUk+7tw+ulMaWFN+TrazAk1uEu99VHXnukh6ieowSvg=',
  'assets/lab/examples/r/indice.json': 'yK4YeKnpi1jtgkfj35Tf0cXUpaHx1PDVxACEHeSSwwY=',
  'assets/lab/gallery.mjs': 'tvAFnUp5ntYc9zoMtqdiEr2fWC1RiuQscOGlhDIt8VQ=',
  'assets/lab/highlight.mjs': 'e9lQDMkB+Ql50QIegPAFBY6M0KGfu2CbrzUrR9T257k=',
  'assets/lab/inspector.mjs': 'Cb8a0RHmaUQi/TinMkQK9/4YTwg8cbV0+idVN1vbjh0=',
  'assets/lab/lab.css': 'KbFKGXdNOu2sAn8oLfL+EPynaME2gNDyzDcCup+7cKc=',
  'assets/lab/languages/arm.mjs': 'NcbDQsbDWO0YjndKao2SRNmKxKKsQhp2mrae2+76w1I=',
  'assets/lab/languages/assembly.mjs': 'jCOXdKT2+ADiSMrfdgEIBMGMOc9kbmtfXM5jbSqqNDw=',
  'assets/lab/languages/cpp.mjs': 'rq4FFUF6OS0jy09R52pmfxH8kv1Ll6lwSG56D0AK5M0=',
  'assets/lab/languages/index.mjs': '/rBS5hvWC+8n9Wxl/buU1uwwHgx1F+ABTdHgPjk6seY=',
  'assets/lab/languages/java.mjs': 'ajTLrSGZpv1cScYwSZgmxR2WOkY/vlb1uYHcT/aeNCE=',
  'assets/lab/languages/python.mjs': 'Khbue71TFCfy65J/ohZ9awINSsnD/4FV4U/wIS33kHI=',
  'assets/lab/lens/bits.mjs': 'CB3gpAMKJOfrA8NMhBw479dwIfRZXnQD9b3lSmYqeuI=',
  'assets/lab/lens/cache.mjs': 'gNZRBxDpDt70dUt1NvwCjM1kwtZ6bJhfBTSiSoNgvWw=',
  'assets/lab/lens/calls.mjs': 'ROuaytey0I/ByM9tnYAGKyf/azhoUfxCJ/JzluLXS0Y=',
  'assets/lab/lens/code.mjs': 'ZpqfIaBRfhMCzLMSWDtY4MiOh2Q2YzhOJf23T6tAx7g=',
  'assets/lab/lens/files.mjs': 'OCW5XboMDh4XCpw38n5eXE6dGc/KeFOMe0TO+F3LBCg=',
  'assets/lab/lens/lens.mjs': 'LG2eDiLOObOfrS8t/AOUeq/W0S7bGHpODymDqfsfuyU=',
  'assets/lab/lens/levels.mjs': 'TuAuCH5a11Uid7H7IORqiyrdMvIJdVjYsK7HVIDiqNw=',
  'assets/lab/lens/menu.mjs': 'cd3Nes/C22NGNCQF1z5OzQ0zK601xRsHCdV8ruU4b3o=',
  'assets/lab/lens/road.mjs': 'PE1zbWhMCliG8GEknYDG6iQutbG4k6YpRp205WaqiCg=',
  'assets/lab/lens/sketch.mjs': 'C4X/i0X8zZdNw65hJOFZCZx/wY0qZcvqmyb4RnwQEmU=',
  'assets/lab/lens/system.mjs': '3ENfZBcibFBZBmdQYVGo0Y1JvAGjKMpqXIdamn87DX8=',
  'assets/lab/lens/why.mjs': 'mt4WH5bqcT2SQe37Kp4RTqOHY8wM48Pr4qGCJDXshjw=',
  'assets/lab/lens/work.mjs': 'NXfZAQE/FD4Ylsu6Cgw5U6/TQUi4PglbuziSRbdOf1o=',
  'assets/lab/lesson.mjs': '6tt41vos9Iw1CMwKyAG5E8Qw3XLU3FIVQCedzN6+D+U=',
  'assets/lab/lessons/arm/01-registri.md': 'rgz13s0uvKH5tjGcONAR0U1A7X3AX0xg7Z/AcEEMtEM=',
  'assets/lab/lessons/arm/02-memoria.md': 'm7KbzkycjeWSa8/iumVDSvMlrdI74GrXk02iXg8WHJc=',
  'assets/lab/lessons/arm/03-aritmetica.md': 'HE9+TLg3cZtH79Pl7xFx2sbWzphxWaqKZfiGWvTAj/8=',
  'assets/lab/lessons/arm/04-salti.md': 'SK/Ij6dYLcXHogzHBL5d/Xb4GWmvaL2GPK9BsiZjT5s=',
  'assets/lab/lessons/arm/05-cicli-e-array.md': 'SXHwvVlXIKZ+CsFsfnhx3WlHRmqKfzB2Rq9ywaStGHY=',
  'assets/lab/lessons/arm/06-funzioni-e-stack.md': 'foDpKimb2kLYsln/EyYveSb5a3QNl1l1w/xpZ555IPg=',
  'assets/lab/lessons/arm/07-ingresso-e-uscita.md': 'c0uPZwnkuVRrLXJT5RhnPOwp7PqrcOV2m23txXJtFFE=',
  'assets/lab/lessons/arm/08-bit.md': 'jDYaB0FLAOdMRzYWN9xoGomUY21Tm3Qz5ujG18XmkG0=',
  'assets/lab/lessons/arm/indice.json': '+mewB/eH6ATFP5KNt3uazaerVvvk2ICgLtFK3ghzb9Q=',
  'assets/lab/lessons/assembly/01-registri.md': 'cXDdF/uAgbep4X/YEpSgkW0FE3jR7dt2mBa6bH9PDmg=',
  'assets/lab/lessons/assembly/02-memoria.md': '85XJC+neRh6AirkzznrjSmkzNrvGhZVTX+Ky75QaSeM=',
  'assets/lab/lessons/assembly/03-aritmetica.md': 'RUD0qs58jeAxbwEJuxadmirUQGvpu0/faYDNO1NCPRo=',
  'assets/lab/lessons/assembly/04-salti.md': 'RMTr8lJcWbpIQzuL1vciSCcHZRF7EL6IV/xbRXlBeJ0=',
  'assets/lab/lessons/assembly/05-cicli-e-array.md': 'FL/FkVTxjo0kQ8yxC+2jf+9YCfX6mZ1i0Z9Kf+BobC8=',
  'assets/lab/lessons/assembly/06-funzioni-e-stack.md': 'ZWYHPlMujzszGXELMCs2SEPSX/JChqHJQl8KasXZKdE=',
  'assets/lab/lessons/assembly/07-ingresso-e-uscita.md': '86vEArCcgMB5Wjws8EvM9LXMTmOqw4Agxq/sOvYMrbM=',
  'assets/lab/lessons/assembly/08-bit.md': 'c7gkeCBnhTY5AS6MMhW9P1Yj0gC7PDL2SoCzCQQrBSM=',
  'assets/lab/lessons/assembly/indice.json': 'SNU5ZUEm/kQqeK4O8pVW3ayYJLRzRF2S8JYeBMw/HRs=',
  'assets/lab/lessons/calcolatore/01-macchina.md': 'xy09FbBxKsPVP4k8KVsoHrarbW4OaX5xub+Og1DTi28=',
  'assets/lab/lessons/calcolatore/02-dal-testo-all-esecuzione.md': '9kXQFXyR8aSQDLdli80ABaM5w4TNGd9rMA5s+oGlYKo=',
  'assets/lab/lessons/calcolatore/03-numeri-e-testi.md': 'H+q9n6UFBQ7wYwhCjrO03n006IATPBA/1UIft4A56RQ=',
  'assets/lab/lessons/calcolatore/04-memoria.md': 'VbG6G20yc1dzoXNkPf7w0ePCXy17SzpwV01mG8IlO/Q=',
  'assets/lab/lessons/calcolatore/05-livelli-della-memoria.md': 's4M+++J9o68yPAZcAjTwiaLhnR4ajO/MZHRV8yVOmNs=',
  'assets/lab/lessons/calcolatore/06-sistema-operativo.md': 'qIrvbeUmaYFvM2AegV++1yHDdoCqYqlkiUCJVjhoL1Y=',
  'assets/lab/lessons/calcolatore/07-costo.md': '5Skq2NTv1omuP6EhU3M1MUXxc3obfP7LHNvvaECweYE=',
  'assets/lab/lessons/calcolatore/08-porte-logiche.md': 'bY8JPxT5BRCZw69c7OS7vTistT+GJqDBOtkweKRIlg0=',
  'assets/lab/lessons/calcolatore/09-molte-istruzioni-insieme.md': '3FQFEX/50Nl7ohmnxpwgUC40igu8u6QhCQTLs9VO7ck=',
  'assets/lab/lessons/calcolatore/10-processi-e-memoria-virtuale.md': 'gWekt3EmdxHXAOXUJ7dh1jL0UBjhlygdZitoACo4lD4=',
  'assets/lab/lessons/calcolatore/11-piu-lavori-insieme.md': 'D9AUoVW8FopAKChVhuSHtO41t4bi3YVyhO4QtKV6Ghw=',
  'assets/lab/lessons/calcolatore/12-dischi-e-file.md': 'sDO7Ptfaf+Y8MvsFY12OKpXjlHTG+ZaohOgZ3fL+/WY=',
  'assets/lab/lessons/calcolatore/13-dall-accensione-al-programma.md': 'eRvWuoMEkx/XLBMQRwTXd4oMuFI4kPw7BT1M8+GU918=',
  'assets/lab/lessons/calcolatore/14-dal-sorgente-all-eseguibile.md': 'DoN7fmxOj3EPSiaWJjPPrSRD/jV6p261GFB7CQHbXjc=',
  'assets/lab/lessons/calcolatore/15-due-famiglie-di-processori.md': 'w+SD150Bsozdh0rqNrZjMYrPe5eIuDt6jHfswwcNOjs=',
  'assets/lab/lessons/calcolatore/16-un-messaggio-in-rete.md': 'rB88lP7FCUR41ua61iG/L5NS/reHqrOFIQPSyD2rztg=',
  'assets/lab/lessons/calcolatore/17-la-scheda-madre.md': 'prPEVxCe6slsnICPNwaP9Tdwe6O8zRrLYpl9P4wUQjU=',
  'assets/lab/lessons/calcolatore/18-dentro-la-ram.md': 'FDkBz5AbDpG1AlVmmyhA8hN0xePcWDkrjbJ18QmN1fw=',
  'assets/lab/lessons/calcolatore/19-dentro-un-disco.md': 'zVF6Wu+2S04+Pulcso62CE+52B9VYi5SwOoxzn0Hx0o=',
  'assets/lab/lessons/calcolatore/20-dai-numeri-ai-punti.md': 'Ox0vPbFUmO07EG8EPzZZ69BmR1D5JlD2HVRveYf8VAs=',
  'assets/lab/lessons/calcolatore/21-corrente-e-calore.md': 'GxOMenjsSzyB2NYjTIbAmhgl65n7Ki6JCHh84xsjgG4=',
  'assets/lab/lessons/calcolatore/indice.json': 'gEwjQYNRBhne5hg732A1enAn+1atf8poejZywMKHEF4=',
  'assets/lab/lessons/cpp/01-struttura.md': 'Pzxp+9+lVZCspOJdHIIQ7aDMZBAK3GHrp8uOFwtUqvc=',
  'assets/lab/lessons/cpp/02-tipi-e-ingresso.md': 'CUChn2H26k8W1mBqb06Sl7dbmU3tNkjisakk7rBDSy8=',
  'assets/lab/lessons/cpp/03-decisioni.md': 'LyHf7BXzaT8QXrMO4fauBewlbV0n1QT+LXaeV0SR8WI=',
  'assets/lab/lessons/cpp/04-cicli.md': '1q1aGmxj/I35iwXnuWV3BZnizrQXcX+TvbYFw3l3POE=',
  'assets/lab/lessons/cpp/05-vettori-e-stringhe.md': '810DaHSdlmYUib62tDEQP0lNxpT9wBV/vRHtTNYRmzs=',
  'assets/lab/lessons/cpp/06-funzioni.md': 'OtQ/kOxEakHEgZLJeloxc3WiCwgbimUlZvshYzpXhAk=',
  'assets/lab/lessons/cpp/07-puntatori.md': 'ObExvBxQLzEkjGuFPT3W/OwRvMpYQ4PEzuhcF/eAoe8=',
  'assets/lab/lessons/cpp/08-classi.md': 'ttJ81jOwdSm2mNiK362opUn8Ec/BJgwo89dXNGMQqcw=',
  'assets/lab/lessons/cpp/09-libreria-standard.md': 'HOB8K/Lny3e0VE3pKefjfbyl6z0VBjZeS98Ed1qu140=',
  'assets/lab/lessons/cpp/indice.json': '1TVdcpYWtdttJPKrJuZfwgbUC5S736jP+//c8AEg36c=',
  'assets/lab/lessons/java/01-struttura.md': 'x9OaBmO3jI0e9sQ4zpoRU9K1sD8Q58hFHDHqbHFgwMQ=',
  'assets/lab/lessons/java/02-tipi-e-ingresso.md': 'RyuODngiCAoyHcteELRVIJ+YTtBKhY2IclghrCTE8iM=',
  'assets/lab/lessons/java/03-decisioni.md': 'UiVASo4TQ2jjwmJl2asBeakXqYzDwGfgrsRdiXxyxLM=',
  'assets/lab/lessons/java/04-cicli.md': 'c7IpSVoY5MXHYvd0ZpU8TJ43OOETewOXAF4GHbs0bC0=',
  'assets/lab/lessons/java/05-array-e-liste.md': 'ibq0aImNS3QLrtLgb6zcVosMnIbULhHZ0J5ZixyW4gc=',
  'assets/lab/lessons/java/06-metodi.md': 'R5RN/0igDS4JyyJxQ1haymCb+eqWer+4MQ0VqHVxJN8=',
  'assets/lab/lessons/java/07-classi.md': 'JxrtsRnx+B3L2No1TKsbcHS1A2tSFUBDmwP4/+a2a4Q=',
  'assets/lab/lessons/java/08-interfacce.md': '/uix4Dck7lvnSRMbTZMuSyBWgvzbkZVi5dBB3wSgTI4=',
  'assets/lab/lessons/java/09-raccolte-ed-eccezioni.md': 'VfHpqJaJRmFdErm9JLeWmYA4YtJhZFSl6C+p3dopYdU=',
  'assets/lab/lessons/java/indice.json': '8OECMKBPPtcgkfU3AkiFBEe4cloq2wby1lZD1IYV6bI=',
  'assets/lab/lessons/python/01-primi-passi.md': 'Z1UGjMdDwGoW3mSO27bXOkbLXIa187F9v2GSZN7wuxU=',
  'assets/lab/lessons/python/02-variabili.md': 'bw2CzHvb5elBSlTEGzkfWllsL/1s3O478BHsByFk2x4=',
  'assets/lab/lessons/python/03-decisioni.md': 'j/aaNRn9vE6nXxjJ/WZli1f1DMDI26U2Eb6Nvgq21NA=',
  'assets/lab/lessons/python/04-cicli.md': 'ifjiBLrwBFnJzCXk+CmYzDm2NUQATjSW9KebcvFXUE8=',
  'assets/lab/lessons/python/05-liste.md': 'R1OLiceTAblNyfhkWHSA3pxCNvnHSIJ1IKB8mAauv8Q=',
  'assets/lab/lessons/python/06-funzioni.md': 'rxTPmjTvAC1E8ESw/oa6/fm/i3Y9DD1JbgH5HUuAong=',
  'assets/lab/lessons/python/07-testi-e-dizionari.md': 'ZEdvm4b7Kv2uCOrXdtMvJw6UJTT+Hox6LRANKMKUBbI=',
  'assets/lab/lessons/python/08-file-ed-errori.md': 'w1SQHpoawg99BXS5p07H2GtPBvMUPjLAj9fAlnMga/Q=',
  'assets/lab/lessons/python/09-numpy.md': 'IbUANT9/6XfEtjvNf/I0aehNClyHhC1/tvh69+26T1A=',
  'assets/lab/lessons/python/indice.json': 'ZhtdI9kaPx9s+bJwwYWJG15Tf+8B63CU8wYpv6utt+Q=',
  'assets/lab/lessons/sicurezza/01-di-chi-ci-si-fida.md': 'O2IChrwNKGE7B23nBE7DiqXu6wh2jdigGK5IOypBBX0=',
  'assets/lab/lessons/sicurezza/02-oltre-il-confine.md': 'Ej1PKG3H0fBKmvi6bBCSMUVxnavfwEU0Bjo4dU+sJg0=',
  'assets/lab/lessons/sicurezza/03-numeri-che-traboccano.md': 'Nz5PegyFTfTXpFzNS01CUOQaz605fQltdwadr0E0tr0=',
  'assets/lab/lessons/sicurezza/04-quando-un-dato-diventa-un-comando.md': 'W+ne3w9Tb/TccJOOBwL64UNCgZxjuLzO2UqOoErAJzk=',
  'assets/lab/lessons/sicurezza/05-password-e-impronte.md': 'HtqBFReUen+8k+h/c7mjkn9+bdnY5AvuOr39hP40Ixs=',
  'assets/lab/lessons/sicurezza/06-caso-e-cifratura.md': 'trYXw+ssGJpPP8UmWtNqY3If7jbrbAGXsl6hbjqrc1w=',
  'assets/lab/lessons/sicurezza/07-fra-il-controllo-e-l-uso.md': 'iaOWiFWZsmt1tys5mH6WUuX7uOxboLxBpTeVc4ieLho=',
  'assets/lab/lessons/sicurezza/08-quando-qualcosa-va-storto.md': 'UOmglVj34QYi7vtLtO+yxbXAMwUn2DhwzesVN/ZLzzM=',
  'assets/lab/lessons/sicurezza/indice.json': 'RGmC+05QFLlLWBXj7QLDzcaNrVAXaH7kkDSLKpo+9ak=',
  'assets/lab/output.mjs': 'RwDicPVCC8CCtTYb+/T4jLjVRXnTnKmNr05D5CcS7+U=',
  'assets/lab/player.mjs': 'g/lsH6D14MhWfHGKzpORYhrEXV89hMENWniCEUQrmEM=',
  'assets/lab/project.mjs': 'Ajv2lgN+yEDR4Ukicub7vqK4cN6QgW9cvgFKQix6tHg=',
  'assets/lab/scene.mjs': '2rxJoywDq4T1nbb1zVicW9eU0kQzQqS2x4Py6B/zf8s=',
  'assets/lab/session.mjs': 'wr/eal4KrJVdCr7LgE3iYzfsRnRtyVS+RNkMhYgw/9U=',
  'assets/lab/store.mjs': '63pTfoP2sPIhPS/qniY9kZU9WAl9YjHrBN7XurWb15U=',
  'assets/lab/study.css': 'kmhvAEvs659mjQBFEcLZHwV1CDTUzKVHExoWFPXmo6U=',
  'assets/lab/study.mjs': 'PBUinzvv+TenV20FF6AcSBdqF+jf+bpxH1+FgZlXkSI=',
  'assets/lab/theme.mjs': 'W3E1ngcERiqHv+dplrXz2+Ve+w4JgEkFHRPLtWfy6Hg=',
  'assets/lab/trace.css': '+CJtoViIu5kA8uVFzlxdanbMieRVwHxqQ5/Az4h+ESY=',
  'assets/lab/trace/board.mjs': 'eanrmwqnlfLBWeW6O5Qe66Er/D1IllXzKKWaatU43s0=',
  'assets/lab/trace/r.mjs': 'AgWSVhV14cdhTOWDxcaxhhPXXfjlDr0SDUT+8OQ+Zrw=',
  'assets/lab/trace/recording.mjs': 'ka62S/PRNBSD0XAEh+uwWigD31aj4Z1r29+VD1rNneM=',
  'assets/lab/trace/replay.mjs': 'p9GonHe62dsSe82XJOb6H4s/GTzfJpflrycOeBzux2o=',
  'assets/lab/trace/tale.mjs': 'j4Uv0AQOUKHgvYT5DgNijfuiUlWsnrgiHtbHLESwspk=',
  'assets/lab/trace/view.mjs': '7URNHYO8iIAFQLwfR6IC6XVdQf3B0NNVy8BiWY0nguQ=',
  'assets/lab/trace/voice.mjs': 'IptpNcfmd/jhyVP178WETz7j2CftEwaAJlT1CRBV5EI=',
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
  'assets/r-worker.js': 'E7wdHmcvp/+av3Zj/fD/3sdE3ueJXv03duAwLx97TyQ=',
  'assets/recover.js': 's3uoFqtBLe7s5SQy/tErQETs3Y1XUa50MdvucaJpVgY=',
  'assets/rmd.mjs': '3onwXBBXz8SI3C++rJjBkBaSjHuq+bsseAYRi7HC0XY=',
  'assets/security.mjs': 'hDwOvxHDyyv2VD4mtqfWCxIekOPZNk8mTC2SNd1qVL0=',
  'assets/signature.css': 'oaZiuV4ErKn35mePEtuQmq7jDPyVGmllMVW+cIaZo7M=',
  'assets/storage.mjs': 'dbovmqHpB3bbozgXxRIe5c64iGGNFsFitYnemgJ9gCc=',
  'assets/symbols.svg': '0VuRHBmFFfteSnjLqMNukJzDuUgWEjrkMGDmya9l6pY=',
  'assets/theme.css': '2FaXGPxtVyLTPqM/4HJd7nV66Ul91bIZpHntayIC6uU=',
  'assets/theme.js': 'AlUjxr46zYcLyjoOYy9ssHQoNswhPvcWZWP/2m4i8kY=',
  'assets/workbench.css': 'SrF+RFXTEdppkLU0eq/YdHPHJghpOWnGutuyVsi6rRc=',
  'assets/workspace.css': 'fQ6U2JOwy+zJWSp83LB0FuUSxaBLIoOVqY/U9tQuKUM=',
  'assets/workspace.mjs': '2uyfGaxOxFqKiRzW0ZhnDx3sLAuLPwVaDCvyAgforNo=',
  'assets/zip.mjs': '3u4HqcRVk5g7gqJuqec9LlNfaTGfsBbY5Omv9KSwAKM=',
  'crediti.html': 'B4vOBnLDywD+xrHYvaG4lQxFOpp3/khB1ayRKbNs0Sk=',
  'index.html': '2sWjCuZhW4V0PbOuhHSfF8+RMQy9ejvRB3F7fZjUC24=',
  'lab.html': '5OdjBK7CmrN9BytoPML79Dr5gZ7TtXz1dMRjeAOs2hg=',
  'manifest.webmanifest': 'XSXJ+yC8a36+y4MCYOAjErdvVY0PgfU+0miAymno1v8=',
  'r.html': 'SoRt+KT2I2G5G0Z6vA7m2SQGfEa44VzqE0cCUVeCqK0=',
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
// such as R_Lab/#guida or R_Lab/?utm_source=... opens the same shell as R_Lab/, online and offline,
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
