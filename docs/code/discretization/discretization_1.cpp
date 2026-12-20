#include <algorithm>
#include <iostream>

constexpr long N = 100005;
long a[N], b[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  long n;
  if (!(std::cin >> n)) return 0;
  for (long i = 0; i < n; ++i) {
    std::cin >> a[i];
    b[i] = a[i];
  }
  std::sort(b, b + n);
  long m = std::unique(b, b + n) - b;
  for (long i = 0; i < n; ++i) {
    long k = std::lower_bound(b, b + m, a[i]) - b;
    std::cout << k << (i + 1 == n ? '\n' : ' ');
  }
}
