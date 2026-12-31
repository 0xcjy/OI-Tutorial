#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int V = 1005, N = 1005, G = 10001;
int h[G], ne[N], w[N], v[N];
ll f[V], b[V];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int c, n;
  cin >> c >> n;
  for (int i = 1; i <= n; ++i) {
    int g;
    cin >> w[i] >> v[i] >> g;
    ne[i] = h[g];
    h[g] = i;
  }
  for (int g = 0; g < G; ++g) {
    if (h[g] == 0) continue;
    copy(f, f + c + 1, b);
    for (int j = 0; j <= c; ++j) {
      for (int i = h[g]; i != 0; i = ne[i]) {
        if (w[i] <= j) b[j] = max(b[j], f[j - w[i]] + v[i]);
      }
    }
    copy(b, b + c + 1, f);
  }
  cout << f[c] << '\n';
  return 0;
}
