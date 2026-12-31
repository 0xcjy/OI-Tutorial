#include<bits/stdc++.h>
using namespace std;

constexpr int V = 40005;
int f[V];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, c;
  cin >> n >> c;
  for (int i = 1; i <= n; ++i) {
    int v, w, m;
    cin >> v >> w >> m;
    m = min(m, c / w);
    for (int k = 1; m > 0; k *= 2) {
      int t = min(k, m);
      m -= t;
      int wt = t * w, vt = t * v;
      for (int j = c; j >= wt; --j) {
        f[j] = max(f[j], f[j - wt] + vt);
      }
    }
  }
  cout << f[c] << '\n';
  return 0;
}
