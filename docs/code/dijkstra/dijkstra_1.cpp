#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200001, M = 300001;
constexpr ll INF = 1LL << 60;
int n, m, s, cnt;
int head[N], to[M], nxt[M], w[M];
ll dis[N];
using Sta = pair<ll, int>;

void add(int u, int v, int c) {
  ++cnt;
  to[cnt] = v;
  w[cnt] = c;
  nxt[cnt] = head[u];
  head[u] = cnt;
}

void dijkstra() {
  fill(dis + 1, dis + n + 1, INF);
  priority_queue<Sta, vector<Sta>, greater<Sta>> q;
  dis[s] = 0;
  q.push(Sta{0, s});
  while (!q.empty()) {
    const Sta cur = q.top();
    q.pop();
    const ll du = cur.first;
    const int u = cur.second;
    if (du != dis[u]) continue;
    for (int i = head[u]; i != 0; i = nxt[i]) {
      const int v = to[i];
      const ll nd = du + w[i];
      if (nd < dis[v]) {
        dis[v] = nd;
        q.push(Sta{nd, v});
      }
    }
  }
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m >> s;
  for (int i = 0; i < m; ++i) {
    int u, v, c;
    cin >> u >> v >> c;
    add(u, v, c);
  }
  dijkstra();
  for (int i = 1; i <= n; ++i) {
    if (i > 1) cout << ' ';
    cout << (dis[i] == INF ? -1 : dis[i]);
  }
  cout << '\n';
}
