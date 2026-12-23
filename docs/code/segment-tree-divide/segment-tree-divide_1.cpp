#include <iostream>
#include <map>
#include <utility>
#include <vector>

constexpr int N = 100005, Q = 100005;
int n, q, u[Q], v[Q], last[Q], fa[N], sz[N], top;
char op[Q];
std::map<std::pair<int, int>, int> st;
std::vector<int> seg[4 * Q];
struct Change {
  int x, y, old;
};
Change stk[N];

int find(int x) {
  while (fa[x] != x) x = fa[x];
  return x;
}

void merge(int x, int y) {
  x = find(x);
  y = find(y);
  if (x == y) return;
  if (sz[x] < sz[y]) std::swap(x, y);
  stk[++top] = Change{x, y, sz[x]};
  fa[y] = x;
  sz[x] += sz[y];
}

void rollback(int s) {
  while (top > s) {
    Change c = stk[top--];
    fa[c.y] = c.y;
    sz[c.x] = c.old;
  }
}

void add(int p, int l, int r, int a, int b) {
  if (a <= l && r <= b) {
    seg[p].push_back(a);  // 加边时刻也是这次加边的编号
    return;
  }
  int mid = (l + r) / 2;
  if (a <= mid) add(p * 2, l, mid, a, b);
  if (mid < b) add(p * 2 + 1, mid + 1, r, a, b);
}

void dfs(int p, int l, int r) {
  int s = top;
  for (int i : seg[p]) merge(u[i], v[i]);
  if (l == r) {
    if (op[l] == '?') {
      std::cout << (find(u[l]) == find(v[l]) ? "Yes" : "No") << '\n';
    }
  } else {
    int mid = (l + r) / 2;
    dfs(p * 2, l, mid);
    dfs(p * 2 + 1, mid + 1, r);
  }
  rollback(s);
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q;
  for (int i = 1; i <= n; ++i) {
    fa[i] = i;
    sz[i] = 1;
  }
  for (int t = 1; t <= q; ++t) {
    std::cin >> op[t] >> u[t] >> v[t];
    if (u[t] > v[t]) std::swap(u[t], v[t]);
    auto e = std::make_pair(u[t], v[t]);
    if (op[t] == '+') {
      st[e] = t;
      last[t] = q;
    } else if (op[t] == '-') {
      last[st.at(e)] = t - 1;
      st.erase(e);
    }
  }
  for (int t = 1; t <= q; ++t) {
    if (op[t] == '+') add(1, 1, q, t, last[t]);
  }
  dfs(1, 1, q);
  return 0;
}
