#include <algorithm>
#include <iostream>

constexpr int N = 105, INF = 1000000000;
int w[N][N], d[N][N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, m;
  std::cin >> n >> m;
  for (int i = 1; i <= n; ++i) std::fill(w[i] + 1, w[i] + n + 1, INF);
  for (int e = 0; e < m; ++e) {
    int u, v, x;
    std::cin >> u >> v >> x;
    w[u][v] = w[v][u] = std::min(w[u][v], x);
  }
  for (int i = 1; i <= n; ++i) {
    std::copy(w[i] + 1, w[i] + n + 1, d[i] + 1);
    d[i][i] = 0;
  }
  int ans = INF;
  for (int k = 1; k <= n; ++k) {
    for (int i = 1; i < k; ++i) {
      if (w[i][k] == INF) continue;
      for (int j = i + 1; j < k; ++j) {
        if (w[k][j] == INF || d[i][j] == INF) continue;
        ans = std::min(ans, w[i][k] + w[k][j] + d[i][j]);
      }
    }
    for (int i = 1; i <= n; ++i) {
      for (int j = 1; j <= n; ++j) {
        d[i][j] = std::min(d[i][j], d[i][k] + d[k][j]);
      }
    }
  }
  if (ans == INF) std::cout << "No solution.\n";
  else std::cout << ans << '\n';
  return 0;
}
