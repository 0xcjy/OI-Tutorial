#include <algorithm>
#include <iostream>

constexpr int N = 200005;
constexpr int LOG = 19;
int n, q, ec, timer;
int order[N], st[N], a[2 * N];
int head[N], to[2 * N], nxt[2 * N];
int dep[N], tin[N], tout[N], up[LOG][N];

void add(int u, int v) {
  to[++ec] = v;
  nxt[ec] = head[u];
  head[u] = ec;
}

bool anc(int u, int v) {
  return tin[u] <= tin[v] && tout[v] <= tout[u];
}

int lca(int u, int v) {
  if (anc(u, v)) return u;
  if (anc(v, u)) return v;
  for (int j = LOG - 1; j >= 0; --j) {
    if (!anc(up[j][u], v)) u = up[j][u];
  }
  return up[0][u];
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q;
  for (int i = 1; i < n; ++i) {
    int u, v;
    std::cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  int top = 0;
  st[++top] = 1;
  up[0][1] = 1;
  while (top) {
    int u = st[top--];
    tin[u] = ++timer;
    order[timer] = u;
    for (int e = head[u]; e; e = nxt[e]) {
      int v = to[e];
      if (v == up[0][u]) continue;
      up[0][v] = u;
      dep[v] = dep[u] + 1;
      st[++top] = v;
    }
  }
  for (int u = 1; u <= n; ++u) tout[u] = tin[u];
  for (int i = n; i > 1; --i) {
    int u = order[i];
    tout[up[0][u]] = std::max(tout[up[0][u]], tout[u]);
  }
  for (int j = 1; j < LOG; ++j) {
    for (int u = 1; u <= n; ++u) up[j][u] = up[j - 1][up[j - 1][u]];
  }
  while (q--) {
    int k;
    std::cin >> k;
    for (int i = 0; i < k; ++i) std::cin >> a[i];
    auto cmp = [](int x, int y) { return tin[x] < tin[y]; };
    std::sort(a, a + k, cmp);
    int m = k;
    for (int i = 1; i < k; ++i) a[m++] = lca(a[i - 1], a[i]);
    std::sort(a, a + m, cmp);
    m = std::unique(a, a + m) - a;
    top = 0;
    long long sum = 0;
    for (int i = 0; i < m; ++i) {
      int x = a[i];
      while (top && !anc(st[top], x)) --top;
      if (top) sum += dep[x] - dep[st[top]];
      st[++top] = x;
    }
    std::cout << sum << '\n';
  }
}
