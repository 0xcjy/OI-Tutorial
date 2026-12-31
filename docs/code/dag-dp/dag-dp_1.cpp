#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 100005, M = 200005, mod = 1000000007;
constexpr ll neg = -(1LL << 60);
int n, m, s, t, head[N], to[M], nxt[M], w[M], deg[N], cnt[N];
ll f[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m >> s >> t;
  for (int i = 1; i <= m; ++i) {
    int u, v;
    cin >> u >> v >> w[i];
    to[i] = v;
    nxt[i] = head[u];
    head[u] = i;
    ++deg[v];
  }
  queue<int> q;
  for (int i = 1; i <= n; ++i) {
    f[i] = neg;
    if (!deg[i]) q.push(i);
  }
  cnt[s] = 1;
  f[s] = 0;
  int k = 0;
  while (!q.empty()) {
    int u = q.front();
    q.pop();
    ++k;
    for (int i = head[u]; i; i = nxt[i]) {
      int v = to[i];
      if (f[u] != neg) {
        cnt[v] = (cnt[v] + cnt[u]) % mod;
        f[v] = max(f[v], f[u] + w[i]);
      }
      if (--deg[v] == 0) q.push(v);
    }
  }
  if (k != n) cout << "CYCLE\n";
  else if (f[t] == neg) cout << "0 NONE\n";
  else cout << cnt[t] << ' ' << f[t] << '\n';
  return 0;
}
