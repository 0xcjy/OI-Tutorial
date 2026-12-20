#include <iostream>

constexpr int N = 1000005, M = 2005;
int n, m, a[N], cnt[M];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m;
  for (int i = 1; i <= n; ++i) std::cin >> a[i];
  int l = 1, k = 0, x = 1, y = n;
  for (int r = 1; r <= n; ++r) {
    if (++cnt[a[r]] == 1) ++k;
    while (k == m) {
      if (r - l < y - x) {
        x = l;
        y = r;
      }
      if (--cnt[a[l]] == 0) --k;
      ++l;
    }
  }
  std::cout << x << ' ' << y << '\n';
  return 0;
}
