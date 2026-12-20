#include <algorithm>
#include <iostream>

constexpr int N = 200005;
constexpr long long NEG = -1000000000000000000LL;
int n, w[N], b[N];
long long f[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  if (!(std::cin >> n)) return 0;
  for (int i = 1; i <= n; ++i) std::cin >> w[i];
  for (int i = 1; i <= n; ++i) std::cin >> b[i];
  f[0] = 0;
  for (int i = 1; i <= n; ++i) {
    f[i] = NEG;
    if (b[i] == 1) continue;
    long long best = f[i - 1];
    if (i >= 2) best = std::max(best, f[i - 2]);
    if (best != NEG) f[i] = best + w[i];
  }
  if (f[n] == NEG) {
    std::cout << "IMPOSSIBLE\n";
  } else {
    std::cout << f[n] << '\n';
  }
  return 0;
}
