#include <algorithm>
#include <iostream>

constexpr int N = 100005, K = 17;
struct Drop {
  int x, y;
  bool operator<(const Drop &b) const { return x < b.x; }
};
Drop a[N];
int mx[K][N], mn[K][N], lg[N];

int gap(int l, int r) {
  int k = lg[r - l + 1], j = r - (1 << k) + 1;
  return std::max(mx[k][l], mx[k][j]) - std::min(mn[k][l], mn[k][j]);
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, d;
  std::cin >> n >> d;
  for (int i = 1; i <= n; ++i) std::cin >> a[i].x >> a[i].y;
  std::sort(a + 1, a + n + 1);
  for (int i = 1; i <= n; ++i) mx[0][i] = mn[0][i] = a[i].y;
  for (int i = 2; i <= n; ++i) lg[i] = lg[i / 2] + 1;
  for (int k = 1; k <= lg[n]; ++k) {
    int len = 1 << k;
    for (int i = 1; i + len - 1 <= n; ++i) {
      int j = i + len / 2;
      mx[k][i] = std::max(mx[k - 1][i], mx[k - 1][j]);
      mn[k][i] = std::min(mn[k - 1][i], mn[k - 1][j]);
    }
  }
  int ans = 1000001;
  for (int l = 1; l <= n; ++l) {
    if (gap(l, n) < d) continue;
    int lo = l, hi = n;
    while (lo < hi) {
      int mid = lo + (hi - lo) / 2;
      if (gap(l, mid) >= d) hi = mid;
      else lo = mid + 1;
    }
    ans = std::min(ans, a[lo].x - a[l].x);
  }
  std::cout << (ans == 1000001 ? -1 : ans) << '\n';
}
