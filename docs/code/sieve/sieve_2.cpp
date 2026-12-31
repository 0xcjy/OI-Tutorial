#include<bits/stdc++.h>
using namespace std;

constexpr int N = 1000005;
int p[N], spf[N], cnt;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, q;
  cin >> n >> q;
  for (int i = 2; i <= n; ++i) {
    if (!spf[i]) {
      spf[i] = i;
      p[cnt++] = i;
    }
    for (int j = 0; j < cnt && p[j] <= n / i; ++j) {
      spf[i * p[j]] = p[j];
      if (p[j] == spf[i]) break;
    }
  }
  while (q--) {
    int x;
    cin >> x;
    cout << spf[x] << '\n';
  }
  return 0;
}
