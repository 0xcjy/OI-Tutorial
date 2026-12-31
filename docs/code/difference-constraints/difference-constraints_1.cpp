#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 2005, M = 10005;
struct Edge {
  int u, v, w;
} e[M];
int n, m;
ll dis[N];  // 全局初值为 0，相当于已从超级源点走到每个点

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m;
  for (int i = 1; i <= m; ++i) {
    cin >> e[i].v >> e[i].u >> e[i].w;
  }
  for (int k = 1; k <= n; ++k) {
    bool changed = false;
    for (int i = 1; i <= m; ++i) {
      int u = e[i].u, v = e[i].v, w = e[i].w;
      if (dis[v] <= dis[u] + w) continue;
      dis[v] = dis[u] + w;
      changed = true;
    }
    if (!changed) break;
    if (k == n) {
      cout << "NO\n";
      return 0;
    }
  }
  for (int i = 1; i <= n; ++i) {
    if (i > 1) cout << ' ';
    cout << dis[i];
  }
  cout << '\n';
  return 0;
}
