#include <iomanip>
#include <iostream>

constexpr int N = 10;
int n, a[N];
bool used[N];

void dfs(int dep) {
  if (dep > n) {
    for (int i = 1; i <= n; ++i) std::cout << std::setw(5) << a[i];
    std::cout << '\n';
    return;
  }
  for (int x = 1; x <= n; ++x) {
    if (used[x]) continue;
    a[dep] = x;
    used[x] = true;
    dfs(dep + 1);
    used[x] = false;
  }
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n;
  dfs(1);
  return 0;
}
