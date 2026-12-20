#include <algorithm>
#include <iostream>

constexpr int N = 200005;
int n, c, a[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> c;
  for (int i = 1; i <= n; ++i) std::cin >> a[i];
  std::sort(a + 1, a + n + 1);
  int l = 1, r = 1;
  long long ans = 0;
  for (int i = 1; i <= n; ++i) {
    int x = a[i] + c;
    while (l <= n && a[l] < x) ++l;
    while (r <= n && a[r] <= x) ++r;
    ans += r - l;
  }
  std::cout << ans << '\n';
  return 0;
}
