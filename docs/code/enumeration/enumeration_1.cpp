#include <iostream>

constexpr int N = 2005;
int a[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n;
  long long x;
  if (!(std::cin >> n >> x)) return 0;
  for (int i = 1; i <= n; ++i) std::cin >> a[i];
  long long ans = 0;
  for (int i = 1; i <= n; ++i) {
    for (int j = i + 1; j <= n; ++j) {
      if (1LL * a[i] + a[j] == x) ++ans;
    }
  }
  std::cout << ans << '\n';
}
