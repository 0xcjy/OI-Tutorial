#include<bits/stdc++.h>
using namespace std;

constexpr int V = 1005;
int f[V];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int c, n;
  cin >> c >> n;
  for (int i = 1; i <= n; ++i) {
    int w, v;
    cin >> w >> v;
    for (int j = c; j >= w; --j) {
      f[j] = max(f[j], f[j - w] + v);
    }
  }
  cout << f[c] << '\n';
  return 0;
}
