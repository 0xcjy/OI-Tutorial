#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005;
constexpr int LOG = 19;
int n, q, ec, timer;
int st[N], a[2 * N];
int head[N], tail[N], to[2 * N], nxt[2 * N];
int dep[N], tin[N], tout[N], up[LOG][N];

void add(int u, int v) {
  to[++ec] = v;
  if (tail[u]) nxt[tail[u]] = ec;
  else head[u] = ec;
  tail[u] = ec;
}

void dfs(int u, int p) {
  up[0][u] = p;
  tin[u] = ++timer;
  for (int e = head[u]; e; e = nxt[e]) {
    int v = to[e];
    if (v == p) continue;
    dep[v] = dep[u] + 1;
    dfs(v, u);
  }
  tout[u] = timer;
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
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> q;
  for (int i = 1; i < n; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  dfs(1, 1);
  for (int j = 1; j < LOG; ++j) {
    for (int u = 1; u <= n; ++u) up[j][u] = up[j - 1][up[j - 1][u]];
  }
  while (q--) {
    int k;
    cin >> k;
    for (int i = 0; i < k; ++i) cin >> a[i];
    auto cmp = [](int x, int y) { return tin[x] < tin[y]; };
    sort(a, a + k, cmp);
    int m = k;
    for (int i = 1; i < k; ++i) a[m++] = lca(a[i - 1], a[i]);
    sort(a, a + m, cmp);
    m = unique(a, a + m) - a;
    int top = 0;
    ll sum = 0;
    for (int i = 0; i < m; ++i) {
      int x = a[i];
      while (top && !anc(st[top], x)) --top;
      if (top) sum += dep[x] - dep[st[top]];
      st[++top] = x;
    }
    cout << sum << '\n';
  }
}
