#include <algorithm>
#include <iostream>

constexpr int N = 200005, M = 3800005;
struct Node {
  int ls, rs, cnt;
} t[M];
int n, q, m, tot, a[N], b[N], root[N];

int add(int u, int l, int r, int p) {
  int w = ++tot;
  t[w] = t[u];
  ++t[w].cnt;
  if (l == r) return w;
  int mid = (l + r) / 2;
  if (p <= mid) {
    t[w].ls = add(t[u].ls, l, mid, p);
  } else {
    t[w].rs = add(t[u].rs, mid + 1, r, p);
  }
  return w;
}

int kth(int x, int y, int l, int r, int k) {
  if (l == r) return b[l];
  int mid = (l + r) / 2;
  int c = t[t[y].ls].cnt - t[t[x].ls].cnt;
  if (k <= c) return kth(t[x].ls, t[y].ls, l, mid, k);
  return kth(t[x].rs, t[y].rs, mid + 1, r, k - c);
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q;
  for (int i = 1; i <= n; ++i) {
    std::cin >> a[i];
    b[i] = a[i];
  }
  std::sort(b + 1, b + n + 1);
  m = std::unique(b + 1, b + n + 1) - (b + 1);
  for (int i = 1; i <= n; ++i) {
    int p = std::lower_bound(b + 1, b + m + 1, a[i]) - b;
    root[i] = add(root[i - 1], 1, m, p);
  }
  while (q--) {
    int l, r, k;
    std::cin >> l >> r >> k;
    std::cout << kth(root[l - 1], root[r], 1, m, k) << '\n';
  }
  return 0;
}
