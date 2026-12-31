#include<bits/stdc++.h>
using namespace std;

constexpr int N = 100005, K = 17;
int st[K][N], lg[N];

int query(int l, int r) {
  int k = lg[r - l + 1];
  return max(st[k][l], st[k][r - (1 << k) + 1]);
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, q;
  cin >> n >> q;
  for (int i = 1; i <= n; ++i) cin >> st[0][i];
  for (int i = 2; i <= n; ++i) lg[i] = lg[i / 2] + 1;
  for (int k = 1; k <= lg[n]; ++k) {
    int len = 1 << k;
    for (int i = 1; i + len - 1 <= n; ++i) {
      st[k][i] = max(st[k - 1][i], st[k - 1][i + len / 2]);
    }
  }
  while (q--) {
    int l, r;
    cin >> l >> r;
    cout << query(l, r) << '\n';
  }
}
