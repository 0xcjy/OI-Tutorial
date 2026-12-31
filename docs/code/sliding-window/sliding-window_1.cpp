#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 100005;
int n, a[N];
ll t;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> t;
  for (int i = 1; i <= n; ++i) cin >> a[i];
  int l = 1, ans = n + 1;
  ll s = 0;
  for (int r = 1; r <= n; ++r) {
    s += a[r];
    while (s >= t) {
      ans = min(ans, r - l + 1);
      s -= a[l];
      ++l;
    }
  }
  cout << (ans == n + 1 ? -1 : ans) << '\n';
  return 0;
}
