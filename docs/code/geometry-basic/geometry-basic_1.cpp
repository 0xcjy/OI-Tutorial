#include <cmath>
#include <iomanip>
#include <iostream>

struct Point {
  long long x, y;
};

Point sub(Point a, Point b) {
  return Point{a.x - b.x, a.y - b.y};
}

long long dot(Point u, Point v) {
  return u.x * v.x + u.y * v.y;
}

double dist(Point a, Point b, Point p) {
  Point u = sub(b, a), v = sub(p, a);
  long long s = dot(u, u), k = dot(u, v);
  if (s == 0 || k <= 0) return std::sqrt(dot(v, v));
  if (k >= s) {
    Point w = sub(p, b);
    return std::sqrt(dot(w, w));
  }
  double t = static_cast<double>(k) / s;
  return std::hypot(v.x - t * u.x, v.y - t * u.y);
}

int main() {
  int q;
  std::cin >> q;
  std::cout << std::fixed << std::setprecision(6);
  while (q--) {
    Point a, b, p;
    std::cin >> a.x >> a.y >> b.x >> b.y >> p.x >> p.y;
    std::cout << dist(a, b, p) << '\n';
  }
  return 0;
}
