#include <algorithm>
#include <iostream>
#include <limits>

constexpr int N = 200005;
struct Node {
  long long sum, pre, suf, best;
};
int n, q, head[N], to[2 * N], nxt[2 * N], ec;
int sz[N], dep[N], top[N], son[N], dfn[N], rev[N], timer, fa[N];
long long val[N];
Node seg[4 * N];

Node merge(Node a, Node b) {
  return Node{a.sum + b.sum, std::max(a.pre, a.sum + b.pre),
              std::max(b.suf, b.sum + a.suf),
              std::max({a.best, b.best, a.suf + b.pre})};
}
Node reverseNode(Node a) { return Node{a.sum, a.suf, a.pre, a.best}; }
void add(int u, int v) { to[++ec] = v; nxt[ec] = head[u]; head[u] = ec; }
void dfs1(int u, int p) {
  fa[u] = p; sz[u] = 1;
  for (int e = head[u]; e; e = nxt[e]) if (to[e] != p) {
    dep[to[e]] = dep[u] + 1; dfs1(to[e], u); sz[u] += sz[to[e]];
    if (sz[to[e]] > sz[son[u]]) son[u] = to[e];
  }
}
void dfs2(int u, int t) {
  top[u] = t; dfn[u] = ++timer; rev[timer] = u;
  if (son[u]) dfs2(son[u], t);
  for (int e = head[u]; e; e = nxt[e]) if (to[e] != fa[u] && to[e] != son[u]) dfs2(to[e], to[e]);
}
Node make(long long x) { return Node{x, x, x, x}; }
void build(int p, int l, int r) {
  if (l == r) { seg[p] = make(val[rev[l]]); return; }
  int m = (l + r) / 2; build(p * 2, l, m); build(p * 2 + 1, m + 1, r); seg[p] = merge(seg[p * 2], seg[p * 2 + 1]);
}
void modify(int p, int l, int r, int x, long long v) {
  if (l == r) { seg[p] = make(v); return; }
  int m = (l + r) / 2; if (x <= m) modify(p * 2, l, m, x, v); else modify(p * 2 + 1, m + 1, r, x, v); seg[p] = merge(seg[p * 2], seg[p * 2 + 1]);
}
Node query(int p, int l, int r, int ql, int qr) {
  if (ql <= l && r <= qr) return seg[p];
  int m = (l + r) / 2;
  if (qr <= m) return query(p * 2, l, m, ql, qr);
  if (ql > m) return query(p * 2 + 1, m + 1, r, ql, qr);
  return merge(query(p * 2, l, m, ql, qr), query(p * 2 + 1, m + 1, r, ql, qr));
}
Node pathQuery(int x, int y) {
  Node left{0, std::numeric_limits<long long>::lowest() / 4, std::numeric_limits<long long>::lowest() / 4, std::numeric_limits<long long>::lowest() / 4};
  Node right = left;
  while (top[x] != top[y]) {
    if (dep[top[x]] >= dep[top[y]]) { left = merge(left, reverseNode(query(1, 1, n, dfn[top[x]], dfn[x]))); x = fa[top[x]]; }
    else { right = merge(query(1, 1, n, dfn[top[y]], dfn[y]), right); y = fa[top[y]]; }
  }
  if (dep[x] >= dep[y]) left = merge(left, reverseNode(query(1, 1, n, dfn[y], dfn[x])));
  else right = merge(query(1, 1, n, dfn[x], dfn[y]), right);
  return merge(left, right);
}
int main() {
  std::ios::sync_with_stdio(false); std::cin.tie(nullptr);
  std::cin >> n >> q; for (int i = 1; i <= n; ++i) std::cin >> val[i];
  for (int i = 1; i < n; ++i) { int u, v; std::cin >> u >> v; add(u, v); add(v, u); }
  dep[1] = 1; dfs1(1, 0); dfs2(1, 1); build(1, 1, n);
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
