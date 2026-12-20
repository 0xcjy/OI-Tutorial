#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n;
  if (!(std::cin >> n)) return 0;
  std::priority_queue<long long, std::vector<long long>,
                      std::greater<long long>> q;
  for (int i = 0; i < n; ++i) {
    long long x;
    std::cin >> x;
    q.push(x);
  }
  long long ans = 0;
  while (q.size() > 1) {
    long long x = q.top();
    q.pop();
    long long y = q.top();
    q.pop();
    ans += x + y;
    q.push(x + y);
  }
  std::cout << ans << '\n';
  return 0;
}
