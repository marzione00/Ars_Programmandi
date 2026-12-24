// Classes of the Java library that TeaVM does not have, written in Java in the folder sources/library:
// java.util.concurrent, MessageDigest, HexFormat. javac does not accept a source in a package of Java, so theirs begins
// with «labj» in place of «java»: borrowed() changes the name in the programs, which keeps its length, and the engine
// changes it back in what is read. Each source is compiled the first time that a program names it, or names a class that
// needs it.
import { engineFile } from '../engine-files.mjs';

/** The wait of labj.lang.Ending, in milliseconds: a program that sleeps this long has nothing left to do. */
export const PAUSE = 7777777777777;
/** The class that closes the programs with more than one thread. */
export const THREADS = 'labj/lang/Ending';
// One file for each class: to add one, write the source and put its name here.
export const CLASSES = {
  lang: ['Ending', 'IllegalThreadStateException'],
  util: ['HexFormat', 'Timer', 'TimerTask'],
  'util/concurrent': [
    'BrokenBarrierException',
    'CompletableFuture',
    'CompletionException',
    'CompletionStage',
    'ConcurrentLinkedDeque',
    'ConcurrentLinkedQueue',
    'ConcurrentSkipListMap',
    'ConcurrentSkipListSet',
    'CopyOnWriteArraySet',
    'CountDownLatch',
    'CyclicBarrier',
    'Delayed',
    'ExecutorService',
    'Executors',
    'ForkJoinPool',
    'ForkJoinTask',
    'Future',
    'FutureTask',
    'LinkedBlockingQueue',
    'PriorityBlockingQueue',
    'RecursiveAction',
    'RecursiveTask',
    'RejectedExecutionException',
    'RejectedExecutionHandler',
    'RunnableFuture',
    'ScheduledExecutorService',
    'ScheduledFuture',
    'ScheduledThreadPoolExecutor',
    'Semaphore',
    'SynchronousQueue',
    'ThreadFactory',
    'ThreadLocalRandom',
    'ThreadPoolExecutor',
    'TimeoutException',
  ],
  'util/concurrent/atomic': ['AtomicIntegerArray', 'AtomicLongArray', 'LongAdder'],
  'util/concurrent/locks': ['Condition', 'Lock', 'ReadWriteLock', 'ReentrantLock', 'ReentrantReadWriteLock'],
  security: ['MessageDigest'],
};
/** @type {Map<string, {name: string, pack: string, text: string}>} The sources, by path without extension. */
const SOURCES = new Map();

/** Reads the sources. The engine does it once, while it gets ready. */
export async function loadLibrary() {
  const items = Object.entries(CLASSES).flatMap(([folder, names]) => names.map(name => ({ folder, name })));
  const texts = await Promise.all(
    items.map(({ folder, name }) => engineFile(`java/sources/library/${folder}/${name}.java`)),
  );
  items.forEach(({ folder, name }, k) =>
    SOURCES.set(`labj/${folder}/${name}`, {
      name,
      pack: '.' + folder.replaceAll('/', '.'),
      text: texts[k].replace(/^\/\/.*\n/gm, ''),
    }),
  );
}

// Those that TeaVM has too, in a form that does not serve: an import of the whole package would bring in both.
const DOUBLE = new Set(['ThreadLocalRandom', 'Timer', 'TimerTask']);
const words = text => new Set(text.match(/[A-Za-z_]\w*/g));
// The sources that a program needs, by path. codes: its files, without comments and texts.
export function libraryFor(codes) {
  const own = new Set(
    codes.flatMap(code =>
      [...code.matchAll(/\b(?:class|interface|enum|record)\s+([A-Za-z_]\w*)/g)].map(([, name]) => name),
    ),
  );
  const chosen = new Map();
  const waiting = [];
  const ask = (said, packs) => {
    for (const [path, item] of SOURCES)
      if (!chosen.has(path) && said.has(item.name) && packs(item.pack)) {
        chosen.set(path, item);
        waiting.push(item.text);
      }
  };
  // A class of the program wins over the one of the library with the same name.
  for (const code of codes)
    ask(new Set([...words(code)].filter(name => !own.has(name))), pack =>
      new RegExp(`\\bjava\\s*${pack.replaceAll('.', '\\s*\\.\\s*')}\\b`).test(code),
    );
  while (waiting.length) ask(words(waiting.pop()), () => true);
  if ([...codes, ...[...chosen.values()].map(({ text }) => text)].some(text => /\bThread\b/.test(text)))
    for (const path of [THREADS, 'labj/lang/IllegalThreadStateException'])
      chosen.set(path, SOURCES.get(path));
  return chosen;
}
// The program with the names of those classes. code: the same text without comments and strings, at the same places.
export function borrowed(text, code, chosen) {
  const names = new Map();
  const said = words(code);
  for (const { name, pack } of chosen.values()) names.set(pack, (names.get(pack) ?? new Set()).add(name));
  let out = '';
  let from = 0;
  for (const item of code.matchAll(/\bjava\s*((?:\.\s*\w+\s*)+)(\.\s*\*\s*;)?/g)) {
    const parts = item[1].replace(/\s/g, '').split('.').slice(1);
    const end = item.index + item[0].length;
    if (item[2]) {
      const pack = '.' + parts.join('.');
      // A package that TeaVM does not have at all is not there to be imported when no class of it is used.
      if (pack === '.util.concurrent.locks') {
        const start = names.has(pack) ? item.index : code.lastIndexOf('import', item.index);
        out += text.slice(from, start) + (names.has(pack) ? 'labj' : ' '.repeat(end - start));
        from = names.has(pack) ? start + 4 : end;
        continue;
      }
      if (!names.has(pack)) continue;
      out +=
        text.slice(from, end) +
        `import labj${pack}.*;` +
        [...names.get(pack)]
          .filter(name => DOUBLE.has(name) && said.has(name))
          .map(name => `import labj${pack}.${name};`)
          .join('');
      from = end;
    } else if (parts.some((name, k) => names.get('.' + parts.slice(0, k).join('.'))?.has(name))) {
      out += text.slice(from, item.index) + 'labj';
      from = item.index + 4;
    }
  }
  return out + text.slice(from);
}
// The names that the program shows: in a text, and in the bytes of the module.
export const returned = text => text.replace(/\blabj(?=[./](?:lang|util|security)[./])/g, 'java');
export function returnedBytes(module) {
  for (let at = 0; (at = module.indexOf(108, at)) >= 0; at++)
    if (
      module[at + 1] === 97 &&
      module[at + 2] === 98 &&
      module[at + 3] === 106 &&
      (module[at + 4] === 46 || module[at + 4] === 47)
    ) {
      module[at] = 106;
      module[at + 1] = 97;
      module[at + 2] = 118;
      module[at + 3] = 97;
    }
  return module;
}
