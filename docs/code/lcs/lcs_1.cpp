#include <algorithm>
#include <iostream>
#include <string>

constexpr int N = 3005;
int n, m, f[N][N];
std::string s, t, ans;

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  if (!std::getline(std::cin, s) || !std::getline(std::cin, t)) return 0;
  n = s.size();
  m = t.size();
  for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= m; ++j) {
      if (s[i - 1] == t[j - 1]) {
        f[i][j] = f[i - 1][j - 1] + 1;
      } else {
        f[i][j] = std::max(f[i - 1][j], f[i][j - 1]);
      }
    }
  }
  int i = n, j = m;
  while (i > 0 && j > 0) {
    if (s[i - 1] == t[j - 1]) {
      ans += s[i - 1];
      --i;
      --j;
    } else if (f[i - 1][j] >= f[i][j - 1]) {
      --i;
    } else {
      --j;
    }
  }
  std::reverse(ans.begin(), ans.end());
  std::cout << f[n][m] << '\n' << ans << '\n';
  return 0;
}
