#include <algorithm>
#include <iostream>

constexpr int N = 1000005;
struct Event {
  int l, r;
};
Event a[N];
int n;

bool cmp(const Event &x, const Event &y) {
  return x.r < y.r;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n;
  for (int i = 1; i <= n; ++i) std::cin >> a[i].l >> a[i].r;
  std::sort(a + 1, a + n + 1, cmp);
  int last = 0, ans = 0;
  for (int i = 1; i <= n; ++i) {
    if (a[i].l >= last) {
      last = a[i].r;
      ++ans;
    }
  }
  std::cout << ans << '\n';
  return 0;
}
