// Linked to every program: an exception nobody catches is reported as g++ does, instead of ending the
// WebAssembly module without a word. The linker sends the call of main() here (--wrap=__main_void).
#include <cstdio>
#include <cstdlib>
#include <ctime>
#include <cxxabi.h>
#include <exception>
#include <iostream>
#include <string>
#include <typeinfo>

extern "C" int __real___main_void();

// The page calls this before it reads the keyboard: a question written without a new line must be on the
// screen before the program waits for the answer, as in a terminal.
extern "C" __attribute__((export_name("lab_flush"))) void lab_flush() {
  std::cout.flush();
  std::fflush(stdout);
}

// Two functions of the C library that WASI declares and does not define.
extern "C" __attribute__((weak)) std::clock_t clock() {
  std::timespec now;
  clock_gettime(CLOCK_MONOTONIC, &now);
  static const std::timespec first = now;
  return static_cast<std::clock_t>((now.tv_sec - first.tv_sec) * CLOCKS_PER_SEC +
                                   (now.tv_nsec - first.tv_nsec) / (1000000000 / CLOCKS_PER_SEC));
}
extern "C" __attribute__((weak)) int system(const char* command) {
  std::cout.flush();
  std::fflush(stdout);
  if (command)
    std::fprintf(stderr,
                 "system(\"%s\") non è disponibile nel laboratorio: il comando non è stato eseguito.\n",
                 command);
  return -1;
}

static void report(const std::type_info* type, const char* what) {
  std::cout.flush();
  std::fflush(stdout);
  std::string name = "?";
  if (type) {
    int status = 0;
    char* readable = abi::__cxa_demangle(type->name(), nullptr, nullptr, &status);
    name = status == 0 && readable ? readable : type->name();
    std::free(readable);
    for (std::size_t at; (at = name.find("std::__2::")) != std::string::npos;) name.erase(at + 5, 5);
  }
  std::fprintf(stderr, "terminate called after throwing an instance of '%s'\n", name.c_str());
  if (what) std::fprintf(stderr, "  what():  %s\n", what);
  std::fflush(stderr);
  std::_Exit(134);
}

extern "C" int __wrap___main_void() {
  try {
    return __real___main_void();
  } catch (const std::exception& error) {
    report(&typeid(error), error.what());
  } catch (...) {
    report(abi::__cxa_current_exception_type(), nullptr);
  }
  return 134;
}

// The checks that -fsanitize inserts call these functions. Each one receives the position in the source,
// so a mistake that a processor would let pass is reported with its line. An overflow is reported once
// for each position and the program goes on; the other mistakes stop it.
#include <cstdint>
#include <set>

namespace {
struct Location {
  const char* file;
  std::uint32_t line, column;
};
struct Type {
  std::uint16_t kind, info;
  char name[1];
};
struct Overflow {
  Location at;
  const Type* type;
};
struct Mismatch {
  Location at;
  const Type* type;
  unsigned char align, kind;
};
struct Bounds {
  Location at;
  const Type* array;
  const Type* index;
};
struct Shift {
  Location at;
  const Type* left;
  const Type* right;
};

long long value(const Type* type, std::uintptr_t raw) {
  const int bits = 1 << (type->info >> 1);
  const bool negative = type->info & 1;
  if (bits <= 32)
    return negative ? static_cast<std::int32_t>(static_cast<std::uint32_t>(raw) << (32 - bits)) >> (32 - bits)
                    : static_cast<long long>(raw);
  return *reinterpret_cast<const long long*>(raw);
}
void heading(const Location& at) {
  std::cout.flush();
  std::fflush(stdout);
  std::fprintf(stderr, "%s:%u:%u: runtime error: ", at.file ? at.file : "?", at.line, at.column);
}
[[noreturn]] void stop() {
  std::fputc('\n', stderr);
  std::fflush(stderr);
  std::_Exit(134);
}
bool first(const Location& at) {
  static std::set<std::uint64_t> seen;
  return seen.insert(static_cast<std::uint64_t>(at.line) << 32 | at.column).second && seen.size() < 20;
}
void overflow(const Overflow* data, std::uintptr_t left, const char* sign, std::uintptr_t right) {
  if (!first(data->at)) return;
  heading(data->at);
  std::fprintf(stderr, "signed integer overflow: %lld %s %lld cannot be represented in type %s\n",
               value(data->type, left), sign, value(data->type, right), data->type->name);
}
}  // namespace

extern "C" {
void __ubsan_handle_add_overflow(Overflow* data, std::uintptr_t a, std::uintptr_t b) {
  overflow(data, a, "+", b);
}
void __ubsan_handle_sub_overflow(Overflow* data, std::uintptr_t a, std::uintptr_t b) {
  overflow(data, a, "-", b);
}
void __ubsan_handle_mul_overflow(Overflow* data, std::uintptr_t a, std::uintptr_t b) {
  overflow(data, a, "*", b);
}
void __ubsan_handle_negate_overflow(Overflow* data, std::uintptr_t a) {
  if (!first(data->at)) return;
  heading(data->at);
  std::fprintf(stderr, "negation of %lld cannot be represented in type %s\n", value(data->type, a),
               data->type->name);
}
void __ubsan_handle_divrem_overflow(Overflow* data, std::uintptr_t a, std::uintptr_t b) {
  heading(data->at);
  if (value(data->type, b) == 0)
    std::fprintf(stderr, "division by zero");
  else
    std::fprintf(stderr, "division of %lld by -1 cannot be represented in type %s", value(data->type, a),
                 data->type->name);
  stop();
}
void __ubsan_handle_shift_out_of_bounds(Shift* data, std::uintptr_t, std::uintptr_t b) {
  if (!first(data->at)) return;
  heading(data->at);
  std::fprintf(stderr, "shift exponent %lld is not valid for type %s\n", value(data->right, b),
               data->left->name);
}
void __ubsan_handle_type_mismatch_v1(Mismatch* data, std::uintptr_t pointer) {
  static const char* const uses[] = {"load of",
                                     "store to",
                                     "reference binding to",
                                     "member access within",
                                     "member call on",
                                     "constructor call on",
                                     "downcast of",
                                     "downcast of",
                                     "upcast of",
                                     "cast to virtual base of",
                                     "_Nonnull binding to",
                                     "dynamic operation on"};
  heading(data->at);
  std::fprintf(stderr, "%s null pointer of type %s", data->kind < 12 ? uses[data->kind] : "use of",
               data->type->name);
  (void)pointer;
  stop();
}
void __ubsan_handle_out_of_bounds(Bounds* data, std::uintptr_t index) {
  heading(data->at);
  std::fprintf(stderr, "index %lld out of bounds for type %s", value(data->index, index), data->array->name);
  stop();
}
void __ubsan_handle_missing_return(Location* at) {
  heading(*at);
  std::fprintf(stderr, "execution reached the end of a value-returning function without returning a value");
  stop();
}
void __ubsan_handle_builtin_unreachable(Location* at) {
  heading(*at);
  std::fprintf(stderr, "execution reached an unreachable program point");
  stop();
}
}
