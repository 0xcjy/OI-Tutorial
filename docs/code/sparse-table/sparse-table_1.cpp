#include <algorithm>
#include <iostream>

constexpr int N = 100005, K = 17;
int st[K][N], lg[N];

int query(int l, int r) {
  int k = lg[r - l + 1];
  return std::max(st[k][l], st[k][r - (1 << k) + 1]);
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, q;
  std::cin >> n >> q;
  for (int i = 1; i <= n; ++i) std::cin >> st[0][i];
  for (int i = 2; i <= n; ++i) lg[i] = lg[i / 2] + 1;
  for (int k = 1; k <= lg[n]; ++k) {
    int len = 1 << k;
    for (int i = 1; i + len - 1 <= n; ++i) {
      st[k][i] = std::max(st[k - 1][i], st[k - 1][i + len / 2]);
    }
  }
  while (q--) {
    int l, r;
    std::cin >> l >> r;
    std::cout << query(l, r) << '\n';
  }
}
