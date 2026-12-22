#include <iostream>

constexpr int N = 2005, M = 10005;
constexpr long long INF = 1LL << 60;
int n, m, s, head[N], to[M], w[M], nxt[M], q[N];
bool in[N];
long long dis[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m >> s;
  for (int i = 1; i <= m; ++i) {
    int u;
    std::cin >> u >> to[i] >> w[i];
    nxt[i] = head[u];
    head[u] = i;
  }
  for (int i = 1; i <= n; ++i) dis[i] = INF;
  dis[s] = 0;
  int l = 0, r = 1;
  q[0] = s;
  in[s] = true;
  for (int k = 1; l < r; ++k) {
    int end = r;  // 本批只弹出开始时已有的元素
    while (l < end) {
      int u = q[l % N];
      ++l;
      in[u] = false;
      for (int i = head[u]; i; i = nxt[i]) {
        int v = to[i];
        if (dis[v] <= dis[u] + w[i]) continue;
        if (k == n) {
          std::cout << "NEGATIVE CYCLE\n";
          return 0;
        }
        dis[v] = dis[u] + w[i];
        if (in[v]) continue;
        q[r % N] = v;
        ++r;
        in[v] = true;
      }
    }
  }
  for (int i = 1; i <= n; ++i) {
    if (i > 1) std::cout << ' ';
    if (dis[i] == INF) {
      std::cout << "INF";
    } else {
      std::cout << dis[i];
    }
  }
  std::cout << '\n';
  return 0;
}
