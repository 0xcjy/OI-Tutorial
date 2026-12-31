#include<bits/stdc++.h>
using namespace std;

constexpr int N = 105, INF = 1000000000;
int w[N][N], d[N][N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, m;
  cin >> n >> m;
  for (int i = 1; i <= n; ++i) fill(w[i] + 1, w[i] + n + 1, INF);
  for (int e = 0; e < m; ++e) {
    int u, v, x;
    cin >> u >> v >> x;
    w[u][v] = w[v][u] = min(w[u][v], x);
  }
  for (int i = 1; i <= n; ++i) {
    copy(w[i] + 1, w[i] + n + 1, d[i] + 1);
    d[i][i] = 0;
  }
  int ans = INF;
  for (int k = 1; k <= n; ++k) {
    for (int i = 1; i < k; ++i) {
      if (w[i][k] == INF) continue;
      for (int j = i + 1; j < k; ++j) {
        if (w[k][j] == INF || d[i][j] == INF) continue;
        ans = min(ans, w[i][k] + w[k][j] + d[i][j]);
      }
    }
    for (int i = 1; i <= n; ++i) {
      for (int j = 1; j <= n; ++j) {
        d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
      }
    }
  }
  if (ans == INF) cout << "No solution.\n";
  else cout << ans << '\n';
  return 0;
}
