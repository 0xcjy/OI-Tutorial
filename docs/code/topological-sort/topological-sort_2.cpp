#include <algorithm>
#include <iostream>

constexpr int N = 10005;
int f[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, ans = 0;
  std::cin >> n;
  for (int i = 1; i <= n; ++i) {
    int u, len, v, pre = 0;
    std::cin >> u >> len;
    while (std::cin >> v && v != 0) {
      pre = std::max(pre, f[v]);
    }
    f[u] = pre + len;
    ans = std::max(ans, f[u]);
  }
  std::cout << ans << '\n';
  return 0;
}
