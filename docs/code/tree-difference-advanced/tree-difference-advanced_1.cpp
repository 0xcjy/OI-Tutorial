#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 100005;
constexpr int LOG = 17;
int n, q, ec;
int head[N], to[2 * N], nxt[2 * N], eid[2 * N];
int dep[N], fa[LOG][N], pe[N];
ll d[N], e[N], ans[N];

void add(int u, int v, int id) {
  to[++ec] = v;
  eid[ec] = id;
  nxt[ec] = head[u];
  head[u] = ec;
}

void dfs(int u, int p) {
  fa[0][u] = p;
  for (int k = head[u]; k; k = nxt[k]) {
    int v = to[k];
    if (v == p) continue;
    pe[v] = eid[k];
    dep[v] = dep[u] + 1;
    dfs(v, u);
  }
}

void pull(int u) {
  for (int k = head[u]; k; k = nxt[k]) {
    int v = to[k];
    if (v == fa[0][u]) continue;
    pull(v);
    d[u] += d[v];
    e[u] += e[v];
    ans[pe[v]] = e[v];
  }
}

int lca(int x, int y) {
  if (dep[x] < dep[y]) swap(x, y);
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
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> q;
  for (int i = 1; i < n; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v, i);
    add(v, u, i);
  }
  dfs(1, 1);
  for (int j = 1; j < LOG; ++j) {
    for (int u = 1; u <= n; ++u) fa[j][u] = fa[j - 1][fa[j - 1][u]];
  }
  while (q--) {
    int u, v;
    ll w;
    cin >> u >> v >> w;
    int p = lca(u, v);
    d[u] += w;
    d[v] += w;
    d[p] -= w;
    if (p != 1) d[fa[0][p]] -= w;
    e[u] += w;
    e[v] += w;
    e[p] -= 2 * w;
  }
  pull(1);
  for (int u = 1; u <= n; ++u) cout << d[u] << (u == n ? '\n' : ' ');
  for (int i = 1; i < n; ++i) {
    if (i > 1) cout << ' ';
    cout << ans[i];
  }
  cout << '\n';
}
