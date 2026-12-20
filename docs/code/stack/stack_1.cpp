#include <iostream>

constexpr int N = 100005;
int a[N], b[N];
int t, l, r;

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int q;
  if (!(std::cin >> q)) return 0;
  for (int i = 0; i < q; ++i) {
    char ds, op;
    std::cin >> ds >> op;
    if (op == 'I') {
      int x;
      std::cin >> x;
      if (ds == 'S') {
        a[t++] = x;
      } else {
        b[r++] = x;
      }
    } else if (ds == 'S') {
      if (t == 0) {
        std::cout << "EMPTY\n";
      } else {
        std::cout << a[t - 1] << '\n';
        if (op == 'O') --t;
      }
    } else {
      if (l == r) {
        std::cout << "EMPTY\n";
      } else {
        std::cout << b[l] << '\n';
        if (op == 'O') ++l;
      }
    }
  }
  return 0;
}
