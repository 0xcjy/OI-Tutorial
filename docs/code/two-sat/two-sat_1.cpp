#include<bits/stdc++.h>
using namespace std;

constexpr int N = 2000005, M = 2000005;
int n, m, h[N], to[M], nxt[M], tot;
int dfn[N], low[N], id[N], tim, cnt;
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
  int v;
  do {
    v = st[top--];
    id[v] = cnt;
  } while (v != u);
}

void add(int u, int v) {
  to[++tot] = v;
  nxt[tot] = h[u];
  h[u] = tot;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m;
  for (int k = 1; k <= m; ++k) {
    int i, a, j, b;
    cin >> i >> a >> j >> b;
    int u = 2 * i + a, v = 2 * j + b;
    add(u ^ 1, v);
    add(v ^ 1, u);
  }
  for (int u = 2; u <= 2 * n + 1; ++u) {
    if (!dfn[u]) tarjan(u);
  }
  for (int i = 1; i <= n; ++i) {
    if (id[2 * i] == id[2 * i + 1]) {
      cout << "IMPOSSIBLE\n";
      return 0;
    }
  }
  cout << "POSSIBLE\n";
  for (int i = 1; i <= n; ++i) {
    int x = id[2 * i + 1] < id[2 * i];
    cout << x << (i == n ? '\n' : ' ');
  }
  return 0;
}
