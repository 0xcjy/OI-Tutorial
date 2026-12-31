#include<bits/stdc++.h>
using namespace std;

constexpr int N = 1005, M = 250005;
int n, m, e, cnt, tag;
int head[N], to[M], nxt[M];
int match[N], vis[N], p[N];

void add(int u, int v) {
  ++cnt;
  to[cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

bool dfs(int u) {
  for (int i = head[u]; i != 0; i = nxt[i]) {
    int v = to[i];
    if (vis[v] == tag) continue;
    vis[v] = tag;
    if (match[v] == 0 || dfs(match[v])) {
      match[v] = u;
      return true;
    }
  }
  return false;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m >> e;
  for (int i = 0; i < e; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v);
  }
  int ans = 0;
  for (int u = 1; u <= n; ++u) {
    ++tag;
    if (dfs(u)) ++ans;
  }
  for (int v = 1; v <= m; ++v) {
    if (match[v] != 0) p[match[v]] = v;
  }
  cout << ans << '\n';
  for (int u = 1; u <= n; ++u) {
    if (u > 1) cout << ' ';
    cout << p[u];
  }
  cout << '\n';
  return 0;
}
