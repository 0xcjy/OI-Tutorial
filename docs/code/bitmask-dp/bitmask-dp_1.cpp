#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 20;
unsigned pre[N];
ll dp[1u << N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, m;
  cin >> n >> m;
  for (int j = 0; j < m; ++j) {
    int a, b;
    cin >> a >> b;
    pre[b] |= 1u << a;
  }
  unsigned lim = 1u << n;
  dp[0] = 1;
  for (unsigned mask = 0; mask < lim; ++mask) {
    if (dp[mask] == 0) continue;
    for (int i = 0; i < n; ++i) {
      unsigned bit = 1u << i;
      if ((mask & bit) != 0) continue;
      if ((mask & pre[i]) != pre[i]) continue;
      dp[mask | bit] += dp[mask];
    }
  }
  cout << dp[lim - 1] << '\n';
  return 0;
}
