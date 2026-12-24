#!/usr/bin/env node
// Rebuilds site/vendor/clang from public sources:
//   node tools/cpp/build.mjs <package of @yowasp/clang> <LLVM sources> <work folder>
// The LLVM sources are the folders libcxx, libcxxabi, libunwind and libc of github.com/YoWASP/llvm-project
// at the commit named in site/vendor/clang/README.md. @yowasp/clang ships the C++ library without exceptions;
// here the same compiler builds it again with them. Nothing else of the package is changed.
import {
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  copyFileSync,
} from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { FLAGS } from '../../site/assets/lab/engines/cpp/flags.mjs';

const [pack, llvm, work] = process.argv.slice(2);
if (!work)
  throw Error('Uso: node tools/cpp/build.mjs <pacchetto @yowasp/clang> <sorgenti LLVM> <cartella di lavoro>');
const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '../../site/vendor/clang');
const { runClang, runLLVM } = await import(pathToFileURL(join(pack, 'gen/bundle.js')).href);
const quiet = { fetchProgress: () => {} };
const read = dir =>
  Object.fromEntries(
    readdirSync(dir).map(name => {
      const path = join(dir, name);
      return [name, statSync(path).isDirectory() ? read(path) : readFileSync(path)];
    }),
  );
// The file system of the package does not resolve ".." in includes of the C library.
function local(tree) {
  for (const name in tree)
    tree[name] = Buffer.isBuffer(tree[name])
      ? Buffer.from(
          tree[name]
            .toString('latin1')
            .replace(/#include "\.\.\/(llvm-libc-(?:types|macros)\/)/g, '#include "include/$1'),
          'latin1',
        )
      : local(tree[name]);
  return tree;
}
async function clang(args, files) {
  let errors = '';
  try {
    return await runClang(args, files, {
      ...quiet,
      stderr: bytes => {
        if (bytes) errors += new TextDecoder().decode(bytes);
      },
    });
  } catch (error) {
    throw Error(args.join(' ') + '\n' + (errors || error.message), { cause: error });
  }
}

const sources = {
  cxx: read(join(llvm, 'libcxx/src')),
  abi: { include: read(join(llvm, 'libcxxabi/include')), src: read(join(llvm, 'libcxxabi/src')) },
  unwind: { include: read(join(llvm, 'libunwind/include')), src: read(join(llvm, 'libunwind/src')) },
  libc: local(read(join(llvm, 'libc'))),
  lab: read(here),
};
const CXX =
  'algorithm any atomic barrier bind call_once charconv chrono condition_variable condition_variable_destructor error_category exception expected filesystem/directory_entry filesystem/directory_iterator filesystem/filesystem_clock filesystem/filesystem_error filesystem/operations filesystem/path fstream functional future hash ios ios.instantiations iostream locale memory memory_resource mutex mutex_destructor new_handler new_helpers optional ostream print random random_shuffle regex ryu/d2fixed ryu/d2s ryu/f2s shared_mutex stdexcept string strstream system_error thread typeinfo valarray variant vector verbose_abort'.split(
    ' ',
  );
const ABI =
  'abort_message cxa_aux_runtime cxa_default_handlers cxa_demangle cxa_exception cxa_exception_storage cxa_guard cxa_handlers cxa_personality cxa_thread_atexit cxa_vector cxa_virtual fallback_malloc private_typeinfo stdlib_exception stdlib_new_delete stdlib_stdexcept stdlib_typeinfo'.split(
    ' ',
  );
const common = [
  '-c',
  '-O2',
  '-fwasm-exceptions',
  '-mllvm',
  '-wasm-use-legacy-eh=true',
  '-ffunction-sections',
  '-fdata-sections',
  '-mcpu=lime1',
  '-Wno-everything',
];
const library = ['-std=c++26', '-D_LIBCPP_BUILDING_LIBRARY', '-Iabi/include', '-Icxx'];
const jobs = [
  ...CXX.map(name => [
    'libc++.a',
    'cxx/' + name + '.cpp',
    [
      'clang++',
      ...library,
      '-D_LIBCPP_REMOVE_TRANSITIVE_INCLUDES',
      '-DLIBCXX_BUILDING_LIBCXXABI',
      '-DLIBC_NAMESPACE=__llvm_libc_common_utils',
      '-fvisibility=hidden',
      '-fvisibility-inlines-hidden',
      '-Ilibc',
      ...common,
    ],
  ]),
  ...ABI.map(name => [
    'libc++abi.a',
    'abi/src/' + name + '.cpp',
    [
      'clang++',
      ...library,
      '-D_LIBCXXABI_BUILDING_LIBRARY',
      '-D_LIBCPP_ENABLE_CXX17_REMOVED_UNEXPECTED_FUNCTIONS',
      '-DNDEBUG',
      '-Iabi/src',
      '-Iunwind/include',
      '-fvisibility-inlines-hidden',
      ...common,
    ],
  ]),
  [
    'libc++abi.a',
    'unwind/src/Unwind-wasm.c',
    [
      'clang',
      '-std=c17',
      '-DNDEBUG',
      '-D_LIBUNWIND_HIDE_SYMBOLS',
      '-Iunwind/include',
      '-Iunwind/src',
      ...common,
    ],
  ],
  ['libc++abi.a', 'lab/exception-tag.s', ['clang', '-c', '-mcpu=lime1', '-mexception-handling']],
];
mkdirSync(work, { recursive: true });
mkdirSync(out, { recursive: true });
const archives = { 'libc++.a': {}, 'libc++abi.a': {} };
for (const [archive, source, [compiler, ...args]] of jobs) {
  const name = source
    .replace(/^\w+\/(src\/)?/, '')
    .replaceAll('/', '-')
    .replace(/\.\w+$/, '.o');
  const path = join(work, archive + '-' + name);
  if (!existsSync(path)) {
    writeFileSync(path, (await clang([compiler, source, '-o', 'out.o', ...args], sources))['out.o']);
    console.log(source);
  }
  archives[archive][name] = readFileSync(path);
}
const store = (name, bytes) => {
  writeFileSync(join(out, name + '.gz'), gzipSync(bytes, { level: 9 }));
  console.log(name, bytes.length);
};
const libraries = {};
for (const [name, objects] of Object.entries(archives)) {
  libraries[name] = (await runLLVM(['ar', 'rcsD', name, ...Object.keys(objects)], objects, quiet))[name];
  store(name, libraries[name]);
}
store(
  'lab-runtime.o',
  (
    await clang(
      ['clang++', 'lab-runtime.cpp', '-c', '-o', 'lab-runtime.o', ...FLAGS, '-O2', '-fno-sanitize=all'],
      { 'lab-runtime.cpp': sources.lab['lab-runtime.cpp'] },
    )
  )['lab-runtime.o'],
);
store(
  'lab.pch',
  (
    await clang(
      [
        'clang++',
        '-x',
        'c++-header',
        'lab/lab.h',
        '-o',
        'lab.pch',
        '-Xclang',
        '-fno-pch-timestamp',
        ...FLAGS,
      ],
      { lab: { 'lab.h': sources.lab['lab.h'] } },
    )
  )['lab.pch'],
);
copyFileSync(join(here, 'lab.h'), join(out, 'lab.h'));

// The compiler as published, compressed; from its archive of headers and libraries, what this target uses.
// One change: the package copies a whole file again at every write, so the time to write one grows with the
// square of its size, up to a minute for the programs that use <regex> or <print>. Here the space doubles.
const COPY = `    const offset = Number(this.offset);
    const newData = new Uint8Array(Math.max(this.file.data.length, offset + contents.length));
    newData.set(this.file.data);
    newData.subarray(offset).set(contents);
    this.file.data = newData;
`;
const GROW = `    const offset = Number(this.offset), end = offset + contents.length, data = this.file.data;
    if (end <= data.length)
      data.set(contents, offset);
    else {
      let room = data;
      if (data.byteOffset || data.buffer.byteLength < end) {
        room = new Uint8Array(Math.max(end, 2 * data.length));
        room.set(data);
      }
      this.file.data = new Uint8Array(room.buffer, 0, end);
      this.file.data.set(contents, offset);
    }
`;
const bundle = readFileSync(join(pack, 'gen/bundle.js'), 'utf8');
if (bundle.split(COPY).length !== 2)
  throw Error('Il pacchetto è cambiato: rivedere la correzione di WriteStream.write.');
writeFileSync(
  join(out, 'bundle.js'),
  bundle.replace(COPY, () => GROW),
);
for (const name of readdirSync(join(pack, 'gen')).filter(name => name.endsWith('.wasm')))
  store(name, readFileSync(join(pack, 'gen', name)));
const UNUSED =
  /^include\/(?:[^/]*intrin\.h|[^/]*(?:altivec|hexagon|hvx|opencl|arm_|riscv|amdgpu|cuda)[^/]*)$|^include\/(?:sanitizer|hlsl|cuda_wrappers|ppc_wrappers|openmp_wrappers|llvm_offload_wrappers|llvm_libc_wrappers)\/|^include\/c\+\+\/v1\/__cxx03\/|^share\/|^lib\/wasm32-wasip1\/(?:libc\+\+.*|.*\.so)$/;
const tar = readFileSync(join(pack, 'gen/llvm-resources.tar'));
const kept = [];
for (let at = 0; at + 512 <= tar.length;) {
  const header = tar.subarray(at, at + 512);
  const field = (from, length) =>
    header
      .subarray(from, from + length)
      .toString('latin1')
      .replace(/\0.*$/s, '');
  if (!field(0, 100)) break;
  const size = parseInt(field(124, 12), 8) || 0;
  const end = at + 512 + Math.ceil(size / 512) * 512;
  const name = (field(345, 155) ? field(345, 155) + '/' : '') + field(0, 100);
  if (!UNUSED.test(name)) kept.push(tar.subarray(at, end));
  at = end;
}
store('llvm-resources.tar', Buffer.concat([...kept, Buffer.alloc(1024)]));
