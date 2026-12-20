#include <iostream>

constexpr int N = 100005, M = 100005;
int n, m, tot, head[N], to[M], nxt[M];
int ans[N], st[N];

void add(int u, int v) {
  ++tot;
  to[tot] = v;
  nxt[tot] = head[u];
  head[u] = tot;
}

void dfs(int s) {
  int top = 0;
  ans[s] = s;
  st[++top] = s;
  while (top > 0) {
    int u = st[top--];
    for (int e = head[u]; e != 0; e = nxt[e]) {
      int v = to[e];
      if (ans[v] != 0) continue;
      ans[v] = s;
      st[++top] = v;
    }
  }
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m;
  for (int i = 1; i <= m; ++i) {
    int u, v;
    std::cin >> u >> v;
    add(v, u);
  }
  for (int s = n; s >= 1; --s) {
    if (ans[s] == 0) dfs(s);
  }
  for (int u = 1; u <= n; ++u) {
    std::cout << ans[u] << (u == n ? '\n' : ' ');
  }
  return 0;
}
