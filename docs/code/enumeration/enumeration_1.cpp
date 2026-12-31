#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 2005;
int a[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  ll x;
  cin >> n >> x;
  for (int i = 1; i <= n; ++i) cin >> a[i];
  ll ans = 0;
  for (int i = 1; i <= n; ++i) {
    for (int j = i + 1; j <= n; ++j) {
      if (1LL * a[i] + a[j] == x) ++ans;
    }
  }
  cout << ans << '\n';
}
