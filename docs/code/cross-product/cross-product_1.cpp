#include<bits/stdc++.h>
using namespace std;
using ll = long long;

struct Point {
  ll x, y;
};

ll cross(Point a, Point b, Point p) {
  return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
}

bool inside(Point a, Point b, Point p) {
  return min(a.x, b.x) <= p.x && p.x <= max(a.x, b.x) &&
         min(a.y, b.y) <= p.y && p.y <= max(a.y, b.y);
}

bool opp(ll x, ll y) {
  return (x < 0 && y > 0) || (x > 0 && y < 0);
}

bool crossSeg(Point a, Point b, Point c, Point d) {
  ll x = cross(a, b, c), y = cross(a, b, d);
  ll z = cross(c, d, a), w = cross(c, d, b);
  if (x == 0 && inside(a, b, c)) return true;
  if (y == 0 && inside(a, b, d)) return true;
  if (z == 0 && inside(c, d, a)) return true;
  if (w == 0 && inside(c, d, b)) return true;
  return opp(x, y) && opp(z, w);
}

int main() {
  int q;
  cin >> q;
  while (q--) {
    Point a, b, c, d;
    cin >> a.x >> a.y >> b.x >> b.y;
    cin >> c.x >> c.y >> d.x >> d.y;
    cout << (crossSeg(a, b, c, d) ? "YES" : "NO") << '\n';
  }
  return 0;
}
