#include<bits/stdc++.h>
using namespace std;
using ll = long long;

ll egcd(ll a, ll b, ll &x, ll &y) {
  if (b == 0) {
    x = a < 0 ? -1 : (a > 0 ? 1 : 0);
    y = 0;
    return a < 0 ? -a : a;
  }
  ll x1, y1;
  ll g = egcd(b, a % b, x1, y1);
  x = y1;
  y = x1 - (a / b) * y1;
  return g;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  ll a, b, c;
  cin >> a >> b >> c;
  ll x, y;
  ll g = egcd(a, b, x, y);
  cout << g << ' ' << x << ' ' << y << '\n';
  if (g == 0) {
    if (c == 0) cout << "YES 0 0\n";
    else cout << "NO\n";
  } else if (c % g != 0) {
    cout << "NO\n";
  } else {
    ll k = c / g;
    cout << "YES " << x * k << ' ' << y * k << '\n';
  }
}
