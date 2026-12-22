#include <algorithm>
#include <iostream>

struct Point {
  long long x, y;
};

long long cross(Point a, Point b, Point p) {
  return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
}

bool inside(Point a, Point b, Point p) {
  return std::min(a.x, b.x) <= p.x && p.x <= std::max(a.x, b.x) &&
         std::min(a.y, b.y) <= p.y && p.y <= std::max(a.y, b.y);
}

bool opposite(long long x, long long y) {
  return (x < 0 && y > 0) || (x > 0 && y < 0);
}

bool intersect(Point a, Point b, Point c, Point d) {
  long long x = cross(a, b, c), y = cross(a, b, d);
  long long z = cross(c, d, a), w = cross(c, d, b);
  if (x == 0 && inside(a, b, c)) return true;
  if (y == 0 && inside(a, b, d)) return true;
  if (z == 0 && inside(c, d, a)) return true;
  if (w == 0 && inside(c, d, b)) return true;
  return opposite(x, y) && opposite(z, w);
}

int main() {
  int q;
  std::cin >> q;
  while (q--) {
    Point a, b, c, d;
    std::cin >> a.x >> a.y >> b.x >> b.y;
    std::cin >> c.x >> c.y >> d.x >> d.y;
    std::cout << (intersect(a, b, c, d) ? "YES" : "NO") << '\n';
  }
  return 0;
}
