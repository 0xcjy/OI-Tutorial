#include<bits/stdc++.h>
using namespace std;

constexpr int N = 200005, M = 300005;
int n, m, s, tot, head[N], to[M], nxt[M];
int fa[N], in[N], out[N], cnt, k;
bool vis[N];

void add(int u, int v) {
  ++tot;
  to[tot] = v;
  nxt[tot] = head[u];
  head[u] = tot;
}

void dfs(int u) {
  vis[u] = true;
  in[++cnt] = u;
  for (int e = head[u]; e != 0; e = nxt[e]) {
    int v = to[e];
    if (vis[v]) continue;
    fa[v] = u;
    dfs(v);
  }
  out[++k] = u;
}

void print(const int a[], int k) {
  for (int i = 1; i <= k; ++i) {
    cout << a[i] << (i == k ? '\n' : ' ');
  }
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m >> s;
  for (int i = 1; i <= m; ++i) {
    int u, v;
    cin >> u >> v;
    add(u, v);
  }
  dfs(s);
  print(in, cnt);
  print(out, k);
  print(fa, n);
  return 0;
}
