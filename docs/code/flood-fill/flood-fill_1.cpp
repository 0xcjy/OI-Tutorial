#include <iostream>

constexpr int N = 100;
constexpr int dx[4] = {0, 1, 0, -1};
constexpr int dy[4] = {1, 0, -1, 0};
struct Cell {
  int x, y;
};

int n, m;
char a[N][N];
bool vis[N][N];
Cell q[N * N];

void bfs(int x, int y) {
  int l = 0, r = 0;
  vis[x][y] = true;
  q[r++] = Cell{x, y};
  while (l < r) {
    Cell u = q[l++];
    for (int k = 0; k < 4; ++k) {
      int nx = u.x + dx[k], ny = u.y + dy[k];
      if (nx < 0 || nx >= n || ny < 0 || ny >= m) continue;
      if (a[nx][ny] == '0' || vis[nx][ny]) continue;
      vis[nx][ny] = true;
      q[r++] = Cell{nx, ny};
    }
  }
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m;
  for (int x = 0; x < n; ++x) {
    for (int y = 0; y < m; ++y) std::cin >> a[x][y];
  }
  int ans = 0;
  for (int x = 0; x < n; ++x) {
    for (int y = 0; y < m; ++y) {
      if (a[x][y] == '0' || vis[x][y]) continue;
      ++ans;
      bfs(x, y);
    }
  }
  std::cout << ans << '\n';
  return 0;
}
