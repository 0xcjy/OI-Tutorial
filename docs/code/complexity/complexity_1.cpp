#include <iostream>

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n;
  if (!(std::cin >> n)) return 0;
  long long seq = 0, pairs = 0;
  int halves = 0;
  for (int i = 1; i <= n; ++i) ++seq;
  for (int i = 1; i <= n; ++i) ++seq;
  for (int i = 1; i <= n; ++i) {
    for (int j = i + 1; j <= n; ++j) ++pairs;
  }
  for (int k = n; k > 0; k /= 2) ++halves;
  std::cout << seq << ' ' << pairs << ' ' << halves << '\n';
}
