#include <iostream>

constexpr int N = 1000001;
int nxt[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int q;
  std::cin >> q;
  while (q--) {
    int op, x;
    std::cin >> op >> x;
    if (op == 1) {
      int y;
      std::cin >> y;
      nxt[y] = nxt[x];
      nxt[x] = y;
    } else if (op == 2) {
      std::cout << nxt[x] << '\n';
    } else if (nxt[x] != 0) {
      nxt[x] = nxt[nxt[x]];
    }
  }
}
