#include <algorithm>
#include <iostream>

constexpr int N = 200005;
struct Point {
  long long x, y;
  bool operator<(const Point &b) const {
    return x != b.x ? x < b.x : y < b.y;
  }
  bool operator==(const Point &b) const {
    return x == b.x && y == b.y;
  }
};
Point p[N], lo[N], hi[N];

long long cross(Point a, Point b, Point c) {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

void add(Point s[], int &k, Point c) {
  while (k >= 2 && cross(s[k - 2], s[k - 1], c) <= 0) --k;
  s[k++] = c;
}

void print(Point a) {
  std::cout << a.x << ' ' << a.y << '\n';
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n;
  std::cin >> n;
  for (int i = 0; i < n; ++i) std::cin >> p[i].x >> p[i].y;
  std::sort(p, p + n);
  n = std::unique(p, p + n) - p;
  if (n == 1) {
    std::cout << 1 << '\n';
    print(p[0]);
    return 0;
  }
  int l = 0, h = 0;
  for (int i = 0; i < n; ++i) add(lo, l, p[i]);
  for (int i = n - 1; i >= 0; --i) add(hi, h, p[i]);
  std::cout << l + h - 2 << '\n';
  for (int i = 0; i + 1 < l; ++i) print(lo[i]);
  for (int i = 0; i + 1 < h; ++i) print(hi[i]);
  return 0;
}
