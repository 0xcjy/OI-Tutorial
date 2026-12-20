#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n;
  if (!(std::cin >> n)) return 0;
  std::priority_queue<int> lo;
  std::priority_queue<int, std::vector<int>, std::greater<int>> hi;
  for (int i = 1; i <= n; ++i) {
    int x;
    std::cin >> x;
    if (lo.empty() || x <= lo.top()) {
      lo.push(x);
    } else {
      hi.push(x);
    }
    if (lo.size() > hi.size() + 1) {
      hi.push(lo.top());
      lo.pop();
    } else if (hi.size() > lo.size()) {
      lo.push(hi.top());
      hi.pop();
    }
    if (i % 2 == 1) std::cout << lo.top() << '\n';
  }
  return 0;
}
