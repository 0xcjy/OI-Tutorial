#include <algorithm>
#include <iostream>

constexpr int N = 305;
int n;
long long s[N], f[N][N];

int main() {
  std::cin >> n;
  for (int i = 1; i <= n; ++i) {
    int a;
    std::cin >> a;
    s[i] = s[i - 1] + a;
  }
  for (int len = 2; len <= n; ++len) {
    for (int l = 1; l + len - 1 <= n; ++l) {
      int r = l + len - 1;
      long long w = s[r] - s[l - 1];
      f[l][r] = f[l + 1][r] + w;  // 先试 k = l
      for (int k = l + 1; k < r; ++k) {
        f[l][r] = std::min(f[l][r], f[l][k] + f[k + 1][r] + w);
      }
    }
  }
  std::cout << f[1][n] << '\n';
  return 0;
}
