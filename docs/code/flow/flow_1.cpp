#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 205, M = 10005;
constexpr ll INF = 1LL << 60;
int n, m, s, t, cnt = 1, tag;
int head[N], to[M], nxt[M], pre[N], vis[N], q[N];
ll cap[M];

void add(int u, int v, ll c) {
  to[++cnt] = v;
  cap[cnt] = c;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

bool bfs() {
  int l = 0, r = 0;
  q[r++] = s;
  vis[s] = ++tag;
  while (l < r) {
    int u = q[l++];
    for (int i = head[u]; i; i = nxt[i]) {
      int v = to[i];
      if (!cap[i] || vis[v] == tag) continue;
      vis[v] = tag;
      pre[v] = i;
      if (v == t) return true;
      q[r++] = v;
    }
  }
  return false;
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
    ll f = INF;
    for (int v = t; v != s; v = to[pre[v] ^ 1]) {
      f = min(f, cap[pre[v]]);
    }
    for (int v = t; v != s; v = to[pre[v] ^ 1]) {
      cap[pre[v]] -= f;
      cap[pre[v] ^ 1] += f;
    }
    ans += f;
  }
  cout << ans << '\n';
  return 0;
}
