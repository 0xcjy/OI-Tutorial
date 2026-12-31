#include<bits/stdc++.h>
using namespace std;

constexpr int N = 200005, M = 2 * 300000 + 5;
int n, m, cnt;
int head[N], to[M], nxt[M];
int dis[N], fa[N], q[N];

void add(int u, int v) {
  ++cnt;
  to[cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

int bfs(int s) {
  int l = 0, r = 0;
  dis[s] = 0;
  q[r++] = s;
  while (l < r) {
    int u = q[l++];
    for (int i = head[u]; i != 0; i = nxt[i]) {
      int v = to[i];
      if (dis[v] != -1) continue;
      dis[v] = dis[u] + 1;
      fa[v] = u;
      q[r++] = v;
    }
  }
  return r;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int s;
  cin >> n >> m >> s;
  for (int i = 1; i <= n; ++i) dis[i] = -1;
  for (int i = 1; i <= m; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  int k = bfs(s);
  for (int i = 0; i < k; ++i) {
    cout << q[i] << (i + 1 == k ? '\n' : ' ');
  }
  for (int i = 1; i <= n; ++i) {
    cout << dis[i] << (i == n ? '\n' : ' ');
  }
  for (int i = 1; i <= n; ++i) {
    cout << fa[i] << (i == n ? '\n' : ' ');
  }
  return 0;
}
