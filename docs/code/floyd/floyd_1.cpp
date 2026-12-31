#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 305;
constexpr ll INF = 1LL << 60;
ll d[N][N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, m;
  cin >> n >> m;
  for (int i = 1; i <= n; ++i) {
    fill(d[i] + 1, d[i] + n + 1, INF);
    d[i][i] = 0;
  }
  for (int e = 0; e < m; ++e) {
    int u, v;
    ll w;
    cin >> u >> v >> w;
    d[u][v] = min(d[u][v], w);
  }
  for (int k = 1; k <= n; ++k) {
    for (int i = 1; i <= n; ++i) {
      if (d[i][k] == INF) continue;
      for (int j = 1; j <= n; ++j) {
        if (d[k][j] == INF) continue;
        d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
      }
    }
  }
  for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= n; ++j) {
      if (d[i][j] == INF) cout << "INF";
      else cout << d[i][j];
      cout << (j == n ? '\n' : ' ');
    }
  }
  return 0;
}
