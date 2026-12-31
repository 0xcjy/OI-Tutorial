#include<bits/stdc++.h>
using namespace std;

constexpr int N = 3005;
int n, m, f[N][N];
string s, t, ans;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  getline(cin, s);
  getline(cin, t);
  n = s.size();
  m = t.size();
  for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= m; ++j) {
      if (s[i - 1] == t[j - 1]) {
        f[i][j] = f[i - 1][j - 1] + 1;
      } else {
        f[i][j] = max(f[i - 1][j], f[i][j - 1]);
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
  reverse(ans.begin(), ans.end());
  cout << f[n][m] << '\n' << ans << '\n';
  return 0;
}
