#include<bits/stdc++.h>
using namespace std;

constexpr int N = 105;
int n, a[N], l[N], r[N], ans;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n;
  for (int i = 1; i <= n; ++i) cin >> a[i];
  for (int i = 1; i <= n; ++i) {
    l[i] = 1;
    for (int j = 1; j < i; ++j) {
      if (a[j] < a[i]) l[i] = max(l[i], l[j] + 1);
    }
  }
  for (int i = n; i >= 1; --i) {
    r[i] = 1;
    for (int j = i + 1; j <= n; ++j) {
      if (a[j] < a[i]) r[i] = max(r[i], r[j] + 1);
    }
    ans = max(ans, l[i] + r[i] - 1);
  }
  cout << n - ans << '\n';
  return 0;
}
