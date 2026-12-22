#include <algorithm>
#include <iostream>

constexpr int N = 2005, M = 100005;
constexpr long long INF = 1LL << 60;
int n, m, s, t, cnt = 1;
int head[N], to[M], nxt[M], cur[N], d[N], q[N];
long long cap[M];

void add(int u, int v, long long c) {
  to[++cnt] = v;
  cap[cnt] = c;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

bool bfs() {
  std::fill(d + 1, d + n + 1, -1);
  int l = 0, r = 0;
  d[s] = 0;
  q[r++] = s;
  while (l < r) {
    int u = q[l++];
    for (int i = head[u]; i; i = nxt[i]) {
      int v = to[i];
      if (!cap[i] || d[v] != -1) continue;
      d[v] = d[u] + 1;
      q[r++] = v;
    }
  }
  return d[t] != -1;
}

long long dfs(int u, long long lim) {
  if (u == t) return lim;
  for (int &i = cur[u]; i; i = nxt[i]) {
    int v = to[i];
    if (!cap[i] || d[v] != d[u] + 1) continue;
    long long f = dfs(v, std::min(lim, cap[i]));
    if (f) {
      cap[i] -= f;
      cap[i ^ 1] += f;
      return f;  // 这条边可能还有残量，先保留当前弧。
    }
  }
  return 0;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m >> s >> t;
  for (int i = 0; i < m; ++i) {
    int u, v;
    long long c;
    std::cin >> u >> v >> c;
    add(u, v, c);
    add(v, u, 0);
  }
  long long ans = 0;
  while (bfs()) {
    std::copy(head + 1, head + n + 1, cur + 1);
    while (long long f = dfs(s, INF)) ans += f;
  }
  std::cout << ans << '\n';
  return 0;
}
