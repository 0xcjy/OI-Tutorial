#include <algorithm>
#include <iostream>

constexpr int N = 200005;
int n, head[N], to[2 * N], nxt[2 * N], cnt;
int fa[N], ord[N], sz[N], mx[N];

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
  ord[1] = 1;
  int tail = 1;
  for (int i = 1; i <= tail; ++i) {
    int u = ord[i];
    for (int e = head[u]; e; e = nxt[e]) {
      int v = to[e];
      if (v == fa[u]) continue;
      fa[v] = u;
      ord[++tail] = v;
    }
  }
  for (int i = n; i >= 1; --i) {
    int u = ord[i];
    ++sz[u];  // 孩子都已汇总，再计入 u 自己。
    mx[u] = std::max(mx[u], n - sz[u]);
    int p = fa[u];
    if (p == 0) continue;
    sz[p] += sz[u];
    mx[p] = std::max(mx[p], sz[u]);
  }
  bool first = true;
  for (int u = 1; u <= n; ++u) {
    if (mx[u] > n / 2) continue;
    if (!first) std::cout << ' ';
    std::cout << u;
    first = false;
  }
  std::cout << '\n';
  return 0;
}
