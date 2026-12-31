#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 2005, M = 100005;
constexpr ll INF = 1LL << 60;
int n, m, s, t, cnt = 1;
int head[N], to[M], nxt[M], cur[N], d[N], q[N];
ll cap[M];

void add(int u, int v, ll c) {
  to[++cnt] = v;
  cap[cnt] = c;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

bool bfs() {
  fill(d + 1, d + n + 1, -1);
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

ll dfs(int u, ll lim) {
  if (u == t) return lim;
  for (int &i = cur[u]; i; i = nxt[i]) {
    int v = to[i];
    if (!cap[i] || d[v] != d[u] + 1) continue;
    ll f = dfs(v, min(lim, cap[i]));
    if (f) {
      cap[i] -= f;
      cap[i ^ 1] += f;
      return f;  // 这条边可能还有残量，先保留当前弧。
    }
  }
  return 0;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m >> s >> t;
  for (int i = 0; i < m; ++i) {
    int u, v;
    ll c;
    cin >> u >> v >> c;
    add(u, v, c);
    add(v, u, 0);
  }
  ll ans = 0;
  while (bfs()) {
    copy(head + 1, head + n + 1, cur + 1);
    while (ll f = dfs(s, INF)) ans += f;
  }
  cout << ans << '\n';
  return 0;
}
