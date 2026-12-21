#include <iostream>

constexpr int N = 100005;
int n, q;
long long sum[4 * N], tag[4 * N];

void pull(int u) {
  sum[u] = sum[2 * u] + sum[2 * u + 1];
}

void build(int u, int l, int r) {
  if (l == r) {
    std::cin >> sum[u];
    return;
  }
  int mid = (l + r) / 2;
  build(2 * u, l, mid);
  build(2 * u + 1, mid + 1, r);
  pull(u);
}

void apply(int u, int len, long long k) {
  sum[u] += len * k;
  if (len > 1) tag[u] += k;
}

void push(int u, int l, int r) {
  if (tag[u] == 0) return;
  int mid = (l + r) / 2;
  apply(2 * u, mid - l + 1, tag[u]);
  apply(2 * u + 1, r - mid, tag[u]);
  tag[u] = 0;
}

void add(int u, int l, int r, int x, int y, long long k) {
  if (x <= l && r <= y) {
    apply(u, r - l + 1, k);
    return;
  }
  push(u, l, r);
  int mid = (l + r) / 2;
  if (x <= mid) add(2 * u, l, mid, x, y, k);
  if (y > mid) add(2 * u + 1, mid + 1, r, x, y, k);
  pull(u);
}

long long query(int u, int l, int r, int x, int y) {
  if (x <= l && r <= y) return sum[u];
  push(u, l, r);
  int mid = (l + r) / 2;
  long long ans = 0;
  if (x <= mid) ans += query(2 * u, l, mid, x, y);
  if (y > mid) ans += query(2 * u + 1, mid + 1, r, x, y);
  return ans;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q;
  build(1, 1, n);
  while (q--) {
    int op, x, y;
    std::cin >> op >> x >> y;
    if (op == 1) {
      long long k;
      std::cin >> k;
      add(1, 1, n, x, y, k);
    } else {
      std::cout << query(1, 1, n, x, y) << '\n';
    }
  }
  return 0;
}
