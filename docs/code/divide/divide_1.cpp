#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr long N = 200005;
ll a[N];

struct Info {
  ll sum, pre, suf, best;
};

Info solve(long l, long r) {
  if (l == r) return Info{a[l], a[l], a[l], a[l]};
  long mid = l + (r - l) / 2;
  Info x = solve(l, mid), y = solve(mid + 1, r);
  return Info{x.sum + y.sum, max(x.pre, x.sum + y.pre),
              max(y.suf, x.suf + y.sum),
              max({x.best, y.best, x.suf + y.pre})};
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  long n;
  cin >> n;
  for (long i = 0; i < n; ++i) cin >> a[i];
  cout << solve(0, n - 1).best << '\n';
}
