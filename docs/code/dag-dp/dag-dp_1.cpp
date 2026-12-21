#include <algorithm>
#include <iostream>
#include <queue>

constexpr int N = 100005, M = 200005, mod = 1000000007;
constexpr long long neg = -(1LL << 60);
int n, m, s, t, head[N], to[M], nxt[M], w[M], deg[N], cnt[N];
long long f[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m >> s >> t;
  for (int i = 1; i <= m; ++i) {
    int u, v;
    std::cin >> u >> v >> w[i];
    to[i] = v;
    nxt[i] = head[u];
    head[u] = i;
    ++deg[v];
  }
  std::queue<int> q;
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
        f[v] = std::max(f[v], f[u] + w[i]);
      }
      if (--deg[v] == 0) q.push(v);
    }
  }
  if (k != n) std::cout << "CYCLE\n";
  else if (f[t] == neg) std::cout << "0 NONE\n";
  else std::cout << cnt[t] << ' ' << f[t] << '\n';
  return 0;
}
