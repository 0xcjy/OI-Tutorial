#include<bits/stdc++.h>
using namespace std;

constexpr int N = 100005, M = 200005;
int n, m, head[N], to[2 * M], nxt[2 * M];
int dfn[N], low[N], tim;
bool cut[N], bridge[M];

void add(int u, int v, int e) {
  to[e] = v;
  nxt[e] = head[u];
  head[u] = e;
}

void dfs(int u, int in) {
  dfn[u] = low[u] = ++tim;
  int son = 0;
  for (int e = head[u]; e; e = nxt[e]) {
    if (e == (in ^ 1)) continue;
    int v = to[e];
    if (!dfn[v]) {
      ++son;
      dfs(v, e);
      low[u] = min(low[u], low[v]);
      if (in && low[v] >= dfn[u]) cut[u] = true;
      if (low[v] > dfn[u]) bridge[e / 2] = true;
    } else {
      low[u] = min(low[u], dfn[v]);
    }
  }
  if (!in && son >= 2) cut[u] = true;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m;
  for (int i = 1; i <= m; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v, 2 * i);
    add(v, u, 2 * i + 1);
  }
  for (int i = 1; i <= n; ++i) {
    if (!dfn[i]) dfs(i, 0);
  }
  cout << count(cut + 1, cut + n + 1, true);
  for (int i = 1; i <= n; ++i) {
    if (cut[i]) cout << ' ' << i;
  }
  cout << '\n' << count(bridge + 1, bridge + m + 1, true);
  for (int i = 1; i <= m; ++i) {
    if (bridge[i]) cout << ' ' << i;
  }
  cout << '\n';
  return 0;
}
