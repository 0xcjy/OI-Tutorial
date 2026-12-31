#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 100005;
int a[N];

ll sum(int l, int r) {
  if (l > r) return 0;
  if (l == r) return a[l];
  int mid = l + (r - l) / 2;
  ll left = sum(l, mid);
  ll right = sum(mid + 1, r);
  return left + right;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  for (int i = 1; i <= n; ++i) cin >> a[i];
  cout << sum(1, n) << '\n';
}
