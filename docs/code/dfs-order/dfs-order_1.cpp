#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005;
int n, q, t, fa[N], head[N], nxt[N], l[N], r[N];
ll a[N], s[N];

void dfs(int u) {
  l[u] = ++t;
  s[t] = s[t - 1] + a[u];
  for (int v = head[u]; v; v = nxt[v]) dfs(v);
  r[u] = t;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> q;
  for (int i = 1; i <= n; ++i) cin >> a[i];
  for (int v = 2; v <= n; ++v) cin >> fa[v];
  for (int v = n; v >= 2; --v) {
    nxt[v] = head[fa[v]];
    head[fa[v]] = v;
  }
  dfs(1);
  while (q--) {
    int u;
    cin >> u;
    cout << s[r[u]] - s[l[u] - 1] << '\n';
  }
  return 0;
}
