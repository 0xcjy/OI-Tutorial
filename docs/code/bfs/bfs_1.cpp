#include <iostream>

constexpr int N = 200005, M = 2 * 300000 + 5;
int n, m, cnt;
int head[N], to[M], nxt[M];
int dis[N], fa[N], q[N];

void add(int u, int v) {
  ++cnt;
  to[cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

int bfs(int s) {
  int l = 0, r = 0;
  dis[s] = 0;
  q[r++] = s;
  while (l < r) {
    int u = q[l++];
    for (int i = head[u]; i != 0; i = nxt[i]) {
      int v = to[i];
      if (dis[v] != -1) continue;
      dis[v] = dis[u] + 1;
      fa[v] = u;
      q[r++] = v;
    }
  }
  return r;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int s;
  std::cin >> n >> m >> s;
  for (int i = 1; i <= n; ++i) dis[i] = -1;
  for (int i = 1; i <= m; ++i) {
    int u, v;
    std::cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  int k = bfs(s);
  for (int i = 0; i < k; ++i) {
    std::cout << q[i] << (i + 1 == k ? '\n' : ' ');
  }
  for (int i = 1; i <= n; ++i) {
    std::cout << dis[i] << (i == n ? '\n' : ' ');
  }
  for (int i = 1; i <= n; ++i) {
    std::cout << fa[i] << (i == n ? '\n' : ' ');
  }
  return 0;
}
