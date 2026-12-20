#include <algorithm>
#include <iostream>

constexpr int N = 1000005;
int n, m, a[N];

bool check(int h) {
  long long s = 0;
  for (int i = 1; i <= n; ++i) {
    if (a[i] > h) s += a[i] - h;
  }
  return s >= m;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  if (!(std::cin >> n >> m)) return 0;
  int l = 0, r = 0;
  for (int i = 1; i <= n; ++i) {
    std::cin >> a[i];
    r = std::max(r, a[i]);
  }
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
