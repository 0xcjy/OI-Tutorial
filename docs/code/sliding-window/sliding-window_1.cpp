#include <algorithm>
#include <iostream>

constexpr int N = 100005;
int n, a[N];
long long t;

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> t;
  for (int i = 1; i <= n; ++i) std::cin >> a[i];
  int l = 1, ans = n + 1;
  long long s = 0;
  for (int r = 1; r <= n; ++r) {
    s += a[r];
    while (s >= t) {
      ans = std::min(ans, r - l + 1);
      s -= a[l];
      ++l;
    }
  }
  std::cout << (ans == n + 1 ? -1 : ans) << '\n';
  return 0;
}
