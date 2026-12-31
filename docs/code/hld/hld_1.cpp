#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 100005;
int n, q, r, head[N], to[2 * N], nxt[2 * N], cnt;
int fa[N], dep[N], sz[N], son[N], top[N], dfn[N], rev[N];
int k;
ll p, a[N], sum[4 * N], tag[4 * N];

void add(int u, int v) {
  to[++cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

void dfs1(int u, int p) {
  fa[u] = p;
  sz[u] = 1;
  for (int j = head[u]; j; j = nxt[j]) {
    int v = to[j];
    if (v == p) continue;
    dep[v] = dep[u] + 1;
    dfs1(v, u);
    sz[u] += sz[v];
    int h = son[u];
    if (sz[v] > sz[h] || (sz[v] == sz[h] && v < h)) son[u] = v;
  }
}

void dfs2(int u, int t) {
  top[u] = t;
  dfn[u] = ++k;
  rev[k] = u;
  if (son[u]) dfs2(son[u], t);
  for (int j = head[u]; j; j = nxt[j]) {
    int v = to[j];
    if (v != fa[u] && v != son[u]) dfs2(v, v);
  }
}

void build(int i, int l, int r) {
  if (l == r) {
    sum[i] = a[rev[l]] % p;
    return;
  }
  int mid = (l + r) / 2;
  build(i * 2, l, mid);
  build(i * 2 + 1, mid + 1, r);
  sum[i] = (sum[i * 2] + sum[i * 2 + 1]) % p;
}

void apply(int i, int len, ll z) {
  sum[i] = (sum[i] + len * z) % p;
  tag[i] = (tag[i] + z) % p;
}

ll range(int i, int l, int r, int x, int y, ll z) {
  if (x <= l && r <= y) {
    if (z) apply(i, r - l + 1, z);
    return sum[i];
  }
  int mid = (l + r) / 2;
  if (tag[i]) {
    apply(i * 2, mid - l + 1, tag[i]);
    apply(i * 2 + 1, r - mid, tag[i]);
    tag[i] = 0;
  }
  ll ans = 0;
  if (x <= mid) ans += range(i * 2, l, mid, x, y, z);
  if (y > mid) ans += range(i * 2 + 1, mid + 1, r, x, y, z);
  sum[i] = (sum[i * 2] + sum[i * 2 + 1]) % p;
  return ans % p;
}

ll path(int x, int y, ll z) {
  ll ans = 0;
  while (top[x] != top[y]) {
    if (dep[top[x]] < dep[top[y]]) swap(x, y);
    ans += range(1, 1, n, dfn[top[x]], dfn[x], z);
    x = fa[top[x]];
  }
  if (dfn[x] > dfn[y]) swap(x, y);
  return (ans + range(1, 1, n, dfn[x], dfn[y], z)) % p;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> q >> r >> p;
  for (int i = 1; i <= n; ++i) cin >> a[i];
  for (int i = 1; i < n; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  dfs1(r, 0);
  dfs2(r, r);
  build(1, 1, n);
  while (q--) {
    int op, x, y;
    ll z;
    cin >> op >> x;
    if (op == 1) {
      cin >> y >> z;
      path(x, y, z);
    } else if (op == 2) {
      cin >> y;
      cout << path(x, y, 0) << '\n';
    } else if (op == 3) {
      cin >> z;
      range(1, 1, n, dfn[x], dfn[x] + sz[x] - 1, z);
    } else {
      cout << range(1, 1, n, dfn[x], dfn[x] + sz[x] - 1, 0) << '\n';
    }
  }
  return 0;
}
