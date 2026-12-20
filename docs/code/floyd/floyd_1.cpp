#include <algorithm>
#include <iostream>

constexpr int N = 305;
constexpr long long INF = 1LL << 60;
long long d[N][N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, m;
  std::cin >> n >> m;
  for (int i = 1; i <= n; ++i) {
    std::fill(d[i] + 1, d[i] + n + 1, INF);
    d[i][i] = 0;
  }
  for (int e = 0; e < m; ++e) {
    int u, v;
    long long w;
    std::cin >> u >> v >> w;
    d[u][v] = std::min(d[u][v], w);
  }
  for (int k = 1; k <= n; ++k) {
    for (int i = 1; i <= n; ++i) {
      if (d[i][k] == INF) continue;
      for (int j = 1; j <= n; ++j) {
        if (d[k][j] == INF) continue;
        d[i][j] = std::min(d[i][j], d[i][k] + d[k][j]);
      }
    }
  }
  for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= n; ++j) {
      if (d[i][j] == INF) std::cout << "INF";
      else std::cout << d[i][j];
      std::cout << (j == n ? '\n' : ' ');
    }
  }
  return 0;
}
