#include <algorithm>
#include <iostream>
#include <vector>

constexpr int N = 200005;
constexpr int LOG = 19;
int n, q, ec, timer;
int head[N], to[2 * N], nxt[2 * N];
int dep[N], tin[N], tout[N], up[LOG][N];

void add(int u, int v) {
  to[++ec] = v;
  nxt[ec] = head[u];
  head[u] = ec;
}

bool anc(int u, int v) {
  return tin[u] <= tin[v] && tout[v] <= tout[u];
}

int lca(int u, int v) {
  if (anc(u, v)) return u;
  if (anc(v, u)) return v;
  for (int j = LOG - 1; j >= 0; --j) {
    if (!anc(up[j][u], v)) u = up[j][u];
  }
  return up[0][u];
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q;
  for (int i = 1; i < n; ++i) {
    int u, v;
    std::cin >> u >> v;
    add(u, v);
    add(v, u);
  }
  std::vector<int> order;
  std::vector<int> st{1};
  up[0][1] = 1;
  while (!st.empty()) {
    int u = st.back();
    st.pop_back();
    tin[u] = ++timer;
    order.push_back(u);
    for (int e = head[u]; e; e = nxt[e]) {
      int v = to[e];
      if (v == up[0][u]) continue;
      up[0][v] = u;
      dep[v] = dep[u] + 1;
      st.push_back(v);
    }
  }
  for (int u = 1; u <= n; ++u) tout[u] = tin[u];
  for (int i = n - 1; i > 0; --i) {
    int u = order[i];
    tout[up[0][u]] = std::max(tout[up[0][u]], tout[u]);
  }
  for (int j = 1; j < LOG; ++j) {
    for (int u = 1; u <= n; ++u) up[j][u] = up[j - 1][up[j - 1][u]];
  }
  while (q--) {
    int k;
    std::cin >> k;
    std::vector<int> a(k);
    for (int &x : a) std::cin >> x;
    std::sort(a.begin(), a.end(), [](int x, int y) { return tin[x] < tin[y]; });
    std::vector<int> all = a;
    for (int i = 1; i < k; ++i) all.push_back(lca(a[i - 1], a[i]));
    std::sort(all.begin(), all.end(), [](int x, int y) { return tin[x] < tin[y]; });
    all.erase(std::unique(all.begin(), all.end()), all.end());
    std::vector<int> st;
    long long sum = 0;
    for (int x : all) {
      while (!st.empty() && !anc(st.back(), x)) st.pop_back();
      if (!st.empty()) sum += dep[x] - dep[st.back()];
      st.push_back(x);
    }
    std::cout << sum << '\n';
  }
}
