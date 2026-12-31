#include<bits/stdc++.h>
using namespace std;

constexpr int N = 1000005, M = 2005;
int n, m, a[N], cnt[M];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m;
  for (int i = 1; i <= n; ++i) cin >> a[i];
  int l = 1, k = 0, x = 1, y = n;
  for (int r = 1; r <= n; ++r) {
    if (++cnt[a[r]] == 1) ++k;
    while (k == m) {
      if (r - l < y - x) {
        x = l;
        y = r;
      }
      if (--cnt[a[l]] == 0) --k;
      ++l;
    }
  }
  cout << x << ' ' << y << '\n';
  return 0;
}
