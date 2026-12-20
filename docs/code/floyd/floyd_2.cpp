#include <algorithm>
#include <iostream>

constexpr int N = 205;
constexpr long long INF = 1LL << 60;
int t[N];
long long d[N][N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, m;
  std::cin >> n >> m;
  for (int i = 0; i < n; ++i) {
    std::cin >> t[i];
    std::fill(d[i], d[i] + n, INF);
    d[i][i] = 0;
  }
  for (int e = 0; e < m; ++e) {
    int u, v;
    long long w;
    std::cin >> u >> v >> w;
    d[u][v] = d[v][u] = std::min(d[u][v], w);
  }
  int q, k = 0;
  std::cin >> q;
  while (q--) {
    int u, v, s;
    std::cin >> u >> v >> s;
    while (k < n && t[k] <= s) {
      for (int i = 0; i < n; ++i) {
        if (d[i][k] == INF) continue;
        for (int j = 0; j < n; ++j) {
          if (d[k][j] == INF) continue;
          d[i][j] = std::min(d[i][j], d[i][k] + d[k][j]);
        }
      }
      ++k;
    }
    long long ans = d[u][v];
    if (t[u] > s || t[v] > s || ans == INF) ans = -1;
    std::cout << ans << '\n';
  }
  return 0;
}
