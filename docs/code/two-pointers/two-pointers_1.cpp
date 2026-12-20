#include <algorithm>
#include <iostream>

constexpr int N = 200005;
int n, a[N];
long long x;

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> x;
  for (int i = 1; i <= n; ++i) std::cin >> a[i];
  std::sort(a + 1, a + n + 1);
  int l = 1, r = n;
  while (l < r) {
    long long sum = 1LL * a[l] + a[r];
    if (sum < x) {
      ++l;
    } else if (sum > x) {
      --r;
    } else {
      std::cout << "Yes\n";
      return 0;
    }
  }
  std::cout << "No\n";
  return 0;
}
