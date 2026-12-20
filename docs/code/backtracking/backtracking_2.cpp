#include <iostream>

constexpr int N = 14;
int n, a[N];
long long ans;
bool col[N], sum[2 * N], dif[2 * N];

void dfs(int r) {
  if (r > n) {
    ++ans;
    if (ans <= 3) {
      for (int i = 1; i <= n; ++i) {
        if (i > 1) std::cout << ' ';
        std::cout << a[i];
      }
      std::cout << '\n';
    }
    return;
  }
  for (int c = 1; c <= n; ++c) {
    int s = r + c, d = r - c + n;
    if (col[c] || sum[s] || dif[d]) continue;
    a[r] = c;
    col[c] = sum[s] = dif[d] = true;
    dfs(r + 1);
    col[c] = sum[s] = dif[d] = false;
  }
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n;
  dfs(1);
  std::cout << ans << '\n';
  return 0;
}
