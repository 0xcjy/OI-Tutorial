#include <iostream>
#include <string>

constexpr int N = 1000005;
int pi[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::string s, p;
  std::cin >> s >> p;
  int n = static_cast<int>(s.size()), m = static_cast<int>(p.size());
  for (int i = 1, j = 0; i < m; ++i) {
    while (j && p[i] != p[j]) j = pi[j - 1];
    if (p[i] == p[j]) ++j;
    pi[i] = j;
  }
  for (int i = 0, j = 0; i < n; ++i) {
    while (j && s[i] != p[j]) j = pi[j - 1];
    if (s[i] == p[j]) ++j;
    if (j == m) {
      std::cout << i - m + 2 << '\n';
      j = pi[m - 1];
    }
  }
  for (int i = 0; i < m; ++i) {
    if (i) std::cout << ' ';
    std::cout << pi[i];
  }
  std::cout << '\n';
  return 0;
}
