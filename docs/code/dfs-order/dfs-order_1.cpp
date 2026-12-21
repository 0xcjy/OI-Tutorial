#include <iostream>

constexpr int N = 200005;
int n, q, fa[N], head[N], nxt[N], st[N], l[N], r[N];
long long a[N], s[N];

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> q;
  for (int i = 1; i <= n; ++i) std::cin >> a[i];
  for (int v = 2; v <= n; ++v) std::cin >> fa[v];
  for (int v = n; v >= 2; --v) {
    nxt[v] = head[fa[v]];
    head[fa[v]] = v;
  }
  int top = 1, t = 1;
  st[1] = 1;
  l[1] = 1;
  s[1] = a[1];
  while (top) {
    int u = st[top], v = head[u];
    if (v) {
      head[u] = nxt[v];  // 返回时从下一个孩子继续
      st[++top] = v;
      l[v] = ++t;
      s[t] = s[t - 1] + a[v];
    } else {
      r[u] = t;
      --top;
    }
  }
  while (q--) {
    int u;
    std::cin >> u;
    std::cout << s[r[u]] - s[l[u] - 1] << '\n';
  }
  return 0;
}
