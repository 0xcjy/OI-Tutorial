#include <algorithm>
#include <iostream>

constexpr long N = 200005;
long long a[N];

struct Info {
  long long sum, pre, suf, best;
};

Info solve(long l, long r) {
  if (l == r) return Info{a[l], a[l], a[l], a[l]};
  long mid = l + (r - l) / 2;
  Info x = solve(l, mid), y = solve(mid + 1, r);
  return Info{x.sum + y.sum, std::max(x.pre, x.sum + y.pre),
              std::max(y.suf, x.suf + y.sum),
              std::max({x.best, y.best, x.suf + y.pre})};
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  long n;
  if (!(std::cin >> n)) return 0;
  for (long i = 0; i < n; ++i) std::cin >> a[i];
  std::cout << solve(0, n - 1).best << '\n';
}
