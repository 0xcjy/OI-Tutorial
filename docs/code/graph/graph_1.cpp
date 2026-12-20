#include <iostream>

constexpr int N = 200005, M = 2 * 300000 + 5;
int head[N], to[M], nxt[M], w[M], deg[N], cnt;

void add(int u, int v, int x) {
  ++cnt;
  to[cnt] = v;
  w[cnt] = x;
  nxt[cnt] = head[u];
  head[u] = cnt;
  ++deg[u];
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, m, d;
  std::cin >> n >> m >> d;
  for (int i = 0; i < m; ++i) {
    int u, v, x;
    std::cin >> u >> v >> x;
    add(u, v, x);
    if (d == 0) add(v, u, x);
  }
  for (int u = 1; u <= n; ++u) {
    std::cout << deg[u];
    for (int i = head[u]; i != 0; i = nxt[i]) {
      std::cout << ' ' << to[i] << ' ' << w[i];
    }
    std::cout << '\n';
  }
  return 0;
}
