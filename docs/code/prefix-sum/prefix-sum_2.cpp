#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 1005;
int n, m, c;
ll s[N][N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m >> c;
  for (int i = 1; i <= n; ++i) {
    for (int j = 1; j <= m; ++j) {
      ll x;
      cin >> x;
      s[i][j] = x + s[i - 1][j] + s[i][j - 1] - s[i - 1][j - 1];
    }
  }
  int x = 1, y = 1;
  ll ans = s[c][c];
  for (int l = 1; l + c - 1 <= n; ++l) {
    for (int u = 1; u + c - 1 <= m; ++u) {
      int r = l + c - 1, v = u + c - 1;
      ll sum = s[r][v] - s[l - 1][v] - s[r][u - 1] + s[l - 1][u - 1];
      if (sum > ans) {
        ans = sum;
        x = l;
        y = u;
      }
    }
  }
  cout << x << ' ' << y << '\n';
  return 0;
}
