#include<bits/stdc++.h>
using namespace std;

constexpr int N = 200005;
constexpr int LOG = 20;
constexpr int INF = 1000000000;

int n, q, ec, head[N], to[2 * N], nxt[2 * N], sz[N];
int anc[LOG][N], dis[LOG][N], best[N];
bool cut[N];

void add(int u, int v) {
  to[++ec] = v;
  nxt[ec] = head[u];
  head[u] = ec;
}

void dfs(int u, int p) {
  sz[u] = 1;
  for (int e = head[u]; e; e = nxt[e]) {
    int v = to[e];
    if (cut[v] || v == p) continue;
    dfs(v, u);
    sz[u] += sz[v];
  }
}

int findRt(int u, int p, int tot) {
  for (int e = head[u]; e; e = nxt[e]) {
    int v = to[e];
    if (!cut[v] && v != p && sz[v] * 2 > tot) return findRt(v, u, tot);
  }
  return u;
}

void fillDis(int u, int p, int c, int k, int d) {
  anc[k][u] = c;
  dis[k][u] = d;
  for (int e = head[u]; e; e = nxt[e]) {
    int v = to[e];
    if (!cut[v] && v != p) fillDis(v, u, c, k, d + 1);
  }
}

void build(int u, int k) {
  dfs(u, 0);
  int c = findRt(u, 0, sz[u]);
  fillDis(c, 0, c, k, 0);
  cut[c] = true;
  for (int e = head[c]; e; e = nxt[e]) {
    int v = to[e];
    if (!cut[v]) build(v, k + 1);
  }
}

void update(int x) {
  for (int k = 0; k < LOG && anc[k][x]; ++k) {
    int c = anc[k][x];
    best[c] = min(best[c], dis[k][x]);
  }
}

int query(int x) {
  int ans = INF;
  for (int k = 0; k < LOG && anc[k][x]; ++k) {
    int c = anc[k][x];
    ans = min(ans, best[c] + dis[k][x]);
  }
  return ans == INF ? -1 : ans;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);

  cin >> n >> q;
  for (int i = 1; i < n; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  fill(best, best + n + 1, INF);
  build(1, 0);
  while (q--) {
    char op;
    int x;
    cin >> op >> x;
    if (op == 'M') update(x);
    else if (op == 'Q') cout << query(x) << '\n';
  }
  return 0;
}
