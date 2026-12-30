#include <algorithm>
#include <iostream>

constexpr int N = 200005;
struct Node {
  long long sum, pre, suf, best;
};
int n, q, head[N], to[2 * N], nxt[2 * N], ec;
int st[N], sz[N], dep[N], top[N], son[N], dfn[N], rev[N], timer, fa[N];
long long val[N];
Node seg[4 * N];

Node merge(Node a, Node b) {
  return Node{a.sum + b.sum, std::max(a.pre, a.sum + b.pre),
              std::max(b.suf, b.sum + a.suf),
              std::max({a.best, b.best, a.suf + b.pre})};
}

Node reverseNode(Node a) {
  return Node{a.sum, a.suf, a.pre, a.best};
}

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
      dep[v] = dep[u] + 1;
      st[++len] = v;
    }
  }
  for (int i = n; i > 1; --i) {
    int u = rev[i], p = fa[u];
    sz[p] += sz[u];
    int v = son[p];
    if (sz[u] > sz[v] || (sz[u] == sz[v] && u < v)) son[p] = u;
  }
  timer = 0;
  st[++len] = 1;
  while (len) {
    int t = st[len--];
    for (int u = t; u; u = son[u]) {
      top[u] = t;
      dfn[u] = ++timer;
      rev[timer] = u;
      for (int e = head[u]; e; e = nxt[e]) {
        int v = to[e];
        if (v != fa[u] && v != son[u]) st[++len] = v;
      }
    }
  }
}

Node make(long long x) {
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

void modify(int p, int l, int r, int x, long long v) {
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

Node pathQuery(int x, int y) {
  constexpr long long neg = -(1LL << 60);
  Node left{0, neg, neg, neg}, right = left;
  while (top[x] != top[y]) {
    if (dep[top[x]] >= dep[top[y]]) {
      Node part = query(1, 1, n, dfn[top[x]], dfn[x]);
      left = merge(left, reverseNode(part));
      x = fa[top[x]];
    } else {
      Node part = query(1, 1, n, dfn[top[y]], dfn[y]);
      right = merge(part, right);
      y = fa[top[y]];
    }
  }
  if (dep[x] >= dep[y]) {
    Node part = query(1, 1, n, dfn[y], dfn[x]);
    left = merge(left, reverseNode(part));
  } else {
    right = merge(query(1, 1, n, dfn[x], dfn[y]), right);
  }
  return merge(left, right);
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q;
  for (int i = 1; i <= n; ++i) std::cin >> val[i];
  for (int i = 1; i < n; ++i) {
    int u, v;
    std::cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  prepare();
  build(1, 1, n);
  while (q--) {
    char op;
    int x, y;
    std::cin >> op >> x >> y;
    if (op == 'C') {
      val[x] = y;
      modify(1, 1, n, dfn[x], y);
    } else {
      std::cout << pathQuery(x, y).best << '\n';
    }
  }
  return 0;
}
