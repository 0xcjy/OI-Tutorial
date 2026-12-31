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
  for (int i = 1; i <= n; ++i) {
    ll x;
    cin >> x;
    add(i, x);
  }
  while (q--) {
    int op;
    cin >> op;
    if (op == 1) {
      int x;
      ll v;
      cin >> x >> v;
      add(x, v);
    } else {
      int l, r;
      cin >> l >> r;
      cout << query(r) - query(l - 1) << '\n';
    }
  }
  return 0;
}
