#include<bits/stdc++.h>
using namespace std;

constexpr int N = 405, Q = 400 * 400;
struct Pos {
  int x, y;
};
int n, m, dis[N][N];
Pos q[Q];
const int dx[] = {1, 1, -1, -1, 2, 2, -2, -2};
const int dy[] = {2, -2, 2, -2, 1, -1, 1, -1};

void bfs(int sx, int sy) {
  int l = 0, r = 0;
  dis[sx][sy] = 0;
  q[r++] = Pos{sx, sy};
  while (l < r) {
    int x = q[l].x, y = q[l].y;
    ++l;
    for (int k = 0; k < 8; ++k) {
      int u = x + dx[k], v = y + dy[k];
      if (u < 1 || u > n || v < 1 || v > m) continue;
      if (dis[u][v] != -1) continue;
      dis[u][v] = dis[x][y] + 1;
      q[r++] = Pos{u, v};
    }
  }
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int sx, sy;
  cin >> n >> m >> sx >> sy;
  for (int x = 1; x <= n; ++x) {
    for (int y = 1; y <= m; ++y) dis[x][y] = -1;
  }
  bfs(sx, sy);
  for (int x = 1; x <= n; ++x) {
    for (int y = 1; y <= m; ++y) {
      cout << dis[x][y] << (y == m ? '\n' : ' ');
    }
  }
  return 0;
}
