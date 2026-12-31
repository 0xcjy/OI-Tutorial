#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005;
struct Point {
  ll x, y;
  bool operator<(const Point &b) const {
    return x != b.x ? x < b.x : y < b.y;
  }
  bool operator==(const Point &b) const {
    return x == b.x && y == b.y;
  }
};
Point p[N], lo[N], hi[N];

ll cross(Point a, Point b, Point c) {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

void add(Point s[], int &k, Point c) {
  while (k >= 2 && cross(s[k - 2], s[k - 1], c) <= 0) --k;
  s[k++] = c;
}

void print(Point a) {
  cout << a.x << ' ' << a.y << '\n';
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  for (int i = 0; i < n; ++i) cin >> p[i].x >> p[i].y;
  sort(p, p + n);
  n = unique(p, p + n) - p;
  if (n == 1) {
    cout << 1 << '\n';
    print(p[0]);
    return 0;
  }
  int l = 0, h = 0;
  for (int i = 0; i < n; ++i) add(lo, l, p[i]);
  for (int i = n - 1; i >= 0; --i) add(hi, h, p[i]);
  cout << l + h - 2 << '\n';
  for (int i = 0; i + 1 < l; ++i) print(lo[i]);
  for (int i = 0; i + 1 < h; ++i) print(hi[i]);
  return 0;
}
