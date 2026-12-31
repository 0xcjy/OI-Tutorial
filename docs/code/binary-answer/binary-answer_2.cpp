#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 1000005;
int n, m, a[N];

bool check(int h) {
  ll s = 0;
  for (int i = 1; i <= n; ++i) {
    if (a[i] > h) s += a[i] - h;
  }
  return s >= m;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> m;
  int l = 0, r = 0;
  for (int i = 1; i <= n; ++i) {
    cin >> a[i];
    r = max(r, a[i]);
  }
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
