#include <iostream>

constexpr int N = 200005, K = 60;
int n, q, to[K][N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q;
  for (int u = 1; u <= n; ++u) std::cin >> to[0][u];
  for (int j = 1; j < K; ++j) {
    for (int u = 1; u <= n; ++u) {
      to[j][u] = to[j - 1][to[j - 1][u]];
    }
  }
  while (q--) {
    int u;
    long long k;
    std::cin >> u >> k;
    for (int j = 0; j < K; ++j) {
      if ((k >> j) & 1LL) u = to[j][u];
    }
    std::cout << u << '\n';
  }
  return 0;
}
