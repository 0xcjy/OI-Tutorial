#include <iostream>

constexpr int N = 2005, M = 10005;
constexpr long long INF = 1LL << 60;
struct Edge {
  int u, v, w;
} e[M];
int n, m, s;
long long dis[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m >> s;
  for (int i = 1; i <= m; ++i) {
    std::cin >> e[i].u >> e[i].v >> e[i].w;
  }
  for (int i = 1; i <= n; ++i) dis[i] = INF;
  dis[s] = 0;
  for (int k = 1; k <= n; ++k) {
    bool changed = false;
    for (int i = 1; i <= m; ++i) {
      int u = e[i].u, v = e[i].v, w = e[i].w;
      if (dis[u] == INF || dis[v] <= dis[u] + w) continue;
      dis[v] = dis[u] + w;
      changed = true;
    }
    if (!changed) break;
    if (k == n) {
      std::cout << "NEGATIVE CYCLE\n";
      return 0;
    }
  }
  for (int i = 1; i <= n; ++i) {
    if (i > 1) std::cout << ' ';
    if (dis[i] == INF) {
      std::cout << "INF";
    } else {
      std::cout << dis[i];
    }
  }
  std::cout << '\n';
  return 0;
}
