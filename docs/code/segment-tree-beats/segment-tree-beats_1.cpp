#include <algorithm>
#include <iostream>
#include <limits>

constexpr int N = 100005;
int n, q;
long long sum[4 * N], max1[4 * N], max2[4 * N];
int maxCount[4 * N];

void pull(int u) {
  int lc = 2 * u, rc = 2 * u + 1;
  sum[u] = sum[lc] + sum[rc];
  if (max1[lc] == max1[rc]) {
    max1[u] = max1[lc];
    maxCount[u] = maxCount[lc] + maxCount[rc];
    max2[u] = std::max(max2[lc], max2[rc]);
  } else if (max1[lc] > max1[rc]) {
    max1[u] = max1[lc];
    maxCount[u] = maxCount[lc];
    max2[u] = std::max(max2[lc], max1[rc]);
  } else {
    max1[u] = max1[rc];
    maxCount[u] = maxCount[rc];
    max2[u] = std::max(max1[lc], max2[rc]);
  }
}

void build(int u, int l, int r) {
  if (l == r) {
    std::cin >> sum[u];
    max1[u] = sum[u];
    max2[u] = std::numeric_limits<long long>::lowest();
    maxCount[u] = 1;
    return;
  }
  int mid = (l + r) / 2;
  build(2 * u, l, mid);
  build(2 * u + 1, mid + 1, r);
  pull(u);
}

void applyChmin(int u, long long x) {
  sum[u] -= (max1[u] - x) * maxCount[u];
  max1[u] = x;
}

void push(int u) {
  int lc = 2 * u, rc = 2 * u + 1;
  if (max1[lc] > max1[u]) applyChmin(lc, max1[u]);
  if (max1[rc] > max1[u]) applyChmin(rc, max1[u]);
}

void chmin(int u, int l, int r, int x, int y, long long v) {
  if (max1[u] <= v) return;
  if (x <= l && r <= y && max2[u] < v) {
    applyChmin(u, v);
    return;
  }
  push(u);
  int mid = (l + r) / 2;
  if (x <= mid) chmin(2 * u, l, mid, x, y, v);
  if (y > mid) chmin(2 * u + 1, mid + 1, r, x, y, v);
  pull(u);
}

long long query(int u, int l, int r, int x, int y) {
  if (x <= l && r <= y) return sum[u];
  push(u);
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
    int op, l, r;
    std::cin >> op >> l >> r;
    if (op == 1) {
      long long x;
      std::cin >> x;
      chmin(1, 1, n, l, r, x);
    } else {
      std::cout << query(1, 1, n, l, r) << '\n';
    }
  }
  return 0;
}
