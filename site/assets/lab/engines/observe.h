// Added to a C++ program whose execution is followed one step at a time: it notes which functions are in
// progress and where their variables are, and describes them to the page whenever a statement ends.
// cpp-observe.mjs writes the calls; steps.mjs reads the descriptions, which are JSON.
#pragma once
#include <array>
#include <concepts>
#include <cstddef>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <deque>
#include <exception>
#include <forward_list>
#include <functional>
#include <iostream>
#include <list>
#include <map>
#include <memory>
#include <new>
#include <optional>
#include <queue>
#include <set>
#include <stack>
#include <string>
#include <string_view>
#include <tuple>
#include <type_traits>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <variant>
#include <vector>

extern "C" {
// event: 0 statement, 1 round of a loop, 2 call, 3 return, 4 exception, 5 end of a function, 6 caught, 7 end,
// 8 end of a loop.
// The answer: 2 if the page wants the values that follow. It asks for the state through lab_now().
__attribute__((import_module("lab"), import_name("event"))) int lab_event(int event, int statement,
                                                                          const char* text);
__attribute__((import_module("lab"), import_name("state"))) void lab_state(const char* text, int length);
__attribute__((import_module("lab"), import_name("value"))) void lab_value(int node, const char* text,
                                                                           int length);
}

namespace lab {
template <class T>
constexpr std::string_view type_name() {
  std::string_view text = __PRETTY_FUNCTION__;
  const auto from = text.find("T = ") + 4;
  return text.substr(from, text.size() - from - 1);
}

// Text that grows without the allocator of C++, whose blocks belong to the program.
class Out {
 public:
  ~Out() { std::free(data); }
  void put(std::string_view text) {
    if (size + text.size() > room) {
      room = (size + text.size()) * 2 + 256;
      data = static_cast<char*>(std::realloc(data, room));
    }
    std::memcpy(data + size, text.data(), text.size());
    size += text.size();
  }
  void number(long long n) {
    char text[32];
    put({text, static_cast<std::size_t>(std::snprintf(text, sizeof text, "%lld", n))});
  }
  void address(const volatile void* at) {
    number(static_cast<long long>(reinterpret_cast<std::uintptr_t>(at)));
  }
  void quote(std::string_view text) {
    put("\"");
    for (const char c : text) {
      if (c == '"' || c == '\\') put("\\");
      if (static_cast<unsigned char>(c) < 32) {
        char code[8];
        put({code, static_cast<std::size_t>(std::snprintf(code, sizeof code, "\\u%04x", c))});
      } else
        put({&c, 1});
    }
    put("\"");
  }
  // The fields of an object, listed by the function that each class receives.
  template <class T>
  void field(const char* name, const T& value);
  template <class T>
  void bits(const char* name, T value);
  template <class T>
  void base(const T& value) {
    if constexpr (requires { value.lab_fields(*this); }) value.lab_fields(*this);
  }
  // Objects reached by a pointer that owns them: they are described after the variables.
  struct Later {
    const void* at;
    void (*tell)(Out&, const void*);
  };
  void later(const void* at, void (*tell)(Out&, const void*)) {
    for (int i = 0; i < waiting; i++)
      if (list[i].at == at) return;
    if (waiting < 64) list[waiting++] = {at, tell};
  }
  char* data = nullptr;
  std::size_t size = 0, room = 0;
  bool first = true;
  int depth = 0, waiting = 0;
  Later list[64];
};

inline bool readable(const volatile void* at) {
  const auto n = reinterpret_cast<std::uintptr_t>(at);
  return n >= 1024 && n < static_cast<std::uintptr_t>(__builtin_wasm_memory_size(0)) * 65536;
}
template <class T>
void tell(Out& o, const T& x);
template <class T>
void tell_at(Out& o, const void* at) {
  tell(o, *static_cast<const T*>(at));
}
template <class>
inline constexpr bool is_function = false;
template <class R, class... A>
inline constexpr bool is_function<std::function<R(A...)>> = true;
template <class>
inline constexpr bool is_tuple = false;
template <class... A>
inline constexpr bool is_tuple<std::tuple<A...>> = true;
template <class>
inline constexpr bool is_variant = false;
template <class... A>
inline constexpr bool is_variant<std::variant<A...>> = true;
template <class T, template <class...> class M>
inline constexpr bool made_from = false;
template <template <class...> class M, class... A>
inline constexpr bool made_from<M<A...>, M> = true;
// unique_ptr and shared_ptr, unless they own an array.
template <class T>
inline constexpr bool is_owner = false;
template <class T>
  requires requires(const T& x) {
    typename T::element_type;
    x.get();
  }
inline constexpr bool is_owner<T> = std::is_object_v<typename T::element_type> &&
                                    !std::is_array_v<typename T::element_type> && requires(const T& x) {
                                      {
                                        x.get()
                                      } -> std::convertible_to<const volatile typename T::element_type*>;
                                      *x;
                                    };
// The container inside a stack or a queue is protected: a class derived from it can see it.
template <class A>
struct Inside : A {
  static const auto& of(const A& a) { return a.*&Inside::c; }
};

inline void text(Out& o, std::string_view shown) {
  o.put("{\"t\":");
  o.quote(shown);
  o.put("}");
}
template <class T>
void items(Out& o, std::string_view form, const T& x, std::size_t count) {
  o.put("{\"c\":");
  o.quote(type_name<T>());
  o.put(",\"k\":");
  o.quote(form);
  o.put(",\"n\":");
  o.number(static_cast<long long>(count));
  if constexpr (requires { typename T::value_type; }) {
    o.put(",\"z\":");
    o.number(sizeof(typename T::value_type));
  }
  if constexpr (requires { x.capacity(); }) {
    o.put(",\"room\":");
    o.number(static_cast<long long>(x.capacity()));
  }
  o.put(",\"i\":[");
  const std::size_t most = o.depth ? 12 : 40;
  std::size_t i = 0;
  o.depth++;
  for (auto it = std::begin(x); i < count && i < most; ++it, ++i) {
    if (i) o.put(",");
    o.put("[");
    if constexpr (
        requires {
          it->first;
          it->second;
        } && requires { typename T::mapped_type; }) {
      tell(o, it->first);
      o.put(",");
      o.address(std::addressof(it->second));
      o.put(",");
      tell(o, it->second);
    } else if constexpr (std::is_reference_v<decltype(*it)>) {
      o.put("0,");
      o.address(std::addressof(*it));
      o.put(",");
      tell(o, *it);
    } else if constexpr (std::is_same_v<typename T::value_type, bool>) {
      o.put("0,0,");
      tell(o, static_cast<bool>(*it));
    } else if constexpr (std::is_same_v<std::remove_cvref_t<decltype(*it)>, T>) {
      o.put("0,0,");
      text(o, "…");
    } else {
      o.put("0,0,");
      const auto own = *it;
      tell(o, own);
    }
    o.put("]");
  }
  o.depth--;
  o.put("]}");
}
// A number with the way it stands in memory, when it is not the usual one: int or double.
inline void number_of(Out& o, const char* shown, char family, std::size_t size, bool usual) {
  o.put("{\"t\":\"");
  o.put(shown);
  if (!usual) {
    char kind[8];
    o.put("\",\"y\":\"");
    o.put({kind, static_cast<std::size_t>(
                     std::snprintf(kind, sizeof kind, "%c%d", family, static_cast<int>(size * 8)))});
  }
  o.put("\"}");
}

// Two values with a name, inside an object that does not hold them in a place of their own.
template <class T, class A, class B>
void parts(Out& o, const char* one, const A& a, const char* two, const B& b) {
  o.put("{\"c\":");
  o.quote(type_name<T>());
  o.put(",\"f\":[");
  const bool first = o.first;
  o.first = true;
  o.depth++;
  o.bits(one, a);
  o.bits(two, b);
  o.first = first;
  o.depth--;
  o.put("]}");
}

template <class T>
void tell(Out& o, const T& x) {
  char buffer[64];
  if (o.depth > 5) {
    text(o, "…");
    return;
  }
  if constexpr (std::is_same_v<T, bool>)
    text(o, x ? "true" : "false");
  else if constexpr (std::is_same_v<T, char>) {
    if (static_cast<unsigned char>(x) < 32 || static_cast<unsigned char>(x) > 126) {
      const char* known = x == '\n' ? "'\\n'" : x == '\t' ? "'\\t'" : x == '\0' ? "'\\0'" : nullptr;
      if (known)
        text(o, known);
      else {
        std::snprintf(buffer, sizeof buffer, "char %d", x);
        text(o, buffer);
      }
    } else {
      const char shown[] = {'\'', x, '\''};
      text(o, {shown, 3});
    }
  } else if constexpr (std::is_enum_v<T>) {
    o.put("{\"e\":");
    o.quote(type_name<T>());
    o.put(",\"t\":\"");
    o.number(static_cast<long long>(x));
    o.put("\"}");
  } else if constexpr (std::is_integral_v<T> && sizeof(T) <= 8) {
    if constexpr (std::is_signed_v<T>)
      std::snprintf(buffer, sizeof buffer, "%lld", static_cast<long long>(x));
    else
      std::snprintf(buffer, sizeof buffer, "%llu", static_cast<unsigned long long>(x));
    number_of(o, buffer, std::is_signed_v<T> ? 'i' : 'u', sizeof(T), std::is_signed_v<T> && sizeof(T) == 4);
  } else if constexpr (std::is_floating_point_v<T>) {
    // The shortest text that gives the same number back.
    for (int digits = 1; digits <= 17; digits++) {
      std::snprintf(buffer, sizeof buffer, "%.*g", digits, static_cast<double>(x));
      if (static_cast<T>(std::strtod(buffer, nullptr)) == x || x != x) break;
    }
    if (!std::strpbrk(buffer, ".en")) std::strcat(buffer, ".0");
    number_of(o, buffer, 'f', sizeof(T), sizeof(T) == 8);
  } else if constexpr (std::is_same_v<T, std::nullptr_t>)
    o.put("{\"p\":0}");
  else if constexpr (std::is_pointer_v<T>) {
    using Pointed = std::remove_cv_t<std::remove_pointer_t<T>>;
    if constexpr (std::is_function_v<Pointed>)
      text(o, x ? "una funzione" : "nullptr");
    else {
      o.put("{\"p\":");
      o.address(x);
      if constexpr (!std::is_void_v<Pointed> && requires { sizeof(Pointed); }) {
        o.put(",\"z\":");
        o.number(sizeof(Pointed));
      }
      if constexpr (std::is_same_v<Pointed, char>)
        if (readable(x)) {
          std::size_t n = 0;
          while (n < 41 && readable(x + n) && x[n]) n++;
          o.put(",\"s\":");
          o.quote({x, n});
        }
      o.put("}");
    }
  } else if constexpr (std::is_member_pointer_v<T>)
    text(o, "membro");
  else if constexpr (std::is_array_v<T>) {
    using Item = std::remove_extent_t<T>;
    o.put("{\"c\":");
    o.quote(type_name<T>());
    o.put(",\"k\":\"array\",\"n\":");
    o.number(std::extent_v<T>);
    o.put(",\"z\":");
    o.number(sizeof(Item));
    o.put(",\"i\":[");
    const std::size_t most = o.depth ? 12 : 40;
    o.depth++;
    for (std::size_t i = 0; i < std::extent_v<T> && i < most; i++) {
      o.put(i ? ",[0," : "[0,");
      o.address(std::addressof(x[i]));
      o.put(",");
      tell<Item>(o, x[i]);
      o.put("]");
    }
    o.depth--;
    o.put("]");
    if constexpr (std::is_same_v<std::remove_cv_t<Item>, char>) {
      std::size_t n = 0;
      while (n < std::extent_v<T> && n < 60 && x[n]) n++;
      o.put(",\"s\":");
      o.quote({x, n});
    }
    o.put("}");
  } else if constexpr (std::is_convertible_v<const T&, std::string_view>) {
    const std::string_view shown = x;
    o.put("{\"s\":");
    o.quote(shown.substr(0, 80));
    o.put(",\"n\":");
    o.number(static_cast<long long>(shown.size()));
    o.put("}");
  } else if constexpr (requires { x.lab_fields(o); }) {
    o.put("{\"c\":");
    o.quote(type_name<T>());
    o.put(",\"f\":[");
    const bool first = o.first;
    o.first = true;
    o.depth++;
    x.lab_fields(o);
    o.first = first;
    o.depth--;
    o.put("]}");
  } else if constexpr (is_owner<T>) {
    using Item = std::remove_cv_t<typename T::element_type>;
    o.put("{\"p\":");
    o.address(x.get());
    o.put(",\"z\":");
    o.number(sizeof(Item));
    o.put(",\"c\":");
    o.quote(type_name<T>());
    if constexpr (requires { x.use_count(); }) {
      o.put(",\"owners\":");
      o.number(x.use_count());
    }
    o.put("}");
    if (x.get()) o.later(x.get(), &tell_at<Item>);
  } else if constexpr (made_from<T, std::optional>) {
    if (x)
      tell(o, *x);
    else
      text(o, "vuoto");
  } else if constexpr (is_variant<T>) {
    if (x.valueless_by_exception())
      text(o, "vuoto");
    else
      std::visit([&](const auto& own) { tell(o, own); }, x);
  } else if constexpr (is_function<T>)
    text(o, x ? "una funzione" : "vuota");
  // The other types of the library that have a simple way to be shown: a set of bits, a path, a complex
  // number, a duration, the result of a function that can fail, a reference, a position inside a vector.
  else if constexpr (requires {
                       { x.to_string() } -> std::same_as<std::string>;
                       x.size();
                     }) {
    const std::string shown = x.to_string();
    text(o, std::string_view(shown).substr(0, 80));
  } else if constexpr (requires {
                         typename T::string_type;
                         x.root_directory();
                         { x.string() } -> std::same_as<std::string>;
                       }) {
    const std::string shown = x.string();
    o.put("{\"s\":");
    o.quote(std::string_view(shown).substr(0, 80));
    o.put(",\"n\":");
    o.number(static_cast<long long>(shown.size()));
    o.put("}");
  } else if constexpr (requires {
                         typename T::value_type;
                         x.real();
                         x.imag();
                       })
    parts<T>(o, "reale", x.real(), "immaginaria", x.imag());
  else if constexpr (requires {
                       typename T::rep;
                       typename T::period;
                       x.count();
                     })
    tell(o, x.count());
  else if constexpr (requires {
                       typename T::error_type;
                       x.has_value();
                       x.error();
                     }) {
    if (!x.has_value()) {
      o.put("{\"c\":");
      o.quote(type_name<T>());
      o.put(",\"f\":[");
      const bool first = o.first;
      o.first = true;
      o.depth++;
      o.field("errore", x.error());
      o.first = first;
      o.depth--;
      o.put("]}");
    } else if constexpr (std::is_void_v<typename T::value_type>)
      text(o, "riuscito");
    else
      tell(o, *x);
  } else if constexpr (made_from<T, std::reference_wrapper>) {
    o.put("{\"p\":");
    o.address(std::addressof(x.get()));
    o.put("}");
  } else if constexpr (std::contiguous_iterator<T>) {
    o.put("{\"p\":");
    o.address(std::to_address(x));
    o.put(",\"z\":");
    o.number(sizeof(std::iter_value_t<T>));
    o.put("}");
  } else if constexpr (requires {
                         x.first;
                         x.second;
                       }) {
    o.put("{\"c\":");
    o.quote(type_name<T>());
    o.put(",\"f\":[");
    const bool first = o.first;
    o.first = true;
    o.depth++;
    o.field("first", x.first);
    o.field("second", x.second);
    o.first = first;
    o.depth--;
    o.put("]}");
  } else if constexpr (is_tuple<T>) {
    o.put("{\"c\":");
    o.quote(type_name<T>());
    o.put(",\"f\":[");
    const bool first = o.first;
    o.first = true;
    o.depth++;
    std::apply(
        [&](const auto&... part) {
          int i = 0;
          char name[8];
          ((std::snprintf(name, sizeof name, "%d", i++), o.field(name, part)), ...);
        },
        x);
    o.first = first;
    o.depth--;
    o.put("]}");
  } else if constexpr (
      requires {
        typename T::container_type;
        x.empty();
      } && !requires { x.begin(); }) {
    const auto& own = Inside<T>::of(x);
    items(o, "sequenza", own, own.size());
  } else if constexpr (requires {
                         x.begin();
                         x.end();
                         typename T::value_type;
                       }) {
    std::size_t count = 0;
    if constexpr (requires { x.size(); })
      count = x.size();
    else
      for (auto it = x.begin(); it != x.end() && count < 1000; ++it) count++;
    if constexpr (requires { typename T::mapped_type; })
      items(o, "chiavi", x, count);
    else if constexpr (requires { typename T::key_type; })
      items(o, "insieme", x, count);
    else
      items(o, requires { std::tuple_size<T>::value; } ? "array" : "sequenza", x, count);
  } else {
    o.put("{\"o\":");
    o.quote(type_name<T>());
    o.put("}");
  }
}
template <class T>
void Out::field(const char* name, const T& value) {
  if (!first) put(",");
  first = false;
  put("[");
  quote(name);
  put(",");
  address(std::addressof(value));
  put(",");
  number(sizeof(T));
  put(",");
  tell(*this, value);
  put("]");
}
template <class T>
void Out::bits(const char* name, T value) {
  if (!first) put(",");
  first = false;
  put("[");
  quote(name);
  put(",0,0,");
  tell(*this, value);
  put("]");
}

// ---- What is in progress
struct Name {
  const char* name;
  const void* at;
  std::size_t size;
  void (*tell)(Out&, const void*);
  bool alias, fields;
  Name* before;
};
struct Call;
inline Call* top = nullptr;
inline Name* globals = nullptr;
inline int calls = 0;
inline bool wanted = false, over = false;  // the values are noted; the program has ended

struct Block {
  const void* at;
  std::size_t count, size;
  void (*tell)(Out&, const void*, std::size_t);
  Block* next;
};
inline Block* blocks = nullptr;
inline std::size_t last_array = 0;

struct Call {
  const char* title;
  int id, statement;
  Name* names = nullptr;
  Name dying{};
  bool leaving = false, returning = false, first = false;
  int errors = std::uncaught_exceptions();
  Call* below;
  Call(int k, const char* t);
  ~Call();
};

inline void write_name(Out& o, const Name& n) {
  o.put("[");
  o.quote(n.name);
  o.put(",");
  o.address(n.at);
  o.put(",");
  o.number(static_cast<long long>(n.size));
  o.put(n.alias ? ",1," : ",0,");
  o.first = true;
  n.tell(o, n.at);
  o.put("]");
}
inline void write_names(Out& o, const Name* n, const Name* dying) {
  o.put("[");
  const Name* order[60];
  int count = 0;
  for (; n && count < 60; n = n->before) order[count++] = n;
  bool some = false;
  while (count) {
    if (some) o.put(",");
    some = true;
    write_name(o, *order[--count]);
  }
  if (dying && dying->name) {
    if (some) o.put(",");
    write_name(o, *dying);
  }
  o.put("]");
}
// The functions in progress from the last one, the global variables, and what new has created.
inline void send() {
  const bool noted = wanted;
  wanted = false;
  static Out o;
  o.size = 0;
  o.waiting = 0;
  o.depth = 0;
  o.put("{\"calls\":[");
  int depth = 0;
  for (Call* c = top; c; c = c->below, depth++) {
    if (depth >= 6 && c->below) continue;
    if (depth) o.put(",");
    o.put("[");
    o.number(c->id);
    o.put(",");
    o.quote(c->title);
    o.put(",");
    o.number(c->statement);
    o.put(",");
    write_names(o, c->names, &c->dying);
    o.put("]");
  }
  o.put("],\"depth\":");
  o.number(depth);
  o.put(",\"globals\":");
  write_names(o, globals, nullptr);
  o.put(",\"heap\":[");
  int count = 0;
  for (Block* b = blocks; b && count < 60; b = b->next) {
    if (count++) o.put(",");
    o.put("[");
    o.address(b->at);
    o.put(",");
    o.number(static_cast<long long>(b->size));
    o.put(",");
    b->tell(o, b->at, b->count);
    o.put("]");
  }
  for (int i = 0; i < o.waiting; i++) {
    if (count++) o.put(",");
    const Out::Later one = o.list[i];
    o.put("[");
    o.address(one.at);
    o.put(",0,");
    one.tell(o, one.at);
    o.put("]");
  }
  o.put("]}");
  lab_state(o.data, static_cast<int>(o.size));
  wanted = noted;
}
inline void event(int kind, int statement, const char* text = "") {
  if (over) return;
  std::cout.flush();
  std::fflush(stdout);
  wanted = lab_event(kind, statement, text) & 2;
}
// A statement of the current function begins: what had just gone out of its block is no longer there.
inline void s(int k) {
  if (top) {
    top->dying.name = nullptr;
    top->leaving = top->returning = false;
  }
  event(0, k);
}
inline void q(int k) {
  s(k);
  if (top) top->returning = true;
}
inline void g(int k) {
  if (top) top->dying.name = nullptr;
  event(1, k);
}
// The function ends: its variables are shown together once more, before they are destroyed one by one.
inline void ends() {
  if (top && !top->leaving) {
    top->leaving = true;
    event(5, -1);
  }
}
inline void gone(Call* owner) {
  if (owner == top && owner->returning) ends();
}
template <class... E>
void caught(int k, const E&... error) {
  if (top) top->dying.name = nullptr;
  const char* what = "";
  ((what = [](const auto& e) -> const char* {
     if constexpr (requires { e.what(); })
       return e.what();
     else
       return "";
   }(error)),
   ...);
  event(6, k, what);
}

inline Call::Call(int k, const char* t) : title(t), id(0), statement(k), below(top) {
  event(2, k, t);
  id = ++calls;
  top = this;
}
inline Call::~Call() {
  const bool thrown = std::uncaught_exceptions() > errors;
  dying.name = nullptr;
  event(thrown ? 4 : 3, statement, title);
  top = below;
  // The program ends with main: before it, the constructors of the global variables may have run.
  if (first) {
    event(7, -1);
    over = true;
  }
}
struct Var : Name {
  Call* owner;
  template <class T>
  Var(const char* n, const T& x, bool alias)
      : Name{n, std::addressof(x), sizeof(T), &tell_at<T>, alias, requires(Out& o) {
               x.lab_fields(o);
             }, top ? top->names : nullptr}, owner(top) {
    if (owner) owner->names = this;
  }
  Var(const Var&) = delete;
  ~Var() {
    if (!owner) return;
    gone(owner);
    // An object of the program is still whole while its destructor runs.
    if (std::uncaught_exceptions() <= owner->errors) {
      owner->dying = *this;
      if (!fields) owner->dying.name = nullptr;
    }
    owner->names = before;
  }
};
struct This : Name {
  template <class T>
  This(const T& x)
      : Name{"this",
             std::addressof(x),
             0,
             [](Out& o, const void* at) {
               o.put("{\"p\":");
               o.address(at);
               o.put(",\"z\":");
               o.number(sizeof(T));
               o.put(",\"self\":");
               ::lab::tell(o, *static_cast<const T*>(at));
               o.put("}");
             },
             false,
             false,
             nullptr} {
    if (top) {
      before = top->names;
      top->names = this;
    }
  }
  ~This() {
    if (top) {
      gone(top);
      top->names = before;
    }
  }
};
struct Global : Name {
  template <class T>
  Global(const char* n, const T& x)
      : Name{n, std::addressof(x), sizeof(T), &tell_at<T>, std::is_reference_v<T>, false, globals} {
    globals = this;
  }
  ~Global() { globals = before; }
};
// The variables declared in the header of a for: they are met when its condition is computed.
struct Scope {
  Call* owner = top;
  Name* before = top ? top->names : nullptr;
  Name list[4];
  int count = 0;
  template <class T>
  void watch(const char* n, const T& x, bool alias) {
    if (!owner) return;
    for (int i = 0; i < count; i++)
      if (list[i].name == n || !std::strcmp(list[i].name, n)) return;
    if (count < 4) {
      list[count] = {n, std::addressof(x), sizeof(T), &tell_at<T>, alias, false, owner->names};
      owner->names = &list[count++];
    }
  }
  // The last values of these variables, when the loop ends and before they disappear.
  ~Scope() {
    if (owner) {
      gone(owner);
      if (owner == top && !owner->leaving && std::uncaught_exceptions() <= owner->errors) event(8, -1);
      owner->names = before;
    }
  }
};

// ---- Values that pass by
template <class T>
void note(int k, const T& x) {
  static Out o;
  const bool noted = wanted;
  wanted = false;
  o.size = 0;
  o.waiting = 0;
  o.depth = 1;
  o.first = true;
  tell(o, x);
  lab_value(k, o.data, static_cast<int>(o.size));
  wanted = noted;
}
template <class T>
constexpr T v(int k, T x) {
  if (!std::is_constant_evaluated())
    if (wanted) note(k, x);
  return x;
}
template <class T>
constexpr T& l(int k, T& x) {
  if (!std::is_constant_evaluated())
    if (wanted) {
      note(k, x);
      const std::uintptr_t at = reinterpret_cast<std::uintptr_t>(std::addressof(x));
      char text[24];
      lab_value(k, text, std::snprintf(text, sizeof text, "@%lu", static_cast<unsigned long>(at)));
    }
  return x;
}
template <class T>
constexpr T r(T x) {
  if (!std::is_constant_evaluated())
    if (wanted) note(-1, x);
  return x;
}
template <class T>
constexpr bool b(int k, T&& x) {
  const bool y = static_cast<bool>(std::forward<T>(x));
  if (!std::is_constant_evaluated())
    if (wanted) note(k, y);
  return y;
}

// ---- The memory asked with new
template <class T>
void tell_block(Out& o, const void* at, std::size_t count) {
  const T* x = static_cast<const T*>(at);
  if (count == 1) {
    tell(o, *x);
    return;
  }
  o.put("{\"c\":");
  o.quote(type_name<T>());
  o.put(",\"k\":\"array\",\"n\":");
  o.number(static_cast<long long>(count));
  o.put(",\"z\":");
  o.number(sizeof(T));
  o.put(",\"i\":[");
  o.depth++;
  for (std::size_t i = 0; i < count && i < 40; i++) {
    o.put(i ? ",[0," : "[0,");
    o.address(x + i);
    o.put(",");
    tell(o, x[i]);
    o.put("]");
  }
  o.depth--;
  o.put("]}");
}
template <class T>
T* keep(T* p, std::size_t count) {
  using Own = std::remove_cv_t<T>;
  if (Block* b = p ? static_cast<Block*>(std::malloc(sizeof(Block))) : nullptr) {
    *b = {p, count, sizeof(T) * count, &tell_block<Own>, blocks};
    blocks = b;
  }
  return p;
}
template <class T>
T* made(int k, T* p) {
  keep(p, 1);
  if (wanted) note(k, p);
  return p;
}
template <class T>
T* made_array(int k, T* p) {
  keep(p, last_array / sizeof(T));
  if (wanted) note(k, p);
  return p;
}
inline void forget(void* p) {
  // The block of an array of objects may begin a little before them, where their number is written.
  const auto at = reinterpret_cast<std::uintptr_t>(p);
  for (Block** b = &blocks; *b; b = &(*b)->next) {
    const auto own = reinterpret_cast<std::uintptr_t>((*b)->at);
    if (own >= at && own <= at + 8) {
      Block* gone = *b;
      *b = gone->next;
      std::free(gone);
      return;
    }
  }
}
}  // namespace lab
