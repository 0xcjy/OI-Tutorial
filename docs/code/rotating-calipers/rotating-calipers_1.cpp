#include <algorithm>
#include <iostream>

constexpr int N = 50005;
struct Point {
  long long x, y;
  bool operator<(const Point &b) const {
    return x != b.x ? x < b.x : y < b.y;
  }
  bool operator==(const Point &b) const {
    return x == b.x && y == b.y;
  }
};
int n, m;
Point p[N], h[2 * N];

long long cross(Point a, Point b, Point c) {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

long long dist2(Point a, Point b) {
  long long x = a.x - b.x, y = a.y - b.y;
  return x * x + y * y;
}

void hull() {
  std::sort(p, p + n);
  n = std::unique(p, p + n) - p;
  for (int i = 0; i < n; ++i) {
    while (m >= 2 && cross(h[m - 2], h[m - 1], p[i]) <= 0) --m;
    h[m++] = p[i];
  }
  int k = m;
  for (int i = n - 2; i >= 0; --i) {
    while (m > k && cross(h[m - 2], h[m - 1], p[i]) <= 0) --m;
    h[m++] = p[i];
  }
  if (n > 1) --m;  // 去掉末尾重复的起点。
}

long long diameter() {
  if (m <= 2) return dist2(h[0], h[m - 1]);
  int j = 1;
  long long ans = 0;
  for (int i = 0; i < m; ++i) {
    Point a = h[i], b = h[(i + 1) % m];
    while (cross(a, b, h[(j + 1) % m]) > cross(a, b, h[j])) {
      j = (j + 1) % m;
    }
    ans = std::max(ans, dist2(a, h[j]));
    ans = std::max(ans, dist2(b, h[j]));
    int t = (j + 1) % m;
    if (cross(a, b, h[t]) == cross(a, b, h[j])) {
      ans = std::max(ans, dist2(a, h[t]));
      ans = std::max(ans, dist2(b, h[t]));
    }
  }
  return ans;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n;
  for (int i = 0; i < n; ++i) std::cin >> p[i].x >> p[i].y;
  hull();
  std::cout << diameter() << '\n';
  return 0;
}
