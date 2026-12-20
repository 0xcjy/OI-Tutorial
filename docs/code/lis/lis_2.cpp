#include <algorithm>
#include <iostream>

constexpr int N = 105;
int n, a[N], l[N], r[N], ans;

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  if (!(std::cin >> n)) return 0;
  for (int i = 1; i <= n; ++i) std::cin >> a[i];
  for (int i = 1; i <= n; ++i) {
    l[i] = 1;
    for (int j = 1; j < i; ++j) {
      if (a[j] < a[i]) l[i] = std::max(l[i], l[j] + 1);
    }
  }
  for (int i = n; i >= 1; --i) {
    r[i] = 1;
    for (int j = i + 1; j <= n; ++j) {
      if (a[j] < a[i]) r[i] = std::max(r[i], r[j] + 1);
    }
    ans = std::max(ans, l[i] + r[i] - 1);
  }
  std::cout << n - ans << '\n';
  return 0;
}
