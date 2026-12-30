#include <iostream>

constexpr int N = 200005;
int n, color[N], head[N], to[2 * N], nxt[2 * N], ec;
int fa[N], st[N], sz[N], son[N], dfn[N], rev[N], timer;
int cnt[N], ans[N], best, bestCount;

void add(int u, int v) {
  to[++ec] = v;
  nxt[ec] = head[u];
  head[u] = ec;
}

void prepare() {
  int len = 0;
  st[++len] = 1;
  while (len) {
    int u = st[len--];
    dfn[u] = ++timer;
    rev[timer] = u;
    sz[u] = 1;
    for (int e = head[u]; e; e = nxt[e]) {
      int v = to[e];
      if (v == fa[u]) continue;
      fa[v] = u;
      st[++len] = v;
    }
  }
  for (int i = n; i > 1; --i) {
    int u = rev[i], p = fa[u];
    sz[p] += sz[u];
    if (sz[u] > sz[son[p]]) son[p] = u;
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

void solve() {
  int len = 0;
  st[++len] = 1;
  while (len) {
    int u = st[len--];
    if (u > 0) {
      // 后压入的任务先执行，负号表示所有儿子处理完后的合并。
      st[++len] = -u;
      if (son[u]) st[++len] = son[u];
      for (int e = head[u]; e; e = nxt[e]) {
        int v = to[e];
        if (v != fa[u] && v != son[u]) st[++len] = v;
      }
      continue;
    }
    u = -u;
    for (int e = head[u]; e; e = nxt[e]) {
      int v = to[e];
      if (v != fa[u] && v != son[u]) addSubtree(v, 1);
    }
    change(u, 1);
    ans[u] = best;
    if (u != 1 && u != son[fa[u]]) {
      addSubtree(u, -1);
      best = bestCount = 0;
    }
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
  prepare();
  solve();
  for (int i = 1; i <= n; ++i) std::cout << ans[i] << (i == n ? '\n' : ' ');
  return 0;
}
