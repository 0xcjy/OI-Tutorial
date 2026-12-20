#include <iostream>

long long gcd(long long a, long long b) {
  if (a < 0) a = -a;
  if (b < 0) b = -b;
  while (b != 0) {
    long long r = a % b;
    a = b;
    b = r;
  }
  return a;
}

int main() {
  long long a, b;
  std::cin >> a >> b;
  std::cout << gcd(a, b) << '\n';
  return 0;
}
