#include <algorithm>
#include <deque>
#include <iostream>
#include <utility>

constexpr int N = 200005, M = 300005, INF = 1000000000;
int head[N], to[M], ne[M], w[M], dis[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, m, s;
  std::cin >> n >> m >> s;
  for (int e = 1; e <= m; ++e) {
    int u;
    std::cin >> u >> to[e] >> w[e];
    ne[e] = head[u];
    head[u] = e;
  }
  std::fill(dis + 1, dis + n + 1, INF);
  std::deque<std::pair<int, int>> q;
  dis[s] = 0;
  q.emplace_front(0, s);
  while (!q.empty()) {
    int d = q.front().first, u = q.front().second;
    q.pop_front();
    if (d != dis[u]) continue;
    for (int e = head[u]; e != 0; e = ne[e]) {
      int v = to[e], nd = d + w[e];
      if (nd >= dis[v]) continue;
      dis[v] = nd;
      if (w[e] == 0) q.emplace_front(nd, v);
      else q.emplace_back(nd, v);
    }
  }
  for (int u = 1; u <= n; ++u) {
    std::cout << (dis[u] == INF ? -1 : dis[u]) << (u == n ? '\n' : ' ');
  }
  return 0;
}
