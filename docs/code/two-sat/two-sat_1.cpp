#include <algorithm>
#include <iostream>

constexpr int N = 2000005, M = 2000005;
int n, m, h[N], to[M], nxt[M], tot;
int dfn[N], low[N], id[N], tim, cnt;
int s[N], it[N], st[N], top;

void tarjan(int r) {
  int dep = 1;
  s[dep] = r;
  while (dep) {
    int u = s[dep];
    if (!dfn[u]) {
      dfn[u] = low[u] = ++tim;
      st[++top] = u;
      it[u] = h[u];
    }
    int e = it[u];
    if (e) {
      it[u] = nxt[e];
      int v = to[e];
      if (!dfn[v]) {
        s[++dep] = v;
      } else if (!id[v]) {
        low[u] = std::min(low[u], dfn[v]);
      }
      continue;
    }
    if (low[u] == dfn[u]) {
      ++cnt;
      int v;
      do {
        v = st[top--];
        id[v] = cnt;
      } while (v != u);
    }
    --dep;
    if (dep) {
      int p = s[dep];
      low[p] = std::min(low[p], low[u]);
    }
  }
}

void add(int u, int v) {
  to[++tot] = v;
  nxt[tot] = h[u];
  h[u] = tot;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m;
  for (int k = 1; k <= m; ++k) {
    int i, a, j, b;
    std::cin >> i >> a >> j >> b;
    int u = 2 * i + a, v = 2 * j + b;
    add(u ^ 1, v);
    add(v ^ 1, u);
  }
  for (int u = 2; u <= 2 * n + 1; ++u) {
    if (!dfn[u]) tarjan(u);
  }
  for (int i = 1; i <= n; ++i) {
    if (id[2 * i] == id[2 * i + 1]) {
      std::cout << "IMPOSSIBLE\n";
      return 0;
    }
  }
  std::cout << "POSSIBLE\n";
  for (int i = 1; i <= n; ++i) {
    int x = id[2 * i + 1] < id[2 * i];
    std::cout << x << (i == n ? '\n' : ' ');
  }
  return 0;
}
