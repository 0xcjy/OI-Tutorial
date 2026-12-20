#include <algorithm>
#include <iostream>

constexpr int N = 200005;
int n, mode, len, t[N], p[N], pre[N], ans[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  if (!(std::cin >> n >> mode)) return 0;
  for (int i = 1; i <= n; ++i) {
    int x;
    std::cin >> x;
    int *q;
    if (mode == 0) {
      q = std::lower_bound(t + 1, t + len + 1, x);
    } else {
      q = std::upper_bound(t + 1, t + len + 1, x);
    }
    int k = q - t;
    pre[i] = p[k - 1];
    t[k] = x;
    p[k] = i;
    if (k > len) len = k;
  }
  for (int k = len, i = p[len]; k >= 1; --k) {
    ans[k] = i;
    i = pre[i];
  }
  std::cout << len << '\n';
  for (int k = 1; k <= len; ++k) {
    if (k > 1) std::cout << ' ';
    std::cout << ans[k];
  }
  std::cout << '\n';
  return 0;
}
