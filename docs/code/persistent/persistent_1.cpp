#include <iostream>

constexpr int N = 1000005, M = 23000005;
struct Node {
  int ls, rs, val;
} t[M];
int n, q, tot, root[N];

int build(int l, int r) {
  int u = ++tot;
  if (l == r) {
    std::cin >> t[u].val;
  } else {
    int mid = (l + r) / 2;
    t[u].ls = build(l, mid);
    t[u].rs = build(mid + 1, r);
  }
  return u;
}

int change(int u, int l, int r, int p, int c) {
  int w = ++tot;
  t[w] = t[u];
  if (l == r) {
    t[w].val = c;
  } else {
    int mid = (l + r) / 2;
    if (p <= mid) {
      t[w].ls = change(t[u].ls, l, mid, p, c);
    } else {
      t[w].rs = change(t[u].rs, mid + 1, r, p, c);
    }
  }
  return w;
}

int query(int u, int l, int r, int p) {
  if (l == r) return t[u].val;
  int mid = (l + r) / 2;
  if (p <= mid) return query(t[u].ls, l, mid, p);
  return query(t[u].rs, mid + 1, r, p);
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q;
  root[0] = build(1, n);
  for (int i = 1; i <= q; ++i) {
    int v, op, p;
    std::cin >> v >> op >> p;
    if (op == 1) {
      int c;
      std::cin >> c;
      root[i] = change(root[v], 1, n, p, c);
    } else {
      root[i] = root[v];
      std::cout << query(root[v], 1, n, p) << '\n';
    }
  }
  return 0;
}
