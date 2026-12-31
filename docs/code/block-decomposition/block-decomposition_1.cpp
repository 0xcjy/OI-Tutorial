#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 100005, K = 325;
int n, q, b;
ll a[N], sum[K], tag[K];

void add(int l, int r, ll x) {
  while (l <= r) {
    int k = (l - 1) / b, end = min(n, (k + 1) * b);
    if (l == k * b + 1 && end <= r) {
      tag[k] += x;
      sum[k] += x * (end - l + 1);
      l = end + 1;
    } else {
      a[l] += x;
      sum[k] += x;
      ++l;
    }
  }
}

ll query(int l, int r) {
  ll ans = 0;
  while (l <= r) {
    int k = (l - 1) / b, end = min(n, (k + 1) * b);
    if (l == k * b + 1 && end <= r) {
      ans += sum[k];
      l = end + 1;
    } else {
      ans += a[l] + tag[k];
      ++l;
    }
  }
  return ans;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> q;
  b = static_cast<int>(sqrt(n));
  for (int i = 1; i <= n; ++i) {
    cin >> a[i];
    sum[(i - 1) / b] += a[i];
  }
  while (q--) {
    int op, l, r;
    cin >> op >> l >> r;
    if (op == 1) {
      ll x;
      cin >> x;
      add(l, r, x);
    } else {
      cout << query(l, r) << '\n';
    }
  }
  return 0;
}
