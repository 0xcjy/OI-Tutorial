#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005;
int n, a[N];
ll x;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> x;
  for (int i = 1; i <= n; ++i) cin >> a[i];
  sort(a + 1, a + n + 1);
  int l = 1, r = n;
  while (l < r) {
    ll sum = 1LL * a[l] + a[r];
    if (sum < x) {
      ++l;
    } else if (sum > x) {
      --r;
    } else {
      cout << "Yes\n";
      return 0;
    }
  }
  cout << "No\n";
  return 0;
}
