#include <algorithm>
#include <iostream>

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
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m;
  for (int i = 1; i <= m; ++i) {
    std::cin >> e[i].u >> e[i].v >> e[i].w;
  }
  std::sort(e + 1, e + m + 1);
  for (int i = 1; i <= n; ++i) {
    fa[i] = i;
    sz[i] = 1;
  }
  int cnt = 0;
  long long ans = 0;
  for (int i = 1; i <= m && cnt < n - 1; ++i) {
    int x = find(e[i].u), y = find(e[i].v);
    if (x == y) continue;
    if (sz[x] < sz[y]) std::swap(x, y);
    fa[y] = x;
    sz[x] += sz[y];
    ans += e[i].w;
    ++cnt;
  }
  if (cnt == n - 1) std::cout << ans << '\n';
  else std::cout << "NO\n";
  return 0;
}
