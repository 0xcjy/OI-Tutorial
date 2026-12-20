#include <algorithm>
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

constexpr int N = 1001, M = 200001;
constexpr long long INF = 1LL << 60;
int n, m, cnt;
int head[2][N], to[M], nxt[M], w[M];
long long dis[N];
using Sta = std::pair<long long, int>;

void add(int g, int u, int v, int c) {
  ++cnt;
  to[cnt] = v;
  w[cnt] = c;
  nxt[cnt] = head[g][u];
  head[g][u] = cnt;
}

void dijkstra(int g) {
  std::fill(dis + 1, dis + n + 1, INF);
  std::priority_queue<Sta, std::vector<Sta>, std::greater<Sta>> q;
  dis[1] = 0;
  q.push(Sta{0, 1});
  while (!q.empty()) {
    const Sta cur = q.top();
    q.pop();
    const long long du = cur.first;
    const int u = cur.second;
    if (du != dis[u]) continue;
    for (int i = head[g][u]; i != 0; i = nxt[i]) {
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
  std::cin >> n >> m;
  for (int i = 0; i < m; ++i) {
    int u, v, c;
    std::cin >> u >> v >> c;
    add(0, u, v, c);
    add(1, v, u, c);
  }
  long long ans = 0;
  for (int g = 0; g < 2; ++g) {
    dijkstra(g);
    for (int u = 2; u <= n; ++u) ans += dis[u];
  }
  std::cout << ans << '\n';
}
