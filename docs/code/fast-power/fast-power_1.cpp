#include <iostream>

int main() {
  long long a, b, m;
  std::cin >> a >> b >> m;
  a = (a % m + m) % m;
  long long ans = 1 % m;
  while (b > 0) {
    if (b % 2 == 1) ans = ans * a % m;
    b /= 2;
    if (b > 0) a = a * a % m;
  }
  std::cout << ans << '\n';
  return 0;
}
