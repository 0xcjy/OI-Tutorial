#include <iostream>

long long egcd(long long a, long long b, long long &x, long long &y) {
  if (b == 0) {
    x = a < 0 ? -1 : (a > 0 ? 1 : 0);
    y = 0;
    return a < 0 ? -a : a;
  }
  long long x1, y1;
  long long g = egcd(b, a % b, x1, y1);
  x = y1;
  y = x1 - (a / b) * y1;
  return g;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  long long a, b, c;
  if (!(std::cin >> a >> b >> c)) return 0;
  long long x, y;
  long long g = egcd(a, b, x, y);
  std::cout << g << ' ' << x << ' ' << y << '\n';
  if (g == 0) {
    if (c == 0) std::cout << "YES 0 0\n";
    else std::cout << "NO\n";
  } else if (c % g != 0) {
    std::cout << "NO\n";
  } else {
    long long k = c / g;
    std::cout << "YES " << x * k << ' ' << y * k << '\n';
  }
}
