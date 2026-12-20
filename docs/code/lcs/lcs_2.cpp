#include <algorithm>
#include <iostream>

constexpr int N = 100005;
int n, pos[N], t[N], len;

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  if (!(std::cin >> n)) return 0;
  for (int i = 1; i <= n; ++i) {
    int x;
    std::cin >> x;
    pos[x] = i;
  }
  for (int i = 1; i <= n; ++i) {
    int x;
    std::cin >> x;
    int k = std::lower_bound(t + 1, t + len + 1, pos[x]) - t;
    t[k] = pos[x];
    if (k > len) len = k;
  }
  std::cout << len << '\n';
  return 0;
}
