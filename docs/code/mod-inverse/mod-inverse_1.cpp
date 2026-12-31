#include<bits/stdc++.h>
using namespace std;
using ll = long long;

ll norm(ll a, ll m) {
  return (a % m + m) % m;
}

ll egcd(ll a, ll b, ll &x, ll &y) {
  if (b == 0) {
    x = 1;
    y = 0;
    return a;
  }
  ll x1, y1;
  ll g = egcd(b, a % b, x1, y1);
  x = y1;
  y = x1 - (a / b) * y1;
  return g;
}

ll power(ll a, ll b, ll m) {
  ll ans = 1 % m;
  while (b > 0) {
    if (b & 1) ans = ans * a % m;
    a = a * a % m;
    b >>= 1;
  }
  return ans;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  ll m, a, n, k, p;
  cin >> m >> a >> n >> k >> p;
  a = norm(a, m);
  ll x, y;
  ll g = egcd(a, m, x, y);
  cout << a << ' ';
  if (g != 1) cout << "NO\n";
  else cout << norm(x, m) << '\n';
  ll fact = 1;
  for (ll i = 1; i <= n; ++i) fact = fact * i % p;
  ll fk = 1, fnk = 1;
  for (ll i = 1; i <= k; ++i) fk = fk * i % p;
  for (ll i = 1; i <= n - k; ++i) fnk = fnk * i % p;
  ll den = fk * fnk % p;
  cout << fact * power(den, p - 2, p) % p << '\n';
}
