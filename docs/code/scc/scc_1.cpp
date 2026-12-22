#include <algorithm>
#include <iostream>

constexpr int N = 100005, M = 200005;
int n, m, h[N], to[M], nxt[M], from[M];
int dfn[N], low[N], id[N], mn[N], tim, cnt;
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
      mn[cnt] = u;
      int v;
      do {
        v = st[top--];
        id[v] = cnt;
        mn[cnt] = std::min(mn[cnt], v);
      } while (v != u);
    }
    --dep;
    if (dep) {
      int p = s[dep];
      low[p] = std::min(low[p], low[u]);
    }
  }
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m;
  for (int i = 1; i <= m; ++i) std::cin >> from[i] >> to[i];
  for (int i = m; i >= 1; --i) {
    int u = from[i];
    nxt[i] = h[u];
    h[u] = i;
  }
  for (int i = 1; i <= n; ++i) {
    if (!dfn[i]) tarjan(i);
  }
  std::cout << cnt << '\n';
  for (int i = 1; i <= n; ++i) {
    std::cout << mn[id[i]] << (i == n ? '\n' : ' ');
  }
  return 0;
}
