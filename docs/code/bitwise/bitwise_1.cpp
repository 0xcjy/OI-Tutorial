#include <iostream>

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  unsigned long long x;
  long q;
  if (!(std::cin >> x >> q)) return 0;
  for (long i = 0; i < q; ++i) {
    int op, k;
    std::cin >> op >> k;
    unsigned long long m = 1ULL << k;
    if (op == 1) {
      x |= m;
    } else if (op == 2) {
      x &= ~m;
    } else if (op == 3) {
      x ^= m;
    } else {
      std::cout << ((x & m) != 0) << '\n';
    }
  }
  std::cout << x << '\n';
}
