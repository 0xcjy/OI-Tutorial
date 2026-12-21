#include <iostream>
#include <utility>

constexpr int N = 500005, K = 19;
int n, q, s, head[N], to[2 * N], nxt[2 * N], cnt;
int dep[N], up[K][N], que[N];

void add(int u, int v) {
  to[++cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

void bfs() {
  int l = 0, r = 0;
  que[r++] = s;
  up[0][s] = s;
  while (l < r) {
    int u = que[l++];
    for (int i = head[u]; i; i = nxt[i]) {
      int v = to[i];
      if (v == up[0][u]) continue;
      dep[v] = dep[u] + 1;
      up[0][v] = u;
      que[r++] = v;
    }
  }
  for (int j = 1; j < K; ++j) {
    for (int u = 1; u <= n; ++u) {
      up[j][u] = up[j - 1][up[j - 1][u]];
    }
  }
}

int lca(int u, int v) {
  if (dep[u] < dep[v]) std::swap(u, v);
  int d = dep[u] - dep[v];
  for (int j = K - 1; j >= 0; --j) {
    if ((d >> j) & 1) u = up[j][u];
  }
  if (u == v) return u;
  for (int j = K - 1; j >= 0; --j) {
    if (up[j][u] != up[j][v]) {
      u = up[j][u];
      v = up[j][v];
    }
  }
  return up[0][u];
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q >> s;
  for (int i = 1; i < n; ++i) {
    int u, v;
    std::cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  bfs();
  while (q--) {
    int u, v;
    std::cin >> u >> v;
    std::cout << lca(u, v) << '\n';
  }
  return 0;
}
