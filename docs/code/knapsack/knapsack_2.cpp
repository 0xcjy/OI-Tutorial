#include <algorithm>
#include <iostream>

constexpr int V = 10005;
constexpr long long LIM = 2147483648LL;
long long f[V];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, c;
  std::cin >> n >> c;
  f[0] = 1;
  for (int i = 1; i <= n; ++i) {
    int w;
    std::cin >> w;
    for (int j = c; j >= w; --j) {
      f[j] = std::min(LIM, f[j] + f[j - w]);
    }
  }
  std::cout << f[c] << '\n';
  return 0;
}
