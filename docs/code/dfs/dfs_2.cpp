#include<bits/stdc++.h>
using namespace std;

constexpr int N = 100005, M = 100005;
int n, m, tot, head[N], to[M], nxt[M];
int ans[N];

void add(int u, int v) {
  ++tot;
  to[tot] = v;
  nxt[tot] = head[u];
  head[u] = tot;
}

void dfs(int u, int s) {
  ans[u] = s;
  for (int e = head[u]; e != 0; e = nxt[e]) {
    int v = to[e];
    if (ans[v] == 0) dfs(v, s);
  }
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m;
  for (int i = 1; i <= m; ++i) {
    int u, v;
    cin >> u >> v;
    add(v, u);
  }
  for (int s = n; s >= 1; --s) {
    if (ans[s] == 0) dfs(s, s);
  }
  for (int u = 1; u <= n; ++u) {
    cout << ans[u] << (u == n ? '\n' : ' ');
  }
  return 0;
}
