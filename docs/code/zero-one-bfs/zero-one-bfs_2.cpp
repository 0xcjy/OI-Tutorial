#include <algorithm>
#include <deque>
#include <iostream>

constexpr int N = 505, INF = 1000000000;
struct Node { int x, y, d; };
char a[N][N];
int dis[N][N];
const int dx[] = {-1, -1, 1, 1}, dy[] = {-1, 1, -1, 1};

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, m;
  std::cin >> n >> m;
  for (int i = 0; i < n; ++i) {
    for (int j = 0; j < m; ++j) std::cin >> a[i][j];
  }
  if ((n + m) % 2 != 0) {
    std::cout << "NO SOLUTION\n";
    return 0;
  }
  for (int i = 0; i <= n; ++i) std::fill(dis[i], dis[i] + m + 1, INF);
  std::deque<Node> q;
  dis[0][0] = 0;
  q.push_front(Node{0, 0, 0});
  while (!q.empty()) {
    Node u = q.front();
    q.pop_front();
    if (u.d != dis[u.x][u.y]) continue;
    for (int k = 0; k < 4; ++k) {
      int x = u.x + dx[k], y = u.y + dy[k];
      if (x < 0 || x > n || y < 0 || y > m) continue;
      char c = dx[k] == dy[k] ? '\\' : '/';
      int w = a[std::min(x, u.x)][std::min(y, u.y)] != c;
      int d = u.d + w;
      if (d >= dis[x][y]) continue;
      dis[x][y] = d;
      if (w == 0) q.push_front(Node{x, y, d});
      else q.push_back(Node{x, y, d});
    }
  }
  if (dis[n][m] == INF) std::cout << "NO SOLUTION\n";
  else std::cout << dis[n][m] << '\n';
  return 0;
}
