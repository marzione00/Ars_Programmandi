// Options shared by the programs of the user and by the files prepared for them (tools/cpp/build.mjs):
// the compiler accepts the prepared headers only if the options are the same.
export const FLAGS = [
  '-std=c++23',
  '-O0',
  '-fwasm-exceptions',
  '-mcpu=lime1',
  '-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_DEBUG',
  '-fsanitize=null,bounds,signed-integer-overflow,integer-divide-by-zero,shift-exponent,return,unreachable',
  '-fno-sanitize-link-runtime',
];
