#include<bits/stdc++.h>
using namespace std;
using ull = unsigned long long;

constexpr int N = 200005;
constexpr int LOG = 60;

int n, q;
int to[N], deg[N], dep[N];
int id[N], pos[N], len[N];
int up[LOG][N], que[N];

int jump(int x, ull k) {
  for (int j = 0; j < LOG; ++j) {
    if ((k >> j) & 1ULL) x = up[j][x];
  }
  return x;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n;
  for (int i = 1; i <= n; ++i) {
    cin >> to[i];
    ++deg[to[i]];
  }
  int tot = 0;
  for (int i = 1; i <= n; ++i) {
    if (deg[i] == 0) que[tot++] = i;
  }
  for (int i = 0; i < tot; ++i) {
    int u = que[i];
    int v = to[u];
    if (--deg[v] == 0) que[tot++] = v;
  }
  int cnt = 0;
  for (int i = 1; i <= n; ++i) {
    if (deg[i] != 0 && id[i] == 0) {
      ++cnt;
      int u = i, sz = 0;
      do {
        id[u] = cnt;
        pos[u] = sz++;
        dep[u] = 0;
        u = to[u];
      } while (u != i);
      len[cnt] = sz;
    }
  }
  for (int i = tot - 1; i >= 0; --i) {
    int u = que[i];
    dep[u] = dep[to[u]] + 1;
    id[u] = id[to[u]];
  }
  for (int i = 1; i <= n; ++i) up[0][i] = to[i];
  for (int j = 1; j < LOG; ++j) {
    for (int i = 1; i <= n; ++i) {
      up[j][i] = up[j - 1][up[j - 1][i]];
    }
  }
  cin >> q;
  while (q--) {
    char op;
    cin >> op;
    if (op == 'J') {
      int x;
      ull k;
      cin >> x >> k;
      cout << jump(x, k) << '\n';
      continue;
    }
    int x, y;
    cin >> x >> y;
    if (id[x] != id[y]) {
      cout << -1 << '\n';
    } else if (dep[y] > 0) {
      int d = dep[x] - dep[y];
      cout << (d >= 0 && jump(x, d) == y ? d : -1) << '\n';
    } else {
      int rt = jump(x, dep[x]);
      int dis = pos[y] - pos[rt];
      if (dis < 0) dis += len[id[x]];
      cout << dep[x] + dis << '\n';
    }
  }
  return 0;
}
