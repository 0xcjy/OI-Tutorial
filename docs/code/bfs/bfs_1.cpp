#include <iostream>

constexpr int N = 505, Q = 500 * 500;
struct Pos {
  int x, y;
};
int n, m, dis[N][N];
char a[N][N];
Pos q[Q];
const int dx[] = {0, 1, 0, -1};
const int dy[] = {1, 0, -1, 0};

int bfs(int sx, int sy, int tx, int ty) {
  int l = 0, r = 0;
  dis[sx][sy] = 0;
  q[r++] = Pos{sx, sy};
  while (l < r) {
    int x = q[l].x, y = q[l].y;
    ++l;
    if (x == tx && y == ty) return dis[x][y];
    for (int k = 0; k < 4; ++k) {
      int u = x + dx[k], v = y + dy[k];
      if (u < 1 || u > n || v < 1 || v > m) continue;
      if (a[u][v] == '1' || dis[u][v] != -1) continue;
      dis[u][v] = dis[x][y] + 1;
      q[r++] = Pos{u, v};
    }
  }
  return -1;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m;
  for (int x = 1; x <= n; ++x) {
    for (int y = 1; y <= m; ++y) {
      std::cin >> a[x][y];
      dis[x][y] = -1;
    }
  }
  int sx, sy, tx, ty;
  std::cin >> sx >> sy >> tx >> ty;
  std::cout << bfs(sx, sy, tx, ty) << '\n';
  return 0;
}
