#include <iostream>

long long norm(long long a, long long m) {
  return (a % m + m) % m;
}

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

long long power(long long a, long long b, long long m) {
  long long ans = 1 % m;
  while (b > 0) {
    if (b & 1) ans = ans * a % m;
    a = a * a % m;
    b >>= 1;
  }
  return ans;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  long long m, a, n, k, p;
  if (!(std::cin >> m >> a >> n >> k >> p)) return 0;
  a = norm(a, m);
  long long x, y;
  long long g = egcd(a, m, x, y);
  std::cout << a << ' ';
  if (g != 1) std::cout << "NO\n";
  else std::cout << norm(x, m) << '\n';
  long long fact = 1;
  for (long long i = 1; i <= n; ++i) fact = fact * i % p;
  long long fk = 1, fnk = 1;
  for (long long i = 1; i <= k; ++i) fk = fk * i % p;
  for (long long i = 1; i <= n - k; ++i) fnk = fnk * i % p;
  long long den = fk * fnk % p;
  std::cout << fact * power(den, p - 2, p) % p << '\n';
}
