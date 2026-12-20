#include <cstdlib>
#include <iostream>
#include <string>

void print(const std::string &s, int lim) {
  int w = 0, l = 0;
  for (char c : s) {
    if (c == 'W') {
      ++w;
    } else {
      ++l;
    }
    if ((w >= lim || l >= lim) && std::abs(w - l) >= 2) {
      std::cout << w << ':' << l << '\n';
      w = 0;
      l = 0;
    }
  }
  std::cout << w << ':' << l << '\n';
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::string s;
  char c;
  while (std::cin >> c && c != 'E') s += c;
  print(s, 11);
  std::cout << '\n';
  print(s, 21);
}
