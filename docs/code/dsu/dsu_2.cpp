#include <algorithm>
#include <iostream>
#include <utility>

constexpr int N = 1005, M = 100005;
int fa[N], sz[N];
struct Edge {
  int x, y, t;
};
Edge e[M];

int find(int x) {
  if (fa[x] == x) return x;
  return fa[x] = find(fa[x]);
}

bool merge(int x, int y) {
  x = find(x);
  y = find(y);
  if (x == y) return false;
  if (sz[x] < sz[y]) std::swap(x, y);
  fa[y] = x;
  sz[x] += sz[y];
  return true;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, m;
  if (!(std::cin >> n >> m)) return 0;
  for (int i = 1; i <= n; ++i) {
    fa[i] = i;
    sz[i] = 1;
  }
  for (int i = 0; i < m; ++i) {
    std::cin >> e[i].x >> e[i].y >> e[i].t;
  }
  if (n == 1) {
    std::cout << 0 << '\n';
    return 0;
  }
  std::sort(e, e + m, [](const Edge &a, const Edge &b) { return a.t < b.t; });
  int cnt = n;
  for (int i = 0; i < m; ++i) {
    if (merge(e[i].x, e[i].y)) {
      --cnt;
      if (cnt == 1) {
        std::cout << e[i].t << '\n';
        return 0;
      }
    }
  }
  std::cout << -1 << '\n';
  return 0;
}
