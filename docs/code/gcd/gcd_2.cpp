#include <iostream>

int gcd(int a, int b) {
  while (b != 0) {
    int r = a % b;
    a = b;
    b = r;
  }
  return a;
}

int main() {
  int x, y;
  std::cin >> x >> y;
  if (y % x != 0) {
    std::cout << 0 << '\n';
    return 0;
  }
  int m = y / x, ans = 0;
  for (int u = 1; u <= m / u; ++u) {
    if (m % u != 0) continue;
    int v = m / u;
    if (gcd(u, v) == 1) ans += (u == v ? 1 : 2);
  }
  std::cout << ans << '\n';
  return 0;
}
