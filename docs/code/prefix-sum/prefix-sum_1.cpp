#include <iostream>

constexpr int N = 200005;
int n, q;
long long s[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q;
  for (int i = 1; i <= n; ++i) {
    int x;
    std::cin >> x;
    s[i] = s[i - 1] + x;
  }
  while (q--) {
    int l, r;
    std::cin >> l >> r;
    std::cout << s[r] - s[l - 1] << '\n';
  }
  return 0;
}
