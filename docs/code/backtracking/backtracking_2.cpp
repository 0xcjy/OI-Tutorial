#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 14;
int n, a[N];
ll ans;
bool col[N], sum[2 * N], dif[2 * N];

void dfs(int r) {
  if (r > n) {
    ++ans;
    if (ans <= 3) {
      for (int i = 1; i <= n; ++i) {
        if (i > 1) cout << ' ';
        cout << a[i];
      }
      cout << '\n';
    }
    return;
  }
  for (int c = 1; c <= n; ++c) {
    int s = r + c, d = r - c + n;
    if (col[c] || sum[s] || dif[d]) continue;
    a[r] = c;
    col[c] = sum[s] = dif[d] = true;
    dfs(r + 1);
    col[c] = sum[s] = dif[d] = false;
  }
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n;
  dfs(1);
  cout << ans << '\n';
  return 0;
}
