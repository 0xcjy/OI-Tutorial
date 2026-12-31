#include<bits/stdc++.h>
using namespace std;

constexpr int N = 100005, M = 200005;
int n, m, h[N], to[M], nxt[M], from[M];
int dfn[N], low[N], id[N], mn[N], tim, cnt;
int st[N], top;

void tarjan(int u) {
  dfn[u] = low[u] = ++tim;
  st[++top] = u;
  for (int e = h[u]; e; e = nxt[e]) {
    int v = to[e];
    if (!dfn[v]) {
      tarjan(v);
      low[u] = min(low[u], low[v]);
    } else if (!id[v]) {
      low[u] = min(low[u], dfn[v]);
    }
  }
  if (low[u] != dfn[u]) return;
  ++cnt;
  mn[cnt] = u;
  int v;
  do {
    v = st[top--];
    id[v] = cnt;
    mn[cnt] = min(mn[cnt], v);
  } while (v != u);
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m;
  for (int i = 1; i <= m; ++i) cin >> from[i] >> to[i];
  for (int i = m; i >= 1; --i) {
    int u = from[i];
    nxt[i] = h[u];
    h[u] = i;
  }
  for (int i = 1; i <= n; ++i) {
    if (!dfn[i]) tarjan(i);
  }
  cout << cnt << '\n';
  for (int i = 1; i <= n; ++i) {
    cout << mn[id[i]] << (i == n ? '\n' : ' ');
  }
  return 0;
}
