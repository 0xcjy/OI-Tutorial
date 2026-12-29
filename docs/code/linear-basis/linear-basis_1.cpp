#include <iostream>
#include <string>

constexpr int W = 64;
unsigned long long basis[W];
unsigned long long ord[W];
int r;

void insert(unsigned long long x) {
  for (int b = W - 1; b >= 0; --b) {
    if (((x >> b) & 1ULL) == 0) continue;
    if (basis[b] == 0) {
      basis[b] = x;
      ++r;
      return;
    }
    x ^= basis[b];
  }
}

unsigned long long getmax() {
  unsigned long long ans = 0;
  for (int b = W - 1; b >= 0; --b) {
    if ((ans ^ basis[b]) > ans) ans ^= basis[b];
  }
  return ans;
}

bool has(unsigned long long x) {
  for (int b = W - 1; b >= 0; --b) {
    if (((x >> b) & 1ULL) == 0) continue;
    if (basis[b] == 0) return false;
    x ^= basis[b];
  }
  return true;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, q;
  if (!(std::cin >> n >> q)) return 0;
  for (int i = 0; i < n; ++i) {
    unsigned long long x;
    std::cin >> x;
    insert(x);
  }
  for (int b = W - 1; b >= 0; --b) {
    if (basis[b] == 0) continue;
    for (int j = b - 1; j >= 0; --j) {
      if ((basis[b] >> j) & 1ULL) basis[b] ^= basis[j];
    }
  }
  int z = 0;
  for (int b = 0; b < W; ++b) {
    if (basis[b] != 0) ord[z++] = basis[b];
  }
  while (q--) {
    std::string op;
    std::cin >> op;
    if (op == "MAX") {
      std::cout << getmax() << '\n';
    } else if (op == "HAS") {
      unsigned long long x;
      std::cin >> x;
      std::cout << (has(x) ? "YES\n" : "NO\n");
    } else {
      unsigned long long k;
      std::cin >> k;
      if (r < 64 && k >= (1ULL << r)) {
        std::cout << "NONE\n";
        continue;
      }
      unsigned long long ans = 0;
      for (int i = 0; i < r; ++i) {
        if ((k >> i) & 1ULL) ans ^= ord[i];
      }
      std::cout << ans << '\n';
    }
  }
}
