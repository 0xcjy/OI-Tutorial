#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 20, K = 101;
int k, a[N];
ll f[N][11][K];
bool vis[N][11][K];

ll dfs(int i, int p, int s, bool tight) {
  if (i == 0) return s == 0;
  if (!tight && vis[i][p][s]) return f[i][p][s];
  int hi = tight ? a[i] : 9;
  ll res = 0;
  for (int d = 0; d <= hi; ++d) {
    if (d == p) continue;
    int t = (p == 10 && d == 0) ? 10 : d;
    res += dfs(i - 1, t, (s + d) % k, tight && d == a[i]);
  }
  if (!tight) {
    vis[i][p][s] = true;
    f[i][p][s] = res;
  }
  return res;
}

ll count(ll x) {
  if (x < 0) return 0;
  int len = 0;
  do {
    a[++len] = x % 10;
    x /= 10;
  } while (x > 0);
  return dfs(len, 10, 0, true);
}

int main() {
  ll l, r;
  cin >> l >> r >> k;
  ll right = count(r);
  ll left = count(l - 1);
  cout << right - left << '\n';
  return 0;
}
