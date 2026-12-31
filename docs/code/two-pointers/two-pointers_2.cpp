#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005;
int n, c, a[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> c;
  for (int i = 1; i <= n; ++i) cin >> a[i];
  sort(a + 1, a + n + 1);
  int l = 1, r = 1;
  ll ans = 0;
  for (int i = 1; i <= n; ++i) {
    int x = a[i] + c;
    while (l <= n && a[l] < x) ++l;
    while (r <= n && a[r] <= x) ++r;
    ans += r - l;
  }
  cout << ans << '\n';
  return 0;
}
