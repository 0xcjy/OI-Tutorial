#include <algorithm>
#include <iostream>

constexpr int N = 100005;
int n, a[N];
long long k;

bool check(int x) {
  long long cnt = 0;
  for (int i = 1; i <= n; ++i) cnt += a[i] / x;
  return cnt >= k;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  if (!(std::cin >> n >> k)) return 0;
  int u = 0;
  for (int i = 1; i <= n; ++i) {
    std::cin >> a[i];
    u = std::max(u, a[i]);
  }
  int l = 0, r = u + 1;  // 0 是哨兵，不传给 check。
  while (r - l > 1) {
    int mid = l + (r - l) / 2;
    if (check(mid)) {
      l = mid;
    } else {
      r = mid;
    }
  }
  std::cout << l << '\n';
  return 0;
}
