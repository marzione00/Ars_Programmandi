// What the modules of the engine of Java share.
export const java = {
  /** javac and TeaVM, once they have been prepared; null after an error that leaves them halfway. */
  compiler: null,
  /** Their module of WebAssembly, the declarations for javac and the library for TeaVM. */
  module: null,
  sdk: null,
  library: null,
  /** Where a class has been written around the program, which moves the columns of a line. */
  shift: null,
  /** The classes that tell what a program does, as [name, text]. */
  observer: null,
};
