#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 205;
constexpr ll INF = 1LL << 60;
int t[N];
ll d[N][N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, m;
  cin >> n >> m;
  for (int i = 0; i < n; ++i) {
    cin >> t[i];
    fill(d[i], d[i] + n, INF);
    d[i][i] = 0;
  }
  for (int e = 0; e < m; ++e) {
    int u, v;
    ll w;
    cin >> u >> v >> w;
    d[u][v] = d[v][u] = min(d[u][v], w);
  }
  int q, k = 0;
  cin >> q;
  while (q--) {
    int u, v, s;
    cin >> u >> v >> s;
    while (k < n && t[k] <= s) {
      for (int i = 0; i < n; ++i) {
        if (d[i][k] == INF) continue;
        for (int j = 0; j < n; ++j) {
          if (d[k][j] == INF) continue;
          d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
        }
      }
      ++k;
    }
    ll ans = d[u][v];
    if (t[u] > s || t[v] > s || ans == INF) ans = -1;
    cout << ans << '\n';
  }
  return 0;
}
