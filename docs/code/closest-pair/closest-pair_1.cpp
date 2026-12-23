#include <algorithm>
#include <iostream>

using ll = long long;
constexpr int N = 400005;
struct Point {
  ll x, y;
} a[N], b[N];

bool byx(Point p, Point q) {
  return p.x != q.x ? p.x < q.x : p.y < q.y;
}

bool byy(Point p, Point q) {
  return p.y != q.y ? p.y < q.y : p.x < q.x;
}

ll sq(ll x) {
  return x * x;
}

ll dis(Point p, Point q) {
  return sq(p.x - q.x) + sq(p.y - q.y);
}

ll solve(int l, int r) {
  if (r - l <= 3) {
    ll ans = dis(a[l], a[l + 1]);
    if (r - l == 3) {
      ans = std::min(ans, dis(a[l], a[l + 2]));
      ans = std::min(ans, dis(a[l + 1], a[l + 2]));
    }
    std::sort(a + l, a + r, byy);
    return ans;
  }
  int mid = (l + r) / 2;
  ll x = a[mid].x;  // 右半段返回时，首点可能已经改变。
  ll left = solve(l, mid);
  ll right = solve(mid, r);
  ll ans = std::min(left, right);
  std::merge(a + l, a + mid, a + mid, a + r, b, byy);
  std::copy(b, b + (r - l), a + l);
  int k = 0;
  for (int i = l; i < r; ++i) {
    if (sq(a[i].x - x) < ans) b[k++] = a[i];
  }
  for (int i = 0; i < k; ++i) {
    for (int j = i + 1; j < k; ++j) {
      if (sq(b[j].y - b[i].y) >= ans) break;
      ans = std::min(ans, dis(b[i], b[j]));
    }
  }
  return ans;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n;
  std::cin >> n;
  for (int i = 0; i < n; ++i) std::cin >> a[i].x >> a[i].y;
  std::sort(a, a + n, byx);
  for (int i = 1; i < n; ++i) {
    if (a[i].x == a[i - 1].x && a[i].y == a[i - 1].y) {
      std::cout << 0 << '\n';
      return 0;
    }
  }
  std::cout << solve(0, n) << '\n';
  return 0;
}
