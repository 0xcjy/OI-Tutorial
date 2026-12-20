#include <cstddef>
#include <cstdio>

char buf[16384];
std::size_t p, len;

int gc() {
  if (p == len) {
    len = std::fread(buf, 1, sizeof buf, stdin);
    p = 0;
    if (len == 0) return EOF;
  }
  return static_cast<unsigned char>(buf[p++]);
}

unsigned long rd() {
  int c = gc();
  while (c != EOF && (c < '0' || c > '9')) c = gc();
  unsigned long x = 0;
  while (c >= '0' && c <= '9') {
    x = x * 10 + (c - '0');
    c = gc();
  }
  return x;
}

int main() {
  unsigned long n = rd(), ans = 0;
  for (unsigned long i = 0; i < n; ++i) ans ^= rd();
  std::printf("%lu\n", ans);
}
