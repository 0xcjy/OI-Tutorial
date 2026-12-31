#include<bits/stdc++.h>
using namespace std;

constexpr int N = 505, INF = 1000000000;
struct Node { int x, y, d; };
char a[N][N];
int dis[N][N];
const int dx[] = {-1, -1, 1, 1}, dy[] = {-1, 1, -1, 1};

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, m;
  cin >> n >> m;
  for (int i = 0; i < n; ++i) {
    for (int j = 0; j < m; ++j) cin >> a[i][j];
  }
  if ((n + m) % 2 != 0) {
    cout << "NO SOLUTION\n";
    return 0;
  }
  for (int i = 0; i <= n; ++i) fill(dis[i], dis[i] + m + 1, INF);
  deque<Node> q;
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
      int w = a[min(x, u.x)][min(y, u.y)] != c;
      int d = u.d + w;
      if (d >= dis[x][y]) continue;
      dis[x][y] = d;
      if (w == 0) q.push_front(Node{x, y, d});
      else q.push_back(Node{x, y, d});
    }
  }
  if (dis[n][m] == INF) cout << "NO SOLUTION\n";
  else cout << dis[n][m] << '\n';
  return 0;
}
