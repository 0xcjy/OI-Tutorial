#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005;
int n, k, head[N], to[2 * N], nxt[2 * N], tot;
int q[N], fa[N], sz[N], dep[N], cnt[N];
bool cut[N];
ll ans;

void add(int u, int v) {
  to[++tot] = v;
  nxt[tot] = head[u];
  head[u] = tot;
}

int centroid(int s) {
  int m = 1;
  q[0] = s;
  fa[s] = 0;
  for (int i = 0; i < m; ++i) {
    int u = q[i];
    sz[u] = 1;
    for (int e = head[u]; e; e = nxt[e]) {
      int v = to[e];
      if (cut[v] || v == fa[u]) continue;
      fa[v] = u;
      q[m++] = v;
    }
  }
  for (int i = m - 1; i > 0; --i) {
    int u = q[i];
    sz[fa[u]] += sz[u];
  }
  int c = s;
  while (true) {
    int next = 0;
    for (int e = head[c]; e; e = nxt[e]) {
      int v = to[e];
      if (!cut[v] && v != fa[c] && sz[v] > m / 2) next = v;
    }
    if (!next) return c;
    c = next;
  }
}

int collect(int s, int c) {
  int m = 1;
  q[0] = s;
  fa[s] = c;
  dep[s] = 1;
  for (int i = 0; i < m; ++i) {
    int u = q[i];
    if (dep[u] == k) continue;
    for (int e = head[u]; e; e = nxt[e]) {
      int v = to[e];
      if (cut[v] || v == fa[u]) continue;
      fa[v] = u;
      dep[v] = dep[u] + 1;
      q[m++] = v;
    }
  }
  return m;
}

void solve(int s) {
  int c = centroid(s), mx = 0;
  cut[c] = true;
  cnt[0] = 1;
  for (int e = head[c]; e; e = nxt[e]) {
    int v = to[e];
    if (cut[v]) continue;
    int m = collect(v, c);
    for (int i = 0; i < m; ++i) ans += cnt[k - dep[q[i]]];
    for (int i = 0; i < m; ++i) {
      int d = dep[q[i]];
      ++cnt[d];
      mx = max(mx, d);
    }
  }
  fill(cnt, cnt + mx + 1, 0);
  for (int e = head[c]; e; e = nxt[e]) {
    int v = to[e];
    if (!cut[v]) solve(v);
  }
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> k;
  for (int i = 1; i < n; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  solve(1);
  cout << ans << '\n';
  return 0;
}
