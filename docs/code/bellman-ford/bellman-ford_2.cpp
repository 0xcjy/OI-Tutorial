#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 2005, M = 10005;
constexpr ll INF = 1LL << 60;
int n, m, s, head[N], to[M], w[M], nxt[M], q[N];
bool in[N];
ll dis[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m >> s;
  for (int i = 1; i <= m; ++i) {
    int u;
    cin >> u >> to[i] >> w[i];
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
          cout << "NEGATIVE CYCLE\n";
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
    if (i > 1) cout << ' ';
    if (dis[i] == INF) {
      cout << "INF";
    } else {
      cout << dis[i];
    }
  }
  cout << '\n';
  return 0;
}
