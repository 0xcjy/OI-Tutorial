#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 100005, M = 200005;
struct Edge {
  int u, v, w;
  bool operator<(const Edge &b) const {
    return w < b.w;
  }
};
Edge e[M];
int n, m, fa[N], sz[N];

int find(int u) {
  if (fa[u] != u) fa[u] = find(fa[u]);
  return fa[u];
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m;
  for (int i = 1; i <= m; ++i) {
    cin >> e[i].u >> e[i].v >> e[i].w;
  }
  sort(e + 1, e + m + 1);
  for (int i = 1; i <= n; ++i) {
    fa[i] = i;
    sz[i] = 1;
  }
  int cnt = 0;
  ll ans = 0;
  for (int i = 1; i <= m && cnt < n - 1; ++i) {
    int x = find(e[i].u), y = find(e[i].v);
    if (x == y) continue;
    if (sz[x] < sz[y]) swap(x, y);
    fa[y] = x;
    sz[x] += sz[y];
    ans += e[i].w;
    ++cnt;
  }
  if (cnt == n - 1) cout << ans << '\n';
  else cout << "NO\n";
  return 0;
}
