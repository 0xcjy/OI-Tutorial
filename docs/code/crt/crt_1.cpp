#include <iostream>

long long egcd(long long a, long long b, long long &x, long long &y) {
  if (b == 0) {
    x = 1;
    y = 0;
    return a;
  }
  long long x1, y1;
  long long g = egcd(b, a % b, x1, y1);
  x = y1;
  y = x1 - (a / b) * y1;
  return g;
}

long long norm(long long x, long long m) {
  return (x % m + m) % m;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int k;
  if (!(std::cin >> k)) return 0;
  long long x = 0, m = 1;
  for (int i = 0; i < k; ++i) {
    long long r, n;
    std::cin >> r >> n;
    r = norm(r, n);
    long long u, v;
    long long g = egcd(m, n, u, v);
    long long d = r - x;
    if (d % g != 0) {
      std::cout << "NO\n";
      return 0;
    }
    long long q = n / g;
    long long t = norm((d / g) * norm(u, q), q);
    long long next_m = m * q;
    x = norm(x + m * t, next_m);
    m = next_m;
  }
  std::cout << x << ' ' << m << '\n';
}
