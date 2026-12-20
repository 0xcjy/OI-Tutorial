#include <algorithm>
#include <iostream>

constexpr int V = 40005;
int f[V];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, c;
  std::cin >> n >> c;
  for (int i = 1; i <= n; ++i) {
    int v, w, m;
    std::cin >> v >> w >> m;
    m = std::min(m, c / w);
    for (int k = 1; m > 0; k *= 2) {
      int t = std::min(k, m);
      m -= t;
      int wt = t * w, vt = t * v;
      for (int j = c; j >= wt; --j) {
        f[j] = std::max(f[j], f[j - wt] + vt);
      }
    }
  }
  std::cout << f[c] << '\n';
  return 0;
}
