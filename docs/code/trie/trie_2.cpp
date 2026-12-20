#include <iostream>
#include <string>

constexpr int N = 500002;
int ch[N][26], tot = 1;
bool end[N], seen[N];

void add(const std::string &s) {
  int u = 1;
  for (char c : s) {
    int k = c - 'a';
    if (ch[u][k] == 0) ch[u][k] = ++tot;
    u = ch[u][k];
  }
  end[u] = true;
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
  int n, m;
  std::string s;
  std::cin >> n;
  while (n--) {
    std::cin >> s;
    add(s);
  }
  std::cin >> m;
  while (m--) {
    std::cin >> s;
    int u = find(s);
    if (!end[u]) {
      std::cout << "WRONG\n";
    } else if (seen[u]) {
      std::cout << "REPEAT\n";
    } else {
      std::cout << "OK\n";
      seen[u] = true;
    }
  }
}
