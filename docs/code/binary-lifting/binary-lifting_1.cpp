#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005, K = 60;
int n, q, to[K][N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> q;
  for (int u = 1; u <= n; ++u) cin >> to[0][u];
  for (int j = 1; j < K; ++j) {
    for (int u = 1; u <= n; ++u) {
      to[j][u] = to[j - 1][to[j - 1][u]];
    }
  }
  while (q--) {
    int u;
    ll k;
    cin >> u >> k;
    for (int j = 0; j < K; ++j) {
      if ((k >> j) & 1LL) u = to[j][u];
    }
    cout << u << '\n';
  }
  return 0;
}
