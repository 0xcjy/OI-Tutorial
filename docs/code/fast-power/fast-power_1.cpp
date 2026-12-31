#include<bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
  ll a, b, m;
  cin >> a >> b >> m;
  a = (a % m + m) % m;
  ll ans = 1 % m;
  while (b > 0) {
    if (b % 2 == 1) ans = ans * a % m;
    b /= 2;
    if (b > 0) a = a * a % m;
  }
  cout << ans << '\n';
  return 0;
}
