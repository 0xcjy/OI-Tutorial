#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 2005, M = 10005;
constexpr ll INF = 1LL << 60;
struct Edge {
  int u, v, w;
} e[M];
int n, m, s;
ll dis[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m >> s;
  for (int i = 1; i <= m; ++i) {
    cin >> e[i].u >> e[i].v >> e[i].w;
  }
  for (int i = 1; i <= n; ++i) dis[i] = INF;
  dis[s] = 0;
  for (int k = 1; k <= n; ++k) {
    bool changed = false;
    for (int i = 1; i <= m; ++i) {
      int u = e[i].u, v = e[i].v, w = e[i].w;
      if (dis[u] == INF || dis[v] <= dis[u] + w) continue;
      dis[v] = dis[u] + w;
      changed = true;
    }
    if (!changed) break;
    if (k == n) {
      cout << "NEGATIVE CYCLE\n";
      return 0;
    }
  }
  for (int i = 1; i <= n; ++i) {
    if (i > 1) cout << ' ';
    if (dis[i] == INF) {
      cout << "INF";
    } else {
      cout << dis[i];
    }
  }
  cout << '\n';
  return 0;
}
