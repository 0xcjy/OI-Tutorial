#include<bits/stdc++.h>
using namespace std;
using ll = long long;

ll gcd(ll a, ll b) {
  if (a < 0) a = -a;
  if (b < 0) b = -b;
  while (b != 0) {
    ll r = a % b;
    a = b;
    b = r;
  }
  return a;
}

int main() {
  ll a, b;
  cin >> a >> b;
  cout << gcd(a, b) << '\n';
  return 0;
}
