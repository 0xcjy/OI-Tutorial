#include <algorithm>
#include <iostream>

constexpr long N = 20005;
long long x[N], y[N], b[2 * N];
long d[2 * N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  long n;
  if (!(std::cin >> n)) return 0;
  for (long i = 0; i < n; ++i) {
    std::cin >> x[i] >> y[i];
    b[2 * i] = x[i];
    b[2 * i + 1] = y[i];
  }
  std::sort(b, b + 2 * n);
  long m = std::unique(b, b + 2 * n) - b;
  for (long i = 0; i < n; ++i) {
    long l = std::lower_bound(b, b + m, x[i]) - b;
    long r = std::lower_bound(b, b + m, y[i]) - b;
    ++d[l];
    --d[r];
  }
  long cnt = 0;
  long long ans = 0;
  for (long i = 0; i + 1 < m; ++i) {
    cnt += d[i];
    if (cnt > 0) ans += b[i + 1] - b[i];
  }
  std::cout << ans << '\n';
}
