#include <algorithm>
#include <iostream>
#include <limits>

constexpr int N = 200005;
int n, cnt, head[N], to[2 * N], w[2 * N], nxt[2 * N];
int fa[N], ord[N];
long long f[N];

void add(int u, int v, int x) {
  to[++cnt] = v;
  w[cnt] = x;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n;
  for (int i = 1; i < n; ++i) {
    int u, v, x;
    std::cin >> u >> v >> x;
    add(u, v, x);
    add(v, u, x);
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
  long long ans = std::numeric_limits<long long>::lowest();
  for (int i = n; i >= 1; --i) {
    int u = ord[i];
    for (int j = head[u]; j; j = nxt[j]) {
      int v = to[j];
      if (v == fa[u]) continue;
      long long c = w[j] + f[v];
      ans = std::max(ans, f[u] + c);  // 此时 f[u] 尚未考虑孩子 v。
      f[u] = std::max(f[u], c);
    }
  }
  std::cout << ans << '\n';
  return 0;
}
