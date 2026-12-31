#include<bits/stdc++.h>
using namespace std;

constexpr int N = 200005;
int n, col[N], head[N], to[2 * N], nxt[2 * N], ec;
int fa[N], sz[N], son[N], dfn[N], rev[N], timer;
int cnt[N], ans[N], best, mx;

void add(int u, int v) {
  to[++ec] = v;
  nxt[ec] = head[u];
  head[u] = ec;
}

void dfs(int u, int p) {
  fa[u] = p;
  dfn[u] = ++timer;
  rev[timer] = u;
  sz[u] = 1;
  for (int e = head[u]; e; e = nxt[e]) {
    int v = to[e];
    if (v == p) continue;
    dfs(v, u);
    sz[u] += sz[v];
    if (sz[v] > sz[son[u]]) son[u] = v;
  }
}

void change(int u, int d) {
  int c = col[u];
  cnt[c] += d;
  if (d > 0 && (cnt[c] > mx ||
      (cnt[c] == mx && c < best))) {
    mx = cnt[c];
    best = c;
  }
}

void upd(int u, int d) {
  for (int i = dfn[u]; i < dfn[u] + sz[u]; ++i) change(rev[i], d);
}

void solve(int u, bool keep) {
  for (int e = head[u]; e; e = nxt[e]) {
    int v = to[e];
    if (v != fa[u] && v != son[u]) solve(v, false);
  }
  if (son[u]) solve(son[u], true);
  for (int e = head[u]; e; e = nxt[e]) {
    int v = to[e];
    if (v != fa[u] && v != son[u]) upd(v, 1);
  }
  change(u, 1);
  ans[u] = best;
  if (!keep) {
    upd(u, -1);
    best = mx = 0;
  }
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n;
  for (int i = 1; i <= n; ++i) cin >> col[i];
  for (int i = 1; i < n; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  dfs(1, 0);
  solve(1, true);
  for (int i = 1; i <= n; ++i) cout << ans[i] << (i == n ? '\n' : ' ');
  return 0;
}
