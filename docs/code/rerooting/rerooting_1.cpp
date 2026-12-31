#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005;
int n, head[N], to[2 * N], nxt[2 * N], cnt;
int fa[N], q[N], sz[N];
ll ans[N];

void add(int u, int v) {
  to[++cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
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
    if (u > 1) cout << ' ';
    cout << ans[u];
  }
  cout << '\n';
  return 0;
}
