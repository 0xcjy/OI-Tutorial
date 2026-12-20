#include <deque>
#include <iostream>
#include <string>

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::string s;
  int q;
  if (!(std::cin >> s >> q)) return 0;
  std::deque<char> d(s.begin(), s.end());
  bool rev = false;
  for (int i = 0; i < q; ++i) {
    int t;
    std::cin >> t;
    if (t == 1) {
      rev = !rev;
    } else {
      int f;
      char c;
      std::cin >> f >> c;
      if ((f == 1) != rev) {
        d.push_front(c);
      } else {
        d.push_back(c);
      }
    }
  }
  if (rev) {
    for (auto it = d.rbegin(); it != d.rend(); ++it) std::cout << *it;
  } else {
    for (char c : d) std::cout << c;
  }
  std::cout << '\n';
  return 0;
}
