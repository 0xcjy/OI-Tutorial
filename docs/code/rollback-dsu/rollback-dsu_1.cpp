#include <iostream>
#include <utility>

constexpr int N = 100005, M = 200005;
int n, m, fa[N], sz[N], top;
struct Change {
  int x, y, old;
} stk[N];
int op[M], a[M], b[M], par[M], head[M], nxt[M], snap[M], ans[M];

int find(int x) {
  while (fa[x] != x) x = fa[x];
  return x;
}

void merge(int x, int y) {
  x = find(x);
  y = find(y);
  if (x == y) return;
  if (sz[x] < sz[y]) std::swap(x, y);
  stk[++top] = Change{x, y, sz[x]};
  fa[y] = x;
  sz[x] += sz[y];
}

void rollback(int s) {
  while (top > s) {
    Change c = stk[top--];
    fa[c.y] = c.y;
    sz[c.x] = c.old;
  }
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m;
  for (int i = 1; i <= n; ++i) {
    fa[i] = i;
    sz[i] = 1;
  }
  for (int i = 1; i <= m; ++i) {
    std::cin >> op[i];
    if (op[i] == 2) {
      std::cin >> par[i];
    } else {
      std::cin >> a[i] >> b[i];
      par[i] = i - 1;
    }
    nxt[i] = head[par[i]];
    head[par[i]] = i;
  }
  int u = 0;
  while (true) {
    int v = head[u];
    if (v != 0) {
      head[u] = nxt[v];  // 回到 u 时从下一个孩子继续
      snap[v] = top;
      if (op[v] == 1) merge(a[v], b[v]);
      if (op[v] == 3) ans[v] = (find(a[v]) == find(b[v]));
      u = v;
    } else {
      if (u == 0) break;
      rollback(snap[u]);
      u = par[u];
    }
  }
  for (int i = 1; i <= m; ++i) {
    if (op[i] == 3) std::cout << ans[i] << '\n';
  }
  return 0;
}
