#include <iostream>
#include <queue>

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, m;
  if (!(std::cin >> n >> m)) return 0;
  std::queue<int> q;
  for (int i = 1; i <= n; ++i) q.push(i);
  for (int i = 0; i < n; ++i) {
    int k = (m - 1) % static_cast<int>(q.size());
    for (int j = 0; j < k; ++j) {
      int x = q.front();
      q.pop();
      q.push(x);
    }
    if (i > 0) std::cout << ' ';
    std::cout << q.front();
    q.pop();
  }
  std::cout << '\n';
  return 0;
}
