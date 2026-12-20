#include <iostream>

constexpr int N = 3000005;
int a[N], st[N], ans[N], top;

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n;
  std::cin >> n;
  for (int i = 1; i <= n; ++i) {
    std::cin >> a[i];
    while (top > 0 && a[st[top]] < a[i]) ans[st[top--]] = i;
    st[++top] = i;
  }
  for (int i = 1; i <= n; ++i) {
    std::cout << ans[i] << (i == n ? '\n' : ' ');
  }
  return 0;
}
