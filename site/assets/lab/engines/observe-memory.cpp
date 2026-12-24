// The functions behind new and delete, for the program whose execution is followed. This text is added after
// the end of the file that contains main.

void* operator new(std::size_t n) {
  if (void* p = std::malloc(n ? n : 1)) return p;
  throw std::bad_alloc();
}
void* operator new[](std::size_t n) {
  lab::last_array = n;
  return ::operator new(n);
}
void operator delete(void* p) noexcept {
  if (lab::blocks) lab::forget(p);
  std::free(p);
}
void operator delete[](void* p) noexcept {
  ::operator delete(p);
}
void operator delete(void* p, std::size_t) noexcept {
  ::operator delete(p);
}
void operator delete[](void* p, std::size_t) noexcept {
  ::operator delete(p);
}
// The state asked by the page while the program waits for a value.
extern "C" __attribute__((export_name("lab_now"))) void lab_now() {
  lab::send();
}
