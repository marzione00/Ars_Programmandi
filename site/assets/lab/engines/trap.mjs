// Stops a WebAssembly program from the functions it calls. A JavaScript exception that crosses the program
// runs its destructors, its finally blocks and its catch (...), as if the program had thrown it: text and
// files would change after the stop. A trap does not. This is the smallest module with one:
// (func (export "t") unreachable).
const STOP = Uint8Array.of(
  0,
  97,
  115,
  109,
  1,
  0,
  0,
  0,
  1,
  4,
  1,
  96,
  0,
  0,
  3,
  2,
  1,
  0,
  7,
  5,
  1,
  1,
  116,
  0,
  0,
  10,
  5,
  1,
  3,
  0,
  0,
  11,
);
let stop;
export function trap() {
  stop ??= new WebAssembly.Instance(new WebAssembly.Module(STOP)).exports.t;
  return stop();
}
