#include<bits/stdc++.h>
using namespace std;

constexpr int N = 200005, M = 300005;
int head[N], to[M], nxt[M], cnt;
int deg[N], q[N];

void add(int u, int v) {
  ++cnt;
  to[cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
  ++deg[v];
}

int topo(int n) {
  int l = 0, r = 0;
  for (int u = 1; u <= n; ++u) {
    if (deg[u] == 0) q[r++] = u;
  }
  while (l < r) {
    int u = q[l++];
    for (int i = head[u]; i != 0; i = nxt[i]) {
      int v = to[i];
      if (--deg[v] == 0) q[r++] = v;
    }
  }
  return r;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, m;
  cin >> n >> m;
  for (int i = 0; i < m; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v);
  }
  if (topo(n) < n) {
    cout << -1 << '\n';
    return 0;
  }
  for (int i = 0; i < n; ++i) {
    cout << q[i] << (i + 1 == n ? '\n' : ' ');
  }
  return 0;
}
