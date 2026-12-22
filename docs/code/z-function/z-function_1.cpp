#include <algorithm>
#include <iostream>
#include <string>

constexpr int N = 1000005;
int z[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::string s;
  std::cin >> s;
  int n = static_cast<int>(s.size());
  z[0] = n;
  for (int i = 1, l = 0, r = 0; i < n; ++i) {
    if (i < r) z[i] = std::min(z[i - l], r - i);
    while (i + z[i] < n && s[z[i]] == s[i + z[i]]) ++z[i];
    if (i + z[i] > r) {
      l = i;
      r = i + z[i];
    }
  }
  for (int i = 0; i < n; ++i) {
    if (i) std::cout << ' ';
    std::cout << z[i];
  }
  std::cout << '\n';
  return 0;
}
