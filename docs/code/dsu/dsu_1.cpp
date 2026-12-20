#include <iostream>
#include <utility>

constexpr int N = 200005;
int fa[N], sz[N];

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
  int n, q;
  if (!(std::cin >> n >> q)) return 0;
  for (int i = 1; i <= n; ++i) {
    fa[i] = i;
    sz[i] = 1;
  }
  for (int i = 0; i < q; ++i) {
    int op, x, y;
    std::cin >> op >> x >> y;
    if (op == 1) {
      merge(x, y);
    } else {
      std::cout << (find(x) == find(y) ? 'Y' : 'N') << '\n';
    }
  }
  return 0;
}
