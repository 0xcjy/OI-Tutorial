#include <algorithm>
#include <iostream>

constexpr int N = 200005;
int n, cnt, head[N], to[2 * N], nxt[2 * N];
int w[N], fa[N], ord[N];
long long f[N][2];

void add(int u, int v) {
  to[++cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n;
  for (int i = 1; i <= n; ++i) std::cin >> w[i];
  for (int i = 1; i < n; ++i) {
    int u, v;
    std::cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  int len = 1;
  ord[1] = 1;
  for (int i = 1; i <= len; ++i) {
    int u = ord[i];
    for (int j = head[u]; j; j = nxt[j]) {
      int v = to[j];
      if (v == fa[u]) continue;
      fa[v] = u;
      ord[++len] = v;
    }
  }
  for (int i = n; i >= 1; --i) {
    int u = ord[i];
    f[u][1] = w[u];
    for (int j = head[u]; j; j = nxt[j]) {
      int v = to[j];
      if (v == fa[u]) continue;
      f[u][0] += std::max(f[v][0], f[v][1]);
      f[u][1] += f[v][0];
    }
  }
  std::cout << std::max(f[1][0], f[1][1]) << '\n';
  return 0;
}
