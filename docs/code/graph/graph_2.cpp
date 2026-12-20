#include <algorithm>
#include <iostream>

constexpr int N = 100005, M = 1000005;
struct Edge {
  int u, v;
};
Edge e[M];
int head[N], to[M], nxt[M], cnt;
int it[N], q[N], ans[N];
bool vis[N];

void add(int u, int v) {
  ++cnt;
  to[cnt] = v;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

int dfs(int s) {
  int top = 0, k = 0;
  vis[s] = true;
  ans[k++] = s;
  it[s] = head[s];
  q[top++] = s;
  while (top > 0) {
    int u = q[top - 1], i = it[u];
    if (i == 0) {
      --top;
      continue;
    }
    it[u] = nxt[i];
    int v = to[i];
    if (vis[v]) continue;
    vis[v] = true;
    ans[k++] = v;
    it[v] = head[v];
    q[top++] = v;
  }
  return k;
}

int bfs(int s) {
  int l = 0, r = 0;
  vis[s] = true;
  q[r++] = s;
  while (l < r) {
    int u = q[l++];
    for (int i = head[u]; i != 0; i = nxt[i]) {
      int v = to[i];
      if (vis[v]) continue;
      vis[v] = true;
      q[r++] = v;
    }
  }
  return r;
}

void print(const int a[], int n) {
  for (int i = 0; i < n; ++i) {
    std::cout << a[i] << (i + 1 == n ? '\n' : ' ');
  }
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, m;
  std::cin >> n >> m;
  for (int i = 0; i < m; ++i) std::cin >> e[i].u >> e[i].v;
  std::sort(e, e + m, [](const Edge &a, const Edge &b) {
    if (a.u != b.u) return a.u < b.u;
    return a.v > b.v;
  });
  for (int i = 0; i < m; ++i) add(e[i].u, e[i].v);
  int k = dfs(1);
  print(ans, k);
  std::fill(vis + 1, vis + n + 1, false);
  k = bfs(1);
  print(q, k);
  return 0;
}
