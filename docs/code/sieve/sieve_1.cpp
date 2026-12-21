#include <iostream>

constexpr int N = 1000005;
bool vis[N];

int main() {
  int n;
  std::cin >> n;
  for (int i = 2; i <= n / i; ++i) {
    if (vis[i]) continue;
    for (int j = i * i; j <= n; j += i) vis[j] = true;
  }
  int cnt = 0;
  for (int i = 2; i <= n; ++i) {
    if (!vis[i]) ++cnt;
  }
  std::cout << cnt << '\n';
  return 0;
}
