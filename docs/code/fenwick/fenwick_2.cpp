#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 500005;
int n, q;
ll t[N];

int lowbit(int i) {
  unsigned u = static_cast<unsigned>(i);
  return static_cast<int>(u & -u);
}

void add(int i, ll v) {
  for (; i <= n; i += lowbit(i)) t[i] += v;
}

ll query(int i) {
  ll ans = 0;
  for (; i > 0; i -= lowbit(i)) ans += t[i];
  return ans;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> q;
  ll pre = 0;
  for (int i = 1; i <= n; ++i) {
    ll x;
    cin >> x;
    add(i, x - pre);
    pre = x;
  }
  while (q--) {
    int op;
    cin >> op;
    if (op == 1) {
      int l, r;
      ll v;
      cin >> l >> r >> v;
      add(l, v);
      if (r < n) add(r + 1, -v);
    } else {
      int x;
      cin >> x;
      cout << query(x) << '\n';
    }
  }
  return 0;
}
