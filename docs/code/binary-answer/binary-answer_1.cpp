#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 100005;
int n, a[N];
ll k;

bool check(int x) {
  ll cnt = 0;
  for (int i = 1; i <= n; ++i) cnt += a[i] / x;
  return cnt >= k;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> k;
  int u = 0;
  for (int i = 1; i <= n; ++i) {
    cin >> a[i];
    u = max(u, a[i]);
  }
  int l = 0, r = u + 1;  // 0 是哨兵，不传给 check。
  while (r - l > 1) {
    int mid = l + (r - l) / 2;
    if (check(mid)) {
      l = mid;
    } else {
      r = mid;
    }
  }
  cout << l << '\n';
  return 0;
}
