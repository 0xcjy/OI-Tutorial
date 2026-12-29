#include <algorithm>
#include <iostream>
#include <queue>

constexpr int MAXN = 200005;
constexpr int LOG = 60;

int n, q;
int to[MAXN], indeg[MAXN], depth[MAXN];
int cycle_id[MAXN], cycle_pos[MAXN], cycle_len[MAXN];
int up[LOG][MAXN];

int jump(int x, unsigned long long k) {
  for (int j = 0; j < LOG; ++j) {
    if ((k >> j) & 1ULL) x = up[j][x];
  }
  return x;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);

  std::cin >> n;
  for (int i = 1; i <= n; ++i) {
    std::cin >> to[i];
    ++indeg[to[i]];
  }

  std::queue<int> que;
  for (int i = 1; i <= n; ++i) {
    if (indeg[i] == 0) que.push(i);
  }
  int peeled[MAXN], peeled_cnt = 0;
  while (!que.empty()) {
    int u = que.front();
    que.pop();
    peeled[peeled_cnt++] = u;
    int v = to[u];
    if (--indeg[v] == 0) que.push(v);
  }

  int components = 0;
  for (int i = 1; i <= n; ++i) {
    if (indeg[i] != 0 && cycle_id[i] == 0) {
      ++components;
      int u = i, length = 0;
      do {
        cycle_id[u] = components;
        cycle_pos[u] = length++;
        depth[u] = 0;
        u = to[u];
      } while (u != i);
      cycle_len[components] = length;
    }
  }
  for (int i = peeled_cnt - 1; i >= 0; --i) {
    int u = peeled[i];
    depth[u] = depth[to[u]] + 1;
    cycle_id[u] = cycle_id[to[u]];
  }

  for (int i = 1; i <= n; ++i) up[0][i] = to[i];
  for (int j = 1; j < LOG; ++j) {
    for (int i = 1; i <= n; ++i) {
      up[j][i] = up[j - 1][up[j - 1][i]];
    }
  }

  std::cin >> q;
  while (q--) {
    char op;
    std::cin >> op;
    if (op == 'J') {
      int x;
      unsigned long long k;
      std::cin >> x >> k;
      std::cout << jump(x, k) << '\n';
      continue;
    }

    int x, y;
    std::cin >> x >> y;
    if (cycle_id[x] != cycle_id[y]) {
      std::cout << -1 << '\n';
    } else if (depth[x] >= depth[y] && jump(x, depth[x] - depth[y]) == y) {
      std::cout << depth[x] - depth[y] << '\n';
    } else if (depth[y] > 0) {
      std::cout << -1 << '\n';
    } else {
      int distance = cycle_pos[y] - cycle_pos[x];
      if (distance < 0) distance += cycle_len[cycle_id[x]];
      std::cout << depth[x] + distance << '\n';
    }
  }
  return 0;
}
