#include <algorithm>
#include <iostream>
#include <limits>

constexpr int N = 500005;
long long s[N];
int q[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, m, head = 0, tail = 1;
  std::cin >> n >> m;
  long long ans = std::numeric_limits<long long>::lowest();
  for (int i = 1; i <= n; ++i) {
    int x;
    std::cin >> x;
    s[i] = s[i - 1] + x;
    while (q[head] < i - m) ++head;
    ans = std::max(ans, s[i] - s[q[head]]);
    while (head < tail && s[q[tail - 1]] >= s[i]) --tail;
    q[tail++] = i;
  }
  std::cout << ans << '\n';
  return 0;
}
