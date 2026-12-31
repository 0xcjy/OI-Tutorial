#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005;
int n, cnt, head[N], to[2 * N], nxt[2 * N];
int w[N];
ll f[N][2];

void add(int u, int v) {
  to[++cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

void dfs(int u, int p) {
  f[u][1] = w[u];
  for (int j = head[u]; j; j = nxt[j]) {
    int v = to[j];
    if (v == p) continue;
    dfs(v, u);
    f[u][0] += max(f[v][0], f[v][1]);
    f[u][1] += f[v][0];
  }
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n;
  for (int i = 1; i <= n; ++i) cin >> w[i];
  for (int i = 1; i < n; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  dfs(1, 0);
  cout << max(f[1][0], f[1][1]) << '\n';
  return 0;
}
