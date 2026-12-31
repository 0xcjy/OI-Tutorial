#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005;
int n, cnt, head[N], to[2 * N], w[2 * N], nxt[2 * N];
ll ans = numeric_limits<ll>::lowest();
ll f[N];

void add(int u, int v, int x) {
  to[++cnt] = v;
  w[cnt] = x;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

void dfs(int u, int p) {
  for (int j = head[u]; j; j = nxt[j]) {
    int v = to[j];
    if (v == p) continue;
    dfs(v, u);
    ll c = w[j] + f[v];
    ans = max(ans, f[u] + c);  // 此时 f[u] 尚未考虑孩子 v。
    f[u] = max(f[u], c);
  }
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n;
  for (int i = 1; i < n; ++i) {
    int u, v, x;
    cin >> u >> v >> x;
    add(u, v, x);
    add(v, u, x);
  }
  dfs(1, 0);
  cout << ans << '\n';
  return 0;
}
