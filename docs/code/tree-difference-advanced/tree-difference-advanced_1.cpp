#include <algorithm>
#include <iostream>

constexpr int N = 100005;
constexpr int LOG = 17;
int n, q, ec;
int head[N], to[2 * N], nxt[2 * N], edge_id[2 * N];
int dep[N], fa[LOG][N], pe[N], order[N];
long long d[N], e[N], ans[N];

void add(int u, int v, int id) {
  to[++ec] = v;
  edge_id[ec] = id;
  nxt[ec] = head[u];
  head[u] = ec;
}

int lca(int x, int y) {
  if (dep[x] < dep[y]) std::swap(x, y);
  for (int j = LOG - 1; j >= 0; --j) {
    if (dep[fa[j][x]] >= dep[y]) x = fa[j][x];
  }
  if (x == y) return x;
  for (int j = LOG - 1; j >= 0; --j) {
    if (fa[j][x] != fa[j][y]) {
      x = fa[j][x];
      y = fa[j][y];
    }
  }
  return fa[0][x];
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q;
  for (int i = 1; i < n; ++i) {
    int u, v;
    std::cin >> u >> v;
    add(u, v, i);
    add(v, u, i);
  }
  int len = 1;
  order[0] = 1;
  fa[0][1] = 1;
  for (int i = 0; i < len; ++i) {
    int u = order[i];
    for (int k = head[u]; k; k = nxt[k]) {
      int v = to[k];
      if (v == fa[0][u]) continue;
      fa[0][v] = u;
      pe[v] = edge_id[k];
      dep[v] = dep[u] + 1;
      order[len++] = v;
    }
  }
  for (int j = 1; j < LOG; ++j) {
    for (int u = 1; u <= n; ++u) fa[j][u] = fa[j - 1][fa[j - 1][u]];
  }
  while (q--) {
    int u, v;
    long long w;
    std::cin >> u >> v >> w;
    int p = lca(u, v);
    d[u] += w;
    d[v] += w;
    d[p] -= w;
    if (p != 1) d[fa[0][p]] -= w;
    e[u] += w;
    e[v] += w;
    e[p] -= 2 * w;
  }
  for (int i = n - 1; i > 0; --i) {
    int u = order[i];
    d[fa[0][u]] += d[u];
    e[fa[0][u]] += e[u];
  }
  for (int u = 1; u <= n; ++u) std::cout << d[u] << (u == n ? '\n' : ' ');
  for (int i = 1; i < n; ++i) {
    int u = order[i];
    ans[pe[u]] = e[u];
  }
  for (int i = 1; i < n; ++i) {
    if (i > 1) std::cout << ' ';
    std::cout << ans[i];
  }
  std::cout << '\n';
}
