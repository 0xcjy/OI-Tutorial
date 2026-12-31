#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 100005, K = 17;
int n, q, head[N], to[2 * N], nxt[2 * N], cnt;
int fa[K][N], dep[N], id[N];
ll d[N], e[N], ans[N];

void add(int u, int v) {
  to[++cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

void dfs1(int u) {
  for (int j = 1; j < K; ++j) fa[j][u] = fa[j - 1][fa[j - 1][u]];
  for (int j = head[u]; j; j = nxt[j]) {
    int v = to[j];
    if (v == fa[0][u]) continue;
    fa[0][v] = u;
    dep[v] = dep[u] + 1;
    id[v] = (j + 1) / 2;  // 同一条边的两条记录连续存放。
    dfs1(v);
  }
}

void dfs2(int u) {
  for (int j = head[u]; j; j = nxt[j]) {
    int v = to[j];
    if (v == fa[0][u]) continue;
    dfs2(v);
    ans[id[v]] = e[v];
    d[u] += d[v];
    e[u] += e[v];
  }
}

int lca(int u, int v) {
  if (dep[u] < dep[v]) swap(u, v);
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
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> q;
  for (int i = 1; i < n; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  dfs1(1);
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
  dfs2(1);
  for (int i = 1; i <= n; ++i) {
    if (i > 1) cout << ' ';
    cout << d[i];
  }
  cout << '\n';
  for (int i = 1; i < n; ++i) {
    if (i > 1) cout << ' ';
    cout << ans[i];
  }
  cout << '\n';
  return 0;
}
