#include<bits/stdc++.h>
using namespace std;
using ll = long long;

struct Point {
  ll x, y;
};

Point sub(Point a, Point b) {
  return Point{a.x - b.x, a.y - b.y};
}

ll dot(Point u, Point v) {
  return u.x * v.x + u.y * v.y;
}

double dist(Point a, Point b, Point p) {
  Point u = sub(b, a), v = sub(p, a);
  ll s = dot(u, u), k = dot(u, v);
  if (s == 0 || k <= 0) return sqrt(dot(v, v));
  if (k >= s) {
    Point w = sub(p, b);
    return sqrt(dot(w, w));
  }
  double t = static_cast<double>(k) / s;
  return hypot(v.x - t * u.x, v.y - t * u.y);
}

int main() {
  int q;
  cin >> q;
  cout << fixed << setprecision(6);
  while (q--) {
    Point a, b, p;
    cin >> a.x >> a.y >> b.x >> b.y >> p.x >> p.y;
    cout << dist(a, b, p) << '\n';
  }
  return 0;
}
