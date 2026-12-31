#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005;
constexpr ll NEG = -1000000000000000000LL;
int n, w[N], b[N];
ll f[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n;
  for (int i = 1; i <= n; ++i) cin >> w[i];
  for (int i = 1; i <= n; ++i) cin >> b[i];
  f[0] = 0;
  for (int i = 1; i <= n; ++i) {
    f[i] = NEG;
    if (b[i] == 1) continue;
    ll best = f[i - 1];
    if (i >= 2) best = max(best, f[i - 2]);
    if (best != NEG) f[i] = best + w[i];
  }
  if (f[n] == NEG) {
    cout << "IMPOSSIBLE\n";
  } else {
    cout << f[n] << '\n';
  }
  return 0;
}
