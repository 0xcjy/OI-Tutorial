#include <iostream>

constexpr int N = 100005;
int pre[N], nxt[N];
bool live[N];

void add(int u, int x) {
  int v = nxt[u];
  pre[x] = u;
  nxt[x] = v;
  nxt[u] = x;
  pre[v] = x;
  live[x] = true;
}

void del(int x) {
  if (!live[x]) return;
  nxt[pre[x]] = nxt[x];
  pre[nxt[x]] = pre[x];
  live[x] = false;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n, m;
  std::cin >> n;
  add(0, 1);
  for (int i = 2; i <= n; ++i) {
    int k, p;
    std::cin >> k >> p;
    add(p == 0 ? pre[k] : k, i);
  }
  std::cin >> m;
  while (m--) {
    int x;
    std::cin >> x;
    del(x);
  }
  for (int x = nxt[0]; x != 0; x = nxt[x]) {
    if (x != nxt[0]) std::cout << ' ';
    std::cout << x;
  }
  std::cout << '\n';
}
