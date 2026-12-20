#include <iostream>

constexpr int N = 200005, M = 300005;
int n, m, s, tot, head[N], to[M], nxt[M];
int fa[N], in[N], out[N], cnt;
bool vis[N];

struct Frame {
  int u, e;
};
Frame st[N];
int top;

void add(int u, int v) {
  ++tot;
  to[tot] = v;
  nxt[tot] = head[u];
  head[u] = tot;
}

void enter(int u) {
  vis[u] = true;
  in[++cnt] = u;
  st[++top] = Frame{u, head[u]};
}

void dfs(int s) {
  int k = 0;
  enter(s);
  while (top > 0) {
    int u = st[top].u, e = st[top].e;
    if (e == 0) {
      out[++k] = u;
      --top;
      continue;
    }
    st[top].e = nxt[e];
    int v = to[e];
    if (!vis[v]) {
      fa[v] = u;
      enter(v);
    }
  }
}

void print(const int a[], int k) {
  for (int i = 1; i <= k; ++i) {
    std::cout << a[i] << (i == k ? '\n' : ' ');
  }
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::cin >> n >> m >> s;
  for (int i = 1; i <= m; ++i) {
    int u, v;
    std::cin >> u >> v;
    add(u, v);
  }
  dfs(s);
  print(in, cnt);
  print(out, cnt);
  print(fa, n);
  return 0;
}
