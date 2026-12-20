#include <iostream>

constexpr int N = 32;
constexpr int dx[4] = {0, 1, 0, -1};
constexpr int dy[4] = {1, 0, -1, 0};
struct Cell {
  int x, y;
};

int n, a[N][N];
bool vis[N][N];
Cell q[N * N];

void bfs() {
  int l = 0, r = 0;
  vis[0][0] = true;
  q[r++] = Cell{0, 0};
  while (l < r) {
    Cell u = q[l++];
    for (int k = 0; k < 4; ++k) {
      int nx = u.x + dx[k], ny = u.y + dy[k];
      if (nx < 0 || nx > n + 1 || ny < 0 || ny > n + 1) continue;
      if (a[nx][ny] != 0 || vis[nx][ny]) continue;
      vis[nx][ny] = true;
      q[r++] = Cell{nx, ny};
    }
  }
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n;
  for (int x = 1; x <= n; ++x) {
    for (int y = 1; y <= n; ++y) std::cin >> a[x][y];
  }
  bfs();
  for (int x = 1; x <= n; ++x) {
    for (int y = 1; y <= n; ++y) {
      if (y > 1) std::cout << ' ';
      if (a[x][y] == 0 && !vis[x][y]) a[x][y] = 2;
      std::cout << a[x][y];
    }
    std::cout << '\n';
  }
  return 0;
}
