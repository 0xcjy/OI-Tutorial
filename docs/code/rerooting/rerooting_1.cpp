#include <iostream>

constexpr int N = 200005;
int n, head[N], to[2 * N], nxt[2 * N], cnt;
int fa[N], q[N], sz[N];
long long ans[N];

void add(int u, int v) {
  to[++cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n;
  for (int i = 1; i < n; ++i) {
    int u, v;
    std::cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  int tail = 1;
  q[1] = 1;
  for (int i = 1; i <= tail; ++i) {
    int u = q[i];
    sz[u] = 1;
    for (int e = head[u]; e; e = nxt[e]) {
      int v = to[e];
      if (v == fa[u]) continue;
      fa[v] = u;
      q[++tail] = v;
    }
  }
  for (int i = n; i >= 2; --i) {
    int v = q[i];
    sz[fa[v]] += sz[v];
    ans[1] += sz[v];
  }
  for (int i = 2; i <= n; ++i) {
    int v = q[i];
    ans[v] = ans[fa[v]] + n - 2 * sz[v];
  }
  for (int u = 1; u <= n; ++u) {
    if (u > 1) std::cout << ' ';
    std::cout << ans[u];
  }
  std::cout << '\n';
  return 0;
}
