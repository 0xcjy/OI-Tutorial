#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005;
int n, q;
ll s[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n >> q;
  for (int i = 1; i <= n; ++i) {
    int x;
    cin >> x;
    s[i] = s[i - 1] + x;
  }
  while (q--) {
    int l, r;
    cin >> l >> r;
    cout << s[r] - s[l - 1] << '\n';
  }
  return 0;
}
