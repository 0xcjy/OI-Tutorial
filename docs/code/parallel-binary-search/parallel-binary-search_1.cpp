#include<bits/stdc++.h>
using namespace std;

constexpr int N = 200005;

struct Event {
  int pos, val;      // 插入：位置和值的编号
  int l, r, k, id;   // 询问：位置区间、剩余排名和原编号
};

int n, q, a[N], b[N], bit[N], ans[N];
Event e[2 * N], tmp[2 * N];
bool goL[2 * N];

void add(int x, int d) {
  for (; x <= n; x += x & -x) bit[x] += d;
}

int sum(int x) {
  int s = 0;
  for (; x > 0; x -= x & -x) s += bit[x];
  return s;
}

void solve(int lo, int hi, int s, int t) {
  if (s > t) return;
  if (lo == hi) {
    for (int i = s; i <= t; ++i) {
      if (e[i].id) ans[e[i].id] = b[lo];
    }
    return;
  }
  int mid = (lo + hi) / 2, len = 0;
  for (int i = s; i <= t; ++i) {
    Event &x = e[i];
    if (x.id == 0) {
      goL[i] = x.val <= mid;
      if (goL[i]) add(x.pos, 1);
    } else {
      int cnt = sum(x.r) - sum(x.l - 1);
      goL[i] = cnt >= x.k;
      if (!goL[i]) x.k -= cnt;
    }
    if (goL[i]) ++len;
  }
  int p = s, u = s + len;
  for (int i = s; i <= t; ++i) {
    if (goL[i]) {
      if (e[i].id == 0) add(e[i].pos, -1);
      tmp[p++] = e[i];
    } else {
      tmp[u++] = e[i];
    }
  }
  for (int i = s; i <= t; ++i) e[i] = tmp[i];
  solve(lo, mid, s, s + len - 1);
  solve(mid + 1, hi, s + len, t);
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> q;
  for (int i = 1; i <= n; ++i) {
    cin >> a[i];
    b[i] = a[i];
  }
  sort(b + 1, b + n + 1);
  int m = unique(b + 1, b + n + 1) - (b + 1);
  for (int i = 1; i <= n; ++i) {
    int v = lower_bound(b + 1, b + m + 1, a[i]) - b;
    e[i] = Event{i, v, 0, 0, 0, 0};
  }
  for (int i = 1; i <= q; ++i) {
    int l, r, k;
    cin >> l >> r >> k;
    e[n + i] = Event{0, 0, l, r, k, i};
  }
  solve(1, m, 1, n + q);
  for (int i = 1; i <= q; ++i) cout << ans[i] << '\n';
  return 0;
}
