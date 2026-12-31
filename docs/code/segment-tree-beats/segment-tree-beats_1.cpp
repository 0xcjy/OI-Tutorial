#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 100005;
int n, q;
ll sum[4 * N], max1[4 * N], max2[4 * N];
int cnt[4 * N];

void pull(int u) {
  int lc = 2 * u, rc = 2 * u + 1;
  sum[u] = sum[lc] + sum[rc];
  if (max1[lc] == max1[rc]) {
    max1[u] = max1[lc];
    cnt[u] = cnt[lc] + cnt[rc];
    max2[u] = max(max2[lc], max2[rc]);
  } else if (max1[lc] > max1[rc]) {
    max1[u] = max1[lc];
    cnt[u] = cnt[lc];
    max2[u] = max(max2[lc], max1[rc]);
  } else {
    max1[u] = max1[rc];
    cnt[u] = cnt[rc];
    max2[u] = max(max1[lc], max2[rc]);
  }
}

void build(int u, int l, int r) {
  if (l == r) {
    cin >> sum[u];
    max1[u] = sum[u];
    max2[u] = numeric_limits<ll>::lowest();
    cnt[u] = 1;
    return;
  }
  int mid = (l + r) / 2;
  build(2 * u, l, mid);
  build(2 * u + 1, mid + 1, r);
  pull(u);
}

void upd(int u, ll x) {
  sum[u] -= (max1[u] - x) * cnt[u];
  max1[u] = x;
}

void push(int u) {
  int lc = 2 * u, rc = 2 * u + 1;
  if (max1[lc] > max1[u]) upd(lc, max1[u]);
  if (max1[rc] > max1[u]) upd(rc, max1[u]);
}

void chmin(int u, int l, int r, int x, int y, ll v) {
  if (max1[u] <= v) return;
  if (x <= l && r <= y && max2[u] < v) {
    upd(u, v);
    return;
  }
  push(u);
  int mid = (l + r) / 2;
  if (x <= mid) chmin(2 * u, l, mid, x, y, v);
  if (y > mid) chmin(2 * u + 1, mid + 1, r, x, y, v);
  pull(u);
}

ll query(int u, int l, int r, int x, int y) {
  if (x <= l && r <= y) return sum[u];
  push(u);
  int mid = (l + r) / 2;
  ll ans = 0;
  if (x <= mid) ans += query(2 * u, l, mid, x, y);
  if (y > mid) ans += query(2 * u + 1, mid + 1, r, x, y);
  return ans;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> q;
  build(1, 1, n);
  while (q--) {
    int op, l, r;
    cin >> op >> l >> r;
    if (op == 1) {
      ll x;
      cin >> x;
      chmin(1, 1, n, l, r, x);
    } else {
      cout << query(1, 1, n, l, r) << '\n';
    }
  }
  return 0;
}
