#include <algorithm>
#include <iostream>

constexpr int V = 10000005;
long long f[V];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int c, n;
  std::cin >> c >> n;
  for (int i = 1; i <= n; ++i) {
    int w, v;
    std::cin >> w >> v;
    for (int j = w; j <= c; ++j) {
      f[j] = std::max(f[j], f[j - w] + v);
    }
  }
  std::cout << f[c] << '\n';
  return 0;
}
