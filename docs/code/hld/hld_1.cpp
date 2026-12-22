#include <iostream>
#include <utility>

constexpr int N = 100005;
int n, q, r, head[N], to[2 * N], nxt[2 * N], cnt;
int fa[N], dep[N], sz[N], son[N], top[N], dfn[N], rev[N];
int ord[N], stk[N];
long long p, a[N], sum[4 * N], tag[4 * N];

void add(int u, int v) {
  to[++cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

void split() {
  int t = 1;
  ord[1] = r;
  for (int i = 1; i <= t; ++i) {
    int u = ord[i];
    sz[u] = 1;
    for (int j = head[u]; j; j = nxt[j]) {
      int v = to[j];
      if (v == fa[u]) continue;
      fa[v] = u;
      dep[v] = dep[u] + 1;
      ord[++t] = v;
    }
  }
  for (int i = n; i > 1; --i) {
    int v = ord[i], u = fa[v], h = son[u];
    sz[u] += sz[v];
    if (sz[v] > sz[h] || (sz[v] == sz[h] && v < h)) son[u] = v;
  }
  t = 1;
  stk[1] = top[r] = r;
  int k = 0;
  while (t) {
    int u = stk[t--];
    dfn[u] = ++k;
    rev[k] = u;
    for (int j = head[u]; j; j = nxt[j]) {
      int v = to[j];
      if (v == fa[u] || v == son[u]) continue;
      top[v] = v;
      stk[++t] = v;
    }
    if (son[u]) {
      top[son[u]] = top[u];
      stk[++t] = son[u];  // 后入栈，先访问。
    }
  }
}

void build(int i, int l, int r) {
  if (l == r) {
    sum[i] = a[rev[l]] % p;
    return;
  }
  int mid = (l + r) / 2;
  build(i * 2, l, mid);
  build(i * 2 + 1, mid + 1, r);
  sum[i] = (sum[i * 2] + sum[i * 2 + 1]) % p;
}

void apply(int i, int len, long long z) {
  sum[i] = (sum[i] + len * z) % p;
  tag[i] = (tag[i] + z) % p;
}

long long range(int i, int l, int r, int x, int y, long long z) {
  if (x <= l && r <= y) {
    if (z) apply(i, r - l + 1, z);
    return sum[i];
  }
  int mid = (l + r) / 2;
  if (tag[i]) {
    apply(i * 2, mid - l + 1, tag[i]);
    apply(i * 2 + 1, r - mid, tag[i]);
    tag[i] = 0;
  }
  long long ans = 0;
  if (x <= mid) ans += range(i * 2, l, mid, x, y, z);
  if (y > mid) ans += range(i * 2 + 1, mid + 1, r, x, y, z);
  sum[i] = (sum[i * 2] + sum[i * 2 + 1]) % p;
  return ans % p;
}

long long path(int x, int y, long long z) {
  long long ans = 0;
  while (top[x] != top[y]) {
    if (dep[top[x]] < dep[top[y]]) std::swap(x, y);
    ans += range(1, 1, n, dfn[top[x]], dfn[x], z);
    x = fa[top[x]];
  }
  if (dfn[x] > dfn[y]) std::swap(x, y);
  return (ans + range(1, 1, n, dfn[x], dfn[y], z)) % p;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q >> r >> p;
  for (int i = 1; i <= n; ++i) std::cin >> a[i];
  for (int i = 1; i < n; ++i) {
    int u, v;
    std::cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  split();
  build(1, 1, n);
  while (q--) {
    int op, x, y;
    long long z;
    std::cin >> op >> x;
    if (op == 1) {
      std::cin >> y >> z;
      path(x, y, z);
    } else if (op == 2) {
      std::cin >> y;
      std::cout << path(x, y, 0) << '\n';
    } else if (op == 3) {
      std::cin >> z;
      range(1, 1, n, dfn[x], dfn[x] + sz[x] - 1, z);
    } else {
      std::cout << range(1, 1, n, dfn[x], dfn[x] + sz[x] - 1, 0) << '\n';
    }
  }
  return 0;
}
