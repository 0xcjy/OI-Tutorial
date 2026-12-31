#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 305;
int n;
ll s[N], f[N][N];

int main() {
  cin >> n;
  for (int i = 1; i <= n; ++i) {
    int a;
    cin >> a;
    s[i] = s[i - 1] + a;
  }
  for (int len = 2; len <= n; ++len) {
    for (int l = 1; l + len - 1 <= n; ++l) {
      int r = l + len - 1;
      ll w = s[r] - s[l - 1];
      f[l][r] = f[l + 1][r] + w;  // 先试 k = l
      for (int k = l + 1; k < r; ++k) {
        f[l][r] = min(f[l][r], f[l][k] + f[k + 1][r] + w);
      }
    }
  }
  cout << f[1][n] << '\n';
  return 0;
}
