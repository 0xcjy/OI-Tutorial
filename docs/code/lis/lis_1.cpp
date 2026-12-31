#include<bits/stdc++.h>
using namespace std;

constexpr int N = 200005;
int n, mode, len, t[N], p[N], pre[N], ans[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> mode;
  for (int i = 1; i <= n; ++i) {
    int x;
    cin >> x;
    int *q;
    if (mode == 0) {
      q = lower_bound(t + 1, t + len + 1, x);
    } else {
      q = upper_bound(t + 1, t + len + 1, x);
    }
    int k = q - t;
    pre[i] = p[k - 1];
    t[k] = x;
    p[k] = i;
    if (k > len) len = k;
  }
  for (int k = len, i = p[len]; k >= 1; --k) {
    ans[k] = i;
    i = pre[i];
  }
  cout << len << '\n';
  for (int k = 1; k <= len; ++k) {
    if (k > 1) cout << ' ';
    cout << ans[k];
  }
  cout << '\n';
  return 0;
}
