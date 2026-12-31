#include<bits/stdc++.h>
using namespace std;
using ll = long long;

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

ll norm(ll x, ll m) {
  return (x % m + m) % m;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int k;
  cin >> k;
  ll x = 0, m = 1;
  for (int i = 0; i < k; ++i) {
    ll r, n;
    cin >> r >> n;
    r = norm(r, n);
    ll u, v;
    ll g = egcd(m, n, u, v);
    ll d = r - x;
    if (d % g != 0) {
      cout << "NO\n";
      return 0;
    }
    ll q = n / g;
    ll t = norm(d / g, q) * norm(u, q) % q;
    x += m * t;
    m *= q;
  }
  cout << x << ' ' << m << '\n';
}
