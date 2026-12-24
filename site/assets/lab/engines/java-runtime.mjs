// Loader for the WebAssembly modules that TeaVM produces: the Java compiler and the programs it compiles.
//
// Adapted from compiler.wasm-runtime.js of TeaVM 0.14.1 (Copyright Alexey Andreev, Apache License 2.0;
// see vendor/java/THIRD-PARTY-NOTICES.md). The original builds small functions from text with
// new Function(), which the security policy of this site forbids. Here they are ordinary closures, and
// the few JavaScript bodies the Java library asks for are listed in BODIES: any other text is refused.
import { it } from '../../i18n.mjs';
const JAVA = Symbol('javaException');
const OBJECT = Symbol('javaObject');
const FUNCTIONS = Symbol('functions');
const ORIGIN = Symbol('functionOrigin');
const MARKER = Symbol('wrapperCall');
const FRAME = /.+:wasm-function\[[0-9]+\]:0x([0-9a-f]+).*/;

// The bodies declared by the Java library, with their parameters, spaces removed as TeaVM does.
const FILE = 'globalThis.teavmFile';
const BODIES = files => ({
  'returnObject.create(null);': () => Object.create(null),
  'array\nreturnarray;': array => array,
  'str\nreturnstr;': str => str,
  'number\nreturnnumber;': number => number,
  '__this__\nreturn__this__;': self => self,
  'size\nreturnnewArray(size);': size => new Array(size),
  'module\nname\nreturnWebAssembly.Module.customSections(module,name);': (module, name) =>
    WebAssembly.Module.customSections(module, name),
  "callback\nif(typeofcallback==='function'){callback();}": callback => {
    if (typeof callback === 'function') callback();
  },
  'instant\nreturnnewDate(instant).getTimezoneOffset();': instant => new Date(instant).getTimezoneOffset(),
  'resource\nreturnresource!==null&&resource!==void0?resource:null;': resource => resource ?? null,
  'returnglobalThis.__teavmWindowsPaths===true;': () => false,
  [`return${FILE}&&typeof${FILE}.loadFileSystem==='function'?${FILE}.loadFileSystem():null;`]: () => null,
  [`snapshot\nif(${FILE}&&typeof${FILE}.saveFileSystem==='function'){${FILE}.saveFileSystem(snapshot);}`]:
    () => {},
  [`runtime\nif(${FILE}&&typeof${FILE}.setActiveProgram==='function'){${FILE}.setActiveProgram(runtime);}else{globalThis.__teavmActiveProgram=runtime||null;}`]:
    () => {},
  [`requestId\npathBytes\nmodeBytes\n${FILE}.openAsyncStart(requestId,pathBytes,modeBytes);`]:
    files?.openAsyncStart,
  [`pathBytes\ndata\nreturn${FILE}.writeSync(pathBytes,data);`]: files?.writeSync,
  [`pathBytes\nmodeBytes\ndata\nreturn${FILE}.closeSync(pathBytes,modeBytes,data);`]: files?.closeSync,
  [`resultId\nreturn${FILE}.operationByteLength(resultId);`]: files?.operationByteLength,
  [`resultId\nindex\nreturn${FILE}.operationByteAt(resultId,index);`]: files?.operationByteAt,
  [`resultId\n${FILE}.releaseOperationBytes(resultId);`]: files?.releaseOperationBytes,
});
function libraryFunctions(files) {
  const bodies = BODIES(files);
  return (...parts) => {
    const body = parts
      .at(-1)
      .replace(/\s+/g, '')
      .replace(/^\{([\s\S]*)\}$/, '$1');
    const known = bodies[[...parts.slice(0, -1), body].join('\n')];
    return (
      known ??
      (() => {
        throw Error(it`Funzione della libreria Java non disponibile nel laboratorio: ` + body.slice(0, 200));
      })
    );
  };
}
// Global names that the library reads, such as console or Date.now: a path of properties, never code.
function globalValue(path) {
  return path.split('.').reduce((value, key, i) => {
    if (!/^[A-Za-z_$][\w$]*$/.test(key) || (i === 0 && !(key in globalThis)))
      throw ReferenceError(path + ' is not defined');
    return value[key];
  }, globalThis);
}

class JavaError extends Error {
  #context;
  constructor(context, object) {
    super();
    this.#context = context;
    this[JAVA] = object;
    context.exports['teavm.setJsException'](object, this);
  }
  get message() {
    const {
      ['teavm.exceptionMessage']: message,
      ['teavm.exceptionToString']: text,
      ['teavm.stringToJs']: toJs,
    } = this.#context.exports;
    for (const read of [message, text])
      if (typeof read === 'function' && typeof toJs === 'function') {
        const value = read(this[JAVA]);
        if (value != null) return toJs(value);
      }
    return '';
  }
}

function stringImports() {
  return {
    fromCharCode: c => String.fromCharCode(c),
    fromCharCodeArray: () => {
      throw Error('Not supported');
    },
    intoCharCodeArray: () => {
      throw Error('Not supported');
    },
    concat: (a, b) => a + b,
    charCodeAt: (s, i) => s.charCodeAt(i),
    length: s => s.length,
    substring: (s, a, b) => s.substring(a, b),
  };
}
function dateImports(clock) {
  const change = set => (time, value) => {
    const date = new Date(time);
    set(date, value);
    return date.getTime();
  };
  return {
    currentTimeMillis: clock,
    dateToString: t => new Date(t).toString(),
    getYear: t => new Date(t).getFullYear(),
    setYear: change((d, v) => d.setFullYear(v)),
    getMonth: t => new Date(t).getMonth(),
    setMonth: change((d, v) => d.setMonth(v)),
    getDate: t => new Date(t).getDate(),
    setDate: change((d, v) => d.setDate(v)),
    create: (...parts) => new Date(...parts).getTime(),
    createFromUTC: (...parts) => Date.UTC(...parts),
  };
}

function coreImports(context) {
  const references = new FinalizationRegistry(o =>
    context.exports['teavm.reportGarbageCollectedValue']?.(o.queue, o.ref),
  );
  const strings = new FinalizationRegistry(o => context.exports?.['teavm.reportGarbageCollectedString']?.(o));
  return {
    createWeakRef(value, ref, queue) {
      if (queue !== null) references.register(value, { ref, queue });
      return new WeakRef(value);
    },
    deref: ref => ref.deref() ?? null,
    createStringWeakRef(value, held) {
      strings.register(value, held);
      return new WeakRef(value);
    },
    stringDeref: ref => ref.deref(),
    takeStackTrace(className) {
      const addresses = (Error().stack ?? '')
        .split('\n')
        .map(line => FRAME.exec(line))
        .filter(Boolean)
        .map(m => parseInt(m[1], 16));
      return {
        getStack() {
          let frames = null;
          try {
            frames = context.deobfuscate?.(addresses);
          } catch {}
          if (!frames)
            return addresses.map(line => ({
              className: 'java.lang.Throwable$FakeClass',
              method: 'fakeMethod',
              file: 'Throwable.java',
              line,
            }));
          if (className !== null) {
            if (frames[0]?.className === 'java.lang.Throwable' && frames[0].method === 'fillInStackTrace')
              frames.shift();
            let skip = 0;
            for (let i = 0; i < frames.length && frames[i].method === '<init>'; i++)
              if (frames[i].className === className) {
                skip = i + 1;
                break;
              }
            frames.splice(0, skip);
          }
          return frames;
        },
      };
    },
    decorateException(object) {
      new JavaError(context, object);
    },
  };
}

function interopImports(context, builtins, libraryFunction) {
  const wrappers = new WeakMap();
  const objects = new WeakMap();
  const primitives = new Map();
  const hashes = new WeakMap();
  const forgotten = new FinalizationRegistry(value => primitives.delete(value));
  let seed = 2463534242;
  const nextHash = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return seed;
  };
  const isObject = x => typeof x === 'object' || typeof x === 'function' || typeof x === 'symbol';
  function toJs(error) {
    if (error instanceof WebAssembly.Exception && error.is(context.exports['teavm.javaException'])) {
      const object = error.getArg(context.exports['teavm.javaException'], 0);
      const original = context.exports['teavm.js.extractException'](object);
      if (original !== null) return original;
      return context.exports['teavm.getJsException'](object) ?? new JavaError(context, object);
    }
    return error;
  }
  const throwJs = error => {
    throw toJs(error);
  };
  function throwJava(error) {
    context.exports['teavm.js.throwException'](
      JAVA in error ? error[JAVA] : context.exports['teavm.js.wrapException'](error),
    );
    throw error;
  }
  const inJava = action => {
    try {
      return action();
    } catch (e) {
      throwJava(e);
    }
  };
  const inJs = action => {
    try {
      return action();
    } catch (e) {
      throwJs(e);
    }
  };
  // A Java function called from JavaScript always receives all its parameters; the last may collect the others.
  const parameters = (count, given, variadic) =>
    Array.from({ length: count }, (_, i) => (variadic && i === count - 1 ? given.slice(i) : given[i]));
  const defineFunction =
    (fn, variadic) =>
    (...given) =>
      inJs(() => fn(...parameters(fn.length, given, variadic)));
  const property = (getter, setter) => ({ get: getter, ...(setter ? { set: setter } : {}) });
  const set = (target, name, value) => {
    if (target === null) throw Error(it`Variabile globale JavaScript non modificabile: ` + name);
    target[name] = value;
  };
  const imports = {
    stringBuiltinsSupported: () => builtins,
    isUndefined: x => typeof x === 'undefined',
    emptyArray: () => [],
    appendToArray: (a, x) => a.push(x),
    unwrapBoolean: x => (x ? 1 : 0),
    wrapBoolean: x => !!x,
    getProperty: (target, name) => inJava(() => (target !== null ? target[name] : globalValue(name))),
    setProperty: set,
    setPropertyPure: set,
    global: name => inJava(() => globalValue(name)),
    createClass(name, parent, constructor) {
      let initialise;
      const inner = function (marker, object) {
        if (marker === MARKER) return initialise.call(this, object);
        if (constructor === null) throw Error('This class cannot be instantiated directly');
        const given = arguments;
        return inJs(() => constructor.apply(null, given));
      };
      initialise =
        parent === null
          ? function (object) {
              this[OBJECT] = object;
              this[FUNCTIONS] = null;
            }
          : function (object) {
              parent.call(this, object);
            };
      inner.prototype = Object.create(parent ? parent.prototype : Object.prototype);
      inner.prototype.constructor = inner;
      const outer = function (object) {
        return inner.call(this, MARKER, object);
      };
      outer[MARKER] = inner;
      outer.prototype = inner.prototype;
      return outer;
    },
    exportClass: type => type[MARKER],
    defineMethod(type, name, fn, variadic) {
      type.prototype[name] = function (...given) {
        return inJs(() => fn(this, ...parameters(fn.length - 1, given, variadic)));
      };
    },
    defineStaticMethod(type, name, fn, variadic) {
      type[name] = defineFunction(fn, variadic);
    },
    defineFunction,
    defineProperty(type, name, getter, setter) {
      Object.defineProperty(
        type.prototype,
        name,
        property(
          function () {
            return inJs(() => getter(this));
          },
          setter &&
            function (value) {
              inJs(() => setter(this, value));
            },
        ),
      );
    },
    defineStaticProperty(type, name, getter, setter) {
      Object.defineProperty(
        type,
        name,
        property(() => inJs(getter), setter && (value => inJs(() => setter(value)))),
      );
    },
    javaObjectToJS(object, type) {
      if (object === null) return null;
      const known = wrappers.get(object)?.deref();
      if (known !== undefined) return known;
      const made = new type(object);
      wrappers.set(object, new WeakRef(made));
      return made;
    },
    unwrapJavaObject: object => object[OBJECT],
    asFunction(object, name) {
      if (object == null) return null;
      const known = (object[FUNCTIONS] ??= Object.create(null));
      if (typeof known[name] !== 'function') {
        known[name] = (...given) => object[name](...given);
        known[name][ORIGIN] = object;
      }
      return known[name];
    },
    functionAsObject(fn, name) {
      if (fn == null) return null;
      const origin = fn[ORIGIN];
      if (origin !== undefined && origin[FUNCTIONS]?.[name] === fn) return origin;
      return { [name]: (...given) => inJs(() => fn(...given)) };
    },
    wrapObject(value) {
      if (value === null) return null;
      if (isObject(value)) {
        if (typeof value[OBJECT] === 'object') return value[OBJECT];
        let made = objects.get(value)?.deref();
        if (made === undefined) {
          made = context.exports['teavm.jso.createWrapper'](value);
          objects.set(value, new WeakRef(made));
        }
        return made;
      }
      let made = primitives.get(value)?.deref();
      if (made === undefined) {
        made = context.exports['teavm.jso.createWrapper'](value);
        primitives.set(value, new WeakRef(made));
        forgotten.register(made, value);
      }
      return made;
    },
    isPrimitive: (value, type) => typeof value === type || value === null,
    instanceOf: (value, type) => value instanceof type,
    instanceOfOrNull: (value, type) => value === null || value instanceof type,
    sameRef: (a, b) => a === b,
    hashCode(value) {
      if (isObject(value)) {
        if (!hashes.has(value)) hashes.set(value, nextHash());
        return hashes.get(value);
      }
      if (typeof value === 'bigint') return Number(BigInt.asIntN(32, value));
      return typeof value === 'number' ? value | 0 : value === true ? 1 : 0;
    },
    apply: (target, name, given) =>
      inJava(() => (target === null ? globalValue(name)(...given) : target[name](...given))),
    concatArray: (a, b) => [...a, ...b],
    getJavaException: error => error[JAVA],
    getJSException: object => context.exports['teavm.getJsException'](object),
    jsExports: () => context.userExports,
  };
  for (const type of ['Byte', 'Short', 'Char', 'Int', 'Long', 'Float', 'Double'])
    imports['wrap' + type] = imports['unwrap' + type] = x => x;
  for (let n = 0; n < 32; n++) {
    imports['createFunction' + n] = libraryFunction;
    imports['bindFunction' + n] = (fn, ...given) => fn.bind(null, ...given);
    imports['callFunction' + n] = (fn, ...given) => inJava(() => fn(...given));
    imports['callMethod' + n] = (target, name, ...given) =>
      inJava(() => (target !== null ? target[name](...given) : globalValue(name)(...given)));
    imports['construct' + n] = (type, ...given) => inJava(() => new type(...given));
    imports['arrayOf' + n] = (...given) => given;
  }
  return imports;
}

function memoryImports(module) {
  const section = WebAssembly.Module.customSections(module, 'teavm.memoryRequirements');
  const required = section.length === 1 ? JSON.parse(new TextDecoder().decode(section[0])) : {};
  const offset = ((required.dataSize ?? 0) + 7) & ~7;
  const maximum = (2 ** 31 - 1) | 0;
  const memory = new WebAssembly.Memory({
    initial: Math.max(required.min ?? 0, 1),
    maximum: ((maximum - 1) >> 16) + 1,
  });
  const constant = value => new WebAssembly.Global({ value: 'i32', mutable: false }, value);
  return {
    env: { memory },
    teavmMemory: {
      linearMemory: () => memory.buffer,
      notifyHeapResized() {},
      heapOffset: constant(offset),
      maxSize: constant(maximum),
    },
  };
}

// Engines with string builtins compile a module that imports them; the others get plain functions.
const PROBE = new Uint8Array([
  0, 97, 115, 109, 1, 0, 0, 0, 1, 7, 1, 96, 1, 127, 1, 100, 111, 2, 31, 1, 14, 119, 97, 115, 109, 58, 106,
  115, 45, 115, 116, 114, 105, 110, 103, 12, 102, 114, 111, 109, 67, 104, 97, 114, 67, 111, 100, 101, 0, 0, 3,
  1, 0, 5, 4, 1, 1, 0, 0, 7, 10, 1, 6, 109, 101, 109, 111, 114, 121, 2, 0, 10, 129, 128, 128, 0, 0,
]);
let builtins;
export async function stringBuiltins() {
  return (builtins ??= await WebAssembly.compile(PROBE, { builtins: ['js-string'] })
    .then(m => WebAssembly.instantiate(m, {}))
    .then(
      () => true,
      () => false,
    ));
}

// source: bytes or a compiled module. options: console {read(),out(char),err(char)}, clock(), files (teavmFile
// imports), deobfuscate(module) => function of stack addresses, resume(action): runs a part of the program
// that starts again after a pause, replaying(): the program is repeating what it has already done.
export async function loadJava(source, options = {}) {
  const native = await stringBuiltins();
  const module =
    source instanceof WebAssembly.Module
      ? source
      : await WebAssembly.compile(source, { builtins: ['js-string'] });
  const context = { exports: null, userExports: {}, deobfuscate: options.deobfuscate?.(module) };
  const clock = options.clock ?? (() => Date.now());
  const resume = options.resume ?? (action => action());
  const imports = {
    ...(native ? {} : { 'wasm:js-string': stringImports() }),
    ...memoryImports(module),
    teavm: coreImports(context),
    teavmDate: dateImports(clock),
    teavmMath: options.random
      ? Object.assign(Object.create(Math), mathFunctions(), { random: options.random })
      : Math,
    teavmConsole: {
      readStdin: () => options.console?.read() ?? -1,
      putcharStdout: c => options.console?.out(c & 65535),
      putcharStderr: c => options.console?.err(c & 65535),
    },
    teavmAsync: {
      offer: (argument, run, time) => {
        const again = options.replaying?.();
        const wait = Math.max(0, time - clock());
        return (options.wait ?? setTimeout)(
          () => resume(() => run(argument)),
          again && wait < 1e12 ? 0 : wait,
        );
      },
      kill: id => (options.forget ?? clearTimeout)(id),
    },
    teavmJso: interopImports(context, native, libraryFunctions(options.files)),
  };
  if (options.files) imports.teavmFile = options.files;
  const instance = await WebAssembly.instantiate(module, imports);
  context.exports = instance.exports;
  for (const [name, value] of Object.entries(instance.exports))
    if (value instanceof WebAssembly.Global)
      Object.defineProperty(context.userExports, name, { get: () => value.value, configurable: true });
  return { exports: context.userExports, instance, module };
}
// WebAssembly takes own properties of the import object: the functions of Math, copied by name.
function mathFunctions() {
  return Object.fromEntries(
    Object.getOwnPropertyNames(Math)
      .filter(k => typeof Math[k] === 'function')
      .map(k => [k, Math[k]]),
  );
}

// TeaVM writes the names of a program after their length in characters, while who reads them expects bytes: with
// an accented letter in a name, all the others are lost. Here the lengths become those in bytes.
export function namesInBytes(module) {
  let at = 8;
  const number = () => {
    let n = 0;
    let shift = 0;
    let byte;
    do {
      byte = module[at++];
      n |= (byte & 127) << shift;
      shift += 7;
    } while (byte & 128);
    return n >>> 0;
  };
  const written = n => {
    const out = [];
    do {
      out.push(n > 127 ? (n & 127) | 128 : n);
      n >>>= 7;
    } while (n);
    return out;
  };
  while (at < module.length) {
    const from = at;
    const id = module[at++];
    const size = number();
    const end = at + size;
    if (id === 0) {
      const length = number();
      const name = new TextDecoder().decode(module.subarray(at, at + length));
      if (name === 'teavm_str') {
        const header = module.subarray(at - written(length).length, at + length);
        const parts = [];
        let changed = false;
        at += length;
        while (at < end) {
          let count = number();
          const start = at;
          for (; count > 0 && at < end; count--) {
            const byte = module[at];
            if (byte > 127) changed = true;
            if (byte >= 240) count--;
            at += byte < 128 ? 1 : byte < 224 ? 2 : byte < 240 ? 3 : 4;
          }
          parts.push(Uint8Array.from(written(at - start)), module.subarray(start, at));
        }
        if (!changed || at !== end) return module;
        const total = header.length + parts.reduce((n, part) => n + part.length, 0);
        const pieces = [
          module.subarray(0, from),
          Uint8Array.from([0, ...written(total)]),
          header,
          ...parts,
          module.subarray(end),
        ];
        const out = new Uint8Array(pieces.reduce((n, part) => n + part.length, 0));
        let place = 0;
        for (const part of pieces) {
          out.set(part, place);
          place += part.length;
        }
        return out;
      }
    }
    at = end;
  }
  return module;
}

// Turns the addresses of a stack into Java classes, methods and lines, with the module TeaVM provides for it.
export async function loadDeobfuscator(bytes) {
  const tool = await loadJava(bytes);
  return module => {
    let reader = null;
    try {
      reader = tool.exports.createForModule(module);
    } catch {
      /* the program runs all the same, with fewer names in the stack */
    }
    return addresses => (reader ? reader.deobfuscate(addresses) : null);
  };
}
