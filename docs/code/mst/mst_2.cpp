#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 2005, inf = 1000000001;
int n, m, g[N][N], d[N];
bool vis[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m;
  for (int i = 1; i <= n; ++i) {
    fill(g[i] + 1, g[i] + n + 1, inf);
    d[i] = inf;
  }
  for (int i = 1; i <= m; ++i) {
    int u, v, w;
    cin >> u >> v >> w;
    g[u][v] = min(g[u][v], w);
    g[v][u] = g[u][v];
  }
  d[1] = 0;
  ll ans = 0;
  for (int i = 1; i <= n; ++i) {
    int u = 0;
    for (int v = 1; v <= n; ++v) {
      if (!vis[v] && (!u || d[v] < d[u])) u = v;
    }
    if (d[u] == inf) {
      cout << "NO\n";
      return 0;
    }
    vis[u] = true;
    ans += d[u];
    for (int v = 1; v <= n; ++v) {
      if (!vis[v]) d[v] = min(d[v], g[u][v]);
    }
  }
  cout << ans << '\n';
  return 0;
}
