#include <algorithm>
#include <iostream>

constexpr int N = 100005, M = 200005;
int n, m, head[N], to[2 * M], nxt[2 * M];
int dfn[N], low[N], tim, in[N], cur[N], child[N];
bool cut[N], bridge[M];

void add(int u, int v, int e) {
  to[e] = v;
  nxt[e] = head[u];
  head[u] = e;
}

void enter(int u, int e) {
  in[u] = e;
  cur[u] = head[u];
  dfn[u] = low[u] = ++tim;
}

void dfs(int root) {
  enter(root, 0);
  int u = root;
  while (true) {
    if (cur[u]) {
      int e = cur[u], v = to[e];
      cur[u] = nxt[e];
      if (e == (in[u] ^ 1)) continue;
      if (!dfn[v]) {
        ++child[u];
        enter(v, e);
        u = v;
      } else {
        low[u] = std::min(low[u], dfn[v]);
      }
    } else {
      if (u == root) {
        cut[u] = child[u] >= 2;
        break;
      }
      // u 的子树已处理完，沿来边退回父结点。
      int e = in[u], p = to[e ^ 1];
      low[p] = std::min(low[p], low[u]);
      if (p != root && low[u] >= dfn[p]) cut[p] = true;
      if (low[u] > dfn[p]) bridge[e / 2] = true;
      u = p;
    }
  }
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m;
  for (int i = 1; i <= m; ++i) {
    int u, v;
    std::cin >> u >> v;
    add(u, v, 2 * i);
    add(v, u, 2 * i + 1);
  }
  for (int i = 1; i <= n; ++i) {
    if (!dfn[i]) dfs(i);
  }
  std::cout << std::count(cut + 1, cut + n + 1, true);
  for (int i = 1; i <= n; ++i) {
    if (cut[i]) std::cout << ' ' << i;
  }
  std::cout << '\n' << std::count(bridge + 1, bridge + m + 1, true);
  for (int i = 1; i <= m; ++i) {
    if (bridge[i]) std::cout << ' ' << i;
  }
  std::cout << '\n';
  return 0;
}
