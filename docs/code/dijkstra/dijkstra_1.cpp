#include <algorithm>
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

constexpr int N = 200001, M = 300001;
constexpr long long INF = 1LL << 60;
int n, m, s, cnt;
int head[N], to[M], nxt[M], w[M];
long long dis[N];
using Sta = std::pair<long long, int>;

void add(int u, int v, int c) {
  ++cnt;
  to[cnt] = v;
  w[cnt] = c;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

void dijkstra() {
  std::fill(dis + 1, dis + n + 1, INF);
  std::priority_queue<Sta, std::vector<Sta>, std::greater<Sta>> q;
  dis[s] = 0;
  q.push(Sta{0, s});
  while (!q.empty()) {
    const Sta cur = q.top();
    q.pop();
    const long long du = cur.first;
    const int u = cur.second;
    if (du != dis[u]) continue;
    for (int i = head[u]; i != 0; i = nxt[i]) {
      const int v = to[i];
      const long long nd = du + w[i];
      if (nd < dis[v]) {
        dis[v] = nd;
        q.push(Sta{nd, v});
      }
    }
  }
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m >> s;
  for (int i = 0; i < m; ++i) {
    int u, v, c;
    std::cin >> u >> v >> c;
    add(u, v, c);
  }
  dijkstra();
  for (int i = 1; i <= n; ++i) {
    if (i > 1) std::cout << ' ';
    std::cout << (dis[i] == INF ? -1 : dis[i]);
  }
  std::cout << '\n';
}
