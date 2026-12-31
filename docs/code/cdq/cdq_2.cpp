#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005, W = 2000005, Q = 10005;
struct Event {
  int x, y, v, id;
} a[N], tmp[N];
int n, w, q;
ll bit[W], ans[Q];

void add(int y, int v) {
  for (; y <= w; y += y & -y) bit[y] += v;
}

ll query(int y) {
  ll s = 0;
  for (; y; y -= y & -y) s += bit[y];
  return s;
}

void cdq(int l, int r) {
  if (l >= r) return;
  int mid = (l + r) / 2;
  cdq(l, mid);
  cdq(mid + 1, r);
  int i = l, j = mid + 1, t = l;
  while (j <= r) {
    while (i <= mid && a[i].x <= a[j].x) {
      if (!a[i].id) add(a[i].y, a[i].v);
      tmp[t++] = a[i++];
    }
    if (a[j].id) ans[a[j].id] += a[j].v * query(a[j].y);
    tmp[t++] = a[j++];
  }
  for (int p = l; p < i; ++p) {
    if (!a[p].id) add(a[p].y, -a[p].v);
  }
  while (i <= mid) tmp[t++] = a[i++];
  for (int p = l; p <= r; ++p) a[p] = tmp[p];
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int op;
  cin >> op >> w;
  while (cin >> op && op != 3) {
    if (op == 1) {
      int x, y, v;
      cin >> x >> y >> v;
      a[++n] = Event{x, y, v, 0};
    } else {
      int x1, y1, x2, y2;
      cin >> x1 >> y1 >> x2 >> y2;
      ++q;
      a[++n] = Event{x2, y2, 1, q};
      a[++n] = Event{x1 - 1, y2, -1, q};
      a[++n] = Event{x2, y1 - 1, -1, q};
      a[++n] = Event{x1 - 1, y1 - 1, 1, q};
    }
  }
  cdq(1, n);
  for (int i = 1; i <= q; ++i) cout << ans[i] << '\n';
  return 0;
}
