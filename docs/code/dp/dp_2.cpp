#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 21;
constexpr int dx[] = {0, 1, 1, -1, -1, 2, 2, -2, -2};
constexpr int dy[] = {0, 2, -2, 2, -2, 1, -1, 1, -1};
int n, m, x, y;
bool b[N][N];
ll g[N][N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m >> x >> y;
  for (int k = 0; k < 9; ++k) {
    int i = x + dx[k], j = y + dy[k];
    if (0 <= i && i <= n && 0 <= j && j <= m) b[i][j] = true;
  }
  g[0][0] = b[0][0] ? 0 : 1;
  for (int i = 0; i <= n; ++i) {
    for (int j = 0; j <= m; ++j) {
      if (b[i][j] || (i == 0 && j == 0)) continue;
      if (i > 0) g[i][j] += g[i - 1][j];
      if (j > 0) g[i][j] += g[i][j - 1];
    }
  }
  cout << g[n][m] << '\n';
  return 0;
}
