#include <iostream>
#include <string>

constexpr int N = 200002;
int ch[N][26], cnt[N], end[N], tot = 1;

void add(const std::string &s) {
  int u = 1;
  ++cnt[u];
  for (char c : s) {
    int k = c - 'a';
    if (ch[u][k] == 0) ch[u][k] = ++tot;
    u = ch[u][k];
    ++cnt[u];
  }
  ++end[u];
}

int find(const std::string &s) {
  int u = 1;
  for (char c : s) {
    u = ch[u][c - 'a'];
    if (u == 0) return 0;
  }
  return u;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int q;
  std::cin >> q;
  while (q--) {
    int op;
    std::string s;
    std::cin >> op >> s;
    if (op == 1) {
      add(s);
    } else {
      int u = find(s);
      std::cout << (op == 2 ? end[u] : cnt[u]) << '\n';
    }
  }
}
