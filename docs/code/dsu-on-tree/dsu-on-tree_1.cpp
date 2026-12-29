#include <algorithm>
#include <iostream>

constexpr int N = 200005;
int n, color[N], head[N], to[2 * N], nxt[2 * N], ec;
int sz[N], son[N], dfn[N], rev[N], timer;
int cnt[N], ans[N], best, bestCount;

void add(int u, int v) {
  to[++ec] = v;
  nxt[ec] = head[u];
  head[u] = ec;
}

void dfs1(int u, int fa) {
  sz[u] = 1;
  dfn[u] = ++timer;
  rev[timer] = u;
  for (int e = head[u]; e; e = nxt[e]) {
    int v = to[e];
    if (v == fa) continue;
    dfs1(v, u);
    sz[u] += sz[v];
    if (sz[v] > sz[son[u]]) son[u] = v;
  }
}

void change(int u, int delta) {
  int c = color[u];
  cnt[c] += delta;
  if (delta > 0 && (cnt[c] > bestCount ||
      (cnt[c] == bestCount && c < best))) {
    bestCount = cnt[c];
    best = c;
  }
}

void addSubtree(int u, int delta) {
  for (int i = dfn[u]; i < dfn[u] + sz[u]; ++i) change(rev[i], delta);
}

void dfs2(int u, int fa, bool keep) {
  for (int e = head[u]; e; e = nxt[e]) {
    int v = to[e];
    if (v != fa && v != son[u]) dfs2(v, u, false);
  }
  if (son[u]) dfs2(son[u], u, true);
  for (int e = head[u]; e; e = nxt[e]) {
    int v = to[e];
    if (v != fa && v != son[u]) addSubtree(v, 1);
  }
  change(u, 1);
  ans[u] = best;
  if (!keep) {
    addSubtree(u, -1);
    best = 0;
    bestCount = 0;
  }
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n;
  for (int i = 1; i <= n; ++i) std::cin >> color[i];
  for (int i = 1; i < n; ++i) {
    int u, v;
    std::cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  dfs1(1, 0);
  dfs2(1, 0, true);
  for (int i = 1; i <= n; ++i) std::cout << ans[i] << (i == n ? '\n' : ' ');
  return 0;
}
