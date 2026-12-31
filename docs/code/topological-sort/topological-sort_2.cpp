#include<bits/stdc++.h>
using namespace std;

constexpr int N = 10005;
int f[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, ans = 0;
  cin >> n;
  for (int i = 1; i <= n; ++i) {
    int u, len, v, pre = 0;
    cin >> u >> len;
    while (cin >> v && v != 0) {
      pre = max(pre, f[v]);
    }
    f[u] = pre + len;
    ans = max(ans, f[u]);
  }
  cout << ans << '\n';
  return 0;
}
