#include<bits/stdc++.h>
using namespace std;

constexpr int N = 100005, M = 400005;
int n, m, head[N], to[M], nxt[M], tot, col[N];

void add(int u, int v) {
  to[++tot] = v;
  nxt[tot] = head[u];
  head[u] = tot;
}

bool bfs(int s) {
  queue<int> q;
  col[s] = 1;
  q.push(s);
  while (!q.empty()) {
    int u = q.front();
    q.pop();
    for (int i = head[u]; i; i = nxt[i]) {
      int v = to[i];
      if (!col[v]) {
        col[v] = 3 - col[u];
        q.push(v);
      } else if (col[v] == col[u]) {
        return false;
      }
    }
  }
  return true;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m;
  for (int i = 1; i <= m; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  for (int i = 1; i <= n; ++i) {
    if (!col[i] && !bfs(i)) {
      cout << "NO\n";
      return 0;
    }
  }
  cout << "YES\n";
  for (int i = 1; i <= n; ++i) {
    cout << col[i] << (i == n ? '\n' : ' ');
  }
  return 0;
}
