#include <algorithm>
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

using ll = long long;
using P = std::pair<ll, int>;
constexpr int N = 5005, M = 100005;
constexpr ll INF = 1LL << 60;
int n, m, s, t, cnt = 1;
int head[N], pre[N], to[M], nxt[M], cap[M], w[M];
ll h[N], dis[N];

void add(int u, int v, int c, int a) {
  to[++cnt] = v;
  cap[cnt] = c;
  w[cnt] = a;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

bool init() {
  for (int k = 1; k <= n; ++k) {
    bool changed = false;
    for (int i = 2; i <= cnt; i += 2) {
      int u = to[i ^ 1], v = to[i];
      if (cap[i] && h[v] > h[u] + w[i]) {
        h[v] = h[u] + w[i];
        changed = true;
      }
    }
    if (!changed) return true;
  }
  return false;
}

bool dijkstra() {
  std::fill(dis + 1, dis + n + 1, INF);
  std::priority_queue<P, std::vector<P>, std::greater<P>> q;
  dis[s] = 0;
  q.push(P{0, s});
  while (!q.empty()) {
    P p = q.top();
    q.pop();
    int u = p.second;
    if (p.first != dis[u]) continue;
    for (int i = head[u]; i; i = nxt[i]) {
      if (!cap[i]) continue;
      int v = to[i];
      ll d = dis[u] + w[i] + h[u] - h[v];
      if (d >= dis[v]) continue;
      dis[v] = d;
      pre[v] = i;
      q.push(P{d, v});
    }
  }
  return dis[t] != INF;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m >> s >> t;
  for (int i = 1; i <= m; ++i) {
    int u, v, c, a;
    std::cin >> u >> v >> c >> a;
    add(u, v, c, a);
    add(v, u, 0, -a);
  }
  if (!init()) {
    std::cout << "NEGATIVE CYCLE\n";
    return 0;
  }
  ll flow = 0, cost = 0;
  while (dijkstra()) {
    for (int v = 1; v <= n; ++v) h[v] += std::min(dis[v], dis[t]);
    int f = cap[pre[t]];
    for (int v = t; v != s; v = to[pre[v] ^ 1]) {
      f = std::min(f, cap[pre[v]]);
    }
    for (int v = t; v != s; v = to[pre[v] ^ 1]) {
      int i = pre[v];
      cap[i] -= f;
      cap[i ^ 1] += f;
    }
    flow += f;
    cost += f * (h[t] - h[s]);
  }
  std::cout << flow << ' ' << cost << '\n';
  return 0;
}
