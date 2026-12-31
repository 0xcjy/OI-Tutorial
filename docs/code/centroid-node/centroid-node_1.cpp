#include<bits/stdc++.h>
using namespace std;

constexpr int N = 200005;
int n, head[N], to[2 * N], nxt[2 * N], cnt;
int sz[N], mx[N];

void add(int u, int v) {
  to[++cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

void dfs(int u, int p) {
  sz[u] = 1;
  for (int e = head[u]; e; e = nxt[e]) {
    int v = to[e];
    if (v == p) continue;
    dfs(v, u);
    sz[u] += sz[v];
    mx[u] = max(mx[u], sz[v]);
  }
  mx[u] = max(mx[u], n - sz[u]);
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n;
  for (int i = 1; i < n; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  dfs(1, 0);
  bool first = true;
  for (int u = 1; u <= n; ++u) {
    if (mx[u] > n / 2) continue;
    if (!first) cout << ' ';
    cout << u;
    first = false;
  }
  cout << '\n';
  return 0;
}
