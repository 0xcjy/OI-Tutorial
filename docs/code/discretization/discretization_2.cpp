#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr long N = 20005;
ll x[N], y[N], b[2 * N];
long d[2 * N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  long n;
  cin >> n;
  for (long i = 0; i < n; ++i) {
    cin >> x[i] >> y[i];
    b[2 * i] = x[i];
    b[2 * i + 1] = y[i];
  }
  sort(b, b + 2 * n);
  long m = unique(b, b + 2 * n) - b;
  for (long i = 0; i < n; ++i) {
    long l = lower_bound(b, b + m, x[i]) - b;
    long r = lower_bound(b, b + m, y[i]) - b;
    ++d[l];
    --d[r];
  }
  long cnt = 0;
  ll ans = 0;
  for (long i = 0; i + 1 < m; ++i) {
    cnt += d[i];
    if (cnt > 0) ans += b[i + 1] - b[i];
  }
  cout << ans << '\n';
}
