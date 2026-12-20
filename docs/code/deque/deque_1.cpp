#include <iostream>
#include <string>

constexpr int N = 100005;
int cap, a[N], l, len;

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int q;
  if (!(std::cin >> cap >> q)) return 0;
  for (int i = 0; i < q; ++i) {
    std::string op;
    std::cin >> op;
    if (op == "PF" || op == "PB") {
      int x;
      std::cin >> x;
      if (len == cap) {
        std::cout << "FULL\n";
        continue;
      }
      if (op == "PF") {
        l = (l + cap - 1) % cap;
        a[l] = x;
      } else {
        a[(l + len) % cap] = x;
      }
      ++len;
    } else {
      if (len == 0) {
        std::cout << "EMPTY\n";
        continue;
      }
      int r = (l + len - 1) % cap;
      std::cout << (op == "F" || op == "DF" ? a[l] : a[r]) << '\n';
      if (op == "DF") {
        l = (l + 1) % cap;
        --len;
      } else if (op == "DB") {
        --len;
      }
    }
  }
  return 0;
}
