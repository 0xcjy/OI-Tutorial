#include <iostream>
#include <utility>

constexpr int N = 100005, K = 17;
int n, q, head[N], to[2 * N], nxt[2 * N], cnt;
int fa[K][N], dep[N], ord[N], id[N];
long long d[N], e[N], ans[N];

void add(int u, int v) {
  to[++cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

void build() {
  int t = 1;
  ord[1] = 1;
  for (int i = 1; i <= t; ++i) {
    int u = ord[i];
    for (int j = head[u]; j; j = nxt[j]) {
      int v = to[j];
      if (v == fa[0][u]) continue;
      fa[0][v] = u;
      dep[v] = dep[u] + 1;
      id[v] = (j + 1) / 2;  // 同一条边的两条记录连续存放。
      ord[++t] = v;
    }
  }
  for (int j = 1; j < K; ++j) {
    for (int i = 1; i <= n; ++i) {
      fa[j][i] = fa[j - 1][fa[j - 1][i]];
    }
  }
}

int lca(int u, int v) {
  if (dep[u] < dep[v]) std::swap(u, v);
  for (int j = K - 1; j >= 0; --j) {
    if (dep[u] - dep[v] >= (1 << j)) u = fa[j][u];
  }
  if (u == v) return u;
  for (int j = K - 1; j >= 0; --j) {
    if (fa[j][u] != fa[j][v]) {
      u = fa[j][u];
      v = fa[j][v];
    }
  }
  return fa[0][u];
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q;
  for (int i = 1; i < n; ++i) {
    int u, v;
    std::cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  build();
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
  for (int i = n; i > 1; --i) {
    int x = ord[i];
    ans[id[x]] = e[x];
    d[fa[0][x]] += d[x];
    e[fa[0][x]] += e[x];
  }
  for (int i = 1; i <= n; ++i) {
    if (i > 1) std::cout << ' ';
    std::cout << d[i];
  }
  std::cout << '\n';
  for (int i = 1; i < n; ++i) {
    if (i > 1) std::cout << ' ';
    std::cout << ans[i];
  }
  std::cout << '\n';
  return 0;
}
