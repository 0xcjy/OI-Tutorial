#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005;
struct Node {
  ll sum, pre, suf, best;
};
int n, q, head[N], to[2 * N], nxt[2 * N], ec;
int sz[N], dep[N], top[N], son[N], dfn[N], rev[N], timer, fa[N];
ll val[N];
Node seg[4 * N];

Node merge(Node a, Node b) {
  return Node{a.sum + b.sum, max(a.pre, a.sum + b.pre),
              max(b.suf, b.sum + a.suf),
              max({a.best, b.best, a.suf + b.pre})};
}

Node flip(Node a) {
  return Node{a.sum, a.suf, a.pre, a.best};
}

void add(int u, int v) {
  to[++ec] = v;
  nxt[ec] = head[u];
  head[u] = ec;
}

void dfs1(int u, int p) {
  fa[u] = p;
  sz[u] = 1;
  for (int e = head[u]; e; e = nxt[e]) {
    int v = to[e];
    if (v == p) continue;
    dep[v] = dep[u] + 1;
    dfs1(v, u);
    sz[u] += sz[v];
    int w = son[u];
    if (sz[v] > sz[w] || (sz[v] == sz[w] && v < w)) son[u] = v;
  }
}

void dfs2(int u, int t) {
  top[u] = t;
  dfn[u] = ++timer;
  rev[timer] = u;
  if (son[u]) dfs2(son[u], t);
  for (int e = head[u]; e; e = nxt[e]) {
    int v = to[e];
    if (v != fa[u] && v != son[u]) dfs2(v, v);
  }
}

Node make(ll x) {
  return Node{x, x, x, x};
}

void build(int p, int l, int r) {
  if (l == r) {
    seg[p] = make(val[rev[l]]);
    return;
  }
  int m = (l + r) / 2;
  build(p * 2, l, m);
  build(p * 2 + 1, m + 1, r);
  seg[p] = merge(seg[p * 2], seg[p * 2 + 1]);
}

void modify(int p, int l, int r, int x, ll v) {
  if (l == r) {
    seg[p] = make(v);
    return;
  }
  int m = (l + r) / 2;
  if (x <= m) modify(p * 2, l, m, x, v);
  else modify(p * 2 + 1, m + 1, r, x, v);
  seg[p] = merge(seg[p * 2], seg[p * 2 + 1]);
}

Node query(int p, int l, int r, int ql, int qr) {
  if (ql <= l && r <= qr) return seg[p];
  int m = (l + r) / 2;
  if (qr <= m) return query(p * 2, l, m, ql, qr);
  if (ql > m) return query(p * 2 + 1, m + 1, r, ql, qr);
  return merge(query(p * 2, l, m, ql, qr), query(p * 2 + 1, m + 1, r, ql, qr));
}

Node path(int x, int y) {
  constexpr ll neg = -(1LL << 60);
  Node a{0, neg, neg, neg}, b = a;
  while (top[x] != top[y]) {
    if (dep[top[x]] >= dep[top[y]]) {
      Node part = query(1, 1, n, dfn[top[x]], dfn[x]);
      a = merge(a, flip(part));
      x = fa[top[x]];
    } else {
      Node part = query(1, 1, n, dfn[top[y]], dfn[y]);
      b = merge(part, b);
      y = fa[top[y]];
    }
  }
  if (dep[x] >= dep[y]) {
    Node part = query(1, 1, n, dfn[y], dfn[x]);
    a = merge(a, flip(part));
  } else {
    b = merge(query(1, 1, n, dfn[x], dfn[y]), b);
  }
  return merge(a, b);
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> q;
  for (int i = 1; i <= n; ++i) cin >> val[i];
  for (int i = 1; i < n; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  dfs1(1, 0);
  dfs2(1, 1);
  build(1, 1, n);
  while (q--) {
    char op;
    int x, y;
    cin >> op >> x >> y;
    if (op == 'C') {
      val[x] = y;
      modify(1, 1, n, dfn[x], y);
    } else {
      cout << path(x, y).best << '\n';
    }
  }
  return 0;
}
